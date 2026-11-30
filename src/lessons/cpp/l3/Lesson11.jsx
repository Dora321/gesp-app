import React, { useMemo, useState } from 'react';
import { ClipboardCheck, Footprints, Play, RefreshCw, Search } from 'lucide-react';
import CppL3LessonSupport from '../../../components/CppL3LessonSupport';
import CppLessonShell, { Callout, CodeBlock, CodeTracer, CompareTable, MasteryCheck, MiniQuiz, PredictCheck, TransferCheck } from '../CppLessonShell';

const sections = [
    { id: 1, title: '课程导入', category: '模拟思想' },
    { id: 2, title: '状态变量', category: '记录当前局面' },
    { id: 3, title: '按规则推进', category: '一步一步做' },
    { id: 4, title: '边界与终止', category: '防止跑偏' },
    { id: 5, title: '练习与作业', category: '复盘输出' },
];

function SimulationLab() {
    const [steps, setSteps] = useState('R R U L D');

    const simulation = useMemo(() => {
        const compact = steps.replace(/\s+/g, '');
        const invalidMove = [...compact].find((move) => !'RLUD'.includes(move));
        const error = invalidMove
            ? `“${invalidMove}”不是 R、L、U、D 中的指令`
            : compact.length > 40
                ? '演示最多处理 40 步'
                : '';
        const moves = error ? [] : [...compact];
        let x = 0;
        let y = 0;
        const points = [{ move: 'start', x, y }];
        for (const move of moves) {
            if (move === 'R') x++;
            if (move === 'L') x--;
            if (move === 'U') y++;
            if (move === 'D') y--;
            points.push({ move, x, y });
        }
        return { error, points };
    }, [steps]);

    const path = simulation.points;
    const last = path[path.length - 1];

    return (
        <div className="rounded-2xl border border-rose-100 bg-rose-50 p-6">
            <div className="mb-5 flex items-center gap-2">
                <Footprints className="text-rose-700" />
                <h3 className="text-xl font-black text-slate-950">坐标模拟实验台</h3>
            </div>
            <div className="grid gap-5 lg:grid-cols-[0.85fr_1.15fr]">
                <div className="rounded-xl bg-white p-5 ring-1 ring-rose-100">
                    <label htmlFor="simulation-steps" className="block text-sm font-black text-slate-700">移动序列：R、L、U、D，可连续输入或用空格分隔</label>
                    <input
                        id="simulation-steps"
                        aria-describedby="simulation-feedback"
                        value={steps}
                        onChange={(event) => setSteps(event.target.value.toUpperCase())}
                        className="mt-3 w-full rounded-xl border border-slate-200 p-3 font-mono text-sm font-bold outline-none focus:border-rose-400"
                    />
                    <p id="simulation-feedback" className={`mt-3 text-sm font-black ${simulation.error ? 'text-red-700' : 'text-rose-700'}`}>
                        {simulation.error || `终点：(${last.x}, ${last.y})`}
                    </p>
                </div>
                <div className="rounded-xl bg-white p-5 ring-1 ring-rose-100">
                    <p className="text-sm font-black text-slate-500">状态变化</p>
                    <div className="mt-3 grid gap-2">
                        {path.map((point, index) => (
                            <div key={`${point.move}-${index}-${point.x}-${point.y}`} className="rounded-lg bg-slate-100 px-3 py-2 font-mono text-sm font-black text-slate-700">
                                {index}. {point.move} {'->'} ({point.x}, {point.y})
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

const quiz = [
    {
        question: '模拟题最先要确定什么？',
        answer: '状态变量',
        reason: '状态变量记录当前局面，比如位置、方向、分数、剩余次数。',
    },
    {
        question: '为什么要按输入顺序处理？',
        answer: '规则有先后影响',
        reason: '模拟题强调过程，顺序错了状态就会错。',
    },
    {
        question: '循环什么时候停止？',
        answer: '达到题目终止条件',
        reason: '可能是步数用完、到达目标、生命值为 0 或没有可操作项。',
    },
];

function MoveTracer() {
    const s = 'RRUL';
    const steps = useMemo(() => {
        const result = [{ active: [0, 1], vars: { x: 0, y: 0 } }];
        let x = 0;
        let y = 0;
        const lineOf = { R: 4, L: 5, U: 6, D: 7 };
        for (let i = 0; i < s.length; i += 1) {
            const cmd = s[i];
            if (cmd === 'R') x += 1;
            if (cmd === 'L') x -= 1;
            if (cmd === 'U') y += 1;
            if (cmd === 'D') y -= 1;
            result.push({
                active: [3, lineOf[cmd]],
                vars: { x, y },
                action: i === 0 ? '开始走' : '下一步',
                row: [`i = ${i}`, cmd, x, y],
            });
        }
        result.push({
            active: [3, 10],
            vars: { x, y },
            action: '退出',
            exit: `i = ${s.length}，遍历结束`,
            output: `cout 输出 ${x} ${y}（终点坐标）`,
        });
        return result;
    }, []);

    return (
        <CodeTracer
            title="坐标模拟追踪器"
            code={`string s = "RRUL";
int x = 0, y = 0;

for (string::size_type i = 0; i < s.size(); i++) {
  if (s[i] == 'R') x++;
  if (s[i] == 'L') x--;
  if (s[i] == 'U') y++;
  if (s[i] == 'D') y--;
}

cout << x << " " << y;`}
            varOrder={['x', 'y']}
            columns={['i', '指令', 'x', 'y']}
            steps={steps}
            hint="点击「开始走」，看每条指令怎么改坐标 →"
        />
    );
}

function SimulationPredictionChecks() {
    return (
        <div className="grid gap-4 lg:grid-cols-3">
            <PredictCheck
                prompt={'模拟里「判断」和「更新状态」的顺序应该怎么定？'}
                options={['所有题都先更新再判断', '按题目规则：越界可先判下一步，到达目标常在更新后判断']}
                correctIndex={1}
                explanation="顺序来自规则：若越界不能移动，先计算并检查下一位置；若问走几步到达目标，则更新后判断是否到达。先把一轮操作写成明确步骤。"
                misconception="背固定顺序，不根据规则区分边界检查和终止检查。"
            />
            <PredictCheck
                prompt={'答题计分，答错扣 5 但分数不能低于 0，写 score -= 5; 够吗？'}
                options={['够了', '不够，要 score = max(0, score-5) 防止负分']}
                correctIndex={1}
                explanation="题目限制「不低于 0」，直接减可能变成负分。要么 score = max(0, score-5)，要么减完再 if (score<0) score=0。"
                misconception="忽略了状态的边界约束（分数有下限）。"
            />
            <PredictCheck
                prompt={'模拟机器人移动，没写「遇到边界就停」，会怎样？'}
                options={['自动停在边界', '可能走出边界 / 数组越界']}
                correctIndex={1}
                explanation="程序不会自己知道边界，必须显式判断：越界就不更新或停止。否则坐标会跑出范围、甚至数组越界。"
                misconception="以为程序会自动在边界处停下来。"
            />
        </div>
    );
}

const simulationMasteryItems = [
    {
        label: '能找出模拟题的状态变量。',
        evidence: '位置、方向、分数、剩余次数等「当前局面」。',
        retryHint: '回到状态变量表。',
    },
    {
        label: '能按输入顺序更新状态。',
        evidence: '读一个操作处理一次，顺序不能打乱。',
        retryHint: '回到坐标模拟追踪器。',
    },
    {
        label: '能处理边界与约束。',
        evidence: '分数不低于 0、坐标不出界，更新时显式限制。',
        retryHint: '回到边界与终止。',
    },
    {
        label: '能把规则逐条翻译成 if + 状态更新。',
        evidence: '不急着压缩代码，先把每条规则写清楚。',
        retryHint: '出错时每步输出状态，对照手算找分歧点。',
    },
];

export default function CppL3Lesson11() {
    return (
        <CppLessonShell
            lessonNumber={11}
            lessonTitle="多规则模拟算法与状态表设计"
            lessonSubtitle="把题目规则翻译成状态变化"
            accent="rose"
            levelTitle="C++ 高阶"
            levelCode="L3"
            sections={sections}
            previousPath="/lesson/3/10"
            nextPath="/lesson/3/12"
            topSupport={<CppL3LessonSupport lessonId={11} />}
            bottomSupport={<CppL3LessonSupport lessonId={11} placement="bottom" />}
            hero={{
                title: '模拟题的本质，是让程序照着规则走一遍',
                description: '本课训练状态变量、规则分支、循环推进和终止条件。只要状态设计清楚，模拟题就会从混乱变得可控。',
            }}
            goals={['能找出模拟题的状态变量', '能按输入顺序更新状态', '能处理边界和终止条件']}
            prerequisites={['会用变量保存和更新状态', '会写 for/while 循环和 if', '会用下标遍历字符串']}
            childrenBySection={{
                1: <SimulationLab />,
                2: (
                    <>
                        <div>
                            <h3 className="text-3xl font-black text-slate-950">状态变量：记录当前局面</h3>
                            <p className="mt-3 text-base font-semibold leading-7 text-slate-600">
                                模拟题不是只算一个公式，而是维护一组会变化的变量。先找清楚“现在是什么状态”。
                            </p>
                        </div>
                        <CompareTable
                            headers={['场景', '状态变量', '含义']}
                            rows={[
                                ['坐标移动', 'x, y', '当前位置'],
                                ['方向旋转', 'dir', '当前朝向'],
                                ['游戏计分', 'score, hp', '分数和生命值'],
                            ]}
                        />
                        <Callout icon={RefreshCw} title="状态会被规则更新" tone="rose">
                            每读入一个操作，就根据规则修改状态变量。最后输出的通常就是某个最终状态。
                        </Callout>
                    </>
                ),
                3: (
                    <>
                        <div>
                            <h3 className="text-3xl font-black text-slate-950">按规则推进：读一个操作，处理一次</h3>
                            <p className="mt-3 text-base font-semibold leading-7 text-slate-600">
                                模拟坐标移动时，每个字符对应一个方向。程序要按输入顺序逐个处理。
                            </p>
                        </div>
                        <MoveTracer />
                    </>
                ),
                4: (
                    <>
                        <div>
                            <h3 className="text-3xl font-black text-slate-950">边界与终止：模拟不能一直跑</h3>
                            <p className="mt-3 text-base font-semibold leading-7 text-slate-600">
                                有些模拟题需要在撞墙、到达目标、次数用完时停止。终止条件要写在循环里最合适的位置。
                            </p>
                        </div>
                        <CodeBlock>{`for (int i = 0; i < n; i++) {
  // 示例规则：越界则停止，否则移动一步
  int nextPosition = position + step;
  if (nextPosition < left || nextPosition > right) {
    break;
  }
  position = nextPosition;

  // 移动后判断是否到达目标
  if (position == target) {
    cout << i + 1;
    break;
  }
}`}</CodeBlock>
                        <Callout icon={Play} title="调试技巧" tone="blue">
                            模拟题出错时，可以在每一步后输出状态，检查程序和手算过程从哪一步开始不一致。
                        </Callout>
                        <SimulationPredictionChecks />
                    </>
                ),
                5: (
                    <>
                        <div>
                            <h3 className="text-3xl font-black text-slate-950">练习与作业</h3>
                            <p className="mt-3 text-base font-semibold leading-7 text-slate-600">
                                练习模拟题时，不要急着压缩代码。先把规则逐条翻译成 if 和状态更新。
                            </p>
                        </div>
                        <MiniQuiz items={quiz} />
                        <TransferCheck
                            prompt="换个例子：5 个小朋友围成圈编号 1~5，从 1 号开始报数，报到 3 的人出圈，下一个人重新从 1 报。第一个出圈的是几号？"
                            hint="模拟题就按规则一步步走，不要跳步心算。"
                            answer="第一个出圈的是 3 号。"
                            steps={[
                                '1 号报 1，2 号报 2，3 号报 3 → 报到 3，3 号出圈。',
                                '模拟的关键是严格按「报到 3 出圈」的规则逐个推进。',
                            ]}
                        />
                        <MasteryCheck
                            title="C++ L3-11 模拟法离开前检查"
                            description="模拟最怕“更新和判断顺序反了、忘了状态的边界约束”。勾选前先把题目规则逐条翻成状态更新。"
                            items={simulationMasteryItems}
                        />
                        <Callout icon={ClipboardCheck} title="课后任务" tone="slate">
                            <ul className="space-y-2">
                                <li>读入一串 R/L/U/D，输出最终坐标。</li>
                                <li>模拟一个计分游戏：答对加 10，答错扣 5，分数不低于 0。</li>
                                <li>模拟机器人移动，遇到边界不能继续前进。</li>
                            </ul>
                        </Callout>
                        <Callout icon={Search} title="下一课衔接" tone="blue">
                            下一课做加密与解密。本质仍然是模拟：每个字符按规则变成另一个字符。
                        </Callout>
                    </>
                ),
            }}
        />
    );
}
