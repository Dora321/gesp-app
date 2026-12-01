/**
 * 把“阻塞式”的 MicroPython 课件代码改写成“协作式”：
 *
 *   while True:                      while await _sim_yield() or (True):
 *       time.sleep(0.5)        →         (await _sim_sleep(0.5))
 *
 * 为什么要改写：MicroPython 的 wasm 版 time.sleep 是同步忙等，Worker 一旦卡在里面就收不到
 * 页面发来的按键 / 光线滑块状态（GitHub Pages 又没法开 SharedArrayBuffer 做同步通道）。
 * 改写后每次 sleep、每个 while 循环的开头都会 `await` 一次，把控制权交回 Worker 的事件循环，
 * 输入消息就能在下一次读取之前到达。
 *
 * 约束：只插入 / 替换行内的记号，**绝不增删换行**——Python 报错行号和学生看到的代码行号一致
 * （第 5 课“AI 错了”要靠行号定位）。
 *
 * 做不到的写法（lambda / 推导式 / 特殊方法里需要等待）会返回清楚的中文错误，不会悄悄跑歪。
 */
import { SUPPORTED_MACHINE_NAMES, UNSUPPORTED_PREFIX } from './pyShim.js';

export const ALLOWED_MODULES = [
  'machine', 'time', 'utime', 'math', 'cmath', 'random', 'urandom', 'gc', 'sys', 'json', 'ujson',
  'struct', 'ustruct', 'collections', 'array', 'micropython', 'binascii', 'errno', 'io', 'heapq',
  // 课件里的外设驱动：仿真器内置等价模块（见 pyModules.js）
  'framebuf', 'ssd1306', 'dht', 'neopixel',
];
// 真 MicroPython 里有、但仿真器没做的库：import 时就给“暂不支持”。不在两张表里的名字（比如 AI 瞎猜的
// oled_display）放行，让它在运行时报真正的 ImportError: no module named ...，行号和真板子一样。
export const KNOWN_UNSUPPORTED_MODULES = [
  'network', 'urequests', 'requests', 'socket', 'usocket', 'ssl', 'ussl', 'bluetooth', 'espnow', 'esp', 'esp32',
  'uasyncio', 'asyncio', '_thread', 'onewire', 'ds18x20', 'ntptime', 'webrepl', 'umqtt', 'urllib', 'select',
  'uselect', 'os', 'uos', 'vfs', 'uio', 'ure', 're', 'hashlib', 'uhashlib', 'cryptolib', 'lcd160cr', 'btree',
  'deflate', 'uctypes', 'usb', 'rp2', 'pyb', 'i2s',
];
const moduleProblem = (module, line) => `${UNSUPPORTED_PREFIX} ${module}（第 ${line} 行）：这个库在浏览器仿真里没有，请用真开发板试`;

const SLEEP_FUNCS = { sleep: '_sim_sleep', sleep_ms: '_sim_sleep_ms', sleep_us: '_sim_sleep_us' };
const TIME_MODULES = ['time', 'utime'];
const STRING_PREFIXES = new Set(['r', 'b', 'u', 'f', 'br', 'rb', 'fr', 'rf']);
const OPENERS = { '(': ')', '[': ']', '{': '}' };
const CLOSERS = new Set([')', ']', '}']);

const isNameStart = (ch) => /[A-Za-z_]/.test(ch) || ch.charCodeAt(0) > 127;
const isNameChar = (ch) => /[A-Za-z0-9_]/.test(ch) || ch.charCodeAt(0) > 127;

/** 把源码切成“逻辑行”（括号内的换行不算行尾），每行带缩进和记号表。字符串 / 注释整体跳过。 */
export function lex(source) {
  const lines = [];
  const length = source.length;
  let tokens = [];
  let depth = 0;
  let line = 1;
  let i = 0;
  let indent = 0;
  let startLine = 1;
  let atStart = true;
  const flush = () => {
    if (tokens.length) lines.push({ tokens, indent, line: startLine });
    tokens = [];
  };
  const push = (type, value, start, end, tokenLine) => tokens.push({ type, value, start, end, line: tokenLine });

  while (i < length) {
    if (atStart && depth === 0) {
      let column = 0;
      let j = i;
      while (j < length && (source[j] === ' ' || source[j] === '\t' || source[j] === '\f' || source[j] === '\r')) {
        if (source[j] === '\t') column = (Math.floor(column / 8) + 1) * 8;
        else if (source[j] === ' ') column += 1;
        j += 1;
      }
      if (j >= length) break;
      if (source[j] === '\n') { line += 1; i = j + 1; continue; }
      if (source[j] === '#') { while (j < length && source[j] !== '\n') j += 1; i = j; continue; }
      indent = column;
      startLine = line;
      atStart = false;
      i = j;
      continue;
    }
    const ch = source[i];
    if (ch === '\n') {
      line += 1;
      i += 1;
      if (depth === 0) { flush(); atStart = true; }
      continue;
    }
    if (ch === ' ' || ch === '\t' || ch === '\r' || ch === '\f') { i += 1; continue; }
    if (ch === '\\' && (source[i + 1] === '\n' || (source[i + 1] === '\r' && source[i + 2] === '\n'))) {
      i += source[i + 1] === '\n' ? 2 : 3;
      line += 1;
      continue;
    }
    if (ch === '#') { while (i < length && source[i] !== '\n') i += 1; continue; }

    let name = null;
    let nameEnd = i;
    if (isNameStart(ch)) {
      nameEnd = i + 1;
      while (nameEnd < length && isNameChar(source[nameEnd])) nameEnd += 1;
      name = source.slice(i, nameEnd);
    }
    const quoteAt = name !== null ? (STRING_PREFIXES.has(name.toLowerCase()) ? nameEnd : -1) : i;
    if (quoteAt >= 0 && (source[quoteAt] === '"' || source[quoteAt] === "'")) {
      const quote = source[quoteAt];
      const triple = source.startsWith(quote.repeat(3), quoteAt);
      const tokenLine = line;
      let j = quoteAt + (triple ? 3 : 1);
      for (; j < length; j += 1) {
        if (source[j] === '\\') { if (source[j + 1] === '\n') line += 1; j += 1; continue; }
        if (source[j] === '\n') {
          if (!triple) break;
          line += 1;
          continue;
        }
        if (triple ? source.startsWith(quote.repeat(3), j) : source[j] === quote) { j += triple ? 3 : 1; break; }
      }
      push('str', source.slice(i, j), i, j, tokenLine);
      i = j;
      continue;
    }
    if (name !== null) {
      push('name', name, i, nameEnd, line);
      i = nameEnd;
      continue;
    }
    if (/[0-9]/.test(ch) || (ch === '.' && /[0-9]/.test(source[i + 1] || ''))) {
      let j = i + 1;
      while (j < length && (/[0-9A-Za-z_.]/.test(source[j]) || ((source[j] === '+' || source[j] === '-') && /[eE]/.test(source[j - 1])))) j += 1;
      push('num', source.slice(i, j), i, j, line);
      i = j;
      continue;
    }
    if (ch === ':' && source[i + 1] === '=') { push('op', ':=', i, i + 2, line); i += 2; continue; }
    if (OPENERS[ch]) depth += 1;
    else if (CLOSERS.has(ch)) depth = Math.max(0, depth - 1);
    push('op', ch, i, i + 1, line);
    i += 1;
  }
  flush();
  return lines;
}

/** 每个括号记号 → 配对括号的下标；同时给出 depth（记号所在的括号深度）。 */
function bracketInfo(tokens) {
  const match = new Map();
  const depthAt = new Array(tokens.length).fill(0);
  const open = [];
  tokens.forEach((token, index) => {
    depthAt[index] = open.length;
    if (token.type !== 'op') return;
    if (OPENERS[token.value]) open.push(index);
    else if (CLOSERS.has(token.value) && open.length) {
      const from = open.pop();
      match.set(from, index);
      match.set(index, from);
      depthAt[index] = open.length;
    }
  });
  return { match, depthAt };
}

const isOp = (token, value) => token && token.type === 'op' && token.value === value;
const isName = (token, value) => token && token.type === 'name' && (value === undefined || token.value === value);

function headerColon(tokens, depthAt, from) {
  for (let i = from; i < tokens.length; i += 1) {
    if (depthAt[i] === 0 && isOp(tokens[i], ':')) return i;
  }
  return -1;
}

/** 某个记号是否落在列表 / 生成式推导的括号里（元素表达式在 for 前面，所以要看整个括号）。 */
function insideComprehension(tokens, depthAt, match, index) {
  for (let open = index - 1; open >= 0; open -= 1) {
    if (!(tokens[open].type === 'op' && OPENERS[tokens[open].value]) || !(match.get(open) > index)) continue;
    const close = match.get(open);
    for (let k = open + 1; k < close; k += 1) {
      if (isName(tokens[k], 'for') && depthAt[k] === depthAt[open] + 1) return true;
    }
  }
  return false;
}

/** 读 `a.b.c`（from 后面还可能有前导的点），遇到 as / import / 逗号停下；返回下一个记号的下标。 */
function readDotted(tokens, from, parts) {
  let i = from;
  while (isOp(tokens[i], '.')) { parts.push('.'); i += 1; }
  if (isName(tokens[i]) && tokens[i].value !== 'import') {
    parts.push(tokens[i].value);
    i += 1;
    while (isOp(tokens[i], '.') && isName(tokens[i + 1])) { parts.push('.', tokens[i + 1].value); i += 2; }
  }
  return i;
}

function parseImports(lines, errors) {
  const timeModules = new Set(); // 只有真正 import 了 time，time.sleep 才会被改写；没 import 就让它报 NameError
  const sleepNames = new Map();
  for (const { tokens, line } of lines) {
    const first = tokens[0];
    if (isName(first, 'import')) {
      let i = 1;
      while (i < tokens.length) {
        const parts = [];
        i = readDotted(tokens, i, parts);
        const module = parts.join('');
        const root = module.split('.')[0];
        let alias = root;
        if (isName(tokens[i], 'as') && isName(tokens[i + 1])) { alias = tokens[i + 1].value; i += 2; }
        if (root && KNOWN_UNSUPPORTED_MODULES.includes(root)) errors.push({ line, message: moduleProblem(module, line) });
        else if (TIME_MODULES.includes(root) && !module.includes('.')) timeModules.add(alias);
        if (isOp(tokens[i], ',')) i += 1;
        else break;
      }
    } else if (isName(first, 'from')) {
      let i = 1;
      const parts = [];
      i = readDotted(tokens, i, parts);
      const module = parts.join('');
      const root = module.split('.')[0];
      if (!isName(tokens[i], 'import')) continue;
      if (!root) { errors.push({ line, message: `${UNSUPPORTED_PREFIX} 相对导入（第 ${line} 行）` }); continue; }
      if (KNOWN_UNSUPPORTED_MODULES.includes(root)) {
        errors.push({ line, message: moduleProblem(module, line) });
        continue;
      }
      if (!ALLOWED_MODULES.includes(root)) continue; // 瞎猜的库名：留给运行时的 ImportError
      for (i += 1; i < tokens.length; i += 1) {
        const token = tokens[i];
        if (isOp(token, '*')) {
          if (TIME_MODULES.includes(root)) for (const func of Object.keys(SLEEP_FUNCS)) sleepNames.set(func, func);
          continue;
        }
        if (!isName(token) || token.value === 'as') continue;
        const imported = token.value;
        let alias = imported;
        if (isName(tokens[i + 1], 'as') && isName(tokens[i + 2])) { alias = tokens[i + 2].value; i += 2; }
        if (root === 'machine' && !SUPPORTED_MACHINE_NAMES.includes(imported)) {
          errors.push({ line, message: `${UNSUPPORTED_PREFIX} machine.${imported}（第 ${line} 行）：仿真器目前只做了 ${SUPPORTED_MACHINE_NAMES.join(' / ')}` });
        }
        if (TIME_MODULES.includes(root) && SLEEP_FUNCS[imported]) sleepNames.set(alias, imported);
      }
    }
  }
  return { timeModules, sleepNames };
}

/**
 * @returns {{ code: string, errors: {line:number,message:string}[], changed: boolean }}
 *   errors 非空时不应运行（code 仍是原样返回）。
 */
export function transformForSim(source) {
  const errors = [];
  const lines = lex(source);
  const { timeModules, sleepNames } = parseImports(lines, errors);

  // ---- 第一遍：缩进栈，找出每个 def / class、每个记号属于哪个函数
  const stack = [];
  const defs = new Map(); // key -> { key, name, cls, line, tokenStart, hasAsyncKw, isGen }
  const classNames = new Set();
  for (const info of lines) {
    while (stack.length && info.indent <= stack[stack.length - 1].indent) stack.pop();
    info.stackSnapshot = stack.slice();
    const { tokens } = info;
    const defIndex = isName(tokens[0], 'def') ? 0 : (isName(tokens[0], 'async') && isName(tokens[1], 'def') ? 1 : -1);
    if (isName(tokens[0], 'class') && isName(tokens[1])) {
      classNames.add(tokens[1].value);
      stack.push({ indent: info.indent, kind: 'class', name: tokens[1].value });
    }
    if (defIndex >= 0 && isName(tokens[defIndex + 1])) {
      const name = tokens[defIndex + 1].value;
      const parent = stack[stack.length - 1];
      const cls = parent && parent.kind === 'class' ? parent.name : null;
      const key = cls ? `${cls}.${name}` : name;
      const entry = { key, name, cls, line: info.line, defToken: tokens[defIndex], hasAsyncKw: defIndex === 1, isGen: false, kind: 'def' };
      if (!defs.has(key)) defs.set(key, entry);
      info.header = entry;
      stack.push({ indent: info.indent, kind: 'def', name, key, cls, entry });
    }
  }

  // ---- 第二遍：收集等待点 / 调用点
  const varClass = new Map();
  for (const { tokens } of lines) {
    if (tokens.length > 3 && isName(tokens[0]) && isOp(tokens[1], '=') && isName(tokens[2]) && classNames.has(tokens[2].value) && isOp(tokens[3], '(')) {
      varClass.set(tokens[0].value, tokens[2].value);
    }
  }
  // Timer 的回调：callback=名字。回调要又快又短，里面不能 sleep；它里面的 while 也不加让出点。
  const callbackNames = new Map(); // 名字 -> 出现 callback= 的行号
  for (const { tokens } of lines) {
    tokens.forEach((token, index) => {
      if (isName(token, 'callback') && isOp(tokens[index + 1], '=') && isName(tokens[index + 2]) && !callbackNames.has(tokens[index + 2].value)) {
        callbackNames.set(tokens[index + 2].value, tokens[index + 2].line);
      }
    });
  }
  const innermost = (list, kind) => { for (let k = list.length - 1; k >= 0; k -= 1) if (list[k].kind === kind) return list[k]; return null; };

  const sites = [];
  for (const info of lines) {
    const { tokens } = info;
    const { match, depthAt } = bracketInfo(tokens);
    const header = info.header || null;
    const colon = header ? headerColon(tokens, depthAt, 0) : -1;
    const ownerOf = (index) => {
      if (header && colon >= 0 && index > colon) return { def: header, classBody: false };
      const top = info.stackSnapshot[info.stackSnapshot.length - 1];
      const def = innermost(info.stackSnapshot, 'def');
      return { def: def ? def.entry : null, classBody: Boolean(top && top.kind === 'class' && !def) };
    };
    const enclosingClass = (owner) => (owner.def ? owner.def.cls : null);

    tokens.forEach((token, index) => {
      if (isName(token, 'yield')) { const owner = ownerOf(index); if (owner.def) owner.def.isGen = true; }
      if (index === 0 && isName(token, 'while')) {
        const whileColon = headerColon(tokens, depthAt, 1);
        const hasLambda = tokens.slice(1, whileColon).some((t) => isName(t, 'lambda'));
        if (whileColon > 1 && !hasLambda) sites.push({ type: 'while', info, index, colon: whileColon, owner: ownerOf(index) });
        return;
      }
      if (!isName(token) || !isOp(tokens[index + 1], '(') || !match.has(index + 1)) return;
      const previous = tokens[index - 1];
      if (isName(previous, 'def') || isName(previous, 'class')) return;
      const owner = ownerOf(index);
      const closeIndex = match.get(index + 1);

      // time.sleep(...) / sleep(...)
      let chainStart = -1;
      let sleepKind = null;
      if (isOp(previous, '.') && isName(tokens[index - 2]) && timeModules.has(tokens[index - 2].value) && !isOp(tokens[index - 3], '.') && SLEEP_FUNCS[token.value]) {
        chainStart = index - 2;
        sleepKind = token.value;
      } else if (!isOp(previous, '.') && sleepNames.has(token.value)) {
        chainStart = index;
        sleepKind = sleepNames.get(token.value);
      }
      if (sleepKind) {
        sites.push({ type: 'sleep', info, index, chainStart, close: closeIndex, funcName: SLEEP_FUNCS[sleepKind], owner, tokens, depthAt, match });
        return;
      }

      // 调用用户自己定义的函数 / 方法
      let key = null;
      let start = index;
      if (!isOp(previous, '.')) {
        key = token.value;
      } else if (isName(tokens[index - 2]) && !isOp(tokens[index - 3], '.')) {
        const receiver = tokens[index - 2].value;
        const cls = receiver === 'self' ? enclosingClass(owner) : varClass.get(receiver);
        if (cls) { key = `${cls}.${token.value}`; start = index - 2; }
      }
      if (key && defs.has(key)) sites.push({ type: 'call', info, index, chainStart: start, close: closeIndex, key, owner, tokens, depthAt, match });
    });
  }

  // ---- 不动点：哪些函数需要变成 async def
  const asyncKeys = new Set();
  const markOwner = (site) => { if (site.owner.def && !asyncKeys.has(site.owner.def.key)) { asyncKeys.add(site.owner.def.key); return true; } return false; };
  const dunder = (entry) => /^__.*__$/.test(entry.name);
  // while 在特殊方法 / 生成器里不加让出点（硬停止靠 Worker.terminate），也就不连累函数变 async。
  const isCallback = (def) => Boolean(def) && !def.cls && callbackNames.has(def.name);
  const yieldable = (site) => !site.owner.classBody && (!site.owner.def || (!dunder(site.owner.def) && !site.owner.def.isGen && !isCallback(site.owner.def)));
  for (const site of sites) if ((site.type === 'sleep' || (site.type === 'while' && yieldable(site)))) markOwner(site);
  for (let changed = true; changed;) {
    changed = false;
    for (const site of sites) if (site.type === 'call' && asyncKeys.has(site.key) && markOwner(site)) changed = true;
  }

  // ---- 生成改写
  const edits = [];
  for (const key of asyncKeys) {
    const entry = defs.get(key);
    if (isCallback(entry)) {
      const useLine = callbackNames.get(entry.name);
      errors.push({ line: useLine, message: `${UNSUPPORTED_PREFIX}在 Timer 的回调函数 ${entry.name} 里 sleep（第 ${useLine} 行）：回调要又快又短，等待请放到主循环里；定时的事交给 Timer 的 period` });
      continue;
    }
    if (entry.hasAsyncKw) continue;
    if (dunder(entry) || entry.isGen) {
      errors.push({ line: entry.line, message: `${UNSUPPORTED_PREFIX}在 ${entry.name} 这类${entry.isGen ? '生成器（带 yield）' : '特殊方法'}里 sleep（第 ${entry.line} 行）：请把等待放到普通函数里` });
      continue;
    }
    edits.push({ start: entry.defToken.start, end: entry.defToken.start, text: 'async ' });
  }
  for (const site of sites) {
    const { tokens: siteTokens } = site;
    if (site.type === 'while') {
      if (!yieldable(site)) continue;
      const { tokens } = site.info;
      edits.push({ start: tokens[site.index].end, end: tokens[site.index].end, text: ' await _sim_yield() or (' });
      edits.push({ start: tokens[site.colon].start, end: tokens[site.colon].start, text: ')' });
      continue;
    }
    if (site.type === 'call' && !asyncKeys.has(site.key)) continue;
    const startToken = siteTokens[site.chainStart];
    const labelLine = siteTokens[site.index].line;
    const what = site.type === 'sleep' ? 'sleep' : '调用会等待的函数';
    if (site.owner.classBody) { errors.push({ line: labelLine, message: `${UNSUPPORTED_PREFIX}在 class 的直接代码里${what}（第 ${labelLine} 行）：请放进方法里` }); continue; }
    if (siteTokens.slice(0, site.chainStart).some((t) => isName(t, 'lambda'))) { errors.push({ line: labelLine, message: `${UNSUPPORTED_PREFIX}在 lambda 里${what}（第 ${labelLine} 行）：请改成普通的 def 函数` }); continue; }
    if (insideComprehension(siteTokens, site.depthAt, site.match, site.chainStart)) { errors.push({ line: labelLine, message: `${UNSUPPORTED_PREFIX}在列表推导式 / 生成式里${what}（第 ${labelLine} 行）：请改成普通的 for 循环` }); continue; }
    if (site.owner.def && (dunder(site.owner.def) || site.owner.def.isGen)) continue; // 已在上面报过
    const closeToken = siteTokens[site.close];
    if (site.type === 'sleep') {
      edits.push({ start: startToken.start, end: siteTokens[site.index + 1].start, text: `(await ${site.funcName}` });
    } else {
      edits.push({ start: startToken.start, end: startToken.start, text: '(await ' });
    }
    edits.push({ start: closeToken.end, end: closeToken.end, text: ')' });
  }

  if (errors.length) {
    errors.sort((a, b) => a.line - b.line);
    return { code: source, errors, changed: false };
  }
  // 从后往前套用，位置不会错位；同一位置保持生成顺序。
  const ordered = edits.map((edit, order) => ({ ...edit, order })).sort((a, b) => (b.start - a.start) || (b.order - a.order));
  let code = source;
  for (const edit of ordered) code = code.slice(0, edit.start) + edit.text + code.slice(edit.end);
  return { code, errors: [], changed: edits.length > 0 };
}
