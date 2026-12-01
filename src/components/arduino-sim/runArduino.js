import { compileArduino } from './compileArduino.js';
import { fail } from './diagnostics.js';
import { convert, truthy } from './unoTypes.js';
import { createUno, unoConstants } from './unoHardware.js';

const RETURN = Symbol('return');
const BREAK = Symbol('break');
const CONTINUE = Symbol('continue');
const pause = () => new Promise((resolve) => setTimeout(resolve, 0));

class Scope {
  values = new Map();

  constructor(parent = null) {
    this.parent = parent;
  }

  lookup(name) {
    return this.values.get(name) ?? this.parent?.lookup(name);
  }
}

function calculate(at, op, left, right, type) {
  const a = convert(left, type);
  // 移位的右操作数自行提升，无需换成左操作数的类型。
  const b = ['<<', '>>'].includes(op) ? right : convert(right, type);
  if ((op === '/' || op === '%') && b === 0 && type !== 'float') fail(at, '整数不能除以 0。');
  switch (op) {
    case '+': return a + b;
    case '-': return a - b;
    case '*': return type === 'float' ? a * b : Math.imul(a, b);
    case '/': return type === 'float' ? a / b : Math.trunc(a / b);
    case '%': return a % b;
    case '==': return a === b;
    case '!=': return a !== b;
    case '<': return a < b;
    case '<=': return a <= b;
    case '>': return a > b;
    case '>=': return a >= b;
    case '|': return a | b;
    case '&': return a & b;
    case '^': return a ^ b;
    case '<<': return a << b;
    case '>>': return type.startsWith('unsigned') ? a >>> b : a >> b;
  }
}

export async function runArduino(code, { uno = createUno(), loops = Infinity, maxVirtualSteps = 100000 } = {}) {
  const program = compileArduino(code);
  const globals = new Scope();
  let steps = 0;
  let depth = 0;

  function checkpoint(at) {
    steps++;
    if (uno.clock.virtual) {
      if (steps > maxVirtualSteps) fail(at, '程序执行了太多步，请检查循环何时结束。');
      return null;
    }
    if (steps % 128 === 0) return pause().then(() => uno.tick());
    return null;
  }

  async function reference(expr, scope) {
    if (expr.kind === 'name') return scope.lookup(expr.name);
    const array = scope.lookup(expr.target.name).value;
    const index = await evaluate(expr.index, scope);
    if (index < 0 || index >= array.length) fail(expr, `数组下标 ${index} 超出范围，请用 0～${array.length - 1}。`);
    return {
      get value() { return array[index]; },
      set value(value) { array[index] = value; },
    };
  }

  async function increment(expr, scope) {
    const ref = await reference(expr.value, scope);
    const old = ref.value;
    ref.value = convert(old + (expr.op === '++' ? 1 : -1), expr.resultType);
    return expr.kind === 'postfix' ? old : ref.value;
  }

  async function invoke(func, args, at = func) {
    const local = new Scope(globals);
    func.params.forEach((param, index) => local.values.set(param.name, { value: convert(args[index].value, param.type) }));
    if (++depth > 128) fail(at, '函数调用嵌套太多层，请检查函数何时停止调用自身。');
    try {
      const result = await executeBlock(func.body, local);
      if (func.type === 'void') return undefined;
      if (result?.signal !== RETURN) fail(func, `${func.name}() 需要用 return 交回一个值。`);
      return convert(result.value, func.type);
    } finally {
      depth--;
    }
  }

  async function evaluate(expr, scope) {
    let result;
    switch (expr.kind) {
      case 'literal': return expr.value;
      case 'name': return scope.lookup(expr.name)?.value ?? unoConstants.get(expr.name);
      case 'index': return (await reference(expr, scope)).value;
      case 'sizeof':
        return convert(expr.elementSize * (expr.arrayName ? scope.lookup(expr.arrayName).value.length : 1), 'unsigned int');
      case 'cast': result = await evaluate(expr.value, scope); break;
      case 'call': {
        const args = [];
        for (const arg of expr.args) args.push({ value: await evaluate(arg, scope), type: arg.resultType });
        const func = program.functions.get(expr.functionName);
        if (func) result = await invoke(func, args, expr);
        else {
          const receiver = expr.receiver ? await evaluate(expr.receiver, scope) : null;
          result = await uno.call(expr, expr.functionName, args, receiver);
        }
        break;
      }
      case 'choice': {
        const branch = truthy(await evaluate(expr.test, scope)) ? expr.yes : expr.no;
        result = await evaluate(branch, scope);
        break;
      }
      case 'assignment': {
        const right = await evaluate(expr.right, scope);
        const ref = await reference(expr.left, scope);
        result = expr.op === '=' ? right : calculate(expr, expr.op.slice(0, -1), ref.value, right, expr.operandType);
        ref.value = convert(result, expr.resultType);
        return ref.value;
      }
      case 'binary': {
        const left = await evaluate(expr.left, scope);
        if (expr.op === '&&') return Number(truthy(left) && truthy(await evaluate(expr.right, scope)));
        if (expr.op === '||') return Number(truthy(left) || truthy(await evaluate(expr.right, scope)));
        result = calculate(expr, expr.op, left, await evaluate(expr.right, scope), expr.operandType);
        break;
      }
      case 'postfix': return increment(expr, scope);
      case 'prefix': {
        if (expr.op === '++' || expr.op === '--') return increment(expr, scope);
        const value = await evaluate(expr.value, scope);
        switch (expr.op) {
          case '+': result = value; break;
          case '-': result = -value; break;
          case '!': result = !truthy(value); break;
          case '~': result = ~value; break;
        }
        break;
      }
    }
    return convert(result, expr.resultType);
  }

  async function declare(entry, scope) {
    let value = 0;
    if (entry.array) {
      const length = entry.size ? await evaluate(entry.size, scope) : entry.value.length;
      if (length <= 0 || length > 2048) fail(entry, '数组长度请用 1～2048，小心 UNO 的内存有限。');
      if (entry.value?.length > length) fail(entry, '初始值比数组能装下的元素多。');
      value = Array(length).fill(0);
    } else if (entry.type === 'Servo') {
      value = { pin: null, angle: 90 };
    }
    const binding = { value };
    scope.values.set(entry.name, binding);
    if (entry.array) {
      for (const [index, item] of (entry.value ?? []).entries()) {
        value[index] = convert(await evaluate(item, scope), entry.type);
      }
    } else if (entry.value) {
      binding.value = convert(await evaluate(entry.value, scope), entry.type);
    }
  }

  async function executeBlock(block, scope) {
    for (const stmt of block.body) {
      const signal = await execute(stmt, scope);
      if (signal) return signal;
    }
  }

  async function executeLoop(stmt, scope) {
    if (stmt.init) await execute(stmt.init, scope);
    while (!stmt.test || truthy(await evaluate(stmt.test, scope))) {
      const pending = checkpoint(stmt);
      if (pending) await pending;
      const result = await execute(stmt.body, new Scope(scope));
      if (result?.signal === RETURN) return result;
      if (result?.signal === BREAK) break;
      if (stmt.step) await evaluate(stmt.step, scope);
    }
  }

  async function execute(stmt, scope) {
    const pending = checkpoint(stmt);
    if (pending) await pending;
    switch (stmt.kind) {
      case 'block': return executeBlock(stmt, new Scope(scope));
      case 'declaration':
        for (const entry of stmt.entries) await declare(entry, scope);
        break;
      case 'expression': await evaluate(stmt.value, scope); break;
      case 'return': return { signal: RETURN, value: stmt.value ? await evaluate(stmt.value, scope) : undefined };
      case 'break': return { signal: BREAK };
      case 'continue': return { signal: CONTINUE };
      case 'if': {
        const branch = truthy(await evaluate(stmt.test, scope)) ? stmt.yes : stmt.no;
        if (branch) return execute(branch, new Scope(scope));
        break;
      }
      case 'while':
      case 'for': return executeLoop(stmt, new Scope(scope));
    }
  }

  for (const declaration of program.globals) await execute(declaration, globals);
  await invoke(program.functions.get('setup'), []);
  const loop = program.functions.get('loop');
  for (let turn = 0; turn < loops; turn++) {
    const pending = checkpoint(loop);
    if (pending) await pending;
    await invoke(loop, []);
  }
  return uno.state;
}
