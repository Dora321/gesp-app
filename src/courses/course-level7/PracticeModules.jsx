import { useState } from 'react';
import { AlertTriangle, Check, CheckCircle, Clock, Code, Copy, Eye, Lightbulb, Target, Trophy, XCircle } from 'lucide-react';
import { Button as AccentButton } from '../CourseLevelUI';
import {
  reconstructTree, binarySearchTree, graphStorage, graphDfs, graphBfs,
  linearProbing, separateChaining, lis, lcs, boundedKnapsack, groupKnapsack, stableSorting,
} from './AlgorithmTemplates';

const Button = (props) => <AccentButton accent="indigo" {...props} />;

// -----------------------------------------------------------------------------
// Module: Code Trace (Placeholder for now, but enabled)
// -----------------------------------------------------------------------------
export const CodeTraceModule = () => (
  <div className="space-y-6">
    <div className="rounded-xl border-t-4 border-[var(--mw-line)] bg-[var(--mw-night)] p-6 text-white">
      <h2 className="text-2xl font-bold mb-2 flex items-center gap-3"><Eye /> 代码跟踪模拟器</h2>
      <p className="text-[var(--mw-on-night-2)]">观察 DFS 递归调用栈与 BFS 队列变化。</p>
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
          <h4 className="font-bold text-slate-700 text-sm">{title}</h4>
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

const templateGroups = [
  { title: '二叉树', templates: [reconstructTree, binarySearchTree] },
  { title: '图的存储与搜索', templates: [graphStorage, graphDfs, graphBfs] },
  { title: '哈希冲突处理', templates: [linearProbing, separateChaining] },
  { title: '动态规划与背包', templates: [lis, lcs, boundedKnapsack, groupKnapsack] },
  { title: '排序稳定性', templates: [stableSorting] },
];

export const TemplatesModule = () => (
  <div className="space-y-6">
    <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-3"><Code /> 万能代码模板</h2>
    {templateGroups.map(({ title, templates }) => (
      <section key={title} className="space-y-3">
        <h3 className="text-lg font-bold text-slate-800">{title}</h3>
        <div className="grid md:grid-cols-2 gap-6">
          {templates.map(template => <TemplateBlock key={template.title} {...template} />)}
        </div>
      </section>
    ))}
  </div>
);

// -----------------------------------------------------------------------------
// Module: Exam Tips
// -----------------------------------------------------------------------------
export const ExamTipsModule = () => (
  <div className="space-y-6">
    <div className="rounded-2xl border-t-4 border-[var(--mw-line)] bg-[var(--mw-night)] p-6 text-white">
      <h2 className="text-2xl font-bold mb-2 flex items-center gap-3"><Lightbulb /> 考场秘籍</h2>
      <p className="text-[var(--mw-on-night-2)]">GESP 七级满分避坑指南。</p>
    </div>

    <div className="grid md:grid-cols-3 gap-6">
      <div className="bg-blue-50 p-6 rounded-xl border border-blue-100">
        <h3 className="font-bold text-blue-800 mb-4 flex items-center gap-2"><Clock size={20} /> 时间复杂度</h3>
        <ul className="space-y-2 text-sm text-blue-900">
          <li>• <strong>DFS/BFS</strong>: 复杂度是 O(V+E)，不是 O(V^2)，前提是用邻接表。如果是邻接矩阵则是 O(V^2)。</li>
        </ul>
      </div>
      <div className="bg-green-50 p-6 rounded-xl border border-green-100">
        <h3 className="font-bold text-green-800 mb-4 flex items-center gap-2"><Target size={20} /> 空间陷阱</h3>
        <ul className="space-y-2 text-sm text-green-900">
          <li>• <strong>邻接矩阵</strong>: `int G[5000][5000]` 会爆内存 (25,000,000 * 4B ≈ 100MB)。超过 2000 个点必须用邻接表或者链式前向星。</li>
        </ul>
      </div>
      <div className="bg-purple-50 p-6 rounded-xl border border-purple-100">
        <h3 className="font-bold text-purple-800 mb-4 flex items-center gap-2"><AlertTriangle size={20} /> 易错点</h3>
        <ul className="space-y-2 text-sm text-purple-900">
          <li>• <strong>连通性</strong>: 题目不一定保证图是连通的。可能需要对每个未访问的点都跑一次 DFS/BFS。</li>
          <li>• <strong>Vis数组</strong>: 多组数据 (Test Cases) 时，切记 `memset(vis, 0, sizeof(vis))` 清空状态。</li>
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
      q: "一个有 n 个节点的完全二叉树，其高度约为？",
      opts: ["n", "n/2", "log2(n)", "n^2"],
      ans: 2,
      expl: "完全二叉树的高度是 log2(n)。这是二叉树查找效率高的原因。"
    },
    {
      q: "有 5 个顶点的无向完全图，共有多少条边？",
      opts: ["5", "10", "20", "25"],
      ans: 1,
      expl: "公式 n*(n-1)/2。5*4/2 = 10。"
    },
    {
      q: "BFS 寻找最短路径时，必须保证边的权值是？",
      opts: ["任意值", "正数", "负数", "全部相等(如1)"],
      ans: 3,
      expl: "普通 BFS 只能处理权值为 1 的图的最短路。带权图需要 Dijkstra。"
    },
    {
      q: "二叉树的前序遍历是根-左-右，中序是左-根-右。如果前序是 AB，中序是 BA，那么这棵树是？",
      opts: ["A是根，B是左孩子", "A是根，B是右孩子", "B是根，A是左孩子", "B是根，A是右孩子"],
      ans: 0,
      expl: "前序 A... 说明 A 是根。中序 ...A 说明 A 左边是 B，即 B 是左子树。所以 A 是根，B 是 A 的左孩子。"
    },
    {
      q: "DFS 适合解决什么问题？",
      opts: ["最短路径", "最小生成树", "迷宫寻路/穷举所有可能", "网络流"],
      ans: 2,
      expl: "DFS 本质是穷举，适合搜索所有可行解。"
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
    "树：区分度(Degree)、深度(Depth)、高度(Height)的概念。",
    "二叉树：弄清满二叉树与完全二叉树的区别 (完全二叉树最后一层左对齐)。",
    "图：如果 N=5000, 千万别开 adj[N][N]，会 MLE。用 vector<int> G[N]。",
    "搜索：BFS 在状态入队时判重，单目标搜索到达终点即可停止。",
    "哈希：能跟踪发生冲突后的探测位置或链地址法的桶内查找。",
    "动态规划：能分别写出 LIS、LCS 的状态，并区分多重背包与分组背包的选择限制。",
    "排序：能举例说明同键元素怎样在排序时换序。",
    "调试：图论题画图很重要，对着图单步调试代码。",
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
