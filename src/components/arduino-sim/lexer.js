import { fail, unsupported } from './diagnostics.js';
import { numericLiteral } from './unoTypes.js';

const numberPattern = /(?:0[xX][\da-fA-F]+|0[bB][01]+)(?:[uU]?[lL]|[lL][uU]?|[uU])?\b|(?:\d+\.\d*|\.\d+)(?:[eE][+-]?\d+)?[fF]?|\d+[eE][+-]?\d+[fF]?|\d+(?:[uU]?[lL]|[lL][uU]?|[uU])?\b/y;
const wordPattern = /[A-Za-z_]\w*/y;
const operatorPattern = /<<=|>>=|\+\+|--|->|::|<<|>>|[+*/%&|^=!<>-]=|&&|\|\||[{}()[\];,.?:+*/%!~&|^=<>-]/y;
const escapes = { n: '\n', r: '\r', t: '\t', '0': '\0', '\\': '\\', '"': '"', "'": "'" };
const replacements = { '；': ';', '，': ',', '（': '(', '）': ')', '｛': '{', '｝': '}', '“': '"', '”': '"', '‘': "'", '’': "'" };

function scan(source, initialLine, directive) {
  const tokens = [];
  let cursor = 0;
  let line = initialLine;
  let lineStart = true;
  const match = (pattern) => {
    pattern.lastIndex = cursor;
    return pattern.exec(source)?.[0];
  };
  while (cursor < source.length) {
    const char = source[cursor];
    const pair = source.slice(cursor, cursor + 2);
    const at = { line };
    if (/\s/.test(char)) {
      if (char === '\n') { line++; lineStart = true; }
      cursor++;
      continue;
    }
    if (pair === '//') {
      const newline = source.indexOf('\n', cursor);
      cursor = newline < 0 ? source.length : newline;
      continue;
    }
    if (pair === '/*') {
      const end = source.indexOf('*/', cursor + 2);
      if (end < 0) fail(at, '这段注释还没有用 */ 收尾。');
      line += source.slice(cursor, end + 2).split('\n').length - 1;
      cursor = end + 2;
      continue;
    }
    if (char === '#' && lineStart && directive) {
      const end = source.indexOf('\n', cursor);
      const next = end < 0 ? source.length : end;
      directive(source.slice(cursor + 1, next), at, tokens);
      cursor = next;
      continue;
    }
    lineStart = false;
    if (char === '"' || char === "'") {
      const start = cursor++;
      let value = '';
      while (cursor < source.length && source[cursor] !== char && source[cursor] !== '\n') {
        if (source[cursor] === '\\') {
          const escaped = source[++cursor];
          if (!Object.hasOwn(escapes, escaped)) unsupported(at, `转义字符 \\${escaped ?? ''}`);
          value += escapes[escaped];
        } else {
          value += source[cursor];
        }
        cursor++;
      }
      if (source[cursor] !== char) fail(at, `缺少结束引号 ${char}。`);
      cursor++;
      if (char === "'" && (value.length !== 1 || value.charCodeAt(0) > 127)) unsupported(at, '非 ASCII 或多字符的 char 字面量');
      tokens.push({ kind: 'literal', text: source.slice(start, cursor), line, type: char === '"' ? 'text' : 'char', value: char === '"' ? value : value.charCodeAt(0) });
      continue;
    }
    const number = match(numberPattern);
    const word = match(wordPattern);
    const operator = match(operatorPattern);
    const text = number ?? word ?? operator;
    if (text) {
      const kind = number ? 'literal' : word ? 'word' : 'symbol';
      tokens.push({ kind, text, line, ...(number ? numericLiteral(number) : {}) });
      cursor += text.length;
      continue;
    }
    if (Object.hasOwn(replacements, char)) {
      tokens.push({ kind: 'bad', text: char, line, message: `这里用了中文标点 ${char}，请换成英文的 ${replacements[char]}。` });
    } else {
      tokens.push({ kind: 'bad', text: char, line, message: `看不懂字符 ${char}，请检查这一行。` });
    }
    cursor++;
  }
  return { tokens, line };
}

export function tokenize(code) {
  const macros = new Map();
  let servoIncluded = false;
  const { tokens, line } = scan(code.replace(/\r\n?/g, '\n'), 1, (directive, at, stream) => {
    if (/^\s*include\s*<Servo\.h>\s*(?:\/\/.*)?$/.test(directive)) {
      servoIncluded = true;
      return;
    }
    const definition = /^\s*define\s+([A-Za-z_]\w*)(\s+.+)$/.exec(directive);
    if (!definition) unsupported(at, `预处理指令 #${directive.trim()}（可用 #include <Servo.h> 和常量 #define）`);
    const [, name, value] = definition;
    const replacement = scan(value, at.line).tokens;
    if (!replacement.length) fail(at, `#define ${name} 后面需要一个值。`);
    const invalid = replacement.find((token) => token.kind === 'bad');
    if (invalid) fail(invalid, invalid.message);
    stream.push({ kind: 'define', text: name, line: at.line, replacement });
  });
  const expanded = [];
  function append(token, chain = []) {
    if (token.kind === 'define') {
      macros.set(token.text, token.replacement);
    } else if (token.kind === 'word' && macros.has(token.text) && !chain.includes(token.text)) {
      if (chain.length >= 32 || expanded.length > 100000) fail(token, '#define 展开太多层，请简化这些常量。');
      for (const part of macros.get(token.text)) append({ ...part, line: token.line }, [...chain, token.text]);
    } else {
      expanded.push(token);
    }
  }
  for (const token of tokens) append(token);
  expanded.push({ kind: 'eof', text: '', line });
  return { tokens: expanded, servoIncluded };
}
