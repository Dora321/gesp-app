// Extract code blocks from the hardware courseware decks.
// Highlights are spans, and operators are often stored as HTML entities.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const COURSE_DIRS = ['innovation', 'arduino', 'innovation-foundation'];
const SKIP_DIRS = new Set(['3d-course', 'electronics-101']);

const NAMED_ENTITIES = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  hellip: '…',
  mdash: '—',
  ndash: '–',
};

export function repoRootFromHere() {
  return fileURLToPath(new URL('../', import.meta.url));
}

export function courseFromFile(file) {
  const normalized = String(file).replaceAll('\\', '/');
  if (normalized.startsWith('innovation-foundation/') || normalized.includes('/innovation-foundation/')) {
    return 'innovation-foundation';
  }
  if (normalized.startsWith('arduino/') || normalized.includes('/arduino/')) return 'arduino';
  if (normalized.startsWith('innovation/') || normalized.includes('/innovation/')) return 'innovation';
  return 'unknown';
}

export function decodeHtmlEntities(text) {
  return text.replace(/&(#x[0-9a-fA-F]+|#\d+|[a-zA-Z]+);/g, (match, body) => {
    if (body[0] !== '#') return Object.hasOwn(NAMED_ENTITIES, body) ? NAMED_ENTITIES[body] : match;
    const codePoint = body[1] === 'x' || body[1] === 'X'
      ? Number.parseInt(body.slice(2), 16)
      : Number.parseInt(body.slice(1), 10);
    if (!Number.isInteger(codePoint) || codePoint < 0 || codePoint > 0x10ffff) return match;
    try {
      return String.fromCodePoint(codePoint);
    } catch {
      return match;
    }
  });
}

export function htmlFragmentToCode(fragment) {
  const withBreaks = fragment
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/<br\s*\/?>/gi, '\n');
  const withoutTags = withBreaks.replace(/<[^>]+>/g, '');
  return normalizeCode(decodeHtmlEntities(withoutTags).replace(/\u00a0/g, ' '));
}

export function normalizeCode(code) {
  const lines = String(code)
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\u00a0/g, ' ')
    .split('\n');
  while (lines.length > 0 && lines[0].trim() === '') lines.shift();
  while (lines.length > 0 && lines[lines.length - 1].trim() === '') lines.pop();
  return lines.map(line => line.replace(/[ \t]+$/u, '')).join('\n');
}

export function contentHash(code) {
  const normalized = normalizeCode(code);
  const hashed = normalized ? `${normalized}\n` : '';
  return createHash('sha256').update(hashed).digest('hex');
}

function isPreprocessor(text) {
  return /^#\s*(include|define|undef|if|ifdef|ifndef|elif|else|endif|pragma|error|warning|line)\b/.test(text);
}

export function stripComments(code) {
  let out = '';
  let i = 0;
  const n = code.length;
  while (i < n) {
    if (code.startsWith('"""', i) || code.startsWith("'''", i)) {
      const quote = code.slice(i, i + 3);
      const end = code.indexOf(quote, i + 3);
      const stop = end === -1 ? n : end + 3;
      out += code.slice(i, stop);
      i = stop;
      continue;
    }
    const ch = code[i];
    if (ch === '"' || ch === "'") {
      let j = i + 1;
      while (j < n) {
        if (code[j] === '\\') {
          j += 2;
          continue;
        }
        if (code[j] === ch) {
          j += 1;
          break;
        }
        j += 1;
      }
      out += code.slice(i, j);
      i = j;
      continue;
    }
    if (ch === '#') {
      let k = i - 1;
      while (k >= 0 && (code[k] === ' ' || code[k] === '\t')) k -= 1;
      const atLineStart = k < 0 || code[k] === '\n';
      if (atLineStart && isPreprocessor(code.slice(i))) {
        while (i < n && code[i] !== '\n') {
          out += code[i];
          i += 1;
        }
        continue;
      }
      while (i < n && code[i] !== '\n') i += 1;
      continue;
    }
    if (ch === '/' && code[i + 1] === '/') {
      while (i < n && code[i] !== '\n') i += 1;
      continue;
    }
    if (ch === '/' && code[i + 1] === '*') {
      const end = code.indexOf('*/', i + 2);
      i = end === -1 ? n : end + 2;
      out += ' ';
      continue;
    }
    out += ch;
    i += 1;
  }
  return out;
}

function nonemptyLines(code) {
  return code.split('\n').filter(line => line.trim());
}

function codeHasOmission(code) {
  const visible = stripComments(code);
  return visible.includes('...') || visible.includes('…');
}

function isProseLine(line) {
  if (/^(#|\/\/)/.test(line)) return false;
  if (!/[。！？]/.test(line)) return false;
  if (/\b(import|from|def|class|while|if|for|return|void|include)\b/.test(line)) return false;
  const cjk = (line.match(/[\u4e00-\u9fff]/g) || []).length;
  return cjk >= 4 && cjk * 2 >= line.replace(/\s/g, '').length;
}

function isPseudocode(code) {
  if (code.includes('伪代码')) return true;
  if (/\{\s*(?:…|\.{3}|……)+\s*\}/.test(stripComments(code))) return true;
  const lines = nonemptyLines(code).map(line => line.trim());
  if (lines.length === 0) return false;
  const prose = lines.filter(isProseLine);
  return prose.length * 2 >= lines.length;
}

function hasFillInBlank(code) {
  return /_{3,}/.test(stripComments(code));
}

function isIndentedFragment(code) {
  const lines = nonemptyLines(code).filter(line => {
    const trimmed = line.trim();
    return !trimmed.startsWith('#') && !trimmed.startsWith('//');
  });
  if (lines.length < 3) return false;
  return lines.every(line => /^[ \t]/.test(line));
}

function startsWithContinuation(code) {
  const line = nonemptyLines(code).map(item => item.trim()).find(Boolean) || '';
  return /^(elif|else|except|finally)\b/.test(line) || /^[)\]}]/.test(line);
}

function looksLikePython(code) {
  const body = stripComments(code);
  return /^\s*from\s+[A-Za-z_]\w*\s+import\b/m.test(body)
    || /^\s*import\s+[A-Za-z_]\w*/m.test(body)
    || /^\s*(?:async\s+def|def|class)\s+[A-Za-z_]\w*\s*\(/m.test(body)
    || /^\s*(?:while|if|elif|for|try|with)\b[^\n]*:\s*$/m.test(body)
    || /\bPin\s*\(/.test(body);
}

function looksLikeArduino(code) {
  const body = stripComments(code);
  return /#\s*include\s*(?:<[^>]+>|"[^"]+")/.test(body)
    || /\bvoid\s+setup\s*\(/.test(body)
    || /\bvoid\s+loop\s*\(/.test(body)
    || /\b(?:pinMode|digitalWrite|digitalRead|analogWrite|analogRead)\s*\(/.test(body)
    || /\bSerial\s*\./.test(body)
    || /\bServo\s+\w+\s*;/.test(body);
}

function isCompleteArduinoSketch(code) {
  const body = stripComments(code);
  return /\bvoid\s+setup\s*\(/.test(body) && /\bvoid\s+loop\s*\(/.test(body);
}

function looksLikeCodeText(code) {
  const lines = nonemptyLines(code).map(line => line.trim()).filter(line => line && !line.startsWith('#') && !line.startsWith('//'));
  if (lines.length < 3) return false;
  const codeish = lines.filter(line => /[=(){}:[\]<>]/.test(line) || /^(?:from|import|def|if|while|for|return|elif|else|try|except|class|void)\b/.test(line));
  return codeish.length * 2 >= lines.length;
}

export function classifyCode(code, context = {}) {
  const source = context.source || 'pre';
  const normalized = normalizeCode(code);
  if (!normalized.trim()) return 'snippet';
  if (source === 'table-line') return 'snippet';
  if (nonemptyLines(normalized).length <= 2) return 'snippet';
  if (codeHasOmission(normalized)) return 'snippet';
  if (isPseudocode(normalized)) return 'snippet';
  if (hasFillInBlank(normalized)) return 'snippet';
  if (isIndentedFragment(normalized)) return 'snippet';
  if (startsWithContinuation(normalized)) return 'snippet';

  const python = looksLikePython(normalized);
  const arduino = looksLikeArduino(normalized);
  if (arduino && !python) return isCompleteArduinoSketch(normalized) ? 'arduino' : 'snippet';
  if (python && !arduino) return 'micropython';
  if (arduino && python) {
    if (context.course === 'arduino') return isCompleteArduinoSketch(normalized) ? 'arduino' : 'snippet';
    return 'micropython';
  }
  if (context.course === 'innovation' && looksLikeCodeText(normalized)) return 'micropython';
  if (context.course === 'arduino' && looksLikeCodeText(normalized)) {
    return isCompleteArduinoSketch(normalized) ? 'arduino' : 'snippet';
  }
  return 'other';
}

function stripNotes(html) {
  return html.replace(/<div\b[^>]*class="[^"]*\bnotes\b[^"]*"[^>]*>[\s\S]*?<\/div>/gi, '');
}

function classList(attrText) {
  const match = /class="([^"]*)"/.exec(attrText);
  return match ? match[1].split(/\s+/).filter(Boolean) : [];
}

function findPres(html) {
  const blocks = [];
  const re = /<pre\b([^>]*)>([\s\S]*?)<\/pre>/gi;
  for (const match of html.matchAll(re)) {
    const classes = classList(match[1]);
    if (classes.includes('out')) continue;
    blocks.push({ source: 'pre', fragment: match[2] });
  }
  return blocks;
}

function findTableLines(html) {
  const blocks = [];
  const re = /<div\b([^>]*)>/gi;
  for (const match of html.matchAll(re)) {
    const classes = classList(match[1]);
    const isCodeCell = classes.includes('cd') || (classes.includes('td') && classes.includes('mono'));
    if (!isCodeCell) continue;
    const start = match.index + match[0].length;
    const end = html.indexOf('</div>', start);
    if (end === -1) continue;
    blocks.push({ source: 'table-line', fragment: html.slice(start, end) });
  }
  return blocks;
}

function decodeTitle(attrs) {
  const match = /data-title="([^"]*)"/.exec(attrs);
  return match ? decodeHtmlEntities(match[1]).replace(/\u00a0/g, ' ').trim() : '';
}

function layoutOf(attrs) {
  return classList(attrs).find(name => name.startsWith('lay-')) || '';
}

export function extractFromHtml(html, file = 'fixture.html') {
  const course = courseFromFile(file);
  const blocks = [];
  const sectionRe = /<section\b([^>]*)>([\s\S]*?)<\/section>/gi;
  let slide = 0;
  for (const section of html.matchAll(sectionRe)) {
    const classes = classList(section[1]);
    if (!classes.includes('slide')) continue;
    slide += 1;
    const title = decodeTitle(section[1]);
    const layout = layoutOf(section[1]);
    const body = stripNotes(section[2]);
    const pieces = [...findPres(body), ...findTableLines(body)];
    let blockIndex = 0;
    for (const piece of pieces) {
      const code = htmlFragmentToCode(piece.fragment);
      if (!code.trim()) continue;
      blockIndex += 1;
      blocks.push({
        file: file.replaceAll('\\', '/'),
        course,
        slide,
        blockIndex,
        title,
        layout,
        source: piece.source,
        language: classifyCode(code, { course, source: piece.source, layout }),
        code,
        sha256: contentHash(code),
      });
    }
  }
  return blocks;
}

function walkHtml(dir, files) {
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walkHtml(full, files);
    else if (name.endsWith('.html')) files.push(full);
  }
}

export function extractCoursewareBlocks(repoRoot = repoRootFromHere()) {
  const courseware = join(repoRoot, 'public/courseware');
  const files = [];
  for (const course of COURSE_DIRS) {
    const dir = join(courseware, course);
    if (statSync(dir, { throwIfNoEntry: false })?.isDirectory()) walkHtml(dir, files);
  }
  files.sort((a, b) => a.localeCompare(b, 'zh'));
  const blocks = [];
  for (const file of files) {
    const relativePath = relative(courseware, file).split(sep).join('/');
    const html = readFileSync(file, 'utf8');
    blocks.push(...extractFromHtml(html, relativePath));
  }
  return blocks;
}

function printSummary(blocks) {
  const languages = ['micropython', 'arduino', 'snippet', 'other'];
  console.log(`extracted ${blocks.length} courseware code blocks`);
  for (const course of COURSE_DIRS) {
    const subset = blocks.filter(block => block.course === course);
    const parts = languages.map(language => `${language} ${subset.filter(block => block.language === language).length}`);
    console.log(`  ${course}: ${subset.length} (${parts.join(', ')})`);
  }
}

function invokedDirectly() {
  const entry = process.argv[1];
  if (!entry) return false;
  return import.meta.url === pathToFileURL(entry).href;
}

if (invokedDirectly()) {
  const blocks = extractCoursewareBlocks();
  if (process.argv.includes('--json')) {
    console.log(JSON.stringify(blocks, null, 2));
  } else {
    printSummary(blocks);
  }
}
