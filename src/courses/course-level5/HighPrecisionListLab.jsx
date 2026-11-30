import { useState } from 'react';
import { InputField, InputHint, LabPage, LabPanel, SelectField, TracePlayer, ValueCells } from './LabUI';
import { isIntegerInRange } from './labUtils';

const toDigits = value => [...value].reverse().map(Number);

function arithmeticSteps(first, second, multiply) {
  const a = toDigits(first);
  const b = toDigits(second);
  const length = multiply ? a.length + b.length : Math.max(a.length, b.length) + 1;
  const digits = Array(length).fill(0);
  const steps = [];

  function record(message, line, active = [], sourceA = [], sourceB = []) {
    steps.push({ digits: [...digits], message, line, active, sourceA, sourceB });
  }

  record('两组数字从个位开始存放，结果数组预留最高进位。', 'vector<int> c(length, 0);');
  if (multiply) {
    for (let i = 0; i < a.length; i++) {
      for (let j = 0; j < b.length; j++) {
        const cell = i + j;
        digits[cell] += a[i] * b[j];
        record(`a[${i}] × b[${j}] = ${a[i] * b[j]}，累加到 c[${cell}]，当前为 ${digits[cell]}。`, 'c[i + j] += a[i] * b[j];', [cell], [i], [j]);
      }
    }
    for (let k = 0; k < length - 1; k++) {
      const before = digits[k];
      const carry = Math.floor(before / 10);
      digits[k] = before % 10;
      digits[k + 1] += carry;
      record(`c[${k}] 原为 ${before}，保留 ${digits[k]}，向 c[${k + 1}] 进 ${carry}。`, 'c[k + 1] += c[k] / 10; c[k] %= 10;', [k, k + 1]);
    }
  } else {
    let carry = 0;
    for (let i = 0; i < length; i++) {
      const x = a[i] ?? 0;
      const y = b[i] ?? 0;
      const total = x + y + carry;
      digits[i] = total % 10;
      record(`${x} + ${y} + 上一位进位 ${carry} = ${total}，当前位写 ${digits[i]}，进位 ${Math.floor(total / 10)}。`, 'c[i] = sum % 10; carry = sum / 10;', [i], [i], [i]);
      carry = Math.floor(total / 10);
    }
  }
  while (digits.length > 1 && digits.at(-1) === 0) digits.pop();
  const result = [...digits].reverse().join('');
  record(`从最高位倒着读，去掉多余前导零。结果为 ${result}。`, 'while (c.size() > 1 && c.back() == 0) c.pop_back();');
  return steps;
}

function ArithmeticExperiment({ showCode }) {
  const [first, setFirst] = useState('999');
  const [second, setSecond] = useState('27');
  const [operation, setOperation] = useState('add');
  const valid = [first, second].every(value => /^\d{1,8}$/.test(value));

  return (
    <LabPanel title="高精度加法与乘法" description="各数组都按低位在左、高位在右显示。加法从个位起逐位进位，乘法先累加乘积，再统一进位。">
      <div className="grid gap-3 sm:grid-cols-3">
        <SelectField label="运算" value={operation} options={[['add', '加法'], ['multiply', '乘法']]} onChange={event => setOperation(event.target.value)} />
        <InputField label="第一个非负整数" inputMode="numeric" maxLength={8} value={first} onChange={event => setFirst(event.target.value)} />
        <InputField label="第二个非负整数" inputMode="numeric" maxLength={8} value={second} onChange={event => setSecond(event.target.value)} />
      </div>
      {valid ? (
        <TracePlayer key={`${first}:${second}:${operation}`} steps={arithmeticSteps(first, second, operation === 'multiply')} showCode={showCode}>
          {({ digits, active, sourceA, sourceB }) => (
            <div className="space-y-2">
              <ValueCells label="数字数组 a" values={toDigits(first)} source={sourceA} />
              <ValueCells label="数字数组 b" values={toDigits(second)} source={sourceB} />
              <ValueCells label="结果数组 c" values={digits} active={active} />
            </div>
          )}
        </TracePlayer>
      ) : <InputHint>每个数请输入 1 到 8 位十进制数字。</InputHint>}
    </LabPanel>
  );
}

const head = '头哨兵';
const listNodes = [head, 'A', 'B', 'C'];
const initialLinks = { [head]: 'A', A: 'B', B: 'C', C: null };

function listSteps(predecessor, insert) {
  const links = { ...initialLinks };
  const successor = links[predecessor];
  const steps = [];

  function record(message, line, active) {
    steps.push({ links: Object.entries(links), message, line, active });
  }

  record(`定位前驱 ${predecessor}，当前后继是 ${successor ?? 'nullptr'}。`, 'Node* p = predecessor;', predecessor);
  if (insert) {
    links.X = successor;
    record(`先令 X 指向 ${successor ?? 'nullptr'}，保留后半段链表。`, 'x->next = p->next;', 'X');
    links[predecessor] = 'X';
    record(`再让 ${predecessor} 指向 X，X 现在可从头哨兵到达。`, 'p->next = x;', predecessor);
  } else if (successor === null) {
    record('当前前驱没有后继，链表保持原状。', 'if (p->next == nullptr) return;', predecessor);
  } else {
    record(`用临时指针保存待删节点 ${successor}。`, 'Node* victim = p->next;', successor);
    links[predecessor] = links[successor];
    record(`让 ${predecessor} 直接指向 ${links[predecessor] ?? 'nullptr'}，链表已绕开 ${successor}。`, 'p->next = victim->next;', predecessor);
    delete links[successor];
    record(`释放已经脱链的节点 ${successor}。`, 'delete victim;', predecessor);
  }
  return steps;
}

function ListExperiment({ showCode }) {
  const [operation, setOperation] = useState('insert');
  const [predecessor, setPredecessor] = useState('A');
  return (
    <LabPanel title="单链表节点插入与删除" description="选择前驱并观察每个节点的 next。头哨兵让首节点增删沿用同一套规则。">
      <div className="grid grid-cols-2 gap-3">
        <SelectField label="操作" value={operation} options={[['insert', '在前驱后插入 X'], ['delete', '删除前驱的后继']]} onChange={event => setOperation(event.target.value)} />
        <SelectField label="前驱节点" value={predecessor} options={listNodes.map(node => [node, node])} onChange={event => setPredecessor(event.target.value)} />
      </div>
      <TracePlayer key={`${operation}:${predecessor}`} steps={listSteps(predecessor, operation === 'insert')} showCode={showCode}>
        {({ links, active }) => (
          <dl className="flex flex-wrap gap-2">
            {links.map(([from, to]) => (
              <div key={from} className={`flex gap-2 rounded border px-3 py-2 font-mono text-sm ${from === active ? 'border-blue-700 bg-blue-700 text-white' : 'border-slate-200 bg-slate-50'}`}>
                <dt>{from}.next</dt><dd>→ {to ?? 'nullptr'}</dd>
              </div>
            ))}
          </dl>
        )}
      </TracePlayer>
    </LabPanel>
  );
}

function josephusSteps(n, m) {
  const ring = Array.from({ length: n }, (_, index) => index + 1);
  const eliminated = [];
  const steps = [{ ring: [...ring], eliminated: [], current: ring[0], message: '从 1 号开始报数。', line: 'int index = 0;' }];
  let index = 0;
  let count = 1;
  while (ring.length > 0) {
    const current = ring[index];
    if (count === m) {
      eliminated.push(current);
      ring.splice(index, 1);
      if (ring.length > 0) index %= ring.length;
      const message = ring.length ? `${current} 号报到 ${m} 出圈。从 ${ring[index]} 号重新报 1。` : `${current} 号最后出圈。如果只淘汰到剩一人，留下的就是 ${current} 号。`;
      steps.push({ ring: [...ring], eliminated: [...eliminated], current: ring[index], message, line: 'ring.erase(ring.begin() + index);' });
      count = 1;
    } else {
      steps.push({ ring: [...ring], eliminated: [...eliminated], current, message: `${current} 号报 ${count}，移动到下一个人。`, line: 'index = (index + 1) % ring.size();' });
      index = (index + 1) % ring.length;
      count++;
    }
  }
  return steps;
}

function JosephusExperiment({ showCode }) {
  const [n, setN] = useState('7');
  const [m, setM] = useState('3');
  const valid = isIntegerInRange(n, 1, 12) && isIntegerInRange(m, 1, 8);

  return (
    <LabPanel title="约瑟夫环" description="最右一格的后继绕回到最左一格。报到 m 的人出圈，下一位从 1 重新报数。">
      <div className="grid grid-cols-2 gap-3">
        <InputField label="人数 n（1～12）" integer min={1} max={12} value={n} onChange={event => setN(event.target.value)} />
        <InputField label="报数 m（1～8）" integer min={1} max={8} value={m} onChange={event => setM(event.target.value)} />
      </div>
      {valid ? (
        <TracePlayer key={`${n}:${m}`} steps={josephusSteps(Number(n), Number(m))} showCode={showCode}>
          {({ ring, eliminated, current }) => (
            <div className="space-y-2">
              <ValueCells label="圈内成员" values={ring} active={[ring.indexOf(current)]} />
              <ValueCells label="出圈顺序" values={eliminated} />
            </div>
          )}
        </TracePlayer>
      ) : <InputHint>人数须为 1 到 12 的整数，报数须为 1 到 8 的整数。</InputHint>}
    </LabPanel>
  );
}

const experiments = [
  ['高精度加乘', ArithmeticExperiment],
  ['单链表增删', ListExperiment],
  ['约瑟夫环', JosephusExperiment],
];

export function HighPrecisionListModule({ showCode }) {
  return <LabPage experiments={experiments} showCode={showCode} />;
}
