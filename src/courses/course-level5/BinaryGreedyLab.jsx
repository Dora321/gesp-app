import { useState } from 'react';
import { InputField, InputHint, LabPage, LabPanel, SelectField, TracePlayer, ValueCells } from './LabUI';
import { isIntegerInRange } from './labUtils';

const sortedValues = [2, 5, 9, 12, 16, 23, 31, 44, 57];
const packages = [3, 2, 5, 4, 2];
const minCapacity = Math.max(...packages);
const maxCapacity = packages.reduce((sum, weight) => sum + weight, 0);
const capacityCandidates = Array.from({ length: maxCapacity - minCapacity + 1 }, (_, index) => index + minCapacity);

function searchSteps(values, target) {
  let left = 0;
  let right = values.length - 1;
  const steps = [{ left, right, message: `在有序数组中查找 ${target}。`, line: 'int L = 0, R = int(a.size()) - 1;' }];
  while (left <= right) {
    const mid = left + Math.floor((right - left) / 2);
    steps.push({ left, right, mid, message: `比较 a[${mid}] = ${values[mid]} 与目标 ${target}。`, line: 'int mid = L + (R - L) / 2;' });
    if (values[mid] === target) {
      steps.push({ left, right, mid, answer: mid, message: `命中，下标为 ${mid}（从 0 起算）。`, line: 'if (a[mid] == target) return mid;' });
      return steps;
    }
    if (values[mid] < target) {
      left = mid + 1;
      steps.push({ left, right, message: `中点及其左侧偏小，保留 [${left}, ${right}]。`, line: 'L = mid + 1;' });
    } else {
      right = mid - 1;
      steps.push({ left, right, message: `中点及其右侧偏大，保留 [${left}, ${right}]。`, line: 'R = mid - 1;' });
    }
  }
  steps.push({ left, right, answer: -1, message: 'L > R，候选区间为空，查找失败。', line: 'return -1;' });
  return steps;
}

function SearchExperiment({ showCode }) {
  const [target, setTarget] = useState('23');
  return (
    <LabPanel title="有序数组二分查找" description="蓝色是当前中点。每次比较排除一侧，灰色数字已退出候选区间。">
      <InputField label="查找目标（0～99）" integer min={0} max={99} value={target} onChange={event => setTarget(event.target.value)} />
      {isIntegerInRange(target, 0, 99) ? (
        <TracePlayer key={target} steps={searchSteps(sortedValues, Number(target))} showCode={showCode}>
          {({ left, right, mid }) => (
            <>
              <ValueCells label="数组元素（下标从 0 开始）" values={sortedValues} active={[mid]}
                muted={sortedValues.map((_, index) => index).filter(index => index < left || index > right)} />
              <p className="font-mono text-sm">[L, R] = [{left}, {right}]{mid !== undefined && `\u3000mid = ${mid}`}</p>
            </>
          )}
        </TracePlayer>
      ) : <InputHint>请输入 0 到 99 之间的整数。</InputHint>}
    </LabPanel>
  );
}

function shippingDays(weights, capacity) {
  let usedDays = 1;
  let load = 0;
  for (const weight of weights) {
    if (load + weight > capacity) {
      usedDays++;
      load = 0;
    }
    load += weight;
  }
  return usedDays;
}

function capacitySteps(weights, days) {
  let left = Math.max(...weights);
  let right = weights.reduce((sum, weight) => sum + weight, 0);
  const steps = [{ left, right, message: '最小候选为最重包裹，最大候选为所有包裹的总重。', line: 'int L = maxWeight, R = totalWeight;' }];
  while (left < right) {
    const mid = left + Math.floor((right - left) / 2);
    const usedDays = shippingDays(weights, mid);
    const feasible = usedDays <= days;
    steps.push({ left, right, mid, usedDays, message: `按原顺序装运，容量 ${mid} 需要 ${usedDays} 天，${feasible ? '符合' : '超过'} ${days} 天限制。`, line: 'bool ok = check(mid);' });
    if (feasible) {
      right = mid;
      steps.push({ left, right, message: `mid 可行，继续寻找更小容量，也保留 mid。新区间 [${left}, ${right}]。`, line: 'if (ok) R = mid;' });
    } else {
      left = mid + 1;
      steps.push({ left, right, message: `mid 偏小，排除 mid 及更小容量。新区间 [${left}, ${right}]。`, line: 'else L = mid + 1;' });
    }
  }
  steps.push({ left, right, answer: left, message: `两端相遇。最小可行容量为 ${left}。`, line: 'return L;' });
  return steps;
}

function CapacityExperiment({ showCode }) {
  const [days, setDays] = useState('3');
  return (
    <LabPanel title="二分答案：最小运力" description="包裹按给定顺序运走。容量越大，需要的天数越少或不变，因此可以二分最小可行容量。">
      <ValueCells label="包裹重量" values={packages} />
      <InputField label="最晚运完天数（1～5）" integer min={1} max={5} value={days} onChange={event => setDays(event.target.value)} />
      {isIntegerInRange(days, 1, 5) ? (
        <TracePlayer key={days} steps={capacitySteps(packages, Number(days))} showCode={showCode}>
          {({ left, right, mid, usedDays }) => (
            <>
              <ValueCells label="容量候选" values={capacityCandidates} active={[capacityCandidates.indexOf(mid)]}
                muted={capacityCandidates.flatMap((value, index) => value < left || value > right ? [index] : [])} />
              <p className="font-mono text-sm">[L, R] = [{left}, {right}]{usedDays !== undefined && `\u3000check(${mid}) → ${usedDays} 天`}</p>
            </>
          )}
        </TracePlayer>
      ) : <InputHint>请输入 1 到 5 之间的整数。</InputHint>}
    </LabPanel>
  );
}

const schedules = [
  [['A', 1, 7], ['B', 0, 3], ['C', 3, 5], ['D', 2, 6], ['E', 5, 8], ['F', 8, 10]],
  [['A', -4, -1], ['B', -3, 0], ['C', -2, 0], ['D', -1, 1], ['E', 0, 2], ['F', 2, 3]],
];

function scheduleSteps(intervals) {
  const sorted = [...intervals].sort((a, b) => a[2] - b[2] || a[1] - b[1]);
  const chosen = [];
  let lastEnd = -Infinity;
  const steps = [
    { ordered: intervals, chosen: [], message: '输入的区间尚未排序。', line: 'vector<pair<int, int>> intervals;' },
    { ordered: sorted, chosen: [], message: '先按结束时间排序，优先选最早释放时间的区间。', line: 'sort(intervals.begin(), intervals.end(), byEnd);' },
  ];
  for (const [id, start, end] of sorted) {
    const compatible = start >= lastEnd;
    const message = compatible ? `选 ${id}，将可用起点更新为 ${end}。` : `跳过 ${id}，因为起点 ${start} 小于上次结束时间 ${lastEnd}。`;
    if (compatible) {
      chosen.push(id);
      lastEnd = end;
    }
    steps.push({ ordered: sorted, chosen: [...chosen], current: id, lastEnd, message, line: compatible ? 'if (start >= lastEnd) { ++count; lastEnd = end; }' : 'if (start < lastEnd) continue;' });
  }
  steps.push({ ordered: sorted, chosen, lastEnd, message: `最多可以安排 ${chosen.length} 个区间。`, line: 'return count;' });
  return steps;
}

function ScheduleExperiment({ showCode }) {
  const [example, setExample] = useState('0');
  return (
    <LabPanel title="区间调度贪心" description="每项活动占用半开区间 [起点, 终点)。终点相同的活动谁先检查都可以，首尾相接的活动可以连选。">
      <SelectField label="活动样例" value={example} options={[['0', '首尾衔接'], ['1', '负坐标与相同终点']]} onChange={event => setExample(event.target.value)} />
      <TracePlayer key={example} steps={scheduleSteps(schedules[Number(example)])} showCode={showCode}>
        {({ ordered, chosen, current, lastEnd }) => (
          <>
            <ValueCells label="活动检查顺序" values={ordered.map(([id, start, end]) => `${id} [${start}, ${end})`)}
              active={[ordered.findIndex(([id]) => id === current)]}
              source={ordered.map(([id], index) => chosen.includes(id) ? index : -1).filter(index => index >= 0)} />
            <p className="text-sm text-slate-700">已选{'\u3000'}{chosen.join('、') || '无'}{'\u3000'}上次结束时间{'\u3000'}{Number.isFinite(lastEnd) ? lastEnd : '无'}</p>
          </>
        )}
      </TracePlayer>
    </LabPanel>
  );
}

function mergeSteps(input) {
  const values = input.map((value, index) => ({ value, index }));
  const buffer = Array(values.length).fill(null);
  const steps = [];
  function record(message, line, range = [], active = []) {
    steps.push({ values: [...values], buffer: [...buffer], message, line, range, active });
  }

  function sort(left, right) {
    if (right - left <= 1) {
      record(`[${left}, ${right}) 的长度不超过 1，直接返回。`, 'if (right - left <= 1) return;', [left, right]);
      return;
    }
    const mid = left + Math.floor((right - left) / 2);
    record(`把 [${left}, ${right}) 拆成 [${left}, ${mid}) 和 [${mid}, ${right})。`,
      'mergeRange(a, buffer, left, mid); mergeRange(a, buffer, mid, right);', [left, right]);
    sort(left, mid);
    sort(mid, right);

    buffer.fill(null, left, right);
    let i = left;
    let j = mid;
    for (let k = left; k < right; k++) {
      const takeLeft = j === right || (i < mid && values[i].value <= values[j].value);
      const from = takeLeft ? i++ : j++;
      buffer[k] = values[from];
      record(`从${takeLeft ? '左' : '右'}段取 ${values[from].value}，放入缓冲区下标 ${k}。`,
        takeLeft ? 'buffer[k] = a[i++];' : 'buffer[k] = a[j++];', [left, right], [from]);
    }
    for (let k = left; k < right; k++) values[k] = buffer[k];
    record(`把合并结果写回 [${left}, ${right})。`,
      'std::copy(buffer.begin() + left, buffer.begin() + right, a.begin() + left);', [left, right]);
  }

  record('先分治排序，再把两段有序区间合并。', 'mergeRange(a, buffer, 0, int(a.size()));');
  sort(0, values.length);
  return steps;
}

const mergeExamples = [[7, 2, 6, 1, 4], [3, 1, 3, 1, 2]];

function MergeExperiment({ showCode }) {
  const [example, setExample] = useState('0');
  const labelValue = entry => entry ? `${entry.value}（#${entry.index}）` : '·';
  return (
    <LabPanel title="归并排序的分与合" description="括号中的 # 是元素的原始下标。相等时取左段的元素，可以保持原始顺序。">
      <SelectField label="待排序数组" value={example} options={[['0', '互不相同的元素'], ['1', '含重复元素']]} onChange={event => setExample(event.target.value)} />
      <TracePlayer key={example} steps={mergeSteps(mergeExamples[Number(example)])} showCode={showCode}>
        {({ values, buffer, range, active }) => (
          <div className="space-y-2">
            <ValueCells label="当前数组" values={values.map(labelValue)} active={active}
              muted={range.length ? values.flatMap((_, i) => i < range[0] || i >= range[1] ? [i] : []) : []} />
            <ValueCells label="合并缓冲区" values={buffer.map(labelValue)} />
          </div>
        )}
      </TracePlayer>
    </LabPanel>
  );
}

const experiments = [
  ['有序数组二分', SearchExperiment],
  ['二分答案', CapacityExperiment],
  ['归并排序', MergeExperiment],
  ['区间调度', ScheduleExperiment],
];

export function BinaryGreedyModule({ showCode }) {
  return <LabPage experiments={experiments} showCode={showCode} />;
}
