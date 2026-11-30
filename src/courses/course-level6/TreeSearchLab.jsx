import { useState } from 'react';
import { InputField, InputHint, LabPage, LabPanel, SelectField, TracePlayer, ValueCells } from '../course-level5/LabUI';

const tree = { A: ['B', 'C'], B: ['D', 'E'], C: [null, 'F'], D: [], E: [], F: [] };
const treeLayout = ['      A', '    ┌─┴─┐', '    B   C', '  ┌─┴─┐ └─┐', '  D   E   F'];

function traversalSteps(nodes, root, order) {
  const stack = [];
  const visited = [];
  const steps = [];

  function record(message, line, active) {
    steps.push({ stack: [...stack], visited: [...visited], message, line, active });
  }
  function visit(node) {
    visited.push(node);
    record(`访问 ${node}，将它加入遍历结果。`, 'visit(node);', node);
  }
  function traverse(node) {
    if (!node) return;
    stack.push(node);
    record(`进入 ${node} 的递归调用。`, 'if (node == nullptr) return;', node);
    const [left, right] = nodes[node];
    if (order === 'pre') visit(node);
    traverse(left);
    if (order === 'in') visit(node);
    traverse(right);
    if (order === 'post') visit(node);
    stack.pop();
    record(`${node} 的子树遍历结束，返回上一层。`, 'return;', node);
  }

  record('从根节点开始，遍历结果为空。', 'traverse(root);');
  traverse(root);
  return steps;
}

function TraversalExperiment({ showCode }) {
  const [order, setOrder] = useState('pre');
  return (
    <LabPanel title="二叉树前序、中序与后序" description="三种遍历都先递归左子树，再递归右子树。切换遍历顺序，观察访问根节点的时机。">
      <SelectField label="遍历顺序" value={order} options={[['pre', '前序：根、左、右'], ['in', '中序：左、根、右'], ['post', '后序：左、右、根']]} onChange={event => setOrder(event.target.value)} />
      <TracePlayer key={order} steps={traversalSteps(tree, 'A', order)} showCode={showCode}>
        {({ stack, visited, active }) => (
          <div className="grid gap-3 sm:grid-cols-2">
            <pre aria-label="A 的左右孩子为 B 和 C，B 的左右孩子为 D 和 E，C 只有右孩子 F" className="rounded-lg bg-slate-50 p-3 text-lg leading-7 text-slate-700">
              {treeLayout.map(row => (
                <span key={row} aria-hidden="true" className="block">{[...row].map((char, index) => (
                  <span key={index} className={char === active ? 'rounded bg-blue-700 font-bold text-white' : undefined}>{char}</span>
                ))}</span>
              ))}
            </pre>
            <div className="space-y-2">
              <ValueCells label="调用栈（右端为栈顶）" values={stack} active={[stack.length - 1]} />
              <ValueCells label="遍历结果" values={visited} />
            </div>
          </div>
        )}
      </TracePlayer>
    </LabPanel>
  );
}

function huffmanSteps(weights) {
  const queue = weights.map((weight, index) => ({ id: index, label: String.fromCharCode(65 + index), weight }));
  const steps = [];
  let id = queue.length;
  let wpl = 0;
  const sort = () => queue.sort((a, b) => a.weight - b.weight || a.id - b.id);

  function record(message, line, active, leaves) {
    steps.push({ queue: [...queue], wpl, message, line, active, leaves });
  }

  sort();
  record('将每个字符作为一棵单节点树放入小根堆。', 'priority_queue<int, vector<int>, greater<int>> pq;');
  while (queue.length > 1) {
    const [left, right] = queue;
    record(`取堆中权值最小的两棵树：${left.label}（${left.weight}）和 ${right.label}（${right.weight}）。`, 'int a = pq.top(); pq.pop(); int b = pq.top(); pq.pop();', [0, 1]);
    queue.splice(0, 2);
    const weight = left.weight + right.weight;
    const merged = { id: id++, label: `(${left.label}+${right.label})`, weight, left, right };
    queue.push(merged);
    sort();
    wpl += weight;
    record(`把权值 ${weight} 放回堆。两棵子树下的叶子深度都加 1，因此 WPL 增加 ${weight}。`, 'wpl += a + b; pq.push(a + b);', [queue.indexOf(merged)]);
  }

  const leaves = [];
  function collect(node, code) {
    if (!node.left) {
      leaves.push({ label: node.label, weight: node.weight, code });
      return;
    }
    collect(node.left, code + '0');
    collect(node.right, code + '1');
  }
  collect(queue[0], '');
  record('只剩根节点。把每个叶子的权值乘以深度再相加，可以核对 WPL。', 'return wpl;', [], leaves);
  return steps;
}

function HuffmanExperiment({ showCode }) {
  const [rawWeights, setRawWeights] = useState('2 3 3 7 9');
  const tokens = rawWeights.trim().split(/[\s,，]+/);
  const valid = tokens.length <= 6 && tokens.every(token => /^\d{1,2}$/.test(token) && Number(token) >= 1);
  return (
    <LabPanel title="哈夫曼树与带权路径长度" description="每轮合并权值最小的两棵树，显示堆元素按权值排列后的取出顺序。相同权值按进入顺序处理。">
      <InputField label="字符权值（1～6 个正整数，每个 1～99，用空格分隔）" maxLength={24} value={rawWeights} onChange={event => setRawWeights(event.target.value)} />
      {valid ? (
        <TracePlayer key={rawWeights} steps={huffmanSteps(tokens.map(Number))} showCode={showCode}>
          {({ queue, wpl, active, leaves }) => (
            <>
              <ValueCells label="小根堆的取出顺序" values={queue.map(node => `${node.label}：${node.weight}`)} active={active} />
              <p className="font-mono text-sm">累计 WPL = {wpl}</p>
              {leaves && <ValueCells label="字符、路径及其权值 × 深度"
                values={leaves.map(({ label, weight, code }) => `${label} ${code || '根'}：${weight} × ${code.length}`)} />}
            </>
          )}
        </TracePlayer>
      ) : <InputHint>请输入 1 到 6 个权值，每个权值须为 1 到 99 的整数。</InputHint>}
    </LabPanel>
  );
}

const maps = [
  ['S....', '.##.#', '.##.#', 'T....'],
  ['S..##', '.#.##', '...#T', '#..#.'],
];
const directions = [[0, 1], [1, 0], [0, -1], [-1, 0]];

function neighbors(board, id) {
  const width = board[0].length;
  const row = Math.floor(id / width);
  const col = id % width;
  return directions.flatMap(([dr, dc]) => {
    const r = row + dr;
    const c = col + dc;
    return r >= 0 && r < board.length && c >= 0 && c < width && board[r][c] !== '#' ? [r * width + c] : [];
  });
}

function gridSearchSteps(board, mode) {
  const cells = board.join('');
  const start = cells.indexOf('S');
  const target = cells.indexOf('T');
  const width = board[0].length;
  const visited = new Map([[start, 0]]);
  const pending = [start];
  const steps = [];
  const position = id => `(${Math.floor(id / width)}, ${id % width})`;

  function record(message, line, current, path = []) {
    steps.push({ visited: Object.fromEntries(visited), pending: [...pending], message, line, current, path });
  }

  if (mode === 'bfs') {
    const predecessor = new Map();
    record('起点入队并标记，距离为 0。', 'dist[start] = 0; q.push(start);');
    while (pending.length > 0) {
      const current = pending.shift();
      const depth = visited.get(current);
      record(`${position(current)} 出队，位于第 ${depth} 层。`, 'int u = q.front(); q.pop();', current);
      if (current === target) {
        const path = [];
        for (let cell = target; cell !== undefined; cell = predecessor.get(cell)) path.unshift(cell);
        record(`沿前驱还原路径，最少走 ${depth} 步。`, 'if (u == target) return dist[u];', current, path);
        return steps;
      }
      for (const next of neighbors(board, current)) {
        if (visited.has(next)) continue;
        visited.set(next, depth + 1);
        predecessor.set(next, current);
        pending.push(next);
        record(`发现 ${position(next)}。标为第 ${depth + 1} 层，入队等待扩展。`, 'dist[v] = dist[u] + 1; q.push(v);', current);
      }
    }
    record('队列已空，目标不可达。', 'return -1;');
  } else {
    function dfs(current) {
      visited.set(current, pending.length - 1);
      record(`进入 ${position(current)}，优先沿一个方向向深处搜索。`, 'seen[u] = true;', current);
      if (current === target) {
        record(`找到一条 ${pending.length - 1} 步的路径。DFS 找到的第一条路径可能更长。`, 'if (u == target) return true;', current, pending);
        return true;
      }
      for (const next of neighbors(board, current)) {
        if (visited.has(next)) continue;
        pending.push(next);
        if (dfs(next)) return true;
      }
      pending.pop();
      record(`${position(current)} 的可达方向已试完，退回上一层。保留访问标记，避免绕圈。`, 'return false;', current);
      return false;
    }

    record('从起点调用 DFS，按右、下、左、上的顺序尝试。', 'dfs(start);');
    dfs(start);
    if (pending.length === 0) record('所有可达格子均已搜索，目标不可达。', 'return false;');
  }
  return steps;
}

function GridSearchExperiment({ showCode }) {
  const [mode, setMode] = useState('bfs');
  const [map, setMap] = useState('0');
  const board = maps[Number(map)];
  const width = board[0].length;
  return (
    <LabPanel title="BFS 分层扩散与 DFS 递归回溯" description="S 是起点，T 是目标，# 是障碍。两种搜索都只走四邻格。数字表示首次发现该格时所在的层，切换算法可比较队列与调用栈。">
      <div className="grid gap-3 sm:grid-cols-2">
        <SelectField label="搜索算法" value={mode} options={[['bfs', 'BFS（队列）'], ['dfs', 'DFS（递归栈）']]} onChange={event => setMode(event.target.value)} />
        <SelectField label="地图" value={map} options={[['0', '目标可达'], ['1', '目标不可达']]} onChange={event => setMap(event.target.value)} />
      </div>
      <TracePlayer key={`${mode}:${map}`} steps={gridSearchSteps(board, mode)} showCode={showCode}>
        {({ visited, pending, current, path }) => (
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="grid max-w-64 grid-cols-5 gap-1" aria-label="搜索地图">
              {[...board.join('')].map((cell, id) => {
                const depth = visited[id];
                const value = cell === '.' ? depth ?? '·' : cell;
                const tone = id === current ? 'bg-blue-700 text-white' : path.includes(id) ? 'bg-emerald-200 text-emerald-950'
                  : cell === '#' ? 'bg-slate-700 text-white' : depth !== undefined ? 'bg-sky-100 text-sky-950' : 'bg-slate-50 text-slate-700';
                return <span key={id} className={`rounded border border-slate-200 py-2 text-center font-mono text-sm ${tone}`}>{value}</span>;
              })}
            </div>
            <ValueCells label={mode === 'bfs' ? '队列（左端先出队）' : '调用栈（右端为栈顶）'}
              values={pending.map(id => `(${Math.floor(id / width)},${id % width})`)} />
          </div>
        )}
      </TracePlayer>
    </LabPanel>
  );
}

const experiments = [
  ['二叉树遍历', TraversalExperiment],
  ['哈夫曼树', HuffmanExperiment],
  ['BFS 与 DFS', GridSearchExperiment],
];
export function TreeSearchModule({ showCode }) {
  return <LabPage experiments={experiments} showCode={showCode} />;
}
