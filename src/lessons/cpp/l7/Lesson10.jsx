import React, { useState } from 'react';
import { AlertTriangle, Backpack } from 'lucide-react';
import CppL7LessonSupport from '../../../components/CppL7LessonSupport';
import CppLessonShell, { Callout, CodeBlock, CompareTable, MasteryCheck, MiniQuiz, PredictCheck, StepList, TransferCheck } from '../CppLessonShell';

const sections = [
    { id: 1, title: '背包状态与循环方向', category: '六级知识回顾' },
    { id: 2, title: '多重背包', category: '限量与二进制拆分' },
    { id: 3, title: '分组背包', category: '每组最多一件' },
    { id: 4, title: '恰好装满的方案数', category: '累加与初值' },
    { id: 5, title: '预测与练习', category: '拆包与计数边界' },
];

const CAPACITY = 6;
const STOCK = [
    { name: 'A', weight: 1, value: 2, count: 6 },
    { name: 'B', weight: 3, value: 7, count: 1 },
];
const GROUPS = [
    [{ weight: 2, value: 4 }, { weight: 3, value: 6 }],
    [{ weight: 1, value: 2 }, { weight: 4, value: 9 }],
];
const COUNT_WEIGHTS = [1, 2, 3];
const MODES = {
    bounded: { title: '多重背包', state: '容量不超过 j 的最大价值' },
    grouped: { title: '分组背包', state: '容量不超过 j 的最大价值' },
    countOnce: { title: '0/1 装满方案数', state: '恰好装满 j 的方案数' },
    countUnlimited: { title: '完全背包装满方案数', state: '恰好装满 j 的方案数' },
};

function bundleItems(stock) {
    const bundles = [];
    for (const item of stock) {
        let remaining = item.count;
        for (let size = 1; remaining > 0; size *= 2) {
            const copies = Math.min(size, remaining);
            bundles.push({ name: item.name, copies, weight: item.weight * copies, value: item.value * copies });
            remaining -= copies;
        }
    }
    return bundles;
}

function knapsackSteps(mode) {
    const count = mode === 'countOnce' || mode === 'countUnlimited';
    const dp = Array(CAPACITY + 1).fill(0);
    if (count) dp[0] = 1;
    const frames = [{ label: count ? '初始化：空选恰好装满 0，计为 1 种' : '初始化：不选物品，价值为 0', values: [...dp] }];

    function addGroup(items, label) {
        for (let j = CAPACITY; j >= 0; --j) {
            for (const { weight, value } of items) {
                if (j >= weight) dp[j] = Math.max(dp[j], dp[j - weight] + value);
            }
        }
        frames.push({ label, values: [...dp] });
    }

    if (mode === 'bounded') {
        for (const bundle of bundleItems(STOCK)) {
            addGroup([bundle], bundle.name + ' 的 ' + bundle.copies + ' 件包（重量 ' + bundle.weight + '、价值 ' + bundle.value + '），倒序更新');
        }
    } else if (mode === 'grouped') {
        GROUPS.forEach((items, index) => {
            const choices = items.map(({ weight, value }) => '重量 ' + weight + '、价值 ' + value).join(' 或 ');
            addGroup(items, '第 ' + (index + 1) + ' 组，' + choices + '，容量倒序');
        });
    } else {
        const unlimited = mode === 'countUnlimited';
        for (const weight of COUNT_WEIGHTS) {
            const first = unlimited ? weight : CAPACITY;
            const last = unlimited ? CAPACITY : weight;
            const direction = unlimited ? 1 : -1;
            for (let j = first; unlimited ? j <= last : j >= last; j += direction) {
                dp[j] += dp[j - weight];
            }
            frames.push({ label: '重量 ' + weight + '，容量' + (unlimited ? '正序' : '倒序'), values: [...dp] });
        }
    }
    return frames;
}

function KnapsackLab() {
    const [mode, setMode] = useState('bounded');
    const [step, setStep] = useState(0);
    const frames = knapsackSteps(mode);

    return (
        <div className="space-y-4 rounded-2xl border border-lime-200 bg-lime-50 p-5">
            <h3 className="text-xl font-black">容量状态实验台</h3>
            <label className="block font-bold">
                背包规则
                <select value={mode} onChange={(event) => { setMode(event.target.value); setStep(0); }} className="ml-2 rounded-lg border border-lime-200 bg-white p-2">
                    {Object.entries(MODES).map(([key, item]) => <option key={key} value={key}>{item.title}</option>)}
                </select>
            </label>
            <p>背包容量为 {CAPACITY}。dp[j] 表示{MODES[mode].state}。</p>
            <label className="block font-bold">
                更新轮次 {step} / {frames.length - 1}
                <input type="range" min={0} max={frames.length - 1} value={step} onChange={(event) => setStep(Number(event.target.value))} className="block w-full accent-lime-700" />
            </label>
            <CompareTable
                headers={['本轮处理', ...frames[0].values.map((_, j) => String(j))]}
                rows={frames.slice(0, step + 1).map(({ label, values }) => [label, ...values.map(String)])}
            />
            {step === frames.length - 1 && <p className="font-bold" aria-live="polite">最终答案 dp[{CAPACITY}] = {frames[step].values[CAPACITY]}</p>}
        </div>
    );
}

export default function Lesson10() {
    return (
        <CppLessonShell
            lessonNumber={10}
            lessonTitle="多重背包、分组背包与方案数统计"
            lessonSubtitle="限制改变时，循环顺序和状态含义也要跟着变"
            accent="lime"
            levelTitle="C++ 冲刺"
            levelCode="L7"
            sections={sections}
            previousPath="/lesson/7/9"
            nextPath="/lesson/7/11"
            prerequisites={['会写一维 0/1 背包与完全背包', '理解正序与倒序读取的状态差异', '会根据题目定义 DP 初值']}
            topSupport={<CppL7LessonSupport lessonId={10} />}
            bottomSupport={<CppL7LessonSupport lessonId={10} placement="bottom" />}
            hero={{
                title: '物品有限量、分组互斥，或只问有几种装法',
                description: '把限量物品拆成若干 0/1 包，按组更新容量避免同组混选，再改用计数状态求恰好装满的选法。',
            }}
            goals={['能用二进制拆分处理每种物品的数量上限', '能写出分组背包的三层循环', '能用正确初值和方向统计恰好装满的方案数']}
            childrenBySection={{
                1: (
                    <>
                        <CompareTable headers={['六级回顾', '容量 j 的扫描方向', '读取 dp[j - w] 时']} rows={[
                            ['0/1 背包，每件最多一次', '从容量上限倒序到 w', '较小容量仍是上一轮，当前物品最多计一次'],
                            ['完全背包，每种不限次', '从 w 正序到容量上限', '较小容量已在本轮更新，可重复选当前物品'],
                        ]} />
                        <KnapsackLab />
                    </>
                ),
                2: (
                    <>
                        <StepList title="从 cᵢ 件拆成若干 0/1 包" steps={[
                            '同一类有 cᵢ 件，每件重量 wᵢ、价值 vᵢ。可以枚举拿 0 到 cᵢ 件，背包容量大时会重复很多轮。',
                            '依次拆出 1、2、4、8……件的包，最后把剩余件数做成一包。例如 6 件拆成 1、2、3 件，可组合出 0 到 6 的任意件数。',
                            '一包 k 件对应总重量 k × wᵢ、总价值 k × vᵢ。每包最多拿一次，按 0/1 背包倒序更新。',
                        ]} />
                        <CodeBlock>{`#include <algorithm>
#include <vector>

struct Stock {
    int weight, value, count;
};

// 每种物品重量为正，count 非负，value 运算用 long long。
long long boundedKnapsack(const std::vector<Stock>& stock, int capacity) {
    std::vector<long long> dp(capacity + 1, 0);
    for (const Stock& item : stock) {
        int remaining = item.count;
        for (long long size = 1; remaining > 0; size *= 2) {
            int copies = static_cast<int>(std::min<long long>(size, remaining));
            remaining -= copies;
            long long weight = 1LL * copies * item.weight;
            long long value = 1LL * copies * item.value;
            for (int j = capacity; j >= weight; --j) {
                dp[j] = std::max(dp[j], dp[j - weight] + value);
            }
        }
    }
    return dp[capacity];
}`}</CodeBlock>
                        <p className="leading-7 text-slate-700">有库存的第 i 类只需 O(log(cᵢ + 1)) 轮 0/1 更新。每轮最多扫描容量上限这么多格，空间仍与容量成正比。</p>
                    </>
                ),
                3: (
                    <>
                        <Callout icon={Backpack} title="循环顺序是组 → 容量倒序 → 组内候选" tone="blue">
                            对固定容量 j，先保留不选本组的旧值，再枚举从本组拿哪一件。候选读取更小容量 <code>dp[j - w]</code>，那里仍是上一组结束时的结果。重量须为正，才能保证读取的位置严格小于 j。
                        </Callout>
                        <CodeBlock>{`#include <algorithm>
#include <vector>

struct Choice {
    int weight, value;
};

long long groupedKnapsack(const std::vector<std::vector<Choice>>& groups,
                          int capacity) {
    std::vector<long long> dp(capacity + 1, 0);
    for (const auto& group : groups) {
        for (int j = capacity; j >= 0; --j) {
            for (const Choice& item : group) {
                if (j >= item.weight) {
                    dp[j] = std::max(dp[j], dp[j - item.weight] + item.value);
                }
            }
        }
    }
    return dp[capacity];
}`}</CodeBlock>
                        <PredictCheck
                            prompt="只有一组，候选为重量 2 价值 4、重量 3 价值 6，容量 5。正确的最大价值是多少？"
                            options={['6', '10']}
                            correctIndex={0}
                            explanation="一组最多取一件，选重量 3 的物品得到 6。若把组内候选依次放到外层做 0/1 更新，第二件会读到第一件已经更新过的容量 2，错误得到 10。"
                            misconception="容量倒序仍需放在组内候选循环外层。"
                        />
                    </>
                ),
                4: (
                    <>
                        <p className="leading-7 text-slate-700">令 <code>ways[j]</code> 表示恰好凑满 j 的方案数。空选是一种方案，所以 <code>ways[0] = 1</code>。处理每件物品或每种重量时，把凑满 <code>j - w</code> 的方案加到 <code>ways[j]</code>。物品放外层，同一组选法不会因取物顺序不同而重复计数。</p>
                        <CompareTable headers={['选法规则', '物品在外层时容量如何扫', '为什么']} rows={[
                            ['每件有独立身份，每件至多一次', '倒序', '只从未选过当前物品的方案转移'],
                            ['每种重量不限件，同种件数只按数量区分', '正序', '可从已包含当前种类的方案继续加一件'],
                        ]} />
                        <CodeBlock>{`#include <vector>

// 所有重量为正。方案数须在 unsigned long long 的范围内。
// unlimited 为 true 时，weights 的每个元素表示一个独立种类。
unsigned long long countExact(const std::vector<int>& weights,
                              int capacity, bool unlimited) {
    std::vector<unsigned long long> ways(capacity + 1, 0);
    ways[0] = 1;
    for (int w : weights) {
        if (unlimited) {
            for (int j = w; j <= capacity; ++j) ways[j] += ways[j - w];
        } else {
            for (int j = capacity; j >= w; --j) ways[j] += ways[j - w];
        }
    }
    return ways[capacity];
}`}</CodeBlock>
                        <Callout icon={AlertTriangle} title="二进制拆分可以求最值，直接用它计数会重复" tone="amber">
                            6 件拆成 1、2、3 件的包后，拿 3 件可以选一包 3，也可以选 1 加 2。对同一种物品，这两条路径代表相同件数。限量计数应按种类从上一轮转移，对每个允许件数分别加一次。
                        </Callout>
                    </>
                ),
                5: (
                    <>
                        <MiniQuiz items={[
                            { question: '库存 13 件依次拆成几个包？', answer: '1、2、4、6，共四个。', reason: '拆掉 1、2、4 后还剩 6，直接作为最后一包。' },
                            { question: '为什么装满计数要设 ways[0] = 1？', answer: '空选恰好装满重量 0，是一个有效方案。', reason: '它提供了首次加入某件物品时的转移来源。' },
                        ]} />
                        <TransferCheck
                            prompt="重量 1、2、3，目标重量 6。分别求每件只用一次和每种不限次数时的恰好装满方案数。"
                            hint="在实验台把两种计数模式各调到最后一轮，比较容量 6 那一列。"
                            answer="每件只用一次有 1 种，选 1、2、3。每种不限次数有 7 种，按重量 3 的物品取 0、1、2 件分类，各有 4、2、1 种。"
                        />
                        <MasteryCheck items={[
                            '我能把库存拆成若干包，并用倒序更新每个包。',
                            '我能解释组内候选为什么放在容量循环里面。',
                            '我能初始化恰好装满的计数状态，并区分 0/1 与完全背包的计数方向。',
                        ]} />
                    </>
                ),
            }}
        />
    );
}
