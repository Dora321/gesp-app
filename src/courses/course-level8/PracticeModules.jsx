import { useState } from 'react';
import { AlertTriangle, Check, CheckCircle, Clock, Code, Copy, Eye, Lightbulb, Target, Trophy, XCircle } from 'lucide-react';
import { Button as AccentButton } from '../CourseLevelUI';

const Button = (props) => <AccentButton accent="indigo" {...props} />;

// -----------------------------------------------------------------------------
// Module: Code Trace (Placeholder for now, but enabled)
// -----------------------------------------------------------------------------
export const CodeTraceModule = () => (
  <div className="space-y-6">
    <div className="rounded-xl border-t-4 border-[var(--mw-line)] bg-[var(--mw-night)] p-6 text-white">
      <h2 className="text-2xl font-bold mb-2 flex items-center gap-3"><Eye /> 代码跟踪模拟器</h2>
      <p className="text-[var(--mw-on-night-2)]">观察 Dijkstra 优先队列变化与 DP 状态转移过程。</p>
    </div>
    <div className="p-10 text-center bg-white rounded-xl border border-dashed border-slate-300 text-slate-500">
      🚧 施工中 (Coming Soon)
    </div>
  </div>
);

// -----------------------------------------------------------------------------
// Module: Templates
// -----------------------------------------------------------------------------
const TemplateBlock = ({ title, desc, code }) => {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-md transition-all">
      <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 flex justify-between items-center">
        <div>
          <h3 className="font-bold text-slate-700 text-sm">{title}</h3>
          <p className="text-xs text-slate-500 mt-0.5">{desc}</p>
        </div>
        <button onClick={handleCopy} className="text-slate-500 hover:text-blue-600 flex items-center gap-1 text-xs bg-white px-2 py-1 rounded border">
          {copied ? <Check size={12} /> : <Copy size={12} />} {copied ? '已复制' : '复制'}
        </button>
      </div>
      <div className="p-4 bg-slate-900 overflow-x-auto">
        <pre className="text-sm font-mono text-green-400"><code>{code}</code></pre>
      </div>
    </div>
  );
};

export const TemplatesModule = () => (
  <div className="space-y-6">
    <div className="flex items-center justify-between">
      <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-3"><Code /> 万能代码模板</h2>
      <span className="text-xs bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full font-bold">背诵 + 理解</span>
    </div>
    <div className="grid md:grid-cols-2 gap-6">
      <TemplateBlock
        title="1. Floyd-Warshall"
        desc="多源最短路 O(N^3)"
        code={`// init d[i][j] = INF, d[i][i] = 0
for(int k=1; k<=n; k++) {
    for(int i=1; i<=n; i++) {
        for(int j=1; j<=n; j++) {
            d[i][j] = min(d[i][j], d[i][k] + d[k][j]);
        }
    }
}`}
      />
      <TemplateBlock
        title="2. Kruskal (MST)"
        desc="并查集 + 贪心 O(E log E)"
        code={`struct Edge { int u, v, w; };
bool cmp(Edge a, Edge b) { return a.w < b.w; }

sort(edges, edges+m, cmp);
for(auto e : edges) {
    if(find(e.u) != find(e.v)) {
        unite(e.u, e.v);
        ans += e.w;
    }
}`}
      />
      <TemplateBlock
        title="3. 最长上升子序列 (LIS)"
        desc="O(N log N) 贪心优化"
        code={`vector<int> tail;
for(int x : nums) {
    if(tail.empty() || x > tail.back()) {
        tail.push_back(x);
    } else {
        *lower_bound(tail.begin(), tail.end(), x) = x;
    }
}
return tail.size();`}
      />
      <TemplateBlock
        title="4. 快速幂"
        desc="(a^b) % p"
        code={`long long qpow(long long a, long long b, long long p) {
    long long res = 1;
    while(b) {
        if(b & 1) res = (res * a) % p;
        a = (a * a) % p;
        b >>= 1;
    }
    return res;
}`}
      />
    </div>
  </div>
);

// -----------------------------------------------------------------------------
// Module: Exam Tips
// -----------------------------------------------------------------------------
export const ExamTipsModule = () => (
  <div className="space-y-6">
    <div className="rounded-2xl border-t-4 border-[var(--mw-line)] bg-[var(--mw-night)] p-6 text-white">
      <h2 className="text-2xl font-bold mb-2 flex items-center gap-3"><Lightbulb /> 考场秘籍</h2>
      <p className="text-[var(--mw-on-night-2)]">GESP 八级满分避坑指南。</p>
    </div>

    <div className="grid md:grid-cols-3 gap-6">
      <div className="bg-blue-50 p-6 rounded-xl border border-blue-100">
        <h3 className="font-bold text-blue-800 mb-4 flex items-center gap-2"><Clock size={20} /> 复杂度陷阱</h3>
        <ul className="space-y-2 text-sm text-blue-900">
          <li>• <strong>Floyd</strong>: 三重循环 $N^3$。N=1000 时绝对超时！只适用于 N&le;300。</li>
          <li>• <strong>SPFA</strong>: 很容易被卡到 $O(VE)$。正权图首选 Dijkstra ($O(E \log V)$)。</li>
        </ul>
      </div>
      <div className="bg-green-50 p-6 rounded-xl border border-green-100">
        <h3 className="font-bold text-green-800 mb-4 flex items-center gap-2"><Target size={20} /> 空间陷阱</h3>
        <ul className="space-y-2 text-sm text-green-900">
          <li>• <strong>DP数组</strong>: 注意内存限制。普通背包用滚动数组 ($1D$) 优化空间。</li>
          <li>• <strong>递归深度</strong>: 记忆化搜索时，防止栈溢出。</li>
        </ul>
      </div>
      <div className="bg-purple-50 p-6 rounded-xl border border-purple-100">
        <h3 className="font-bold text-purple-800 mb-4 flex items-center gap-2"><AlertTriangle size={20} /> 常见错误</h3>
        <ul className="space-y-2 text-sm text-purple-900">
          <li>• <strong>取模</strong>: 题目要求结果对 1e9+7 取模时，加减乘每一步都要取模！减法 `(a-b+MOD)%MOD`。</li>
          <li>• <strong>INF</strong>: `0x3f3f3f3f` 是好习惯。不要用 INT_MAX 避免加法溢出。</li>
        </ul>
      </div>
    </div>
  </div>
);

// -----------------------------------------------------------------------------
// Module: Practice
// -----------------------------------------------------------------------------
export const PracticeModule = () => {
  const [current, setCurrent] = useState(0);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [selected, setSelected] = useState(null);

  const questions = [
    {
      q: "对于有 N 个顶点的稠密图 (E ≈ N^2)，求单源最短路径最适合的算法是？",
      opts: ["Bellman-Ford", "SPFA", "朴素 Dijkstra", "堆优化 Dijkstra"],
      ans: 2,
      expl: "朴素 Dijkstra 复杂度 O(N^2)，适合稠密图。堆优化 O(E log N) 在稠密图时退化为 O(N^2 log N)。"
    },
    {
      q: "0/1 背包问题中，使用一维数组优化时，内层循环必须如何进行？",
      opts: ["从 0 到 Capacity 正序", "从 Capacity 到 0 倒序", "无所谓", "先正序后倒序"],
      ans: 1,
      expl: "必须倒序 (Capacity -> w[i])，是为了保证计算 dp[j] 时使用的是上一行的旧状态 dp[j-w[i]]，避免同一个物品被多次放入。"
    },
    {
      q: "杨辉三角第 n 行 (从0开始) 的第 k 个数表示什么？",
      opts: ["A(n, k)", "C(n, k)", "n^k", "k^n"],
      ans: 1,
      expl: "杨辉三角对应组合数 C(n, k)。"
    },
    {
      q: "在一个联通无向图中，最小生成树 (MST) 的边的权值之和是？",
      opts: ["唯一的", "不确定的", "最大的", "所有生成树中最小的"],
      ans: 3,
      expl: "MST 的定义就是权值和最小。虽然 MST 的形态可能不唯一(如果有相同权值的边)，但最小权值和是唯一的。"
    },
    {
      q: "Floyd 算法的三重循环中，最外层循环 k 代表什么？",
      opts: ["起点", "终点", "中间经过的节点", "边的权重"],
      ans: 2,
      expl: "Floyd 的核心思想是 DP：`f[k][i][j]` 表示只允许经过前 k 个点作为中转。所以 k 必须最先枚举。"
    }
  ];

  const q = questions[current];

  const handleAnswer = (idx) => {
    setSelected(idx);
    setShowResult(true);
    if (idx === q.ans) setScore(score + 1);
  };

  const next = () => {
    if (current < questions.length - 1) {
      setCurrent(current + 1);
      setShowResult(false);
      setSelected(null);
    } else {
      alert(`练习结束！得分：${score + (selected === q.ans ? 0 : 0)}/${questions.length}`);
      setCurrent(0);
      setScore(0);
      setShowResult(false);
      setSelected(null);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
        <div className="bg-slate-50 p-6 border-b border-slate-200 flex justify-between items-center">
          <h3 className="font-bold text-slate-800 flex items-center gap-2"><Trophy className="text-yellow-500" /> 真题模拟小测</h3>
          <span className="text-xs bg-white border px-2 py-1 rounded text-slate-500">Q {current + 1} / {questions.length}</span>
        </div>
        <div className="p-8">
          <h4 className="text-lg font-bold text-slate-800 mb-6">{q.q}</h4>
          <div className="space-y-3">
            {q.opts.map((opt, idx) => (
              <button
                key={idx}
                disabled={showResult}
                onClick={() => handleAnswer(idx)}
                className={`w-full p-4 rounded-xl text-left border-2 transition-all flex justify-between items-center
                    ${showResult
                    ? idx === q.ans
                      ? 'border-green-500 bg-green-50 text-green-900'
                      : idx === selected
                        ? 'border-red-500 bg-red-50 text-red-900'
                        : 'opacity-50 border-slate-100'
                    : 'border-slate-100 hover:border-indigo-400 hover:bg-indigo-50 text-slate-700'}`}
              >
                <span className="font-medium">{String.fromCharCode(65 + idx)}. {opt}</span>
                {showResult && idx === q.ans && <CheckCircle size={20} className="text-green-600" />}
                {showResult && idx === selected && idx !== q.ans && <XCircle size={20} className="text-red-600" />}
              </button>
            ))}
          </div>
          {showResult && (
            <div className="mt-6 animate-fade-in">
              <div className={`p-4 rounded-xl text-sm ${selected === q.ans ? 'bg-green-100 text-green-800' : 'bg-red-50 text-red-800'}`}>
                <p className="font-bold mb-1">{selected === q.ans ? '回答正确！' : '回答错误'}</p>
                <p>{q.expl}</p>
              </div>
              <Button onClick={next} variant="primary" className="w-full mt-4">
                {current < questions.length - 1 ? '下一题' : '查看结果'}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// -----------------------------------------------------------------------------
// Module: CheckList
// -----------------------------------------------------------------------------
export const CheckListModule = () => {
  const items = [
    "图论：背诵 Dijkstra (Priority Queue) 和 Kruskal 模板，能 3 分钟内默写。",
    "DP：理解 0/1 背包的一维优化原理。对于 LIS/LCS 等经典模型要烂熟于心。",
    "复杂度：看到 N=1000 想到 N^2，看到 N=10^5 想到 N log N。",
    "数学：遇到大数取模题目，检查每一步运算是否都取模了。减法记得 +MOD 再 %MOD。",
    "心态：DP 题如果一时想不出状态转移，尝试从小规模数据找规律 (打表找规律)。",
  ];
  return (
    <div className="max-w-2xl mx-auto">
      <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
        <CheckCircle className="text-green-600" />
        考前冲刺 CheckList
      </h3>
      <div className="bg-white rounded-lg shadow-sm border border-slate-200 divide-y divide-slate-100">
        {items.map((item, idx) => (
          <div key={idx} className="p-4 flex items-start gap-3 hover:bg-slate-50 transition-colors">
            <div className="w-6 h-6 rounded-full border-2 border-slate-300 flex items-center justify-center text-xs font-bold text-slate-400 mt-0.5">
              {idx + 1}
            </div>
            <span className="text-slate-700">{item}</span>
          </div>
        ))}
      </div>
    </div>
  )
};
