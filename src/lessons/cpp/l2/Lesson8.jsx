import React, { useMemo, useState } from 'react';
import { Calculator, ClipboardCheck, FunctionSquare, Ruler, Sigma, Triangle } from 'lucide-react';
import CppL2LessonSupport from '../../../components/CppL2LessonSupport';
import CppLessonShell, { Callout, CodeBlock, CompareTable, MasteryCheck, MiniQuiz, PredictCheck, StepList, TransferCheck } from '../CppLessonShell';

const sections = [
    { id: 1, title: '课程导入', category: '数学工具' },
    { id: 2, title: '常用函数', category: 'cmath 基础' },
    { id: 3, title: '类型与精度', category: '易错点' },
    { id: 4, title: '几何应用', category: '实战题型' },
    { id: 5, title: '练习与作业', category: '复盘输出' },
];

function MathToolLab() {
    const [x, setX] = useState(12);
    const [y, setY] = useState(5);

    const result = useMemo(() => ({
        sqrt: Math.sqrt(x).toFixed(3),
        pow: Math.pow(x, 2).toFixed(0),
        abs: Math.abs(x - y),
        max: Math.max(x, y),
        min: Math.min(x, y),
        integerCeil: Math.trunc(x / y),
        ceil: Math.ceil(x / y),
        floor: Math.floor(x / y),
    }), [x, y]);

    return (
        <div className="rounded-2xl border border-amber-100 bg-amber-50 p-6">
            <div className="mb-5 flex items-center gap-2">
                <Calculator className="text-amber-700" />
                <h3 className="text-xl font-black text-slate-950">cmath 工具实验台</h3>
            </div>
            <div className="grid gap-5 lg:grid-cols-[0.85fr_1.15fr]">
                <div className="rounded-xl bg-white p-5 ring-1 ring-amber-100">
                    <label htmlFor="l2-math-x" className="block text-sm font-black text-slate-700">x = {x}</label>
                    <input
                        id="l2-math-x"
                        type="range"
                        min="1"
                        max="50"
                        value={x}
                        onChange={(event) => setX(Number(event.target.value))}
                        className="mt-3 w-full"
                    />
                    <label htmlFor="l2-math-y" className="mt-5 block text-sm font-black text-slate-700">y = {y}</label>
                    <input
                        id="l2-math-y"
                        type="range"
                        min="1"
                        max="10"
                        value={y}
                        onChange={(event) => setY(Number(event.target.value))}
                        className="mt-3 w-full"
                    />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                    {[
                        [`sqrt(x)（保留 3 位小数）`, result.sqrt],
                        [`abs(x - y)`, result.abs],
                        [`max(x, y)`, result.max],
                        [`min(x, y)`, result.min],
                        [`pow(x, 2)（拓展）`, result.pow],
                        [`ceil(x / y)（整数先除）`, result.integerCeil],
                        [`ceil(1.0 * x / y)（拓展）`, result.ceil],
                        [`floor(1.0 * x / y)（拓展）`, result.floor],
                    ].map(([name, value]) => (
                        <div key={name} className="rounded-xl bg-white p-4 ring-1 ring-amber-100">
                            <div className="font-mono text-sm font-black text-amber-700">{name}</div>
                            <div className="mt-2 text-2xl font-black text-slate-950">{value}</div>
                        </div>
                    ))}
                </div>
            </div>
            <p className="mt-4 text-sm font-semibold text-amber-900">x 和 y 在本实验中都是 int；直接写 x / y 会先做整数除法。显示的小数位数只是页面格式，不改变 C++ 函数的返回类型。</p>
        </div>
    );
}

const quiz = [
    {
        question: '使用 sqrt 前要包含哪个头文件？',
        answer: '#include <cmath>',
        reason: 'sqrt、pow、ceil、floor 等数学函数来自 cmath。',
    },
    {
        question: 'pow(2, 10) 的返回值类型通常是什么？',
        answer: '浮点类型',
        reason: 'pow 返回 double，整数题里经常需要注意转换和精度。',
    },
    {
        question: '向上取整应该用哪个函数？',
        answer: 'ceil',
        reason: 'ceil(2.1) 得到 3，floor(2.9) 得到 2。',
    },
];

function MathToolPredictionChecks() {
    return (
        <div className="grid gap-4 lg:grid-cols-3">
            <PredictCheck
                prompt={'int x = sqrt(15); x 的值是多少？'}
                options={['4，赋给 int 时会四舍五入', '3，sqrt(15) 约为 3.87，赋给 int 时舍去小数部分']}
                correctIndex={1}
                explanation="sqrt(15) 约为 3.87；赋给 int 时向零截断，所以 x 是 3。完全平方数 sqrt(25) 得 5，不能拿它当作截断错误的示例。"
                misconception="以为赋给 int 会自动四舍五入。"
            />
            <PredictCheck
                prompt={'求 7÷3 向上取整，写 ceil(7 / 3) 对吗？'}
                options={['对，得到 3', '不对，7/3 先按整数算成 2，ceil 还是 2']}
                correctIndex={1}
                explanation="7 和 3 都是 int，7/3 先做整数除法得 2，再 ceil 仍是 2。要先变浮点：ceil(7.0 / 3) 或 ceil((double)7 / 3) 才得 3。"
                misconception="忘了 ceil 的参数已经被整数除法截断，取整来晚了。"
            />
            <PredictCheck
                prompt={'用 cmath 的 sqrt、pow 前，只 #include <iostream> 够吗？'}
                options={['够，都是标准函数', '不够，要 #include <cmath>']}
                correctIndex={1}
                explanation="sqrt、pow、ceil、floor、abs(浮点) 都来自 cmath。不包含会编译报错「未声明」。这是最常见的「函数用了但没引头文件」。"
                misconception="以为常用数学函数随 iostream 一起就有了。"
            />
        </div>
    );
}

const mathToolMasteryItems = [
    {
        label: '会引入 cmath 并调用函数。',
        evidence: '用 sqrt/pow/ceil/floor 前 #include <cmath>。',
        retryHint: '回到常用函数预测题。',
    },
    {
        label: '知道这些函数多返回 double。',
        evidence: 'sqrt(15) 约为 3.87，赋给 int 后是 3；转换不会自动四舍五入。',
        retryHint: '回到类型与精度一节。',
    },
    {
        label: '能避开整数除法再取整的坑。',
        evidence: 'ceil(7.0/3) 才得 3，ceil(7/3) 仍是 2。',
        retryHint: '回到取整预测题，先变浮点。',
    },
    {
        label: '能区分 ceil 与 floor。',
        evidence: 'ceil 向上、floor 向下；要精确整数时优先整数运算。',
        retryHint: '回到「稳妥原则」提示。',
    },
];

export default function CppL2Lesson8() {
    return (
        <CppLessonShell
            lessonNumber={8}
            lessonTitle="常用数学函数库 (cmath) 与精度控制"
            lessonSubtitle="用标准库函数减少重复造轮子"
            accent="amber"
            sections={sections}
            previousPath="/lesson/2/7"
            nextPath="/lesson/2/9"
            topSupport={<CppL2LessonSupport lessonId={8} />}
            bottomSupport={<CppL2LessonSupport lessonId={8} placement="bottom" />}
            hero={{
                title: '会用数学工具，代码会短一截，也稳一截',
                description: '先掌握二级标准中的绝对值、平方根、最大值、最小值和随机数，再用幂与取整函数做拓展练习。使用前要核对头文件、类型和取值范围。',
            }}
            goals={['能使用 abs、sqrt、max、min 解决基础题', '理解 rand/srand 产生伪随机序列且不依赖具体输出值', '能识别 pow、ceil、floor 拓展练习中的类型风险']}
            prerequisites={['理解 int 与 double 的区别', '知道整数除法会截断小数', '会写 #include 引入头文件']}
            childrenBySection={{
                1: <MathToolLab />,
                2: (
                    <>
                        <div>
                            <h3 className="text-3xl font-black text-slate-950">常用函数：先会读，再会用</h3>
                            <p className="mt-3 text-base font-semibold leading-7 text-slate-600">
                                二级标准涉及 <code>abs</code>、<code>sqrt</code>、<code>max</code>、<code>min</code> 和随机数。<code>pow</code>、<code>ceil</code>、<code>floor</code> 放在本课拓展区使用。
                            </p>
                        </div>
                        <CompareTable
                            headers={['函数', '含义', '例子']}
                            rows={[
                                ['sqrt(x)', '平方根', 'sqrt(16) 得到 4'],
                                ['abs(x)', '绝对值', 'abs(-7) 得到 7'],
                                ['max(a, b)', '较大值', 'max(3, 5) 得到 5'],
                                ['min(a, b)', '较小值', 'min(3, 5) 得到 3'],
                                ['rand() / srand(seed)', '伪随机数与设置种子', '相同种子会重现同一序列'],
                                ['pow(a, b)（拓展）', 'a 的 b 次方', 'pow(2, 3) 得到 8'],
                                ['ceil(x)（拓展）', '向上取整', 'ceil(3.2) 得到 4'],
                                ['floor(x)（拓展）', '向下取整', 'floor(3.8) 得到 3'],
                            ]}
                        />
                        <CodeBlock>{`#include <iostream>
#include <cmath>
#include <algorithm>
#include <cstdlib>
using namespace std;

int main() {
  cout << abs(-7) << endl;
  cout << sqrt(25) << endl;
  cout << max(3, 5) << " " << min(3, 5) << endl;
  srand(1);
  cout << rand() << endl;  // 值由实现决定，不背具体数字
  return 0;
}`}</CodeBlock>
                        <Callout icon={FunctionSquare} title="随机数不要背固定结果" tone="amber">
                            <code>srand(seed)</code> 设置伪随机序列的种子；同一实现中，同一种子可重现序列。<code>rand()</code> 的具体数值可能随环境变化，题目若未限定环境，不应靠记某个数字作答。
                        </Callout>
                    </>
                ),
                3: (
                    <>
                        <div>
                            <h3 className="text-3xl font-black text-slate-950">类型与精度：数学函数不是全都返回 int</h3>
                            <p className="mt-3 text-base font-semibold leading-7 text-slate-600">
                                <code>sqrt</code>、<code>pow</code>、<code>ceil</code>、<code>floor</code> 常和 double 打交道。整数题里要格外注意输出格式和强制转换。
                            </p>
                        </div>
                        <div className="grid gap-5 lg:grid-cols-2">
                            <CodeBlock>{`double a = sqrt(2);
cout << a;        // 约等于 1.41421

int b = sqrt(16);
cout << b;        // 4`}</CodeBlock>
                            <CodeBlock>{`int x = pow(10, 2);  // 通常可以

// 大数或严格整数判断时，不要盲信浮点
// 更稳做法：用循环或整数运算验证`}</CodeBlock>
                        </div>
                        <Callout icon={FunctionSquare} title="稳妥原则" tone="amber">
                            如果题目要求精确整数结果，优先用整数运算；如果必须用 <code>pow</code> 或 <code>sqrt</code>，要检查转换后的值是否符合题意。
                        </Callout>
                        <MathToolPredictionChecks />
                    </>
                ),
                4: (
                    <>
                        <div>
                            <h3 className="text-3xl font-black text-slate-950">几何应用：距离、圆、三角形</h3>
                            <p className="mt-3 text-base font-semibold leading-7 text-slate-600">
                                <code>cmath</code> 常出现在几何题中，例如两点距离、圆面积、勾股定理。先把公式翻译成代码，再处理输入输出。
                            </p>
                        </div>
                        <div className="grid gap-5 lg:grid-cols-[1fr_0.9fr]">
                            <CodeBlock>{`double x1, y1, x2, y2;
cin >> x1 >> y1 >> x2 >> y2;

double dx = x1 - x2;
double dy = y1 - y2;
double d = sqrt(dx * dx + dy * dy);

cout << d;`}</CodeBlock>
                            <StepList steps={[
                                '读入两个点的坐标',
                                '分别计算横向差和纵向差',
                                '平方后相加',
                                '开平方得到距离',
                            ]} />
                        </div>
                        <Callout icon={Triangle} title="公式翻译" tone="emerald">
                            数学公式不要整行硬塞进 cout。先拆成 <code>dx</code>、<code>dy</code>、<code>d</code>，中间结果更容易调试。
                        </Callout>
                    </>
                ),
                5: (
                    <>
                        <div>
                            <h3 className="text-3xl font-black text-slate-950">练习与作业</h3>
                            <p className="mt-3 text-base font-semibold leading-7 text-slate-600">
                                这一课的目标是把数学函数用得准确，不是把所有公式背完。
                            </p>
                        </div>
                        <MiniQuiz items={quiz} />
                        <TransferCheck
                            prompt={'换个例子：要算 ceil(10 / 4)（向上取整），直接写 ceil(10 / 4) 得几？怎么改才得 3？'}
                            hint="10 和 4 都是 int，10/4 先整数除得 2；要先变浮点。"
                            answer="ceil(10/4) 得 2（错）；应写 ceil(10.0 / 4) = 3。"
                            steps={[
                                '10 / 4 是整数除法，先得 2。',
                                'ceil(2) 仍是 2。',
                                '改成 ceil(10.0 / 4)：10.0/4=2.5，ceil(2.5)=3。',
                            ]}
                        />
                        <MasteryCheck
                            title="C++ L2-8 数学工具箱离开前检查"
                            description="cmath 最怕“忘了引头文件、整数除法再取整、浮点截断丢精度”。勾选前先想 ceil(7/3) 到底等于几。"
                            items={mathToolMasteryItems}
                        />
                        <Callout icon={ClipboardCheck} title="课后任务" tone="slate">
                            <ul className="space-y-2">
                                <li>输入一个整数 n，输出它的平方根，保留 3 位小数。</li>
                                <li>输入 a 和 b，输出 <code>a</code> 的 <code>b</code> 次方。</li>
                                <li>输入两个点坐标，计算两点距离，并解释为什么要用 <code>sqrt</code>。</li>
                            </ul>
                        </Callout>
                        <Callout icon={Ruler} title="下一课衔接" tone="blue">
                            下一课进入质数判断。今天的 <code>sqrt(n)</code> 会直接派上用场：判断因数时只需要枚举到平方根附近。
                        </Callout>
                    </>
                ),
            }}
        />
    );
}
