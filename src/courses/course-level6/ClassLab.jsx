import { useState } from 'react';
import { buttonClass, InputField, InputHint, LabPage, LabPanel, SelectField, TracePlayer, ValueCells } from '../course-level5/LabUI';
import { isIntegerInRange } from '../course-level5/labUtils';

function lifecycleSteps(initialAge, virtual) {
  return [
    { message: '准备创建局部对象 dog。离开作用域时会自动析构。', line: '{' },
    { stage: '构造基类 Animal', message: '先构造基类子对象，用初始化列表设置私有成员 age。', line: 'Animal(int a) : age(a) {}' },
    { stage: '构造 Dog 完成', age: initialAge, message: '基类先构造完毕，再执行派生类 Dog 的构造函数体。', line: 'Dog(int a) : Animal(a) {}' },
    { stage: 'Dog 存活', age: initialAge, message: 'age 是 Animal 的私有成员，外部直接访问会编译失败。公开的 getAge() 可以读取它。', line: 'int age = dog.getAge();' },
    { stage: 'Dog 存活', age: initialAge + 1, message: '调用公开的 birthday()，由成员函数修改私有成员。', line: 'dog.birthday();' },
    { stage: 'Dog 存活', age: initialAge + 1, message: '基类引用 ref 绑定现有的 Dog 对象，派生类部分仍在。', line: 'const Animal& ref = dog;' },
    { stage: 'Dog 存活', age: initialAge + 1, result: virtual ? 'Dog::speak()' : 'Animal::type()',
      message: virtual ? 'speak() 是虚函数，通过基类引用调用时按实际对象类型选择 Dog 的版本。' : 'type() 是普通函数。ref 的静态类型为 Animal，因此调用 Animal 的版本。',
      line: virtual ? 'ref.speak();' : 'ref.type();' },
    { stage: '析构 Dog', message: '离开作用域，先执行派生类 Dog 的析构函数。', line: '~Dog() override = default;' },
    { stage: '析构 Animal', message: '随后析构基类 Animal，对象销毁。', line: 'virtual ~Animal() = default;' },
  ];
}

function LifecycleExperiment({ showCode }) {
  const [age, setAge] = useState('3');
  const [method, setMethod] = useState('virtual');
  return (
    <LabPanel title="类的封装、继承与多态" description="Dog 公有继承 Animal。用基类引用调用方法，比较虚函数 speak() 和普通函数 type() 的绑定方式。">
      <div className="grid gap-3 sm:grid-cols-2">
        <InputField label="构造参数 age（0～99）" integer min={0} max={99} value={age} onChange={event => setAge(event.target.value)} />
        <SelectField label="基类引用调用的方法" value={method} options={[['virtual', '虚函数 speak()'], ['plain', '普通函数 type()']]} onChange={event => setMethod(event.target.value)} />
      </div>
      {isIntegerInRange(age, 0, 99) ? (
        <TracePlayer key={`${age}:${method}`} steps={lifecycleSteps(Number(age), method === 'virtual')} showCode={showCode}>
          {({ stage, age: observedAge, result }) => (
            <dl className="grid gap-2 sm:grid-cols-3">
              <div className="rounded-lg bg-slate-50 p-3"><dt className="text-xs text-slate-600">对象状态</dt><dd className="mt-1 text-sm font-semibold">{stage ?? '尚未构造'}</dd></div>
              <div className="rounded-lg bg-slate-50 p-3"><dt className="text-xs text-slate-600">公开接口 getAge()</dt><dd className="mt-1 font-mono text-sm">{observedAge ?? '—'}</dd></div>
              <div className="rounded-lg bg-slate-50 p-3"><dt className="text-xs text-slate-600">调用结果</dt><dd className="mt-1 font-mono text-sm">{result ?? '—'}</dd></div>
            </dl>
          )}
        </TracePlayer>
      ) : <InputHint>请输入 0 到 99 之间的整数。</InputHint>}
    </LabPanel>
  );
}

const closingPairs = { ')': '(', ']': '[', '}': '{' };

function bracketSteps(input) {
  const stack = [];
  const steps = [{ stack: [], message: '扫描每个括号，栈初始为空。', line: 'stack<char> stk;' }];
  for (const [index, char] of [...input].entries()) {
    if ('([{'.includes(char)) {
      stack.push(char);
      steps.push({ stack: [...stack], index, message: `遇到左括号 ${char}，压入栈顶。`, line: 'stk.push(c);' });
    } else if (stack.at(-1) !== closingPairs[char]) {
      steps.push({ stack: [...stack], index, valid: false, message: `右括号 ${char} 与栈顶 ${stack.at(-1) ?? '（空栈）'} 无法配对。`, line: 'if (stk.empty() || stk.top() != match(c)) return false;' });
      return steps;
    } else {
      stack.pop();
      steps.push({ stack: [...stack], index, message: `${char} 与栈顶左括号配对，弹出栈顶。`, line: 'stk.pop();' });
    }
  }
  const valid = stack.length === 0;
  steps.push({ stack, valid, message: valid ? '扫描结束且栈为空，所有括号配对成功。' : '扫描结束，栈中还有未配对的左括号。', line: 'return stk.empty();' });
  return steps;
}

const operations = {
  '+': (left, right) => left + right,
  '-': (left, right) => left - right,
  '*': (left, right) => left * right,
  '/': (left, right) => Math.trunc(left / right),
};

function isOperand(token) {
  return /^-?\d{1,2}$/.test(token);
}

function postfixSteps(tokens) {
  const stack = [];
  const steps = [];

  function record(message, line, index) {
    steps.push({ stack: [...stack], message, line, index });
  }

  record('从左到右处理每个记号，数字直接入栈。', 'stack<long long> stk;');
  for (const [index, token] of tokens.entries()) {
    if (isOperand(token)) {
      stack.push(Number(token));
      record(`${token} 是操作数，压入栈顶。`, 'stk.push(stoll(token));', index);
    } else {
      if (stack.length < 2) {
        record(`运算符 ${token} 需要两个操作数，当前栈中的数字不足。`, 'if (stk.size() < 2) return false;', index);
        return steps;
      }
      const right = stack.pop();
      const left = stack.pop();
      record(`先弹出右操作数 ${right}，再弹出左操作数 ${left}。`, 'long long rhs = stk.top(); stk.pop(); long long lhs = stk.top(); stk.pop();', index);
      if (token === '/' && right === 0) {
        record('除数为 0，求值终止。', 'if (op == \'/\' && rhs == 0) return false;', index);
        return steps;
      }
      const value = operations[token](left, right);
      stack.push(value);
      record(`计算 ${left} ${token} ${right} = ${value}，把结果压回栈。`, 'stk.push(eval(lhs, op, rhs));', index);
    }
  }
  record(stack.length === 1 ? `栈中只剩一个数，结果为 ${stack[0]}。` : '扫描结束后栈中应只剩一个结果，请检查是否缺少运算符。', 'if (stk.size() != 1) return false;');
  return steps;
}

function StackExperiment({ showCode }) {
  const [mode, setMode] = useState('brackets');
  const [brackets, setBrackets] = useState('([{}])');
  const [postfix, setPostfix] = useState('8 3 - 2 *');
  const isBracket = mode === 'brackets';
  const tokens = isBracket ? [...brackets] : postfix.trim().split(/\s+/);
  const valid = isBracket ? /^[()[\]{}]*$/.test(brackets) : tokens.length <= 12 &&
    tokens.every(token => isOperand(token) || Object.hasOwn(operations, token));

  return (
    <LabPanel title="栈：括号匹配与后缀表达式" description={isBracket ? '遇到左括号入栈，遇到右括号检查最近一个尚未匹配的左括号。' : '先弹出的数字是右操作数。整数除法向 0 截断，可以用减法或除法观察顺序。'}>
      <SelectField label="栈的用途" value={mode} options={[['brackets', '括号匹配'], ['postfix', '后缀表达式']]} onChange={event => setMode(event.target.value)} />
      <InputField label={isBracket ? '括号序列（最多 24 个）' : '后缀表达式（记号用空格分隔，最多 12 个记号）'} maxLength={isBracket ? 24 : 48}
        value={isBracket ? brackets : postfix} onChange={event => (isBracket ? setBrackets : setPostfix)(event.target.value)} />
      {valid ? (
        <TracePlayer key={`${mode}:${tokens.join(' ')}`} steps={isBracket ? bracketSteps(brackets) : postfixSteps(tokens)} showCode={showCode}>
          {({ stack, index }) => (
            <div className="space-y-2">
              <ValueCells label="输入记号" values={tokens} active={[index]} />
              <ValueCells label="栈（右端为栈顶）" values={stack} active={[stack.length - 1]} />
            </div>
          )}
        </TracePlayer>
      ) : <InputHint>{isBracket ? '请输入半角圆括号、方括号或花括号。' : '只使用 -99 到 99 的整数，以及 +、-、*、/，每个记号间使用空格。'}</InputHint>}
    </LabPanel>
  );
}

const queueSize = 4;
const initialQueue = {
  slots: Array(queueSize).fill(null), head: 0, tail: 0, size: 0,
  line: 'int head = 0, tail = 0, size = 0;',
  message: '当前队列为空。head 指向队首，tail 指向下次写入位置。',
};

function queueAction(state, action, value) {
  const { head, tail, size, slots } = state;
  if (action === 'push') {
    if (size === slots.length) return { ...state, line: 'if (size == N) return false;', message: '队列已满。head 与 tail 重合，用 size == N 判满。' };
    const nextTail = (tail + 1) % slots.length;
    const nextSlots = [...slots];
    nextSlots[tail] = value;
    return {
      slots: nextSlots, head, tail: nextTail, size: size + 1,
      line: 'data[tail] = value; tail = (tail + 1) % N; ++size;',
      message: `写入槽位 ${tail}，tail 移至 ${nextTail}${nextTail === 0 ? '（绕回数组起点）' : ''}。`,
    };
  }
  if (size === 0) return { ...state, line: 'if (size == 0) return false;', message: '队列为空。没有可出队的元素。' };
  const nextHead = (head + 1) % slots.length;
  const nextSlots = [...slots];
  nextSlots[head] = null;
  return {
    slots: nextSlots, head: nextHead, tail, size: size - 1,
    line: 'value = data[head]; head = (head + 1) % N; --size;',
    message: `从槽位 ${head} 取出 ${slots[head]}，head 移至 ${nextHead}${nextHead === 0 ? '（绕回数组起点）' : ''}。`,
  };
}

function QueueExperiment({ showCode }) {
  const [queue, setQueue] = useState(initialQueue);
  const [value, setValue] = useState('10');
  const valid = isIntegerInRange(value, 0, 99);
  return (
    <LabPanel title="循环队列" description="队尾入队、队首出队。下标用取模绕回，用 size 区分队满和队空。">
      <div className="flex flex-wrap items-end gap-2">
        <InputField label="入队数据（0～99）" integer min={0} max={99} value={value} onChange={event => setValue(event.target.value)} />
        <button className={buttonClass} type="button" disabled={!valid} onClick={() => setQueue(state => queueAction(state, 'push', Number(value)))}>入队</button>
        <button className={buttonClass} type="button" onClick={() => setQueue(state => queueAction(state, 'pop'))}>出队</button>
        <button className={buttonClass} type="button" onClick={() => setQueue(initialQueue)}>重置</button>
      </div>
      {!valid && <InputHint>入队数据须为 0 到 99 之间的整数。</InputHint>}
      <div className="space-y-2" aria-live="polite">
        {showCode && <pre className="overflow-x-auto rounded-lg bg-slate-900 p-3 text-sm text-emerald-200"><code>{queue.line}</code></pre>}
        <p className="rounded-lg bg-blue-50 p-3 text-sm text-blue-950">{queue.message}</p>
        <ValueCells label="物理槽位（下标从 0 开始）" values={queue.slots.map(value => value ?? '空')} active={[queue.head]} source={[queue.tail]} />
        <ValueCells label="逻辑顺序（左端最先出队）" values={Array.from({ length: queue.size }, (_, i) => queue.slots[(queue.head + i) % queueSize])} />
        <p className="font-mono text-sm">head = {queue.head}{'\u3000'}tail = {queue.tail}{'\u3000'}size = {queue.size}</p>
      </div>
    </LabPanel>
  );
}

const experiments = [
  ['类的生命周期与多态', LifecycleExperiment],
  ['栈：括号与表达式', StackExperiment],
  ['循环队列', QueueExperiment],
];
export function ClassModule({ showCode }) {
  return <LabPage experiments={experiments} showCode={showCode} />;
}
