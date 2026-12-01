// Compile complete Arduino sketches for arduino:avr:uno.
// Without arduino-cli the compile is skipped (exit 0) unless --require is set.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { applyAllowlist, loadAllowlist } from './lib/courseware-allowlist.mjs';
import { extractCoursewareBlocks, repoRootFromHere, stripComments } from './extract-courseware-code.mjs';

const FQBN = 'arduino:avr:uno';

function invokedDirectly() {
  const entry = process.argv[1];
  if (!entry) return false;
  return import.meta.url === pathToFileURL(entry).href;
}

export function arduinoLibrariesPath(repoRoot) {
  return join(repoRoot, 'scripts/arduino-libraries.json');
}

export function loadArduinoLibraries(repoRoot) {
  const data = JSON.parse(readFileSync(arduinoLibrariesPath(repoRoot), 'utf8'));
  if (!data || !Array.isArray(data.libraries)) {
    throw new Error('scripts/arduino-libraries.json must contain a libraries array');
  }
  for (const item of data.libraries) {
    if (!item || typeof item.include !== 'string' || typeof item.name !== 'string' || typeof item.install !== 'boolean') {
      throw new Error(`invalid Arduino library entry: ${JSON.stringify(item)}`);
    }
  }
  return data.libraries;
}

export function includesInCode(code) {
  const found = [];
  const re = /#\s*include\s*(?:<([^>\n]+)>|"([^"\n]+)")/g;
  for (const match of stripComments(code).matchAll(re)) {
    found.push(match[1] || match[2]);
  }
  return found;
}

export function collectArduinoIncludes(blocks) {
  const found = new Set();
  for (const block of blocks) {
    if (block.course !== 'arduino') continue;
    for (const name of includesInCode(block.code)) found.add(name);
  }
  return [...found].sort();
}

export function libraryManifestProblems(blocks, libraries) {
  const used = new Set(collectArduinoIncludes(blocks));
  const listed = new Map(libraries.map(item => [item.include, item]));
  const problems = [];
  for (const name of used) {
    if (!listed.has(name)) {
      problems.push(`Arduino include <${name}> is not listed in scripts/arduino-libraries.json`);
    }
  }
  for (const item of libraries) {
    if (!used.has(item.include)) {
      problems.push(`scripts/arduino-libraries.json lists <${item.include}> but no Arduino courseware block includes it`);
    }
  }
  return problems;
}

export function externalLibraryNames(libraries) {
  return [...new Set(libraries.filter(item => item.install).map(item => (item.version ? `${item.name}@${item.version}` : item.name)))];
}

function commandOnPath(command) {
  const result = spawnSync(command, ['version'], { encoding: 'utf8', timeout: 15000 });
  return result.status === 0;
}

function compileSketch(dir) {
  return spawnSync('arduino-cli', ['compile', '--fqbn', FQBN, '--warnings', 'none', dir], {
    encoding: 'utf8',
    timeout: 180000,
  });
}

function errorSummary(result) {
  const text = `${result.stdout || ''}\n${result.stderr || ''}`;
  const lines = text.split('\n').map(line => line.trimEnd()).filter(line => /error:|fatal error:|undefined reference|Platform .*not (found|installed)|not installed/i.test(line));
  if (lines.length > 0) return lines.slice(0, 8).join('\n  ');
  const tail = text.trim().split('\n').slice(-12);
  return tail.join('\n  ') || result.error?.message || 'arduino-cli compile failed';
}

function missingCore(result) {
  const text = `${result.stdout || ''}\n${result.stderr || ''}`;
  return /Platform 'arduino:avr(?::uno)?' not found|platform .*not installed|Error during build: platform not installed/i.test(text);
}

export function checkArduinoBlocks(blocks, entries, { compile }) {
  const targets = blocks.filter(block => block.language === 'arduino');
  const failures = [];
  let environmentError = '';
  for (const block of targets) {
    const result = compile(block);
    if (result.ok) continue;
    if (result.missingCore) {
      environmentError = 'arduino-cli is installed but the arduino:avr core is not. Install it with: arduino-cli core update-index && arduino-cli core install arduino:avr';
      break;
    }
    failures.push({ block, message: result.message });
  }
  if (environmentError) {
    return { targets, failures: [], allowed: [], problems: [environmentError], skipped: false };
  }
  const applied = applyAllowlist({ entries, blocks, failures, language: 'arduino' });
  return { targets, failures, allowed: applied.allowed, problems: applied.problems, skipped: false };
}

function compileBlocks(targets) {
  const work = mkdtempSync(join(tmpdir(), 'gesp-courseware-arduino-'));
  const results = new Map();
  try {
    targets.forEach((block, index) => {
      const name = `sketch_${index}`;
      const dir = join(work, name);
      mkdirSync(dir);
      writeFileSync(join(dir, `${name}.ino`), block.code.endsWith('\n') ? block.code : `${block.code}\n`);
      const result = compileSketch(dir);
      if (result.status === 0) {
        results.set(block, { ok: true, message: '' });
        return;
      }
      results.set(block, {
        ok: false,
        missingCore: missingCore(result),
        message: errorSummary(result),
      });
    });
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
  return block => results.get(block) || { ok: false, message: 'sketch was not compiled' };
}

function installExternalLibraries(libraries) {
  const names = externalLibraryNames(libraries);
  if (names.length === 0) {
    console.log('No external Arduino libraries to install.');
    return true;
  }
  console.log(`arduino-cli lib install ${names.join(' ')}`);
  const result = spawnSync('arduino-cli', ['lib', 'install', ...names], {
    encoding: 'utf8',
    timeout: 180000,
    stdio: 'inherit',
  });
  return result.status === 0;
}

function printReport({ targets, allowed, problems, skipped }) {
  if (skipped) return;
  for (const entry of allowed) {
    console.log(`ALLOW ${entry.file} slide ${entry.slide}: ${entry.reason}`);
  }
  for (const problem of problems) console.error(problem);
  const failed = problems.filter(problem => problem.startsWith('FAIL') || problem.startsWith('Arduino include') || problem.startsWith('scripts/arduino-libraries.json') || problem.startsWith('arduino-cli is installed')).length;
  console.log(`Arduino: checked ${targets.length}, allowlisted ${allowed.length}, failed ${failed}.`);
}

if (invokedDirectly()) {
  const requireCli = process.argv.includes('--require');
  const listOnly = process.argv.includes('--list-external-libs');
  const repoRoot = repoRootFromHere();
  const libraries = loadArduinoLibraries(repoRoot);
  if (listOnly) {
    const names = externalLibraryNames(libraries);
    if (names.length > 0) console.log(names.join('\n'));
    process.exit(0);
  }

  const blocks = extractCoursewareBlocks(repoRoot);
  const manifestProblems = libraryManifestProblems(blocks, libraries);
  if (manifestProblems.length > 0) {
    for (const problem of manifestProblems) console.error(`FAIL ${problem}`);
    process.exit(1);
  }

  if (process.argv.includes('--install-libs')) {
    if (!commandOnPath('arduino-cli')) {
      const message = 'SKIP arduino-cli is not installed; libraries were not installed.';
      console.log(message);
      process.exit(requireCli ? 1 : 0);
    }
    process.exit(installExternalLibraries(libraries) ? 0 : 1);
  }

  if (!commandOnPath('arduino-cli')) {
    console.log('SKIP arduino-cli is not installed; Arduino courseware sketches were not compiled.');
    process.exit(requireCli ? 1 : 0);
  }

  if (!installExternalLibraries(libraries)) process.exit(1);
  const entries = loadAllowlist(repoRoot);
  const targets = blocks.filter(block => block.language === 'arduino');
  const report = checkArduinoBlocks(blocks, entries, { compile: compileBlocks(targets) });
  printReport(report);
  if (report.problems.length > 0) process.exit(1);
}
