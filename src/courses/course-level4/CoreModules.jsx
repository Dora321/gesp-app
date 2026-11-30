import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, AlignJustify, ArrowRight, Box, Calculator, Code, GitCommit, Grid, Layers, Lightbulb, Play, Terminal } from 'lucide-react';
import { CodeBlock } from '../../components/CodeBlock';
import { Card, Button as AccentButton } from '../CourseLevelUI';

const Button = (props) => <AccentButton accent="blue" {...props} />;

const overviewTopics = [
  {
    title: '函数',
    icon: GitCommit,
    color: 'bg-blue-100 text-blue-600',
    description: <>掌握函数声明、定义和调用，区分形参与实参、值传递与引用传递、全局与局部作用域。</>,
  },
  {
    title: '结构体',
    icon: Box,
    color: 'bg-green-100 text-green-600',
    description: <>定义结构体、嵌套成员和结构体数组，区分 <code>.</code> 与 <code>-&gt;</code>，用 <code>const</code> 引用传参，练习按多个字段排序。</>,
  },
  {
    title: '排序与复杂度',
    icon: AlignJustify,
    color: 'bg-amber-100 text-amber-600',
    description: <>手算冒泡、选择和插入排序，比较稳定性与时空开销，练习从循环次数估算算法复杂度。</>,
  },
  {
    title: '指针基础',
    icon: Code,
    color: 'bg-indigo-100 text-indigo-600',
    description: <>用 <code>int* p = &amp;x;</code> 保存地址，用 <code>*p</code> 读写所指对象。解引用前确认指针有效。</>,
  },
  {
    title: '多维数组与递推',
    icon: Grid,
    color: 'bg-purple-100 text-purple-600',
    description: <>用固定维度定义数组，按行列访问 <code>a[i][j]</code>。做递推题时先写初值和转移关系，再按依赖顺序填表。</>,
  },
  {
    title: '文件操作与异常处理',
    icon: Terminal,
    color: 'bg-slate-100 text-slate-600',
    description: <>用 <code>freopen</code> 重定向标准输入和输出，区分读、写和读写模式。用 <code>try</code>、<code>throw</code>、<code>catch</code> 理解异常如何传递与捕获。</>,
  },
];

export const OverviewModule = () => (
  <div className="space-y-6 animate-fade-in">
    <div className="rounded-2xl border-t-4 border-[var(--mw-line)] bg-[var(--mw-night)] p-8 text-white">
      <h1 className="text-3xl font-bold mb-4">GESP C++ 四级进阶指南</h1>
      <p className="text-lg mb-6 text-[var(--mw-on-night-2)]">
        用函数组织程序，用指针、结构体和多维数组表示数据，再练习排序、递推、文件读写和异常处理。
      </p>
      <Link
        to="/lesson/4/1"
        className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--mw-on-night)] px-6 py-2 font-bold text-[var(--mw-night)] transition-colors hover:bg-white"
      >
        开始学习 <ArrowRight size={18} />
      </Link>
    </div>

    <div className="grid md:grid-cols-3 gap-6">
      {overviewTopics.map(({ title, icon: Icon, color, description }) => (
        <div key={title} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-4 ${color}`}>
            <Icon size={24} />
          </div>
          <h3 className="text-lg font-bold text-slate-800 mb-2">{title}</h3>
          <p className="text-slate-600 text-sm">{description}</p>
        </div>
      ))}
    </div>

    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
      <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
        <Calculator className="text-purple-500" /> GESP 四级分数构成
      </h3>
      <div className="flex gap-2 mb-4">
        {[
          { name: "选择题", score: 30, color: "bg-blue-500", desc: "15题 基础语法 & 逻辑" },
          { name: "判断题", score: 20, color: "bg-green-500", desc: "10题 概念辨析" },
          { name: "编程题", score: 50, color: "bg-purple-500", desc: "2题 (25分 x 2)" },
        ].map((item, idx) => (
          <div key={idx} className="flex-1">
            <div className={`h-10 ${item.color} rounded-lg flex items-center justify-center text-white font-bold text-sm`}>
              {item.name}: {item.score}分
            </div>
            <div className="text-xs text-slate-500 text-center mt-1">{item.desc}</div>
          </div>
        ))}
      </div>
      <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
        <p className="text-purple-800 text-sm">
          编程练习可用函数拆分读入、计算和输出，再用结构体排序、矩阵遍历或递推关系完成计算。
        </p>
      </div>
    </div>

    {/* Self Assessment */}
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
      <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
        <Lightbulb className="text-yellow-500" /> 四级核心技能自测
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { skill: "函数定义", icon: "📦", hint: "return type, void" },
          { skill: "引用传递", icon: "🔗", hint: "int &x" },
          { skill: "指针取址与解引用", icon: "📍", hint: "&x, *p" },
          { skill: "结构体定义", icon: "🏗️", hint: "struct Node {}" },
          { skill: "二维数组", icon: "📊", hint: "a[行][列]" },
          { skill: "递推", icon: "🔄", hint: "初值与递推式" },
          { skill: "文件重定向", icon: "📄", hint: "freopen" },
          { skill: "异常处理", icon: "🛠️", hint: "try / throw / catch" },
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

// 专题一：函数 (FuncModule)
export const FuncModule = () => {
  const [valX, setValX] = useState(10);
  const [isRef, setIsRef] = useState(false); // Toggle between value and reference pass
  const [funcLog, setFuncLog] = useState([]);

  const runSimulation = () => {
    const logs = [];
    logs.push(`Main: Initial x = ${valX}`);
    if (isRef) {
      logs.push(`Call: void change(int &a) // 引用传递`);
      logs.push(`Func: a is Alias of x. Modifying a...`);
      logs.push(`Func: a += 5 => x is now ${valX + 5}`);
      setValX(valX + 5);
    } else {
      logs.push(`Call: void change(int a) // 值传递`);
      logs.push(`Func: a is Copy of x. Modifying a...`);
      logs.push(`Func: a += 5 => a becomes ${valX + 5}, x remains ${valX}`);
    }
    logs.push(`Main: Final x = ${isRef ? valX + 5 : valX}`);
    setFuncLog(logs);
  };

  return (
    <div className="space-y-6">
      <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-100">
        <h3 className="font-bold text-indigo-800 mb-2">核心心法</h3>
        <p className="text-indigo-700">函数是程序积木。切记：<b>值传递</b>是复制副本（互不影响），<b>引用传递</b>是操作本体（牵一发动全身），<b>全局变量</b>全村共享。</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <h4 className="font-bold text-slate-700 mb-2 flex items-center gap-2"><Code size={18} /> 核心代码模板</h4>
          <CodeBlock
            title="函数定义与调用"
            code={`// 1. 值传递 (Copy)
void addOne(int x) {
    x++; // 只改变副本
}

// 2. 引用传递 (Alias)
void addReal(int &x) {
    x++; // 改变真身
}

// 3. 质数判断函数
bool isPrime(int n) {
    if(n < 2) return false;
    for(int i=2; i*i<=n; i++)
        if(n%i==0) return false;
    return true;
}`}
          />
        </div>

        <Card className="p-5 bg-white">
          <h4 className="font-bold text-slate-700 mb-4 flex items-center gap-2"><Play size={18} /> 难点突破：值传递 vs 引用传递</h4>

          <div className="flex items-center gap-4 mb-6 bg-slate-50 p-3 rounded-lg">
            <span className="text-sm font-bold text-slate-600">当前模式：</span>
            <button
              onClick={() => { setIsRef(false); setValX(10); setFuncLog([]); }}
              className={`px-3 py-1 rounded text-sm transition ${!isRef ? 'bg-blue-600 text-white shadow' : 'bg-slate-200 text-slate-600'}`}
            >
              void f(int a)
            </button>
            <button
              onClick={() => { setIsRef(true); setValX(10); setFuncLog([]); }}
              className={`px-3 py-1 rounded text-sm transition ${isRef ? 'bg-green-600 text-white shadow' : 'bg-slate-200 text-slate-600'}`}
            >
              void f(int &a)
            </button>
          </div>

          <div className="flex justify-between items-center mb-4 px-4">
            <div className="text-center">
              <div className="text-xs text-slate-500 mb-1">Main Variable (x)</div>
              <div className="text-2xl font-mono font-bold text-slate-800">{valX}</div>
            </div>
            <ArrowRight className="text-slate-300" />
            <div className="text-center">
              <Button onClick={runSimulation} size="sm">运行 change(x)</Button>
            </div>
          </div>

          <div className="bg-slate-900 rounded-lg p-3 text-xs font-mono text-green-400 h-32 overflow-y-auto">
            {funcLog.length === 0 ? "// 点击运行查看执行流..." : funcLog.map((l, i) => <div key={i}>{l}</div>)}
          </div>
        </Card>
      </div>

      <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-100 flex items-start gap-3">
        <AlertTriangle className="text-yellow-600 shrink-0 mt-1" />
        <div>
          <h4 className="font-bold text-yellow-800">易错点警示</h4>
          <ul className="list-disc list-inside text-yellow-700 text-sm space-y-1 mt-1">
            <li><strong>Return 陷阱</strong>：<code>void</code> 函数不能 return 值；非 void 函数必须所有路径都有 return。</li>
            <li><strong>局部变量</strong>：函数内定义的变量是局部的，函数结束即销毁，不要返回局部变量的指针/引用。</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

// 专题二：结构体与排序 (StructModule)
export const StructModule = () => {
  const [students, setStudents] = useState([
    { name: "Alice", score: 85, id: 2 },
    { name: "Bob", score: 92, id: 1 },
    { name: "Cindy", score: 85, id: 3 },
    { name: "Dave", score: 78, id: 4 }
  ]);
  const [sortRule, setSortRule] = useState('score_desc'); // 'score_desc', 'id_asc'

  const sortStudents = (rule) => {
    const newArr = [...students];
    if (rule === 'score_desc') {
      // 分数降序，同分按ID升序
      newArr.sort((a, b) => {
        if (a.score !== b.score) return b.score - a.score;
        return a.id - b.id;
      });
    } else if (rule === 'id_asc') {
      newArr.sort((a, b) => a.id - b.id);
    }
    setStudents(newArr);
    setSortRule(rule);
  };

  return (
    <div className="space-y-6">
      <div className="bg-green-50 p-4 rounded-lg border border-green-100">
        <h3 className="font-bold text-green-800 mb-2">核心心法</h3>
        <p className="text-green-700"><code>struct</code> 把散落的数据打包。<code>sort</code> 函数配合自定义 <code>cmp</code>，想怎么排就怎么排（多关键字排序是必考）。</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <h4 className="font-bold text-slate-700 mb-2 flex items-center gap-2"><Code size={18} /> 核心代码模板</h4>
          <CodeBlock
            title="结构体定义与cmp排序"
            code={`struct Stu {
    string name;
    int score;
    int id;
};

// 排序规则：分数高优先；分数相同，学号小优先
bool cmp(Stu a, Stu b) {
    if (a.score != b.score) {
        return a.score > b.score; // 降序
    }
    return a.id < b.id; // 升序
}

Stu a[105];
// inside main:
sort(a + 1, a + n + 1, cmp);`}
          />
        </div>

        <Card className="p-5 bg-white">
          <h4 className="font-bold text-slate-700 mb-4 flex items-center gap-2"><AlignJustify size={18} /> 排序规则实验室</h4>

          <div className="flex gap-2 mb-4">
            <Button
              onClick={() => sortStudents('score_desc')}
              variant={sortRule === 'score_desc' ? 'primary' : 'secondary'}
              className="text-xs"
            >
              Sort by Score (Desc)
            </Button>
            <Button
              onClick={() => sortStudents('id_asc')}
              variant={sortRule === 'id_asc' ? 'primary' : 'secondary'}
              className="text-xs"
            >
              Sort by ID (Asc)
            </Button>
          </div>

          <div className="bg-slate-50 rounded-lg overflow-hidden border border-slate-200">
            <table className="w-full text-sm">
              <thead className="bg-slate-100 text-slate-500">
                <tr>
                  <th className="p-2 text-left">Name</th>
                  <th className="p-2 text-center">Score</th>
                  <th className="p-2 text-center">ID</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((s) => (
                  <tr key={s.id} className="animate-fade-in">
                    <td className="p-2 font-medium text-slate-700 pl-4">{s.name}</td>
                    <td className={`p-2 text-center font-bold ${sortRule === 'score_desc' ? 'text-blue-600' : 'text-slate-600'}`}>{s.score}</td>
                    <td className={`p-2 text-center font-mono ${sortRule === 'id_asc' ? 'text-blue-600' : 'text-slate-400'}`}>{s.id}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-slate-400 mt-2">
            * 观察 Alice (85, ID:2) 和 Cindy (85, ID:3) 的相对位置。
          </p>
        </Card>
      </div>
    </div>
  );
};
// 专题三：算法进阶 (AlgoModule)
export const AlgoModule = () => {
  const [arr, setArr] = useState([5, 1, 4, 2, 8]);
  const [sorting, setSorting] = useState(false);
  const [current, setCurrent] = useState([-1, -1]); // [j, j+1]

  const runBubbleSort = async () => {
    if (sorting) return;
    setSorting(true);
    let a = [...arr];
    let n = a.length;
    for (let i = 0; i < n - 1; i++) {
      for (let j = 0; j < n - i - 1; j++) {
        setCurrent([j, j + 1]);
        await new Promise(r => setTimeout(r, 800)); // Delay for visualization
        if (a[j] > a[j + 1]) {
          [a[j], a[j + 1]] = [a[j + 1], a[j]];
          setArr([...a]);
        }
      }
    }
    setCurrent([-1, -1]);
    setSorting(false);
  };

  const resetArr = () => {
    setArr([5, 1, 4, 2, 8]);
    setSorting(false);
    setCurrent([-1, -1]);
  };

  return (
    <div className="space-y-6">
      <div className="bg-amber-50 p-4 rounded-lg border border-amber-100">
        <h3 className="font-bold text-amber-800 mb-2">核心心法</h3>
        <p className="text-amber-700">算法是解决问题的步骤。四级重点：<b>暴力枚举</b>（优化循环边界），<b>简单排序</b>（冒泡/选择），以及复杂逻辑的<b>模拟</b>。</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <h4 className="font-bold text-slate-700 mb-2 flex items-center gap-2"><Code size={18} /> 核心代码模板</h4>
          <CodeBlock
            title="冒泡排序 (Bubble Sort)"
            code={`for (int i = 0; i < n - 1; i++) {
    // 每一轮将最大的元素"冒泡"到最后
    for (int j = 0; j < n - i - 1; j++) {
        if (a[j] > a[j+1]) {
            swap(a[j], a[j+1]); 
        }
    }
}`}
          />
        </div>

        <Card className="p-5 bg-white">
          <h4 className="font-bold text-slate-700 mb-4 flex items-center gap-2"><Layers size={18} /> 算法可视化：冒泡排序</h4>

          <div className="flex justify-center items-end gap-3 h-40 mb-6 bg-slate-50 rounded-lg p-4 border border-slate-100">
            {arr.map((val, idx) => {
              const isActive = idx === current[0] || idx === current[1];
              return (
                <div key={idx} className="flex flex-col items-center gap-1 transition-all duration-300" style={{ order: idx }}>
                  <div
                    className={`w-10 rounded-t-lg flex items-end justify-center pb-2 text-white font-bold transition-colors duration-300 ${isActive ? 'bg-amber-500 shadow-lg scale-105' : 'bg-slate-400'}`}
                    style={{ height: `${val * 10 + 20}px` }}
                  >
                    {val}
                  </div>
                  <div className="text-xs text-slate-400 font-mono">{idx}</div>
                </div>
              );
            })}
          </div>

          <div className="flex justify-center gap-4">
            <Button onClick={runBubbleSort} disabled={sorting} variant="primary">
              {sorting ? '排序中...' : '开始冒泡排序'}
            </Button>
            <Button onClick={resetArr} disabled={sorting} variant="secondary">
              重置
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
};
