import { Link } from 'react-router-dom';
import { ArrowRight, Calculator, Divide, GitCommit, Layers, Lightbulb } from 'lucide-react';
import { cppL5Lessons } from '../../data/cppL5CourseFlow';

export const OverviewModule = () => (
  <div className="space-y-6 animate-fade-in">
    <div className="rounded-2xl border-t-4 border-[var(--mw-line)] bg-[var(--mw-night)] p-8 text-white">
      <h1 className="text-3xl font-bold mb-4">GESP C++ 五级冲刺指南</h1>
      <p className="text-lg mb-6 text-[var(--mw-on-night-2)]">
        从初等数论和高精度运算入门，练习链表操作，再用二分、分治和贪心解决问题。
      </p>
      <Link
        to={`/lesson/5/${cppL5Lessons[0].id}`}
        className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--mw-on-night)] px-6 py-2 font-bold text-[var(--mw-night)] transition-colors hover:bg-white"
      >
        开始学习 <ArrowRight size={18} aria-hidden="true" />
      </Link>
    </div>

    <div className="grid md:grid-cols-3 gap-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition">
        <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center mb-4">
          <Divide size={24} />
        </div>
        <h3 className="text-lg font-bold text-slate-800 mb-2">初等数论与筛法</h3>
        <p className="text-slate-600 text-sm">
          用埃氏筛和线性筛预处理素数，用辗转相除法求 GCD 和 LCM，理解唯一分解定理并做质因数分解。
        </p>
      </div>

      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition">
        <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-4">
          <Layers size={24} />
        </div>
        <h3 className="text-lg font-bold text-slate-800 mb-2">高精度与链表结构</h3>
        <p className="text-slate-600 text-sm">
          实现高精度加减乘除，练习单链表、双向链表和循环链表的节点增删，用环形结构模拟约瑟夫问题。
        </p>
      </div>

      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition">
        <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mb-4">
          <GitCommit size={24} />
        </div>
        <h3 className="text-lg font-bold text-slate-800 mb-2">二分、分治与贪心</h3>
        <p className="text-slate-600 text-sm">
          区分二分查找与二分答案，理解归并排序和快速排序的分治过程，练习贪心区间调度与记忆化递归。
        </p>
      </div>
    </div>

    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
      <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
        <Calculator className="text-red-500" /> GESP 五级分数构成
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
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-800 text-sm">
          <strong>💡 核心考点</strong>{'\u3000'}根据数据范围选择筛法和高精度表示，写对链表改接与二分边界，能解释贪心选择的依据，并估算分治与递归的时间、空间复杂度。
        </p>
      </div>
    </div>

    {/* Self Assessment */}
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
      <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
        <Lightbulb className="text-yellow-500" /> 五级核心技能自测
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { skill: "埃氏/线性筛", icon: "🧹", hint: "倍数标记与最小质因子" },
          { skill: "GCD / LCM", icon: "➗", hint: "辗转相除，先除后乘" },
          { skill: "高精度加减乘除", icon: "🔢", hint: "进位、借位与余数" },
          { skill: "质因数分解", icon: "🧩", hint: "试除并统计指数" },
          { skill: "链表增删改", icon: "🔗", hint: "维护头节点与前后指针" },
          { skill: "约瑟夫环", icon: "🔄", hint: "循环报数与删除节点" },
          { skill: "二分查找/答案", icon: "🔍", hint: "单调性与区间边界" },
          { skill: "分治与贪心", icon: "✂️", hint: "拆分子问题与贪心选择" },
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
