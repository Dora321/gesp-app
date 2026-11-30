import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Calculator, Code, Database, GitBranch, Grid, Hash, Layers, Lightbulb, Search, Share2 } from 'lucide-react';
import { CodeBlock } from '../../components/CodeBlock';
import { Card, Button as AccentButton } from '../CourseLevelUI';
import {
  reconstructTree, binarySearchTree, graphDfs, graphBfs,
  linearProbing, separateChaining, lis, lcs, boundedKnapsack, groupKnapsack, stableSorting,
} from './AlgorithmTemplates';

const Button = (props) => <AccentButton accent="indigo" {...props} />;

const overviewTopics = [
  { id: 'tree', title: '二叉树还原与 BST', icon: GitBranch, color: 'bg-green-100 text-green-700', description: '复习前序、中序和后序遍历，用两组序列还原二叉树，手算二叉搜索树的查询与插入。' },
  { id: 'hash', title: '哈希表', icon: Hash, color: 'bg-blue-100 text-blue-700', description: '从键计算索引，比较开放定址法的线性探测和链地址法的分桶查找。' },
  { id: 'graph', title: '图的存储', icon: Share2, color: 'bg-purple-100 text-purple-700', description: '用邻接表和邻接矩阵表示同一张图，区分有向图和无向图，比较访问边与遍历邻点的开销。' },
  { id: 'search', title: '图上搜索与剪枝', icon: Search, color: 'bg-orange-100 text-orange-700', description: '用 DFS 判定可达性，用 BFS 求无权最短路，在网格上练习访问判重与泛洪。' },
  { id: 'dp', title: '复杂动态规划', icon: Database, color: 'bg-indigo-100 text-indigo-700', description: '掌握 LIS、LCS、二维线性 DP、区间 DP 和滚动数组，练习多重背包与分组背包。' },
  { id: 'sort', title: '排序稳定性', icon: Layers, color: 'bg-amber-100 text-amber-700', description: '复习常见排序，追踪同键元素的相对顺序，区分 sort 和 stable_sort。' },
];

export const OverviewModule = ({ onStart }) => (
  <div className="space-y-6 animate-fade-in">
    <div className="rounded-2xl border-t-4 border-[var(--mw-line)] bg-[var(--mw-night)] p-8 text-white">
      <h2 className="text-3xl font-bold mb-4">GESP C++ 七级冲刺指南</h2>
      <p className="text-lg mb-6 text-[var(--mw-on-night-2)]">
        掌握哈希冲突处理、图的遍历和动态规划的状态转移。二叉树、BST 和排序稳定性可作为前置复习。
      </p>
      <button
        onClick={() => onStart('tree')}
        className="flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--mw-on-night)] px-6 py-2 font-bold text-[var(--mw-night)] transition-colors hover:bg-white"
      >
        开始学习 <ArrowRight size={18} />
      </button>
    </div>

    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {overviewTopics.map(({ id, title, icon: Icon, color, description }) => (
        <button
          key={id}
          type="button"
          onClick={() => onStart(id)}
          className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:border-indigo-300 hover:shadow-md transition text-left"
        >
          <span className={`w-12 h-12 rounded-full flex items-center justify-center mb-4 ${color}`}>
            <Icon size={24} />
          </span>
          <span className="block text-lg font-bold text-slate-800 mb-2">{title}</span>
          <span className="block text-sm text-slate-600">{description}</span>
        </button>
      ))}
    </div>

    <Card className="p-5 space-y-2">
      <h3 className="font-bold text-slate-800">数学库函数</h3>
      <p className="text-sm text-slate-600">
        <code>&lt;cmath&gt;</code> 中，<code>sin</code> 和 <code>cos</code> 用弧度，
        <code>log(x)</code> 求自然对数且要求 <code>x &gt; 0</code>，
        <code>exp(x)</code> 求 <code>e</code> 的 <code>x</code> 次幂。
      </p>
    </Card>

    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
      <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
        <Calculator className="text-indigo-500" /> GESP 七级分数构成
      </h3>
      <div className="flex gap-2 mb-4">
        {[
          { name: "选择题", score: 30, color: "bg-blue-500", desc: "15题 概念/手算遍历" },
          { name: "判断题", score: 20, color: "bg-green-500", desc: "10题 性质辨析" },
          { name: "编程题", score: 50, color: "bg-purple-500", desc: "2题 算法应用" },
        ].map((item, idx) => (
          <div key={idx} className="flex-1">
            <div className={`h-10 ${item.color} rounded-lg flex items-center justify-center text-white font-bold text-sm`}>
              {item.name}: {item.score}分
            </div>
            <div className="text-xs text-slate-500 text-center mt-1">{item.desc}</div>
          </div>
        ))}
      </div>
      <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
        <p className="text-indigo-800 text-sm">
          写代码前先明确数据表示和状态含义。图题重点检查访问标记，动态规划题重点检查初值、转移来源和计算顺序。
        </p>
      </div>
    </div>

    {/* Self Assessment */}
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
      <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
        <Lightbulb className="text-yellow-500" /> 七级核心技能自测
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { skill: "二叉树还原", icon: "🌲", hint: "从前序找根，用中序分左右" },
          { skill: "BST 查询", icon: "🌱", hint: "按大小决定往哪边走" },
          { skill: "哈希冲突", icon: "🗂️", hint: "线性探测、链地址" },
          { skill: "图的存储", icon: "▦", hint: "邻接矩阵、邻接表" },
          { skill: "DFS / BFS", icon: "🔎", hint: "判重、提前结束" },
          { skill: "LIS / LCS", icon: "📈", hint: "结尾状态、前缀状态" },
          { skill: "多重 / 分组背包", icon: "🎒", hint: "统一从上一轮状态转移" },
          { skill: "稳定排序", icon: "↔️", hint: "对比同键元素的先后" },
        ].map((item, idx) => (
          <div
            key={idx}
            className="bg-slate-50 p-4 rounded-lg border border-slate-200 hover:border-indigo-300 hover:shadow-md transition-all group"
          >
            <div className="text-2xl mb-2">{item.icon}</div>
            <div className="font-medium text-slate-700 text-sm group-hover:text-indigo-600">{item.skill}</div>
            <div className="text-xs text-slate-400 mt-1">{item.hint}</div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

// --- Topic Modules ---

// 专题一：树与二叉树 (TreeModule)
export const TreeModule = () => {
  // Tree Visualization State
  const [traversal, setTraversal] = useState([]);
  const [activeNode, setActiveNode] = useState(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const timer = useRef(null);

  useEffect(() => () => clearInterval(timer.current), []);

  // Simple hardcoded binary tree structure: 1 -> (2, 3), 2 -> (4, 5), 3 -> (6, 7)
  const tree = { 1: [2, 3], 2: [4, 5], 3: [6, 7], 4: [], 5: [], 6: [], 7: [] };

  const runTraversal = (type) => {
    setIsAnimating(true);
    setTraversal([]);
    setActiveNode(null);

    let order = [];
    const preOrder = (n) => { if (!n) return; order.push(n); tree[n].forEach(child => preOrder(child)); };
    const inOrder = (n) => { if (!n) return; if (tree[n][0]) inOrder(tree[n][0]); order.push(n); if (tree[n][1]) inOrder(tree[n][1]); };
    const postOrder = (n) => { if (!n) return; tree[n].forEach(child => postOrder(child)); order.push(n); };

    if (type === 'pre') preOrder(1);
    if (type === 'in') inOrder(1);
    if (type === 'post') postOrder(1);

    let i = 0;
    timer.current = setInterval(() => {
      if (i >= order.length) {
        clearInterval(timer.current);
        setIsAnimating(false);
        setActiveNode(null);
        return;
      }
      const node = order[i++];
      setActiveNode(node);
      setTraversal(prev => [...prev, node]);
    }, 800);
  };

  return (
    <div className="space-y-6">
      <div className="bg-green-50 p-4 rounded-lg border border-green-100">
        <h3 className="font-bold text-green-800 mb-2">核心心法</h3>
        <p className="text-green-700">前序按根、左、右访问，中序按左、根、右访问，后序按左、右、根访问。每层都填满的 <code>k</code> 层二叉树有 <code>2^k − 1</code> 个结点。</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <h4 className="font-bold text-slate-700 mb-2 flex items-center gap-2"><Code size={18} /> 遍历代码模板</h4>
          <CodeBlock
            title="DFS Traversal (Recursion)"
            code={`void dfs(int u) {
    if(!u) return;
    // cout << u << " "; // 前序
    dfs(L[u]);
    // cout << u << " "; // 中序
    dfs(R[u]);
    // cout << u << " "; // 后序
}`}
          />
        </div>

        <Card className="p-5 bg-white">
          <h4 className="font-bold text-slate-700 mb-4 flex items-center gap-2"><GitBranch size={18} /> 遍历演示器</h4>
          <div className="relative h-48 border border-slate-100 rounded-lg bg-slate-50 mb-4 flex justify-center pt-4">
            {/* Manual SVG for Tree (1 root, 2-3 level 2, 4-7 level 3) */}
            <svg width="300" height="160" className="overflow-visible">
              <g stroke="#cbd5e1" strokeWidth="2">
                <line x1="150" y1="20" x2="80" y2="70" />
                <line x1="150" y1="20" x2="220" y2="70" />
                <line x1="80" y1="70" x2="45" y2="120" />
                <line x1="80" y1="70" x2="115" y2="120" />
                <line x1="220" y1="70" x2="185" y2="120" />
                <line x1="220" y1="70" x2="255" y2="120" />
              </g>
              {[
                { id: 1, x: 150, y: 20 },
                { id: 2, x: 80, y: 70 }, { id: 3, x: 220, y: 70 },
                { id: 4, x: 45, y: 120 }, { id: 5, x: 115, y: 120 }, { id: 6, x: 185, y: 120 }, { id: 7, x: 255, y: 120 }
              ].map(n => (
                <g key={n.id}>
                  <circle
                    cx={n.x} cy={n.y} r="15"
                    fill={activeNode === n.id ? "#10b981" : traversal.includes(n.id) ? "#d1fae5" : "white"}
                    stroke={activeNode === n.id ? "#059669" : "#94a3b8"} strokeWidth="2"
                    className="transition-all duration-300"
                  />
                  <text x={n.x} y={n.y} dy="5" textAnchor="middle" fill={activeNode === n.id ? "white" : "#475569"} fontSize="12" fontWeight="bold">
                    {n.id}
                  </text>
                </g>
              ))}
            </svg>
          </div>

          <div className="flex gap-2 justify-center mb-4">
            <Button size="sm" onClick={() => runTraversal('pre')} disabled={isAnimating} variant="outline">前序 (Pre)</Button>
            <Button size="sm" onClick={() => runTraversal('in')} disabled={isAnimating} variant="outline">中序 (In)</Button>
            <Button size="sm" onClick={() => runTraversal('post')} disabled={isAnimating} variant="outline">后序 (Post)</Button>
          </div>

          <div className="bg-slate-100 p-3 rounded text-sm text-center font-mono h-12 flex items-center justify-center text-slate-600">
            {traversal.length > 0 ? traversal.join(" -> ") : "点击按钮开始遍历"}
          </div>
        </Card>
      </div>
      <div className="grid md:grid-cols-2 gap-6">
        <Card className="p-5 space-y-4">
          <h3 className="font-bold text-slate-800">由遍历序列还原二叉树</h3>
          <p className="text-sm text-slate-600">
            结点值互异时，前序首项给出根，中序中根的左、右两段分别属于左右子树。若给的是后序，先取末项为根。用下标从后序末尾向前读时，先建右子树，再建左子树。
          </p>
          <p className="text-sm text-slate-600">
            例如前序为 <code>A B D C</code>、中序为 <code>D B A C</code>，根为 A，左子树以 B 为根且 D 是 B 的左孩子，右子树只有 C。只给前序和后序时，单孩子的位置可能有歧义。
          </p>
          <CodeBlock title={reconstructTree.title} code={reconstructTree.code} />
        </Card>
        <Card className="p-5 space-y-4">
          <h3 className="font-bold text-slate-800">二叉搜索树（BST）</h3>
          <p className="text-sm text-slate-600">
            值互异时，每个结点的左子树都比它小，右子树都比它大，所以中序遍历得到升序序列。查询或插入沿比较结果走一条路径，耗时 O(h)，其中 h 是树高。按升序插入可能使树退化成链。
          </p>
          <p className="text-sm text-slate-600">
            依次插入 <code>5、3、7、4</code>，查询 4 会访问 <code>5 → 3 → 4</code>，中序顺序是 <code>3、4、5、7</code>。
          </p>
          <CodeBlock title={binarySearchTree.title} code={binarySearchTree.code} />
        </Card>
      </div>
    </div>
  );
};

// 专题二：图论基础 (GraphModule)
export const GraphModule = () => {
  // Graph Matrix State
  const [edges, setEdges] = useState([]); // Array of strings "1-2"
  const nodes = [1, 2, 3, 4];

  const toggleEdge = (u, v) => {
    if (u === v) return;
    // Undirected graph logic
    const key1 = `${Math.min(u, v)}-${Math.max(u, v)}`;

    setEdges(prev => {
      if (prev.includes(key1)) return prev.filter(e => e !== key1);
      return [...prev, key1];
    });
  };

  const hasEdge = (u, v) => edges.includes(`${Math.min(u, v)}-${Math.max(u, v)}`);

  return (
    <div className="space-y-6">
      <div className="bg-purple-50 p-4 rounded-lg border border-purple-100">
        <h3 className="font-bold text-purple-800 mb-2">核心心法</h3>
        <p className="text-purple-700">邻接矩阵用 O(V²) 空间，判断两点间是否有边只需 O(1)。邻接表用 O(V + E) 空间，遍历一个点的邻点只需扫描这一行列表，适合稀疏图。无向边在两端各记一次，有向边只记起点到终点。</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <h4 className="font-bold text-slate-700 mb-2 flex items-center gap-2"><Grid size={18} /> 邻接矩阵 (Adjacency Matrix)</h4>
          <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-sm p-4">
            <table className="w-full text-center text-sm">
              <thead>
                <tr>
                  <th className="p-2 text-slate-400"></th>
                  {nodes.map(n => <th key={n} className="p-2 font-bold text-slate-700">{n}</th>)}
                </tr>
              </thead>
              <tbody>
                {nodes.map(i => (
                  <tr key={i}>
                    <td className="p-2 font-bold text-slate-700 border-r border-slate-100">{i}</td>
                    {nodes.map(j => (
                      <td key={j} className="p-1">
                        <button
                          onClick={() => toggleEdge(i, j)}
                          className={`w-8 h-8 rounded hover:bg-purple-100 transition-colors ${i === j ? 'bg-slate-50 text-slate-300 cursor-not-allowed' : hasEdge(i, j) ? 'bg-purple-600 text-white font-bold' : 'bg-slate-50 text-slate-400'}`}
                          disabled={i === j}
                        >
                          {hasEdge(i, j) ? 1 : 0}
                        </button>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-4 text-xs text-slate-500 text-center">
              点击格子添加/删除连边 (无向图)
            </div>
          </div>
        </div>

        <Card className="p-5 bg-white flex items-center justify-center relative min-h-[250px]">
          <h4 className="absolute top-5 left-5 font-bold text-slate-700 flex items-center gap-2"><Share2 size={18} /> 可视化视图</h4>

          <svg width="200" height="200" className="overflow-visible">
            {/* Edges */}
            {edges.map(e => {
              const [u, v] = e.split('-').map(Number);
              // Fixed positions for 1,2,3,4 in a square
              const pos = { 1: [50, 50], 2: [150, 50], 3: [150, 150], 4: [50, 150] };
              return (
                <line
                  key={e}
                  x1={pos[u][0]} y1={pos[u][1]}
                  x2={pos[v][0]} y2={pos[v][1]}
                  stroke="#9333ea" strokeWidth="3"
                />
              );
            })}
            {/* Nodes */}
            {[1, 2, 3, 4].map(id => {
              const pos = { 1: [50, 50], 2: [150, 50], 3: [150, 150], 4: [50, 150] };
              return (
                <g key={id}>
                  <circle cx={pos[id][0]} cy={pos[id][1]} r="20" fill="white" stroke="#64748b" strokeWidth="2" />
                  <text x={pos[id][0]} y={pos[id][1]} dy="5" textAnchor="middle" fontWeight="bold" fill="#334155">{id}</text>
                </g>
              )
            })}
          </svg>
        </Card>
      </div>
      <Card className="p-5 space-y-3">
        <h3 className="font-bold text-slate-800">同一张图的邻接表</h3>
        <ul className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-sm font-mono text-slate-700">
          {nodes.map(node => {
            const neighbors = nodes.filter(other => hasEdge(node, other));
            return (
              <li key={node} className="rounded bg-slate-50 p-2">
                {node} → [{neighbors.join(', ')}]
              </li>
            );
          })}
        </ul>
        <p className="text-sm text-slate-600">点击矩阵格子后，邻接表会同步更新。无向边使矩阵保持对称，列表长度等于这个点的度。</p>
      </Card>
    </div>
  );
};

// 专题三：搜索算法 (SearchModule)
const initialMaze = [
  [2, 0, 0, 0, 0],
  [0, 1, 1, 1, 0],
  [0, 0, 0, 0, 0],
  [0, 1, 1, 0, 0],
  [0, 0, 0, 0, 3],
];

export const SearchModule = () => {
  // Maze State
  const [grid, setGrid] = useState(initialMaze); // 0=path, 1=wall, 2=start, 3=end, 5=visited, 6=path-found
  const [isSearching, setIsSearching] = useState(false);

  const runBFS = async () => {
    if (isSearching) return;
    setIsSearching(true);
    const g = initialMaze.map(row => [...row]);
    // Simple queue based BFS visualization
    let q = [[0, 0]];
    let visited = new Set(["0,0"]);
    let parent = {}; // stringify coord -> stringify coord

    const dirs = [[0, 1], [1, 0], [0, -1], [-1, 0]];
    let found = false;

    const sleep = (ms) => new Promise(r => setTimeout(r, ms));

    while (q.length > 0) {
      let lvlSize = q.length;
      while (lvlSize--) {
        const [r, c] = q.shift();
        if (r === 4 && c === 4) { found = true; break; }

        for (let [dr, dc] of dirs) {
          const nr = r + dr, nc = c + dc;
          if (nr >= 0 && nr < 5 && nc >= 0 && nc < 5 && g[nr][nc] !== 1 && !visited.has(`${nr},${nc}`)) {
            visited.add(`${nr},${nc}`);
            parent[`${nr},${nc}`] = [r, c];
            q.push([nr, nc]);
            if (g[nr][nc] !== 3) g[nr][nc] = 5; // mark visited
          }
        }
      }
      setGrid(g.map(row => [...row])); // force update
      await sleep(200);
      if (found) break;
    }

    if (found) {
      let cur = [4, 4];
      while (cur) {
        const [r, c] = cur;
        if (g[r][c] !== 2 && g[r][c] !== 3) g[r][c] = 6;
        setGrid(g.map(row => [...row]));
        await sleep(100);
        const pKey = parent[`${r},${c}`];
        if (!pKey) break;
        cur = pKey;
      }
    }
    setIsSearching(false);
  };

  return (
    <div className="space-y-6">
      <div className="bg-orange-50 p-4 rounded-lg border border-orange-100">
        <h3 className="font-bold text-orange-800 mb-2">核心心法</h3>
        <p className="text-orange-700">BFS 用队列按距离逐层扩展，可求无权图的最短路。DFS 用递归或栈沿一条路径深入，常用于可达性和连通分量。</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <h4 className="font-bold text-slate-700 mb-2 flex items-center gap-2"><Search size={18} /> BFS 迷宫寻路 demo</h4>
          <Card className="p-4 flex flex-col items-center">
            <div className="grid grid-cols-5 gap-1 mb-4 bg-slate-900 p-2 rounded">
              {grid.map((row, r) => row.map((cell, c) => (
                <div key={`${r}-${c}`} className={`w-10 h-10 rounded-sm flex items-center justify-center transition-all duration-300
                                    ${cell === 0 ? 'bg-slate-700' : ''}
                                    ${cell === 1 ? 'bg-slate-500' : ''}
                                    ${cell === 2 ? 'bg-green-500 text-white font-bold' : ''}
                                    ${cell === 3 ? 'bg-red-500 text-white font-bold' : ''}
                                    ${cell === 5 ? 'bg-indigo-500/50 scale-90' : ''}
                                    ${cell === 6 ? 'bg-yellow-400 scale-100 shadow-lg' : ''}
                                `}>
                  {cell === 2 && 'S'}
                  {cell === 3 && 'E'}
                </div>
              )))}
            </div>
            <div className="flex gap-2">
              <Button size="sm" onClick={() => setGrid(initialMaze)} disabled={isSearching} variant="secondary">重置</Button>
              <Button size="sm" onClick={runBFS} disabled={isSearching}>开始 BFS 搜索</Button>
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="p-5 space-y-3 text-sm text-slate-600">
            <h4 className="font-bold text-slate-800">图搜索的判重与剪枝</h4>
            <p>DFS 到达目标后可沿递归立即返回。做可达性搜索时，进入结点便标记，跳过已访问结点。枚举简单路径时，访问标记只代表当前路径，回溯时需要撤销。</p>
            <p>BFS 在入队时标记，第一次到达同一状态的距离最短。如果规则还依赖剩余次数等信息，判重时应记录完整状态。针对单个目标，可以在目标出队时结束。</p>
            <p>迷宫是隐式图，四个方向是候选邻点。跳过越界、墙和已访问格子。泛洪填充可用同样的遍历标记起点连通的一整块区域。</p>
          </Card>
        </div>
      </div>
      <div className="grid md:grid-cols-2 gap-6">
        <CodeBlock title={graphDfs.title} code={graphDfs.code} />
        <CodeBlock title={graphBfs.title} code={graphBfs.code} />
      </div>
    </div>
  );
};

export const HashModule = () => (
  <div className="space-y-6">
    <Card className="p-5 space-y-3">
      <h3 className="font-bold text-slate-800">哈希表与冲突处理</h3>
      <p className="text-sm text-slate-600">
        哈希函数把键映射到表中的位置。表长为 7 时，<code>h(k) = k % 7</code> 会把 10 和 17 都映射到索引 3，这就是冲突。
        哈希分布均匀且负载因子受控时，查找的期望时间为 O(1)，大量冲突时最坏为 O(n)。
      </p>
      <p className="text-sm text-slate-600">
        <strong>开放定址法</strong>先放 10 到索引 3，随后把 17 放到 4。查询 17 会依次检查 3 和 4。
        线性探测到达表尾后绕回表头。若支持删除，用删除标记保留探测路径，查询遇到该标记要继续。
      </p>
      <p className="text-sm text-slate-600">
        用<strong>链地址法</strong>时，索引 3 的桶同时存储 10 和 17。查询和删除只扫描对应的桶。桶可以用链表或动态数组实现。
      </p>
    </Card>
    <div className="grid md:grid-cols-2 gap-6">
      <CodeBlock title={linearProbing.title} code={linearProbing.code} />
      <CodeBlock title={separateChaining.title} code={separateChaining.code} />
    </div>
  </div>
);

export const DPModule = () => (
  <div className="space-y-6">
    <Card className="p-5 space-y-3">
      <h3 className="font-bold text-slate-800">线性动态规划与二维状态</h3>
      <p className="text-sm text-slate-600">
        <strong>LIS</strong> 常用一维状态 <code>dp[i]</code>，表示以第 i 项结尾的最长严格上升子序列。初值为 1，只从更小的前项转移。例如 <code>3、1、2、2、4</code> 的 LIS 长度为 3。
      </p>
      <p className="text-sm text-slate-600">
        <strong>LCS</strong> 用二维状态记录两个前缀。空前缀的答案为 0。末尾字符相同时接在左上状态后，否则取上方与左方的较大值。例如 <code>ABC</code> 和 <code>AC</code> 的 LCS 长度为 2。
        只求长度时保留上一行和当前行，可把额外空间从 O(nm) 降到 O(m)。
      </p>
      <p className="text-sm text-slate-600">
        <strong>区间 DP</strong> 用 <code>dp[l][r]</code> 表示处理区间的最优值，按区间长度从短到长计算。例如相邻石子合并时，枚举最后一次合并的分割点，把两个子区间的最小代价与本段石子总数相加。
      </p>
    </Card>
    <div className="grid md:grid-cols-2 gap-6">
      <CodeBlock title={lis.title} code={lis.code} />
      <CodeBlock title={lcs.title} code={lcs.code} />
    </div>
    <Card className="p-5 space-y-3">
      <h3 className="font-bold text-slate-800">多重背包与分组背包</h3>
      <p className="text-sm text-slate-600">
        用 <code>dp[i][c]</code> 表示处理前 i 个物品种类或组后，容量至多为 c 时的最大价值。每轮只读取上一行，滚动数组可把空间压到 O(C)，其中 C 为容量。
      </p>
      <p className="text-sm text-slate-600">
        <strong>多重背包</strong>枚举当前物品选 0 到上限件。若物品重 2、价值 3、限 2 件，容量为 6 时也只能从该物品拿到 6 分。件数很大时可做二进制拆分，再按 0/1 背包处理。
      </p>
      <p className="text-sm text-slate-600">
        <strong>分组背包</strong>每组选零件或一件。若同组有两件重 2 的物品，价值分别为 3 和 4，即使容量为 4，也只能从该组拿到 4 分。
      </p>
    </Card>
    <div className="grid md:grid-cols-2 gap-6">
      <CodeBlock title={boundedKnapsack.title} code={boundedKnapsack.code} />
      <CodeBlock title={groupKnapsack.title} code={groupKnapsack.code} />
    </div>
  </div>
);

const sortComparison = [
  ['冒泡排序', '稳定', '只交换严格逆序的两个相邻元素。'],
  ['插入排序', '稳定', '只后移严格大于待插入值的元素。'],
  ['选择排序', '不稳定', '跨位置交换可能把同键元素调换顺序。'],
  ['归并排序', '可以稳定', '合并时遇到同键，先取左半段元素。'],
  ['快速排序', '通常不稳定', '常见的原地划分会跨位置交换元素。'],
  ['堆排序', '不稳定', '堆顶与末尾的交换可能调换同键元素。'],
];

export const SortModule = () => (
  <div className="space-y-6">
    <Card className="p-5 space-y-4">
      <h3 className="font-bold text-slate-800">排序稳定性对比</h3>
      <p className="text-sm text-slate-600">
        稳定排序会保留同键元素的原始相对顺序。以 <code>[2A, 2B, 1]</code> 为例，常见的选择排序把 1 与 2A 交换后得到 <code>[1, 2B, 2A]</code>，两条键为 2 的记录顺序反转。
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-slate-700">
          <thead className="border-b border-slate-200">
            <tr>
              <th scope="col" className="p-2 whitespace-nowrap">算法</th>
              <th scope="col" className="p-2 whitespace-nowrap">稳定性</th>
              <th scope="col" className="p-2">判断依据</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sortComparison.map(([name, stability, reason]) => (
              <tr key={name}>
                <th scope="row" className="p-2 font-medium whitespace-nowrap">{name}</th>
                <td className="p-2 whitespace-nowrap">{stability}</td>
                <td className="p-2">{reason}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-sm text-slate-600">
        C++ 的 <code>stable_sort</code> 保证等价元素的原始顺序，<code>sort</code> 无此保证。比较器使用严格比较，例如 <code>a.score &gt; b.score</code>。
      </p>
    </Card>
    <CodeBlock title={stableSorting.title} code={stableSorting.code} />
  </div>
);
