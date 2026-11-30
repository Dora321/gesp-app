import { useState } from 'react';
import { buttonClass, InputField, InputHint, LabPage, LabPanel, SelectField, TracePlayer } from '../course-level5/LabUI';
import { isIntegerInRange } from '../course-level5/labUtils';

const items = [
  { name: 'A', weight: 2, value: 3 },
  { name: 'B', weight: 3, value: 5 },
  { name: 'C', weight: 4, value: 6 },
];

function knapsackSteps(items, capacity, unbounded) {
  const dp = Array(capacity + 1).fill(0);
  const steps = [{ dp: [...dp], message: 'dp[j] 表示容量最多为 j 时的最大价值。可以一个都不选，所以初始全为 0。', line: 'vector<int> dp(capacity + 1, 0);' }];
  const loop = unbounded ? 'for (int j = w; j <= capacity; ++j)' : 'for (int j = capacity; j >= w; --j)';

  for (const { name, weight, value } of items) {
    const previous = [...dp];
    const direction = unbounded ? '从小到大读取本轮可能已更新的值' : '从大到小读取仍属于上一轮的值';
    const message = weight > capacity ? `物品 ${name} 的重量 ${weight} 超过总容量，跳过本轮。` : `考虑物品 ${name}，重量 ${weight}、价值 ${value}。${direction}。`;
    steps.push({ dp: [...dp], previous, name, message, line: loop });
    const count = capacity - weight + 1;
    for (let index = 0; index < count; index++) {
      const target = unbounded ? weight + index : capacity - index;
      const source = target - weight;
      const old = dp[target];
      const candidate = dp[source] + value;
      dp[target] = Math.max(old, candidate);
      steps.push({
        dp: [...dp], previous, name, target, source,
        message: `dp[${target}] = max(${old}, dp[${source}] + ${value}) = max(${old}, ${candidate}) = ${dp[target]}。`,
        line: 'dp[j] = max(dp[j], dp[j - w] + v);',
      });
    }
  }
  steps.push({ dp, target: capacity, message: `容量为 ${capacity} 时，最大价值为 ${dp[capacity]}。`, line: 'return dp[capacity];' });
  return steps;
}

function KnapsackExperiment({ showCode }) {
  const [mode, setMode] = useState('zero-one');
  const [capacity, setCapacity] = useState('8');
  const unbounded = mode === 'unbounded';
  return (
    <LabPanel title="0/1 背包倒序与完全背包正序" description="同一组物品下切换模型。蓝格正在更新，黄格是本步读取的来源；下方保留处理该物品前的整行。">
      <div className="grid gap-3 sm:grid-cols-2">
        <SelectField label="背包模型" value={mode} options={[['zero-one', '0/1 背包：每种物品最多选一次'], ['unbounded', '完全背包：每种物品可重复选']]} onChange={event => setMode(event.target.value)} />
        <InputField label="容量（0～12）" integer min={0} max={12} value={capacity} onChange={event => setCapacity(event.target.value)} />
      </div>
      <p className="text-sm text-slate-700">物品（重量，价值）{'\u3000'}{items.map(({ name, weight, value }) => `${name}（${weight}，${value}）`).join('\u3000')}</p>
      {isIntegerInRange(capacity, 0, 12) ? (
        <TracePlayer key={`${mode}:${capacity}`} steps={knapsackSteps(items, Number(capacity), unbounded)} showCode={showCode}>
          {({ dp, previous, name, target, source }) => (
            <div className="overflow-x-auto">
              <table className="w-full min-w-max border-collapse text-center font-mono text-sm">
                <caption className="mb-1 text-left font-sans text-sm text-slate-600">
                  {name ? `处理物品 ${name}，容量${unbounded ? '正序' : '倒序'}遍历` : '背包状态表'}
                </caption>
                <thead><tr className="bg-slate-100"><th scope="col" className="px-2 py-1">容量 j</th>
                  {dp.map((_, i) => <th scope="col" className="px-2 py-1" key={i}>{i}</th>)}</tr></thead>
                <tbody>
                  <tr><th scope="row" className="border px-2 py-1">当前 dp</th>
                    {dp.map((value, i) => (
                      <td key={i} className={`border px-2 py-1 ${i === target ? 'bg-blue-700 text-white' : i === source ? 'bg-amber-100 text-amber-950' : ''}`}>{value}</td>
                    ))}
                  </tr>
                  {previous && <tr className="text-slate-600"><th scope="row" className="border px-2 py-1">上一轮</th>
                    {previous.map((value, i) => <td key={i} className="border px-2 py-1">{value}</td>)}</tr>}
                </tbody>
              </table>
            </div>
          )}
        </TracePlayer>
      ) : <InputHint>请输入 0 到 12 之间的整数容量。</InputHint>}
    </LabPanel>
  );
}

const rows = 4;
const columns = 5;
const defaultBlocked = [6, 12];

function pathSteps(rows, columns, blocked) {
  const dp = Array(rows * columns).fill(null);
  const steps = [{ dp: [...dp], message: '从左上角开始按行填表。问号表示尚未计算。', line: 'vector<vector<long long>> dp(rows, vector<long long>(cols, 0));' }];
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const id = row * columns + column;
      const top = row > 0 ? id - columns : -1;
      const left = column > 0 ? id - 1 : -1;
      const position = `(${row}, ${column})`;
      if (blocked.includes(id)) {
        dp[id] = 0;
        steps.push({ dp: [...dp], id, message: `${position} 是障碍，路径数为 0。`, line: 'if (blocked[r][c]) continue;' });
      } else if (id === 0) {
        dp[id] = 1;
        steps.push({ dp: [...dp], id, message: '从起点到起点有 1 种方式。', line: 'if (r == 0 && c == 0) dp[r][c] = 1;' });
      } else {
        const above = dp[top] ?? 0;
        const fromLeft = dp[left] ?? 0;
        dp[id] = above + fromLeft;
        steps.push({ dp: [...dp], id, top, left, message: `${position} 的路径数为上方 ${above} 加左侧 ${fromLeft}，合计 ${dp[id]}。`, line: 'dp[r][c] = (r ? dp[r - 1][c] : 0) + (c ? dp[r][c - 1] : 0);' });
      }
    }
  }
  steps.push({ dp, id: dp.length - 1, message: `到达右下角的路径共有 ${dp.at(-1)} 条。`, line: 'return dp[rows - 1][cols - 1];' });
  return steps;
}

function GridPathExperiment({ showCode }) {
  const [blocked, setBlocked] = useState(defaultBlocked);
  function toggle(id) {
    setBlocked(current => current.includes(id) ? current.filter(cell => cell !== id) : [...current, id]);
  }
  return (
    <LabPanel title="网格路径动态规划" description="只能向右或向下。点击格子添加或移除障碍，再逐步计算。蓝格是当前目标，黄格提供转移来源。">
      <button className={buttonClass} type="button" onClick={() => setBlocked(defaultBlocked)}>恢复默认障碍</button>
      <TracePlayer resetKey={blocked.join(',')} steps={pathSteps(rows, columns, blocked)} showCode={showCode}>
        {({ dp, id, top, left }) => (
          <div className="grid max-w-sm grid-cols-5 gap-1.5" role="group" aria-label="路径表，点击格子切换障碍">
            {dp.map((value, cell) => {
              const wall = blocked.includes(cell);
              const marker = cell === 0 ? '起点' : cell === dp.length - 1 ? '终点' : '';
              const color = cell === id ? 'bg-blue-700 text-white' : wall ? 'bg-slate-700 text-white'
                : cell === top || cell === left ? 'bg-amber-100 text-amber-950' : 'bg-slate-50 text-slate-800';
              return (
                <button type="button" key={cell} aria-pressed={wall} onClick={() => toggle(cell)}
                  aria-label={`${marker} 第 ${Math.floor(cell / columns) + 1} 行第 ${cell % columns + 1} 列，${wall ? '障碍' : `路径数 ${value ?? '待计算'}`}`}
                  className={`min-h-12 rounded border border-slate-300 px-1 py-1 font-mono text-sm ${color}`}>
                  {marker && <span className="block font-sans text-xs">{marker}</span>}{wall ? '×' : value ?? '?'}
                </button>
              );
            })}
          </div>
        )}
      </TracePlayer>
    </LabPanel>
  );
}

const experiments = [
  ['0/1 背包与完全背包', KnapsackExperiment],
  ['网格路径 DP', GridPathExperiment],
];
export function DpKnapsackModule({ showCode }) {
  return <LabPage experiments={experiments} showCode={showCode} />;
}
