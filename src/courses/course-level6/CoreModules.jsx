import { Link } from 'react-router-dom';
import { ArrowRight, Box, Calculator, GitCommit, Layers, Lightbulb } from 'lucide-react';
import { cppL6Lessons } from '../../data/cppL6CourseFlow';

export const OverviewModule = () => (
  <div className="space-y-6 animate-fade-in">
    <div className="rounded-2xl border-t-4 border-[var(--mw-line)] bg-[var(--mw-night)] p-8 text-white">
      <h1 className="text-3xl font-bold mb-4">GESP C++ 六级冲刺指南</h1>
      <p className="text-lg mb-6 text-[var(--mw-on-night-2)]">
        从树的存储与遍历学到网格搜索，理解类与对象、栈与队列，再用动态规划解决背包与路径问题。
      </p>
      <Link
        to={`/lesson/6/${cppL6Lessons[0].id}`}
        className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--mw-on-night)] px-6 py-2 font-bold text-[var(--mw-night)] transition-colors hover:bg-white"
      >
        开始学习 <ArrowRight size={18} aria-hidden="true" />
      </Link>
    </div>

    <div className="grid md:grid-cols-3 gap-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition">
        <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-4">
          <GitCommit size={24} />
        </div>
        <h3 className="text-lg font-bold text-slate-800 mb-2">树与搜索算法 (BFS/DFS)</h3>
        <p className="text-slate-600 text-sm">
          学习二叉树的存储和前中后序遍历，构造哈夫曼树并生成最优前缀编码，用 BFS 和 DFS 搜索网格与状态空间。
        </p>
      </div>

      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition">
        <div className="w-12 h-12 bg-teal-100 text-teal-600 rounded-full flex items-center justify-center mb-4">
          <Box size={24} />
        </div>
        <h3 className="text-lg font-bold text-slate-800 mb-2">面向对象 OOP 与栈/队列</h3>
        <p className="text-slate-600 text-sm">
          理解类封装、构造与析构、继承与访问控制、虚函数与多态，掌握栈和队列的常用操作。
        </p>
      </div>

      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition">
        <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mb-4">
          <Layers size={24} />
        </div>
        <h3 className="text-lg font-bold text-slate-800 mb-2">动态规划与背包基础</h3>
        <p className="text-slate-600 text-sm">
          定义一维 DP 的状态并推导转移，练习 0/1 背包与滚动数组、完全背包和网格路径 DP。
        </p>
      </div>
    </div>

    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
      <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
        <Calculator className="text-indigo-500" /> GESP 六级分数构成
      </h3>
      <div className="flex gap-2 mb-4">
        {[
          { name: "选择题", score: 30, color: "bg-blue-500", desc: "15题 概念与程序分析" },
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
      <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
        <p className="text-indigo-800 text-sm">
          <strong>💡 核心考点</strong>{'\u3000'}区分 BFS 的分层扩展与 DFS 的回溯，辨析继承和多态，写对背包的状态初始化与遍历顺序。位编码部分还需掌握格雷码的构造。
        </p>
      </div>
    </div>

    {/* Self Assessment */}
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
      <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
        <Lightbulb className="text-yellow-500" /> 六级核心技能自测
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { skill: "二叉树前中后序", icon: "🌳", hint: "根节点在何时访问" },
          { skill: "哈夫曼树编码", icon: "🔡", hint: "每次合并两个最小权值" },
          { skill: "广度优先 BFS", icon: "🚋", hint: "队列分层与入队标记" },
          { skill: "深度优先 DFS", icon: "🔍", hint: "递归出口与回溯" },
          { skill: "Class 构造析构", icon: "📦", hint: "对象初始化与销毁" },
          { skill: "继承与虚函数", icon: "🧬", hint: "访问控制与动态绑定" },
          { skill: "0/1 背包 DP", icon: "🎒", hint: "滚动数组按容量倒序" },
          { skill: "完全背包/路径 DP", icon: "🧭", hint: "容量正序与路径状态转移" },
        ].map((item, idx) => (
          <div
            key={idx}
            className="bg-slate-50 p-4 rounded-lg border border-slate-200"
          >
            <div className="text-2xl mb-2">{item.icon}</div>
            <div className="font-medium text-slate-700 text-sm">{item.skill}</div>
            <div className="text-xs text-slate-400 mt-1">{item.hint}</div>
          </div>
        ))}
      </div>
    </div>
  </div>
);
