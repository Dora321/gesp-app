import { useState } from 'react';
import { InputField, InputHint, LabPage, LabPanel, SelectField, TracePlayer } from './LabUI';
import { isIntegerInRange } from './labUtils';

function sieveSteps(n, linear) {
  const marks = Array(n + 1).fill(0);
  const primes = [];
  const steps = [];

  function record(message, line, current = 0, target = 0) {
    steps.push({ marks: [...marks], primes: [...primes], message, line, current, target });
  }

  record('从 2 开始扫描。0 和 1 排除在素数候选之外。', 'for (int i = 2; i <= n; ++i)');
  for (let i = 2; i <= n; i++) {
    if (!marks[i]) {
      primes.push(i);
      record(`${i} 从未被标记，加入素数表。`, 'if (!composite[i]) primes.push_back(i);', i);
    }
    if (linear) {
      for (const prime of primes) {
        const target = i * prime;
        if (target > n) break;
        marks[target]++;
        record(`${i} × ${prime} = ${target}，其最小质因子是 ${prime}。`, 'composite[i * p] = true;', i, target);
        if (i % prime === 0) {
          record(`${prime} 整除 ${i}，结束本轮。继续乘更大的素数会重复标记。`, 'if (i % p == 0) break;', i, target);
          break;
        }
      }
    } else if (!marks[i]) {
      for (let target = i * i; target <= n; target += i) {
        marks[target]++;
        const repeat = marks[target] > 1 ? `这是第 ${marks[target]} 次标记它。` : '第一次将它标记为合数。';
        record(`从 ${i}² 起标记 ${i} 的倍数，当前倍数是 ${target}。${repeat}`, 'composite[j] = true;', i, target);
      }
    }
  }
  const total = marks.reduce((sum, count) => sum + count, 0);
  record(`共找到 ${primes.length} 个素数，执行 ${total} 次标记。`, 'return primes;');
  return steps;
}

function SieveExperiment({ showCode }) {
  const [n, setN] = useState('30');
  const [method, setMethod] = useState('eratosthenes');

  return (
    <LabPanel title="埃氏筛与欧拉线性筛" description="蓝色表示当前扫描值，红色表示本步标记的倍数，绿色表示已确认的素数。格内的小数字是累计标记次数。">
      <div className="grid gap-3 sm:grid-cols-2">
        <SelectField label="筛法" value={method} options={[['eratosthenes', '埃氏筛'], ['linear', '欧拉线性筛']]} onChange={event => setMethod(event.target.value)} />
        <InputField label="上界 n（2～60）" integer min={2} max={60} value={n} onChange={event => setN(event.target.value)} />
      </div>
      {isIntegerInRange(n, 2, 60) ? (
        <TracePlayer key={`${method}:${n}`} steps={sieveSteps(Number(n), method === 'linear')} showCode={showCode}>
          {({ marks, primes, current, target }) => (
            <>
              <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-10">
                {marks.map((count, value) => (
                  <div key={value} className={`rounded border px-1 py-1.5 text-center font-mono text-sm ${value === target && value > 1
                    ? 'border-red-700 bg-red-700 text-white'
                    : value === current && value > 1 ? 'border-blue-700 bg-blue-700 text-white'
                      : primes.includes(value) ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                        : count || value < 2 ? 'border-slate-200 bg-slate-100 text-slate-500' : 'border-slate-200'}`}>
                    {value}{count > 0 && <sub aria-label={`标记 ${count} 次`}>{count}</sub>}
                  </div>
                ))}
              </div>
              <p className="text-sm text-slate-700">已确认素数{'\u3000'}{primes.join('、') || '暂无'}</p>
            </>
          )}
        </TracePlayer>
      ) : <InputHint>请输入 2 到 60 之间的整数。</InputHint>}
    </LabPanel>
  );
}

function gcdSteps(a, b) {
  let x = a;
  let y = b;
  const steps = [{ x, y, message: '保存原始输入，后面计算 LCM 时会用到。', line: 'long long x = a, y = b;' }];
  while (y !== 0) {
    const remainder = x % y;
    const message = `${x} % ${y} = ${remainder}，下一轮用 (${y}, ${remainder})。`;
    [x, y] = [y, remainder];
    steps.push({ x, y, message, line: 'long long r = x % y; x = y; y = r;' });
  }
  const lcm = a === 0 || b === 0 ? 0 : a / x * b;
  steps.push({
    x, y, gcd: x, lcm,
    message: a === 0 || b === 0 ? `余数为 0，GCD 为 ${x}。有一个输入为 0，LCM 取 0。` : `余数为 0，GCD 为 ${x}。LCM = (${a} ÷ ${x}) × ${b} = ${lcm}。`,
    line: 'long long lcm = (a == 0 || b == 0) ? 0 : a / x * b;',
  });
  return steps;
}

function GcdExperiment({ showCode }) {
  const [a, setA] = useState('48');
  const [b, setB] = useState('18');

  return (
    <LabPanel title="辗转相除法与最小公倍数" description="逐步代入 gcd(x, y) = gcd(y, x % y)。计算最小公倍数时保留两个原始输入，先除后乘。">
      <div className="grid grid-cols-2 gap-3">
        <InputField label="整数 a（0～9999）" integer min={0} max={9999} value={a} onChange={event => setA(event.target.value)} />
        <InputField label="整数 b（0～9999）" integer min={0} max={9999} value={b} onChange={event => setB(event.target.value)} />
      </div>
      {[a, b].every(value => isIntegerInRange(value, 0, 9999)) ? (
        <TracePlayer key={`${a}:${b}`} steps={gcdSteps(Number(a), Number(b))} showCode={showCode}>
          {({ x, y, gcd, lcm }) => (
            <p className="font-mono text-sm text-slate-700">
              x = {x}{'\u3000'}y = {y}{gcd !== undefined && `\u3000GCD = ${gcd}\u3000LCM = ${lcm}`}
            </p>
          )}
        </TracePlayer>
      ) : <InputHint>请输入两个 0 到 9999 之间的整数。</InputHint>}
    </LabPanel>
  );
}

function factorSteps(n) {
  let remaining = n;
  const factors = {};
  const steps = [];

  function record(message, line) {
    steps.push({ remaining, factors: Object.entries(factors), message, line });
  }

  record(n === 1 ? '1 的质因数分解是空积。' : `从 2 开始对 ${n} 试除。`, 'for (int p = 2; p <= n / p; ++p)');
  for (let p = 2; p <= remaining / p; p++) {
    if (remaining % p !== 0) {
      record(`${p} 不能整除 ${remaining}，继续试下一个数。`, 'while (n % p == 0)');
    }
    while (remaining % p === 0) {
      remaining /= p;
      factors[p] = (factors[p] || 0) + 1;
      record(`发现因子 ${p}，指数加 1，剩余值为 ${remaining}。`, '++exponent[p]; n /= p;');
    }
  }
  if (remaining > 1) {
    const prime = remaining;
    factors[prime] = (factors[prime] || 0) + 1;
    remaining = 1;
    record(`试除已经超过剩余值的平方根，剩余的 ${prime} 本身是质数。`, 'if (n > 1) ++exponent[n];');
  }
  return steps;
}

function FactorExperiment({ showCode }) {
  const [n, setN] = useState('360');
  return (
    <LabPanel title="唯一分解定理" description="每个大于 1 的整数都能唯一分解为质数的乘积，因子顺序可以交换。观察同一个质因子的指数如何累积。">
      <InputField label="待分解整数（1～9999）" integer min={1} max={9999} value={n} onChange={event => setN(event.target.value)} />
      {isIntegerInRange(n, 1, 9999) ? (
        <TracePlayer key={n} steps={factorSteps(Number(n))} showCode={showCode}>
          {({ remaining, factors }) => (
            <p className="font-mono text-sm text-slate-700">
              已提取{'\u3000'}{factors.length ? factors.map(([prime, exp]) => <span key={prime} className="mr-3">{prime}<sup>{exp}</sup></span>) : '暂无'}
              剩余值{'\u3000'}{remaining}
            </p>
          )}
        </TracePlayer>
      ) : <InputHint>请输入 1 到 9999 之间的整数。</InputHint>}
    </LabPanel>
  );
}

const experiments = [
  ['埃氏筛与线性筛', SieveExperiment],
  ['GCD / LCM', GcdExperiment],
  ['质因数分解', FactorExperiment],
];

export function MathModule({ showCode }) {
  return <LabPage experiments={experiments} showCode={showCode} />;
}
