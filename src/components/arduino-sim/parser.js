import { fail, unsupported } from './diagnostics.js';
import { tokenize } from './lexer.js';
import { widths } from './unoTypes.js';

const types = new Set([...widths.keys(), 'void', 'unsigned', 'signed', 'double', 'boolean', 'Servo']);
const unsupportedWords = new Map([
  ['String', 'String 类'], ['struct', 'struct'], ['class', 'class'], ['enum', 'enum'],
  ['typedef', 'typedef'], ['using', 'using'], ['namespace', 'namespace'], ['template', '模板'],
  ['new', 'new'], ['delete', 'delete'], ['static', 'static'],
  ['volatile', 'volatile'], ['do', 'do…while'], ['switch', 'switch'], ['goto', 'goto'],
  ['auto', 'auto'], ['short', 'short'], ['extern', 'extern'],
]);
const keywords = new Set([...types, 'const', 'if', 'else', 'while', 'for', 'return', 'break', 'continue', 'sizeof', 'true', 'false']);
const assignment = ['=', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '<<=', '>>='];
const precedence = new Map([
  assignment, ['?'], ['||'], ['&&'], ['|'], ['^'], ['&'], ['==', '!='],
  ['<', '>', '<=', '>='], ['<<', '>>'], ['+', '-'], ['*', '/', '%'],
].flatMap((operators, index) => operators.map((op) => [op, index + 1])));

function node(at, kind, fields = {}) {
  return { kind, line: at.line, ...fields };
}

export function parseArduino(code) {
  const { tokens, servoIncluded } = tokenize(code);
  let cursor = 0;
  const peek = (ahead = 0) => tokens[Math.min(cursor + ahead, tokens.length - 1)];
  const is = (text) => peek().text === text;
  const take = () => {
    const token = peek();
    if (token.kind === 'bad') fail(token, token.message);
    if (token.kind !== 'eof') cursor++;
    return token;
  };
  const accept = (text) => is(text) && take();
  function expect(text) {
    if (is(text)) return take();
    if (peek().kind === 'bad') fail(peek(), peek().message);
    if (text === ';') fail(tokens[Math.max(0, cursor - 1)], '末尾少了分号 ;');
    const hint = text === ')' ? '，也请检查参数之间的英文逗号' : '';
    fail(peek(), `这里需要 ${text}${hint}。`);
  }

  function checkUnsupported(token) {
    const feature = unsupportedWords.get(token.text);
    if (feature) unsupported(token, feature);
    if (token.text === '->' || token.text === '::') unsupported(token, token.text);
  }

  function identifier() {
    const token = take();
    checkUnsupported(token);
    if (token.kind !== 'word') fail(token, '这里需要一个名字。');
    if (keywords.has(token.text)) fail(token, `${token.text} 是 C++ 关键字，请换个名字。`);
    return token;
  }

  const isType = (token = peek()) => token.text === 'const' || types.has(token.text);
  function readType() {
    const constant = Boolean(accept('const'));
    const at = take();
    checkUnsupported(at);
    if (!types.has(at.text)) fail(at, '这里需要变量或函数的类型，例如 int。');
    let type = at.text;
    if (type === 'unsigned' || type === 'signed') {
      const base = accept('long') || accept('int');
      type = `${type === 'unsigned' ? 'unsigned ' : ''}${base ? base.text : 'int'}`;
    }
    if (type.endsWith('long')) {
      if (is('long')) unsupported(peek(), 'long long');
      accept('int');
    }
    if (type === 'boolean') type = 'bool';
    if (type === 'double') type = 'float';
    if (type === 'Servo' && !servoIncluded) fail(at, '使用 Servo 前请先写 #include <Servo.h>。');
    const trailingConst = Boolean(accept('const'));
    if (is('*') || is('&') || is('&&')) unsupported(peek(), '指针或引用');
    return { type, constant: constant || trailingConst };
  }

  function separated(end, read, trailing = false) {
    const values = [];
    if (!is(end)) {
      do {
        values.push(read());
      } while (accept(',') && !(trailing && is(end)));
    }
    expect(end);
    return values;
  }

  function atom() {
    const at = take();
    checkUnsupported(at);
    if (at.kind === 'literal') return node(at, 'literal', { type: at.type, value: at.value });
    if (at.text === '(') {
      if (isType()) {
        const { type } = readType();
        expect(')');
        return node(at, 'cast', { type, value: prefix() });
      }
      const nested = expression();
      expect(')');
      return nested;
    }
    if (at.kind === 'word') return node(at, 'name', { name: at.text });
    fail(at, '这里需要一个值、变量或函数调用。');
  }

  function prefix() {
    const at = peek();
    if (at.text === '*' || at.text === '&') unsupported(at, '指针');
    if (accept('sizeof')) {
      if (is('(') && isType(peek(1))) {
        take();
        const { type } = readType();
        expect(')');
        return node(at, 'sizeof', { type });
      }
      return node(at, 'sizeof', { value: prefix() });
    }
    if (['+', '-', '!', '~', '++', '--'].includes(at.text)) {
      take();
      return node(at, 'prefix', { op: at.text, value: prefix() });
    }
    let value = atom();
    for (;;) {
      const token = peek();
      checkUnsupported(token);
      if (accept('(')) value = node(value, 'call', { callee: value, args: separated(')', expression) });
      else if (accept('[')) {
        if (value.kind === 'index') unsupported(token, '多维数组');
        value = node(value, 'index', { target: value, index: expression() });
        expect(']');
      } else if (accept('.')) {
        value = node(value, 'member', { target: value, name: identifier().text });
      } else if (accept('++') || accept('--')) {
        value = node(value, 'postfix', { op: token.text, value });
      } else return value;
    }
  }

  function expression(minimum = 1) {
    let left = prefix();
    while (precedence.get(peek().text) >= minimum) {
      const op = take();
      const rank = precedence.get(op.text);
      if (op.text === '?') {
        const yes = expression();
        expect(':');
        left = node(op, 'choice', { test: left, yes, no: expression() });
      } else {
        const assigning = assignment.includes(op.text);
        const right = expression(rank + Number(!assigning));
        left = node(op, assigning ? 'assignment' : 'binary', { op: op.text, left, right });
      }
    }
    return left;
  }

  function declaration(at, spec, first) {
    if (spec.type === 'void') fail(at, '变量需要能存值的类型，例如 int。');
    const entries = [];
    let name = first;
    for (;;) {
      const array = Boolean(accept('['));
      let size = null;
      if (array) {
        size = is(']') ? null : expression();
        expect(']');
        if (is('[')) unsupported(peek(), '多维数组');
        if (spec.type === 'Servo') unsupported(name, 'Servo 数组');
      }
      let value = null;
      if (accept('=')) {
        if (array) {
          expect('{');
          value = separated('}', expression, true);
        } else {
          value = expression();
        }
      }
      if (array && !size && !value) fail(name, '数组需要写长度，或者在 { } 里写初始值。');
      if (spec.constant && !value) fail(name, 'const 常量需要一个初始值。');
      entries.push(node(name, 'variable', { ...spec, name: name.text, array, size, value }));
      if (!accept(',')) break;
      if (is('*') || is('&')) unsupported(peek(), '指针或引用');
      name = identifier();
    }
    expect(';');
    return node(at, 'declaration', { entries });
  }

  function testExpression() {
    expect('(');
    const test = expression();
    expect(')');
    return test;
  }

  function block() {
    const opening = expect('{');
    const body = [];
    while (!is('}')) {
      if (peek().kind === 'eof' || (isType() && peek(2).text === '(')) {
        const at = tokens[cursor - 1];
        fail(at, `缺少右花括号 }，请检查第 ${opening.line} 行开始的代码块。`);
      }
      body.push(statement());
    }
    take();
    return node(opening, 'block', { body });
  }

  function statement() {
    const at = peek();
    checkUnsupported(at);
    if (is('{')) return block();
    if (accept(';')) return node(at, 'empty');
    if (accept('if')) {
      const test = testExpression();
      const yes = statement();
      return node(at, 'if', { test, yes, no: accept('else') ? statement() : null });
    }
    if (accept('else')) fail(at, 'else 前面需要配对的 if，请检查右花括号 }。');
    if (accept('while')) return node(at, 'while', { test: testExpression(), body: statement() });
    if (accept('for')) {
      expect('(');
      const first = peek();
      const init = accept(';') ? node(first, 'empty') : isType() ? variableStatement() : expressionStatement();
      const test = is(';') ? null : expression();
      expect(';');
      const step = is(')') ? null : expression();
      expect(')');
      return node(at, 'for', { init, test, step, body: statement() });
    }
    if (accept('return')) {
      const value = is(';') ? null : expression();
      expect(';');
      return node(at, 'return', { value });
    }
    if (accept('break') || accept('continue')) {
      expect(';');
      return node(at, at.text);
    }
    return isType() ? variableStatement() : expressionStatement();
  }

  function variableStatement() {
    const at = peek();
    const spec = readType();
    return declaration(at, spec, identifier());
  }

  function expressionStatement() {
    const at = peek();
    const value = expression();
    expect(';');
    return node(at, 'expression', { value });
  }

  function parameter() {
    const spec = readType();
    const name = identifier();
    if (is('[')) unsupported(name, '数组参数');
    if (spec.type === 'void' || spec.type === 'Servo') unsupported(name, `${spec.type} 参数`);
    return node(name, 'parameter', { ...spec, name: name.text });
  }

  const globals = [];
  const functions = [];
  while (peek().kind !== 'eof') {
    const at = peek();
    const spec = readType();
    const name = identifier();
    if (accept('(')) {
      if (spec.type === 'Servo') unsupported(at, '返回 Servo 对象');
      if (is('void') && peek(1).text === ')') take();
      const params = separated(')', parameter);
      const body = accept(';') ? null : block();
      functions.push(node(name, 'function', { ...spec, name: name.text, params, body }));
    } else {
      globals.push(declaration(at, spec, name));
    }
  }
  return { globals, functions, end: peek() };
}
