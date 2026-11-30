import { useState } from 'react';
import { ArrowRight, Calculator, Code, Database, Hash, Layout, Lightbulb, Map, Share2, Target } from 'lucide-react';
import { CodeBlock } from '../../components/CodeBlock';
import { Card, Button as AccentButton } from '../CourseLevelUI';

const Button = (props) => <AccentButton accent="indigo" {...props} />;

// Overview Module
export const OverviewModule = ({ onStart }) => (
  <div className="space-y-6 animate-fade-in">
    <div className="rounded-2xl border-t-4 border-[var(--mw-line)] bg-[var(--mw-night)] p-8 text-white">
      <h1 className="text-3xl font-bold mb-4">GESP C++ 八级巅峰指南</h1>
      <p className="text-lg mb-6 text-[var(--mw-on-night-2)]">
        算法皇冠上的明珠。征服图论最短路与最小生成树，掌握动态规划(DP)的状态转移，向竞赛级选手进阶。
      </p>
      <button
        onClick={() => onStart('graph_alg')}
        className="flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--mw-on-night)] px-6 py-2 font-bold text-[var(--mw-night)] transition-colors hover:bg-white"
      >
        开始挑战 <ArrowRight size={18} />
      </button>
    </div>

    <div className="grid md:grid-cols-3 gap-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition">
        <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-4">
          <Share2 size={24} />
        </div>
        <h3 className="text-lg font-bold text-slate-800 mb-2">图论进阶</h3>
        <p className="text-slate-600 text-sm">
          最短路径(Dijkstra/Floyd)、最小生成树(Prim/Kruskal)、快速幂与数论。
        </p>
      </div>

      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition">
        <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-4">
          <Database size={24} />
        </div>
        <h3 className="text-lg font-bold text-slate-800 mb-2">动态规划</h3>
        <p className="text-slate-600 text-sm">
          决策的艺术。背包问题(0/1, 完全)、线性DP、状态定义与转移方程。
        </p>
      </div>

      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition">
        <div className="w-12 h-12 bg-teal-100 text-teal-600 rounded-full flex items-center justify-center mb-4">
          <Hash size={24} />
        </div>
        <h3 className="text-lg font-bold text-slate-800 mb-2">组合数学</h3>
        <p className="text-slate-600 text-sm">
          计数的智慧。排列组合 $C(n,k)$、杨辉三角、同余运算与逆元。
        </p>
      </div>
    </div>

    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
      <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
        <Calculator className="text-indigo-500" /> GESP 八级分数构成
      </h3>
      <div className="flex gap-2 mb-4">
        {[
          { name: "选择题", score: 30, color: "bg-blue-500", desc: "15题 算法/数学" },
          { name: "判断题", score: 20, color: "bg-green-500", desc: "10题 概念/复杂度" },
          { name: "编程题", score: 50, color: "bg-purple-500", desc: "2题 图论/DP" },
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
          <strong>💡 核心考点：</strong>八级是真正迈向算法竞赛的门槛。<b>DP (Dynamic Programming)</b> 是绝对的难点，需要大量的练习来培养"状态"的感觉。图论算法则需要背诵模板 (尤其是 Dijkstra 和 Kruskal)。
        </p>
      </div>
    </div>

    {/* Self Assessment */}
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
      <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
        <Lightbulb className="text-yellow-500" /> 八级核心技能自测
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { skill: "Dijkstra", icon: "🚀", hint: "Shortest Path" },
          { skill: "Floyd", icon: "🌐", hint: "All-Pairs Path" },
          { skill: "Union-Find", icon: "🤝", hint: "Disjoint Sets" },
          { skill: "Fast Power", icon: "⚡", hint: "a^b % m" },
          { skill: "0/1 Knapsack", icon: "🎒", hint: "DP Basics" },
          { skill: "LCS/LIS", icon: "📏", hint: "Linear DP" },
          { skill: "Combinatorics", icon: "🎲", hint: "C(n,k)" },
          { skill: "Modulo", icon: "➗", hint: "(a*b)%m" },
        ].map((item, idx) => (
          <div
            key={idx}
            className="bg-slate-50 p-4 rounded-lg border border-slate-200 hover:border-indigo-300 hover:shadow-md transition-all cursor-pointer group"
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

// 专题一：图论进阶 (GraphAlgModule)
export const GraphAlgModule = () => {
  // Dijkstra Visualization State
  const [dist, setDist] = useState({ 1: 0, 2: Infinity, 3: Infinity, 4: Infinity });
  const [visited, setVisited] = useState([]);
  const [activeNode, setActiveNode] = useState(null);
  const [isAnimating, setIsAnimating] = useState(false);

  // Graph: 1 ->(2, w=5), 1 ->(3, w=2), 3 ->(2, w=1), 2 ->(4, w=3), 3 ->(4, w=7)
  // Shortest 1 -> 4: 1->3 (2) -> 2 (2+1=3) -> 4 (3+3=6)

  const runDijkstra = () => {
    setIsAnimating(true);
    setDist({ 1: 0, 2: Infinity, 3: Infinity, 4: Infinity });
    setVisited([]);
    setActiveNode(null);

    const steps = [
      { n: 1, d: { 1: 0, 2: 5, 3: 2, 4: Infinity }, v: [1], desc: "Start at 1. Update neibs 2(5), 3(2)." },
      { n: 3, d: { 1: 0, 2: 3, 3: 2, 4: 9 }, v: [1, 3], desc: "Pick min dist 3. Update 2(2+1=3), 4(2+7=9)." },
      { n: 2, d: { 1: 0, 2: 3, 3: 2, 4: 6 }, v: [1, 3, 2], desc: "Pick min dist 2. Update 4(3+3=6)." },
      { n: 4, d: { 1: 0, 2: 3, 3: 2, 4: 6 }, v: [1, 3, 2, 4], desc: "Pick min dist 4. Done." }
    ];

    let i = 0;
    const interval = setInterval(() => {
      if (i >= steps.length) {
        clearInterval(interval);
        setIsAnimating(false);
        return;
      }
      const s = steps[i];
      setActiveNode(s.n);
      setDist(s.d);
      setVisited(s.v);
      i++;
    }, 1500);
  };

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
        <h3 className="font-bold text-blue-800 mb-2">核心心法</h3>
        <p className="text-blue-700"><b>Dijkstra</b>: 贪心。每次找离起点最近的未访问点，用它去松弛 (relax) 邻居。只适用非负权图。<br /><b>Floyd</b>: DP思想。`f[k][i][j]` 中转前k个点。适用多源最短路，N&lt;300。</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <h4 className="font-bold text-slate-700 mb-2 flex items-center gap-2"><Code size={18} /> Dijkstra Template</h4>
          <CodeBlock
            title="Dijkstra (Priority Queue)"
            code={`priority_queue<PII, vector<PII>, greater<PII>> q;
memset(dist, 0x3f, sizeof(dist));
dist[start] = 0;
q.push({0, start});

while(!q.empty()) {
    auto t = q.top(); q.pop();
    int u = t.second;
    if(vis[u]) continue;
    vis[u] = true;

    for(auto edge : G[u]) {
        int v = edge.to, w = edge.w;
        if(dist[v] > dist[u] + w) {
            dist[v] = dist[u] + w;
            q.push({dist[v], v});
        }
    }
}`}
          />
        </div>

        <Card className="p-5 bg-white">
          <h4 className="font-bold text-slate-700 mb-4 flex items-center gap-2"><Map size={18} /> Dijkstra 演示</h4>
          <div className="relative h-48 border border-slate-100 rounded-lg bg-slate-50 mb-4 flex items-center justify-center">
            {/* Manual SVG Graph */}
            <svg width="300" height="180" className="overflow-visible">
              {/* Edges */}
              <g stroke="#cbd5e1" strokeWidth="2">
                <line x1="50" y1="90" x2="150" y2="40" /> {/* 1-2 */}
                <line x1="50" y1="90" x2="150" y2="140" /> {/* 1-3 */}
                <line x1="150" y1="140" x2="150" y2="40" /> {/* 3-2 */}
                <line x1="150" y1="40" x2="250" y2="90" /> {/* 2-4 */}
                <line x1="150" y1="140" x2="250" y2="90" /> {/* 3-4 */}
              </g>
              {/* Weights */}
              <g fontSize="10" fill="#64748b" className="bg-white">
                <rect x="90" y="55" width="12" height="12" fill="white" /> <text x="96" y="65" textAnchor="middle">5</text>
                <rect x="90" y="115" width="12" height="12" fill="white" /> <text x="96" y="125" textAnchor="middle">2</text>
                <rect x="155" y="90" width="12" height="12" fill="white" /> <text x="161" y="100" textAnchor="middle">1</text>
                <rect x="200" y="55" width="12" height="12" fill="white" /> <text x="206" y="65" textAnchor="middle">3</text>
                <rect x="200" y="115" width="12" height="12" fill="white" /> <text x="206" y="125" textAnchor="middle">7</text>
              </g>

              {[
                { id: 1, x: 50, y: 90 }, { id: 2, x: 150, y: 40 }, { id: 3, x: 150, y: 140 }, { id: 4, x: 250, y: 90 }
              ].map(n => (
                <g key={n.id}>
                  <circle
                    cx={n.x} cy={n.y} r="18"
                    fill={activeNode === n.id ? "#f59e0b" : visited.includes(n.id) ? "#10b981" : "white"}
                    stroke={activeNode === n.id ? "#d97706" : "#94a3b8"} strokeWidth="2"
                    className="transition-all duration-300"
                  />
                  <text x={n.x} y={n.y} dy="5" textAnchor="middle" fill={activeNode === n.id ? "white" : "#475569"} fontSize="12" fontWeight="bold">
                    {n.id}
                  </text>
                  <text x={n.x} y={n.y - 25} textAnchor="middle" fill="#ea580c" fontSize="10" fontWeight="bold">
                    {dist[n.id] === Infinity ? '∞' : dist[n.id]}
                  </text>
                </g>
              ))}
            </svg>
          </div>

          <div className="flex gap-2 justify-center mb-4">
            <Button size="sm" onClick={runDijkstra} disabled={isAnimating}>开始 Dijkstra</Button>
          </div>

          <div className="bg-slate-100 p-3 rounded text-sm text-center text-slate-600">
            {activeNode ? `正在处理节点 ${activeNode}...` : "点击按钮开始寻找 1 到 4 的最短路"}
          </div>
        </Card>
      </div>
    </div>
  );
};

// 专题二：动态规划 (DPModule)
export const DPModule = () => {
  // 0/1 Knapsack: Cap=5. Items: (w2, v3), (w3, v4), (w4, v5), (w5, v6)
  // dp[i][j] = max(dp[i-1][j], dp[i-1][j-w] + v)
  // Final table for reference
  //    0 1 2 3 4 5  (Capacity)
  // 0  0 0 0 0 0 0
  // 1  0 0 3 3 3 3  (Items: 1)
  // 2  0 0 3 4 4 7  (Items: 1, 2)
  // 3  0 0 3 4 5 7  (Items: 1, 2, 3)

  return (
    <div className="space-y-6">
      <div className="bg-red-50 p-4 rounded-lg border border-red-100">
        <h3 className="font-bold text-red-800 mb-2">核心心法</h3>
        <p className="text-red-700">DP 是<b>状态</b>的艺术。关键在于定义 `dp[i][j]` 是什么意思，以及如何从子问题转移而来。0/1背包倒序循环，完全背包正序循环。</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <h4 className="font-bold text-slate-700 mb-2 flex items-center gap-2"><Database size={18} /> 0/1 背包模板</h4>
          <CodeBlock
            title="1D Array Optimization"
            code={`// dp[j] 表示容量为 j 时的最大价值
for(int i=0; i<n; i++) {
    for(int j=Capacity; j>=w[i]; j--) { // 倒序
        dp[j] = max(dp[j], dp[j-w[i]] + v[i]);
    }
}`}
          />
        </div>

        <Card className="p-5 bg-white">
          <h4 className="font-bold text-slate-700 mb-4 flex items-center gap-2"><Layout size={18} /> DP 表格可视化 (二维)</h4>
          <div className="overflow-x-auto">
            <table className="w-full text-center text-sm border-collapse">
              <thead>
                <tr className="bg-slate-100">
                  <th className="p-2 border border-slate-200">i \\ Cap</th>
                  {[0, 1, 2, 3, 4, 5].map(c => <th key={c} className="p-2 border border-slate-200">{c}</th>)}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="p-2 border border-slate-200 font-bold bg-slate-50">Init</td>
                  {[0, 0, 0, 0, 0, 0].map((v, i) => <td key={i} className="p-2 border border-slate-200 text-slate-400">{v}</td>)}
                </tr>
                <tr>
                  <td className="p-2 border border-slate-200 font-bold bg-slate-50">Item 1 (2,3)</td>
                  {[0, 0, 3, 3, 3, 3].map((v, i) => <td key={i} className={`p-2 border border-slate-200 ${i >= 2 ? 'text-indigo-600 font-bold bg-indigo-50' : ''}`}>{v}</td>)}
                </tr>
                <tr>
                  <td className="p-2 border border-slate-200 font-bold bg-slate-50">Item 2 (3,4)</td>
                  {[0, 0, 3, 4, 4, 7].map((v, i) => <td key={i} className={`p-2 border border-slate-200 ${i >= 3 ? 'text-indigo-600 font-bold bg-indigo-50' : ''}`}>{v}</td>)}
                </tr>
                <tr>
                  <td className="p-2 border border-slate-200 font-bold bg-slate-50">Item 3 (4,5)</td>
                  {[0, 0, 3, 4, 5, 7].map((v, i) => <td key={i} className={`p-2 border border-slate-200 ${i === 4 ? 'text-indigo-600 font-bold bg-indigo-50' : ''}`}>{v}</td>)}
                </tr>
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
};

// 专题三：组合数学 (MathModule)
export const MathModule = () => (
  <div className="space-y-6">
    <div className="bg-teal-50 p-4 rounded-lg border border-teal-100">
      <h3 className="font-bold text-teal-800 mb-2">核心心法</h3>
      <p className="text-teal-700">不要硬算阶乘！$C(n, m)$ 可以用杨辉三角预处理 (DP思想)，或者用逆元计算 (当 m 很大时)。记得随时<b>取模</b>。</p>
    </div>

    <div className="grid md:grid-cols-2 gap-6">
      <div>
        <h4 className="font-bold text-slate-700 mb-2 flex items-center gap-2"><Code size={18} /> 杨辉三角模板</h4>
        <CodeBlock
          title="Pascal Triangle"
          code={`// c[i][j] = C(i, j)
for(int i=0; i<=n; i++) {
    c[i][0] = 1;
    for(int j=1; j<=i; j++) {
        c[i][j] = (c[i-1][j] + c[i-1][j-1]) % MOD;
    }
}`}
        />
      </div>
      <Card className="p-5 bg-white">
        <h4 className="font-bold text-slate-700 mb-4 flex items-center gap-2"><Target size={18} /> 杨辉三角演示</h4>
        <div className="flex flex-col items-center gap-2 font-mono text-sm">
          <div className="flex gap-4">
            <div className="w-8 h-8 flex items-center justify-center bg-teal-100 rounded">1</div>
          </div>
          <div className="flex gap-4">
            <div className="w-8 h-8 flex items-center justify-center bg-teal-100 rounded">1</div>
            <div className="w-8 h-8 flex items-center justify-center bg-teal-100 rounded">1</div>
          </div>
          <div className="flex gap-4">
            <div className="w-8 h-8 flex items-center justify-center bg-teal-100 rounded">1</div>
            <div className="w-8 h-8 flex items-center justify-center bg-teal-200 font-bold rounded ring-2 ring-teal-400">2</div>
            <div className="w-8 h-8 flex items-center justify-center bg-teal-100 rounded">1</div>
          </div>
          <div className="flex gap-4">
            <div className="w-8 h-8 flex items-center justify-center bg-teal-100 rounded">1</div>
            <div className="w-8 h-8 flex items-center justify-center bg-teal-200 font-bold rounded">3</div>
            <div className="w-8 h-8 flex items-center justify-center bg-teal-200 font-bold rounded">3</div>
            <div className="w-8 h-8 flex items-center justify-center bg-teal-100 rounded">1</div>
          </div>
        </div>
        <div className="text-center mt-4 text-xs text-slate-400">
          每个数等于它"肩膀"上两个数之和。<br /> C(n, k) = C(n-1, k) + C(n-1, k-1)
        </div>
      </Card>
    </div>
  </div>
);
