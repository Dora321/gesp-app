// Syntax-check complete MicroPython blocks. Imports such as machine are not executed.
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { applyAllowlist, formatBlock, loadAllowlist } from './lib/courseware-allowlist.mjs';
import { extractCoursewareBlocks, repoRootFromHere } from './extract-courseware-code.mjs';

const COMPILE_SCRIPT = `
import sys
source = sys.stdin.buffer.read().decode("utf-8")
name = sys.argv[1]
try:
    compile(source, name, "exec")
except SyntaxError as error:
    line = error.lineno or 0
    print(f"{type(error).__name__}: {error.msg} (line {line})", file=sys.stderr)
    raise SystemExit(1)
`;

function invokedDirectly() {
  const entry = process.argv[1];
  if (!entry) return false;
  return import.meta.url === pathToFileURL(entry).href;
}

function excerpt(code) {
  return code.split('\n').slice(0, 8).join('\n  ');
}

export function checkPythonSyntax(code, label) {
  const result = spawnSync('python3', ['-I', '-c', COMPILE_SCRIPT, label], {
    input: code.endsWith('\n') ? code : `${code}\n`,
    encoding: 'utf8',
    timeout: 15000,
  });
  if (result.error) {
    return { ok: false, message: result.error.message };
  }
  if (result.status === 0) return { ok: true, message: '' };
  const detail = (result.stderr || result.stdout || 'python3 compile failed').trim();
  return { ok: false, message: detail };
}

export function checkMicropythonBlocks(blocks, entries) {
  const targets = blocks.filter(block => block.language === 'micropython');
  const failures = [];
  for (const block of targets) {
    const result = checkPythonSyntax(block.code, block.file);
    if (result.ok) continue;
    failures.push({
      block,
      message: `${result.message}\n  ${excerpt(block.code)}`,
    });
  }
  const { allowed, problems } = applyAllowlist({
    entries,
    blocks,
    failures,
    language: 'micropython',
  });
  return { targets, failures, allowed, problems };
}

function printReport({ targets, allowed, problems }) {
  for (const entry of allowed) {
    console.log(`ALLOW ${entry.file} slide ${entry.slide}: ${entry.reason}`);
  }
  for (const problem of problems) console.error(problem);
  const failed = problems.filter(problem => problem.startsWith('FAIL')).length;
  console.log(`MicroPython: checked ${targets.length}, allowlisted ${allowed.length}, failed ${failed}.`);
}

if (invokedDirectly()) {
  const repoRoot = repoRootFromHere();
  const blocks = extractCoursewareBlocks(repoRoot);
  const entries = loadAllowlist(repoRoot);
  const report = checkMicropythonBlocks(blocks, entries);
  printReport(report);
  if (report.problems.length > 0) process.exit(1);
}
