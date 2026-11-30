import React, { useMemo, useState } from 'react';
import { ClipboardCheck, Database, ListChecks, PlayCircle, ShieldCheck } from 'lucide-react';
import CppL2LessonSupport from '../../../components/CppL2LessonSupport';
import CppLessonShell, { Callout, CodeBlock, CompareTable, MasteryCheck, MiniQuiz, PredictCheck, StepList, TransferCheck } from '../CppLessonShell';

const sections = [
    { id: 1, title: '课程导入', category: '综合模拟' },
    { id: 2, title: '多状态更新', category: '核心方法' },
    { id: 3, title: '数组记录过程', category: '历史信息' },
    { id: 4, title: '样例调试', category: '正确性验证' },
    { id: 5, title: '练习与作业', category: '复盘输出' },
];

const scores = [10, 20, 10, 30, 20];

function ScoreSimulator() {
    const [answers, setAnswers] = useState(['Y', 'N', 'Y', 'Y', 'N']);

    const trace = useMemo(() => {
        const rows = [];
        let total = 0;
        for (let index = 0; index < answers.length; index += 1) {
            if (answers[index] === 'Y') total += scores[index];
            rows.push({ index: index + 1, answer: answers[index], score: scores[index], total });
        }
        return rows;
    }, [answers]);

    const toggle = (index) => {
        setAnswers((current) => current.map((answer, i) => (i === index ? (answer === 'Y' ? 'N' : 'Y') : answer)));
    };

    return (
        <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-6">
            <div className="mb-5 flex items-center gap-2">
                <PlayCircle className="text-emerald-700" />
                <h3 className="text-xl font-black text-slate-950">答题得分模拟</h3>
            </div>
            <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
                <div className="rounded-xl bg-white p-5 ring-1 ring-emerald-100">
                    <p className="text-sm font-black text-slate-700">点击 Y/N 切换每题是否答对</p>
                    <div className="mt-4 grid gap-2">
                        {answers.map((answer, index) => (
                            <button
                                key={`${answer}-${index}`}
                                onClick={() => toggle(index)}
                                className={`rounded-lg px-4 py-3 text-sm font-black transition ${answer === 'Y' ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-700'}`}
                            >
                                第 {index + 1} 题：{answer}，分值 {scores[index]}
                            </button>
                        ))}
                    </div>
                </div>
                <StepList steps={trace.map((item) => `第 ${item.index} 题 ${item.answer}，本题 ${item.score} 分，累计 ${item.total}`)} />
            </div>
        </div>
    );
}

const quiz = [
    {
        question: '多状态模拟最怕什么？',
        answer: '更新顺序错',
        reason: '先判断再更新，还是先更新再判断，结果可能完全不同。',
    },
    {
        question: '为什么要保存历史数据？',
        answer: '后面可能还要查询',
        reason: '如果题目问最高分、某一步状态，就需要数组记录过程。',
    },
    {
        question: '样例不通过时先查哪里？',
        answer: '状态表',
        reason: '状态表能定位是哪一步和题目描述不一致。',
    },
];

function MultiStatePredictionChecks() {
    return (
        <div className="grid gap-4 lg:grid-cols-3">
            <PredictCheck
                prompt={'题目说“每次操作后记录最高累计分”。total=8、best=8，本次 +5，应该先更新谁？'}
                options={['先 total 再 best（best 变 13）', '先 best 再 total（best 停在 8）']}
                correctIndex={0}
                explanation="题意是“操作后”的最高值：先 total += 5 得 13，再用 13 更新 best。顺序反了，best 永远慢一拍。"
                misconception="多个状态的更新顺序随手写，没有对照题目里的时间点。"
            />
            <PredictCheck
                prompt={'题目除了最终余额，还问“第 3 次操作后的余额是多少”。需要数组吗？'}
                options={['不需要，一个变量够用', '需要，用 history[i] 把每步余额存下来']}
                correctIndex={1}
                explanation="只问最终值时边读边算即可；但要回查任何一步，就必须在循环里保存 history[i] = total。"
                misconception="所有模拟题都想用一个变量硬撑，题目一问过程值就没数据了。"
            />
            <PredictCheck
                prompt={'样例不通过，最快的定位方法是哪种？'}
                options={['盯着最终输出反复改代码碰运气', '手算状态表，和程序输出逐步对比']}
                correctIndex={1}
                explanation="最终输出只能告诉你“错了”；逐步对比状态表能找到第一处分歧发生在哪一步，直接定位错误的更新语句。"
                misconception="只看结果不看过程，调试全靠猜。"
            />
        </div>
    );
}

const multiStateMasteryItems = [
    {
        label: '能按题意排出多个状态的更新顺序。',
        evidence: '能解释“操作后记录最高值”为什么必须先 total 后 best。',
        retryHint: '回到“多状态更新”小节，对照更新顺序检查框。',
    },
    {
        label: '选学：能判断什么时候需要数组保存历史。',
        evidence: '能说出“只问最终值不用存，要回查过程就必须存”。',
        retryHint: '回到“数组记录过程”小节的对照表。',
    },
    {
        label: '能用状态表定位样例分歧的第一步。',
        evidence: '拿一个失败样例，能指出从第几步开始和手算不一致。',
        retryHint: '按“样例调试”的五个步骤重走一遍。',
    },
    {
        label: '能处理“余额/分数不低于 0”这类每步边界。',
        evidence: '扣到负数那一步能先归零再继续，best 不受影响。',
        retryHint: '重做迁移练习里 -30 的那一步。',
    },
];

export default function CppL2Lesson14() {
    return (
        <CppLessonShell
            prerequisites={['已完成模拟算法实战 1', '会用嵌套循环处理二维过程', '会在模拟中及时打印中间结果排错']}
            lessonNumber={14}
            lessonTitle="过程模拟实战（二）：周期与边界"
            lessonSubtitle="多个变量一起变化时，先稳住顺序"
            accent="emerald"
            sections={sections}
            previousPath="/lesson/2/13"
            nextPath="/lesson/2/15"
            topSupport={<CppL2LessonSupport lessonId={14} />}
            bottomSupport={<CppL2LessonSupport lessonId={14} placement="bottom" />}
            hero={{
                title: '综合模拟题的难点，是同时照看几个会变的量',
                description: '这一课先用条件、循环和状态变量训练更新顺序，再选学用数组保存历史记录；数组属于三级前瞻。',
            }}
            goals={['能处理多个状态变量', '能用样例反查模拟步骤', '选学用数组记录过程数据']}
            childrenBySection={{
                1: <ScoreSimulator />,
                2: (
                    <>
                        <div>
                            <h3 className="text-3xl font-black text-slate-950">多状态更新：每一步都要清楚谁先变</h3>
                            <p className="mt-3 text-base font-semibold leading-7 text-slate-600">
                                综合模拟题通常不止一个变量变化。分数、次数、最大值、当前位置可能同时更新，顺序必须和题意一致。
                            </p>
                        </div>
                        <CodeBlock>{`int total = 0, best = 0;
for (int i = 0; i < n; i++) {
  char ok;
  int score;
  cin >> ok >> score;

  if (ok == 'Y') total += score;
  if (total > best) best = total;
}`}</CodeBlock>
                        <Callout icon={ShieldCheck} title="更新顺序检查" tone="emerald">
                            如果题目说“本次操作后记录最高值”，就先更新 total，再更新 best。顺序错一行，答案可能就变。
                        </Callout>
                        <MultiStatePredictionChecks />
                    </>
                ),
                3: (
                    <>
                        <div>
                            <h3 className="text-3xl font-black text-slate-950">数组记录过程：未来要查，就先存下来</h3>
                            <p className="mt-3 text-base font-semibold leading-7 text-slate-600">
                                本节是三级数组前瞻。有些模拟题不只问最终结果，还问第几步、最大状态或历史值，这时可以用数组保存每一步。
                            </p>
                        </div>
                        <div className="grid gap-5 lg:grid-cols-2">
                            <CodeBlock>{`int n;
cin >> n;  // 假设 1 <= n <= 100
int history[100];
int total = 0;
for (int i = 0; i < n; i++) {
  int change;
  cin >> change;
  total += change;
  history[i] = total;
}`}</CodeBlock>
                            <CodeBlock>{`int best = history[0];
for (int i = 1; i < n; i++) {
  if (history[i] > best) {
    best = history[i];
  }
}`}</CodeBlock>
                        </div>
                        <Callout icon={ShieldCheck} title="容量和空输入" tone="amber">
                            这里假设 <code>1 &lt;= n &lt;= 100</code>。若 <code>n = 0</code>，就没有 <code>history[0]</code> 可用，找最大值前必须先处理空输入。
                        </Callout>
                        <CompareTable
                            headers={['只问最终值', '问过程值', '推荐做法']}
                            rows={[
                                ['可以不存数组', '需要查每一步', '用数组保存历史'],
                                ['边读边算即可', '后面还会比较', '先保存再遍历'],
                                ['变量少', '信息多', '状态表辅助调试'],
                            ]}
                        />
                    </>
                ),
                4: (
                    <>
                        <div>
                            <h3 className="text-3xl font-black text-slate-950">样例调试：别只盯最终输出</h3>
                            <p className="mt-3 text-base font-semibold leading-7 text-slate-600">
                                模拟题样例不通过时，最终答案只能告诉你错了，状态表才能告诉你从哪一步开始错。
                            </p>
                        </div>
                        <StepList steps={[
                            '把样例输入拆成一行一个操作',
                            '手算每一步状态变化',
                            '在代码里临时输出关键变量',
                            '对比从哪一步开始不同',
                            '修正更新顺序或边界条件',
                        ]} />
                        <Callout icon={Database} title="调试输出" tone="blue">
                            可以临时输出 <code>i</code>、<code>cmd</code>、<code>total</code>、<code>best</code> 等关键变量。提交前再删掉调试输出。
                        </Callout>
                    </>
                ),
                5: (
                    <>
                        <div>
                            <h3 className="text-3xl font-black text-slate-950">练习与作业</h3>
                            <p className="mt-3 text-base font-semibold leading-7 text-slate-600">
                                这一课所有练习都要求提交一张状态表，不能只交代码。
                            </p>
                        </div>
                        <MiniQuiz items={quiz} />
                        <TransferCheck
                            prompt={'换个例子：5 次得分变化 +10、-5、+20、-30、+15，total 从 0 开始且每步后不允许低于 0，每步之后更新 best。最终 total 和 best 各是多少？'}
                            hint="每步三个动作：先加减，再把负数归零，最后更新 best。"
                            answer="total = 15，best = 25。"
                            steps={[
                                '+10 → total 10，best 10。',
                                '-5 → total 5，best 10。',
                                '+20 → total 25，best 25。',
                                '-30 → total -5，归零为 0，best 仍是 25。',
                                '+15 → total 15，best 25。',
                            ]}
                        />
                        <MasteryCheck
                            title="C++ L2-14 模拟算法（2）离开前检查"
                            description="多状态模拟最怕“每个变量都会写，合在一起顺序就乱”。勾选前先把迁移练习的 5 步状态表默写一遍。"
                            items={multiStateMasteryItems}
                        />
                        <Callout icon={ClipboardCheck} title="课后任务" tone="slate">
                            <ul className="space-y-2">
                                <li>模拟答题得分：答对加对应分值，输出总分和最高累计分。</li>
                                <li>模拟余额变化：每次收入或支出后，记录余额历史。</li>
                                <li>设计一个数组保存每天步数，输出最高步数和出现日期。</li>
                            </ul>
                        </Callout>
                        <Callout icon={ListChecks} title="下一课衔接" tone="blue">
                            下一课做易错题诊疗，重点处理二级的循环边界与类型问题；数组边界作为三级前瞻复习。
                        </Callout>
                    </>
                ),
            }}
        />
    );
}
