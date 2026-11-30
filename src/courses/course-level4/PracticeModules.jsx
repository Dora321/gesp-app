import { useEffect, useState } from 'react';
import { AlertTriangle, ArrowRightLeft, Check, CheckCircle, Clock, Code, Copy, Eye, Info, Lightbulb, Play, RefreshCw, Target, Trophy, XCircle } from 'lucide-react';
import { Card, Button as AccentButton } from '../CourseLevelUI';

const Button = (props) => <AccentButton accent="blue" {...props} />;

// 考前清单 (CheckListModule)
export const CheckListModule = () => {
  const items = [
    "头文件：#include <bits/stdc++.h> (推荐) 或 <iostream>, <algorithm>, <vector>",
    "函数：所有非 void 函数必须有返回值，否则判题会有误。",
    "数组：结构体数组大小要比 N 稍微大一点。",
    "类型：涉及乘积计算或大数累加，务必使用 long long。",
    "调试：遇到死循环检查 for/while 退出条件；遇到输出不对检查变量初始化。"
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

// -----------------------------------------------------------------------------
// Module: Code Trace
// -----------------------------------------------------------------------------
export const CodeTraceModule = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedExample, setSelectedExample] = useState(0);

  const examples = [
    {
      title: "结构体排序",
      code: `struct Node { int x, y; };\nbool cmp(Node a, Node b) {\n    return a.x < b.x;\n}\nNode arr[3] = {{3,1}, {1,5}, {2,8}};\nsort(arr, arr+3, cmp);`,
      steps: [
        { line: 5, vars: { arr: "[{3,1}, {1,5}, {2,8}]" }, desc: "初始化结构体数组", output: "" },
        { line: 6, vars: { arr: "..." }, desc: "调用 sort 函数", output: "" },
        { line: 2, vars: { a: "{3,1}", b: "{1,5}" }, desc: "比较: 3 < 1 ? False", output: "" },
        { line: 2, vars: { a: "{1,5}", b: "{3,1}" }, desc: "交换后继续比较...", output: "" },
        { line: 2, vars: { a: "{3,1}", b: "{2,8}" }, desc: "比较: 3 < 2 ? False", output: "" },
        { line: 6, vars: { arr: "[{1,5}, {2,8}, {3,1}]" }, desc: "排序完成", output: "" }
      ]
    },
    {
      title: "递归函数(简单)",
      code: `void func(int n) {\n    if(n==0) return;\n    cout << n << " ";\n    func(n-1);\n}\nint main() { func(3); }`,
      steps: [
        { line: 6, vars: { n: "-" }, desc: "main 调用 func(3)", output: "" },
        { line: 1, vars: { n: 3 }, desc: "进入 func(3)", output: "" },
        { line: 2, vars: { n: 3 }, desc: "3==0? False", output: "" },
        { line: 3, vars: { n: 3 }, desc: "输出 3", output: "3 " },
        { line: 4, vars: { n: 3 }, desc: "递归调用 func(2)", output: "3 " },
        { line: 1, vars: { n: 2 }, desc: "进入 func(2)", output: "3 " },
        { line: 2, vars: { n: 2 }, desc: "2==0? False", output: "3 " },
        { line: 3, vars: { n: 2 }, desc: "输出 2", output: "3 2 " },
        { line: 4, vars: { n: 2 }, desc: "递归调用 func(1)", output: "3 2 " },
        { line: 1, vars: { n: 1 }, desc: "进入 func(1)", output: "3 2 " },
        { line: 3, vars: { n: 1 }, desc: "输出 1", output: "3 2 1 " },
        { line: 4, vars: { n: 1 }, desc: "递归调用 func(0)", output: "3 2 1 " },
        { line: 2, vars: { n: 0 }, desc: "0==0? True, Return", output: "3 2 1 " }
      ]
    }
  ];

  const example = examples[selectedExample];
  const step = example.steps[currentStep];

  useEffect(() => {
    if (isPlaying && currentStep < example.steps.length - 1) {
      const timer = setTimeout(() => setCurrentStep(c => c + 1), 1500);
      return () => clearTimeout(timer);
    } else {
      setIsPlaying(false);
    }
  }, [isPlaying, currentStep, example.steps.length]);

  return (
    <div className="space-y-6">
      <div className="rounded-xl border-t-4 border-[var(--mw-line)] bg-[var(--mw-night)] p-6 text-white">
        <h2 className="text-2xl font-bold mb-2 flex items-center gap-3">
          <Eye /> 代码跟踪模拟器
        </h2>
        <p className="text-[var(--mw-on-night-2)]">
          透视函数调用栈与排序过程，理解代码背后的逻辑。
        </p>
      </div>

      <div className="flex gap-2">
        {examples.map((ex, idx) => (
          <Button
            key={idx}
            variant={selectedExample === idx ? "primary" : "secondary"}
            onClick={() => { setSelectedExample(idx); setCurrentStep(0); setIsPlaying(false); }}
            className="text-sm"
          >
            {ex.title}
          </Button>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-slate-900 rounded-xl overflow-hidden shadow-lg border border-slate-700">
          <div className="bg-slate-800 px-4 py-2 text-xs text-slate-400 border-b border-slate-700 font-mono flex gap-2">
            <div className="flex gap-1.5 pt-1">
              <div className="w-2.5 h-2.5 rounded-full bg-red-500"></div>
              <div className="w-2.5 h-2.5 rounded-full bg-yellow-500"></div>
              <div className="w-2.5 h-2.5 rounded-full bg-green-500"></div>
            </div>
            trace.cpp
          </div>
          <div className="p-4 font-mono text-sm">
            {example.code.split('\n').map((line, idx) => (
              <div key={idx} className={`py-1 px-2 rounded flex ${step.line === idx + 1 ? 'bg-yellow-500/30 border-l-4 border-yellow-400' : ''}`}>
                <span className="text-slate-600 w-6 text-right mr-4 select-none">{idx + 1}</span>
                <span className="text-blue-100 whitespace-pre">{line}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <Card className="p-4">
            <div className="flex justify-between items-center mb-4">
              <h4 className="font-bold text-slate-700 flex items-center gap-2"><Play size={18} className="text-blue-600" /> 控制台</h4>
              <span className="text-xs bg-slate-100 text-slate-500 px-2 py-1 rounded">Step {currentStep + 1}/{example.steps.length}</span>
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}><ArrowRightLeft size={16} className="rotate-180" /></Button>
              <Button
                variant={isPlaying ? "success" : "primary"}
                onClick={() => setIsPlaying(!isPlaying)}
                className="flex-1"
              >
                {isPlaying ? '⏸ 暂停' : '▶ 播放'}
              </Button>
              <Button variant="secondary" onClick={() => setCurrentStep(Math.min(example.steps.length - 1, currentStep + 1))}><ArrowRightLeft size={16} /></Button>
              <Button variant="secondary" onClick={() => { setCurrentStep(0); setIsPlaying(false); }}><RefreshCw size={16} /></Button>
            </div>
          </Card>

          <Card className="p-4">
            <h4 className="font-bold text-slate-700 mb-3 flex items-center gap-2"><ArrowRightLeft size={18} className="text-purple-600" /> 变量监视</h4>
            <div className="grid grid-cols-2 gap-3">
              {Object.entries(step.vars).map(([k, v]) => (
                <div key={k} className="bg-slate-50 p-2 rounded border border-slate-100">
                  <div className="text-xs text-slate-400 mb-1">{k}</div>
                  <div className="font-bold text-slate-800 font-mono truncate">{v}</div>
                </div>
              ))}
            </div>
          </Card>

          <div className={`p-4 rounded-xl border transition-colors ${step.output ? 'bg-green-50 border-green-200' : 'bg-slate-50 border-slate-200'}`}>
            <div className="flex gap-3">
              <div className={`mt-0.5 ${step.output ? 'text-green-600' : 'text-slate-400'}`}>
                {step.output ? <CheckCircle size={18} /> : <Info size={18} />}
              </div>
              <div>
                <div className={`font-medium text-sm ${step.output ? 'text-green-800' : 'text-slate-600'}`}>{step.desc}</div>
                {step.output && <div className="mt-2 bg-slate-900 text-green-400 px-2 py-1 rounded text-xs font-mono inline-block">Output: {step.output}</div>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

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
        title="1. 结构体与自定义排序"
        desc="最常用的多关键字排序模板"
        code={`struct Node {
    int id, score;
};
// 降序排列，分数相同按学号小都排
bool cmp(Node a, Node b) {
    if(a.score != b.score) return a.score > b.score;
    return a.id < b.id;
}
// 使用: sort(arr, arr+n, cmp);`}
      />
      <TemplateBlock
        title="2. 质数判断函数"
        desc="封装好的 bool 函数"
        code={`bool isPrime(int n) {
    if(n < 2) return false;
    for(int i=2; i*i<=n; i++) {
        if(n % i == 0) return false;
    }
    return true;
}`}
      />
      <TemplateBlock
        title="3. 数组元素交换"
        desc="手动 swap 及其逻辑"
        code={`void mySwap(int &a, int &b) {
    int temp = a;
    a = b;
    b = temp;
}`}
      />
      <TemplateBlock
        title="4. 输入输出加速"
        desc="数据量大时使用"
        code={`ios::sync_with_stdio(0);
cin.tie(0);
// 之后只能用 cin/cout，不能混用 scanf/printf`}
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
      <p className="text-[var(--mw-on-night-2)]">GESP 四级考点聚焦与避坑指南。</p>
    </div>

    <div className="grid md:grid-cols-3 gap-6">
      <div className="bg-blue-50 p-6 rounded-xl border border-blue-100">
        <h3 className="font-bold text-blue-800 mb-4 flex items-center gap-2"><Clock size={20} /> 审题策略</h3>
        <ul className="space-y-2 text-sm text-blue-900">
          <li>• <strong>数据范围</strong>: 看到 N=1000 用 O(N²)，N=10^5 用 O(NlogN)。四级通常 N 小于 1000。</li>
          <li>• <strong>题目细节</strong>: 即使题目说"正整数"，也要防备 0 或 1。</li>
        </ul>
      </div>
      <div className="bg-green-50 p-6 rounded-xl border border-green-100">
        <h3 className="font-bold text-green-800 mb-4 flex items-center gap-2"><Target size={20} /> 编程习惯</h3>
        <ul className="space-y-2 text-sm text-green-900">
          <li>• <strong>封装函数</strong>: 遇到复杂逻辑（如判断质数、回文），单独写个函数，主程序更清晰。</li>
          <li>• <strong>变量初始化</strong>: 计数器 <code>cnt=0</code>，累加器 <code>sum=0</code> 别忘了。</li>
        </ul>
      </div>
      <div className="bg-purple-50 p-6 rounded-xl border border-purple-100">
        <h3 className="font-bold text-purple-800 mb-4 flex items-center gap-2"><AlertTriangle size={20} /> 高频大坑</h3>
        <ul className="space-y-2 text-sm text-purple-900">
          <li>• <strong>void函数</strong>: <code>void</code> 函数里写了 <code>return 1;</code> 会直接报错。</li>
          <li>• <strong>结构体排序</strong>: cmp 函数必须严格弱序，相等情况必须 return false。</li>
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
      q: "void f(int x) { x=10; } int main(){ int a=5; f(a); cout<<a; } 输出结果是？",
      opts: ["5", "10", "0", "编译错误"],
      ans: 0,
      expl: "值传递：函数 f 接收的是 a 的副本，修改 x 不会影响 main 中的 a。"
    },
    {
      q: "struct Node { int x; }; Node a; a.x=10; Node b=a; b.x=20; cout<<a.x; 输出？",
      opts: ["10", "20", "0", "随机值"],
      ans: 0,
      expl: "结构体赋值也是值拷贝。b=a 时 b 获得了 a 的副本，修改 b 不影响 a。"
    },
    {
      q: "若要将数组 a 降序排列，sort 的 cmp 函数应写为？",
      opts: ["return x < y;", "return x > y;", "return x == y;", "return x <= y;"],
      ans: 1,
      expl: "sort 默认升序 (<)。降序需要返回 x > y。"
    },
    {
      q: "全局变量 int g; 如果没有显式初始化，它的默认值是？",
      opts: ["随机值", "0", "1", "undefined"],
      ans: 1,
      expl: "C++ 标准规定，全局变量和静态变量默认初始化为 0。"
    },
    {
      q: "冒泡排序最好情况下的时间复杂度是？",
      opts: ["O(N)", "O(N^2)", "O(logN)", "O(1)"],
      ans: 0,
      expl: "虽然标准冒泡是 O(N^2)，但优化后的冒泡（若一轮无交换则提前退出）在有序数组上是 O(N)。这里考的是基本概念。"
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
