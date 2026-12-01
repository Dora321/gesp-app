import { fail, unknown, unsupported } from './diagnostics.js';
import { parseArduino } from './parser.js';
import { commonType, promote, widths } from './unoTypes.js';
import { apiSignatures, unoConstants } from './unoHardware.js';

const comparison = new Set(['==', '!=', '<', '<=', '>', '>=', '&&', '||']);
const bitwise = new Set(['&', '|', '^', '<<', '>>', '%']);
const incremental = new Set(['++', '--']);

class Scope {
  bindings = new Map();

  constructor(parent = null) {
    this.parent = parent;
  }

  find(name) {
    return this.bindings.get(name) ?? this.parent?.find(name);
  }

  names() {
    return [...this.bindings.keys(), ...(this.parent?.names() ?? [])];
  }
}

function assertNumeric(at, info) {
  if (info.array) unsupported(at, '把数组当作单个值使用（可用下标读取元素）');
  if (!widths.has(info.type)) fail(at, '这里需要一个数字或布尔值。');
  return info;
}

function writable(at, info) {
  assertNumeric(at, info);
  if (!info.assignable || info.constant) fail(at, '这里需要能修改的变量或数组元素，不能给常量赋值。');
}

function arithmeticType(at, left, right, op) {
  assertNumeric(at, left);
  assertNumeric(at, right);
  const type = commonType(left.type, right.type);
  if (bitwise.has(op) && type === 'float') fail(at, `${op} 运算的两边需要整数。`);
  return ['<<', '>>'].includes(op) ? promote(left.type) : type;
}

export function compileArduino(code) {
  const program = parseArduino(code);
  const functions = new Map();
  const declarations = new Map();
  for (const func of program.functions) {
    const previous = declarations.get(func.name);
    if (previous && (previous.type !== func.type || previous.params.map((p) => p.type).join() !== func.params.map((p) => p.type).join())) {
      unsupported(func, '重载函数');
    }
    declarations.set(func.name, func);
    if (!func.body) continue;
    if (functions.has(func.name)) fail(func, `函数 ${func.name} 已经定义过了。`);
    if (apiSignatures.has(func.name)) fail(func, `${func.name} 是 Arduino 内置函数，请换个名字。`);
    functions.set(func.name, func);
  }

  function addBinding(scope, declaration) {
    const { name } = declaration;
    if (scope.bindings.has(name) || unoConstants.has(name) || name === 'Serial' ||
        (!scope.parent && (functions.has(name) || apiSignatures.has(name)))) {
      fail(declaration, `名字 ${name} 已经用过了，请换一个。`);
    }
    scope.bindings.set(name, declaration);
  }

  function resolveName(at, scope, name) {
    const binding = scope.find(name);
    if (binding) return { ...binding, assignable: true };
    if (unoConstants.has(name)) {
      return { type: ['true', 'false'].includes(name) ? 'bool' : 'int', constant: true };
    }
    if (name === 'Serial') return { type: 'Serial', constant: true };
    if (functions.has(name) || apiSignatures.has(name)) fail(at, `调用函数 ${name} 时请在名字后加括号 ( )。`);
    unknown(at, name, [...scope.names(), 'Serial', ...unoConstants.keys()], '变量');
  }

  function checkCall(expr, scope) {
    const { callee, args } = expr;
    let name;
    let signature;
    if (callee.kind === 'name') {
      name = callee.name;
      if (scope.find(name)) fail(expr, `${name} 是变量，不能像函数一样调用。`);
      const func = functions.get(name);
      if (func) signature = [func.params.length, func.params.length, func.type];
      else if (declarations.has(name)) fail(expr, `函数 ${name} 只有声明，还需要写出函数体 { }。`);
    } else if (callee.kind === 'member') {
      const { type } = inspect(callee.target, scope);
      if (type !== 'Serial' && type !== 'Servo') unsupported(expr, '访问对象成员（只支持 Serial 和 Servo 的方法）');
      name = `${type}.${callee.name}`;
      const methods = [...apiSignatures.keys()].filter((method) => method.startsWith(`${type}.`));
      if (!apiSignatures.has(name)) unknown(expr, callee.name, methods.map((method) => method.split('.')[1]), '方法');
      if (type === 'Servo') {
        if (inspect(callee.target, scope).constant) fail(expr, 'const Servo 不能改变连接或位置。');
        expr.receiver = callee.target;
      }
    } else {
      unsupported(expr, '通过函数指针调用');
    }
    signature ??= apiSignatures.get(name);
    if (!signature) {
      unknown(expr, name, [...functions.keys(), ...[...apiSignatures.keys()].filter((fn) => !fn.includes('.'))], '函数');
    }
    const [min, max, type] = signature;
    if (args.length < min || args.length > max) {
      const expected = min === max ? min : `${min}～${max}`;
      fail(expr, `${name} 需要 ${expected} 个参数，这里写了 ${args.length} 个。`);
    }
    const printing = name === 'Serial.print' || name === 'Serial.println';
    const argTypes = args.map((arg, index) => {
      const info = inspect(arg, scope);
      return printing && index === 0 && info.type === 'text' ? info.type : assertNumeric(arg, info).type;
    });
    expr.functionName = name;
    const resultType = name === 'abs' ? promote(argTypes[0]) : type ?? argTypes.reduce((a, b) => a === b ? a : commonType(a, b));
    return { type: resultType };
  }

  function inspect(expr, scope) {
    let info;
    switch (expr.kind) {
      case 'name': info = resolveName(expr, scope, expr.name); break;
      case 'literal': info = { type: expr.type }; break;
      case 'index': {
        const target = inspect(expr.target, scope);
        if (!target.array) unsupported(expr, '指针下标（下标只能用于数组）');
        if (assertNumeric(expr.index, inspect(expr.index, scope)).type === 'float') fail(expr.index, '数组下标需要整数。');
        info = { type: target.type, constant: target.constant, assignable: true };
        break;
      }
      case 'assignment': {
        const left = inspect(expr.left, scope);
        writable(expr, left);
        const right = assertNumeric(expr.right, inspect(expr.right, scope));
        if (expr.op !== '=') expr.operandType = arithmeticType(expr, left, right, expr.op.slice(0, -1));
        info = { type: left.type };
        break;
      }
      case 'binary': {
        const left = inspect(expr.left, scope);
        const right = inspect(expr.right, scope);
        expr.operandType = arithmeticType(expr, left, right, expr.op);
        info = { type: comparison.has(expr.op) ? 'bool' : expr.operandType };
        break;
      }
      case 'prefix':
      case 'postfix': {
        const operand = assertNumeric(expr.value, inspect(expr.value, scope));
        if (incremental.has(expr.op)) writable(expr, operand);
        if (expr.op === '~' && operand.type === 'float') fail(expr, '~ 运算需要整数。');
        info = { type: expr.op === '!' ? 'bool' : incremental.has(expr.op) ? operand.type : promote(operand.type) };
        break;
      }
      case 'choice': {
        assertNumeric(expr.test, inspect(expr.test, scope));
        const yes = assertNumeric(expr.yes, inspect(expr.yes, scope));
        const no = assertNumeric(expr.no, inspect(expr.no, scope));
        info = { type: yes.type === no.type ? yes.type : commonType(yes.type, no.type) };
        break;
      }
      case 'cast':
        assertNumeric(expr, { type: expr.type });
        assertNumeric(expr.value, inspect(expr.value, scope));
        info = { type: expr.type };
        break;
      case 'sizeof': {
        const target = expr.value ? inspect(expr.value, scope) : { type: expr.type };
        if (target.type === 'text') {
          expr.elementSize = new TextEncoder().encode(expr.value.value).length + 1;
        } else {
          if (!widths.has(target.type)) unsupported(expr, `sizeof(${target.type})`);
          expr.elementSize = widths.get(target.type);
          expr.arrayName = target.array ? expr.value.name : null;
        }
        info = { type: 'unsigned int' };
        break;
      }
      case 'call': info = checkCall(expr, scope); break;
      case 'member': {
        const target = inspect(expr.target, scope);
        if (target.type === 'Serial' || target.type === 'Servo') fail(expr, `调用 ${expr.name} 时请在名字后加括号 ( )。`);
        unsupported(expr, '访问对象成员');
        break;
      }
    }
    expr.resultType = info.type;
    return info;
  }

  function checkStatement(stmt, scope, func, inLoop) {
    const check = (child, local = scope, loop = inLoop) => checkStatement(child, local, func, loop);
    const numeric = (expr, local = scope) => assertNumeric(expr, inspect(expr, local));
    switch (stmt.kind) {
      case 'block': {
        const inner = new Scope(scope);
        for (const child of stmt.body) check(child, inner);
        break;
      }
      case 'declaration':
        for (const entry of stmt.entries) {
          if (entry.size) {
            if (numeric(entry.size).type === 'float') fail(entry.size, '数组长度需要整数。');
          }
          addBinding(scope, entry);
          if (entry.type === 'Servo' && entry.value) unsupported(entry, '复制 Servo 对象');
          if (entry.array) for (const item of entry.value ?? []) numeric(item);
          else if (entry.value) numeric(entry.value);
        }
        break;
      case 'expression':
        if (inspect(stmt.value, scope).array) unsupported(stmt, '把数组当作单个值使用');
        break;
      case 'if':
        numeric(stmt.test);
        check(stmt.yes, new Scope(scope));
        if (stmt.no) check(stmt.no, new Scope(scope));
        break;
      case 'while':
        numeric(stmt.test);
        check(stmt.body, new Scope(scope), true);
        break;
      case 'for': {
        const inner = new Scope(scope);
        check(stmt.init, inner);
        if (stmt.test) numeric(stmt.test, inner);
        if (stmt.step) inspect(stmt.step, inner);
        check(stmt.body, new Scope(inner), true);
        break;
      }
      case 'return':
        if (!func || (func.type === 'void') === Boolean(stmt.value)) {
          fail(stmt, func?.type === 'void' ? 'void 函数可以写 return;，后面不用带值。' : 'return 后面需要写要交回的值。');
        }
        if (stmt.value) numeric(stmt.value);
        break;
      case 'break':
      case 'continue':
        if (!inLoop) fail(stmt, `${stmt.kind} 请写在循环里面。`);
        break;
    }
  }

  const global = new Scope();
  for (const declaration of program.globals) checkStatement(declaration, global, null, false);
  for (const func of functions.values()) {
    const scope = new Scope(global);
    for (const param of func.params) addBinding(scope, param);
    for (const stmt of func.body.body) checkStatement(stmt, scope, func, false);
  }
  for (const name of ['setup', 'loop']) {
    const func = functions.get(name);
    if (!func) fail(program.end, `程序还缺少 void ${name}() { }。`);
    if (func.type !== 'void' || func.params.length) fail(func, `这里请写 void ${name}()，括号里留空。`);
  }
  return { ...program, functions };
}
