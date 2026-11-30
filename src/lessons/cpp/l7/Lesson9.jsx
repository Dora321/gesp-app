import React, { useState } from 'react';
import { ArrowRightLeft } from 'lucide-react';
import CppL7LessonSupport from '../../../components/CppL7LessonSupport';
import CppLessonShell, { Callout, CodeBlock, CompareTable, MasteryCheck, MiniQuiz, PredictCheck, StepList, TransferCheck } from '../CppLessonShell';

const sections = [
    { id: 1, title: '两种状态定义', category: '结尾与前缀' },
    { id: 2, title: '最长上升子序列 LIS', category: '枚举前驱' },
    { id: 3, title: '最长公共子序列 LCS', category: '匹配与跳过' },
    { id: 4, title: '编辑距离', category: '插入、删除、替换' },
    { id: 5, title: '预测与练习', category: '初值、转移与答案' },
];

const LIS_VALUES = [2, 5, 3, 7, 4, 8, 6];
const STRING_PAIRS = [['ABCD', 'ACBD'], ['KITTEN', 'SITTING'], ['', 'ABC']];

function lisTrace(values) {
    const lengths = [];
    return values.map((value, i) => {
        const candidates = [];
        let longest = 1;
        for (let j = 0; j < i; ++j) {
            if (values[j] >= value) continue;
            const length = lengths[j] + 1;
            candidates.push({ index: j, length });
            longest = Math.max(longest, length);
        }
        lengths.push(longest);
        return { value, candidates, longest, best: Math.max(...lengths) };
    });
}

function LisLab() {
    const [step, setStep] = useState(0);
    const trace = lisTrace(LIS_VALUES);

    return (
        <div className="space-y-4 rounded-2xl border border-rose-200 bg-rose-50 p-5">
            <h3 className="text-xl font-black">LIS 前驱实验台</h3>
            <p className="font-mono">a = [{LIS_VALUES.join(', ')}]</p>
            <label className="block font-bold">
                已计算 {step} / {trace.length} 个位置
                <input type="range" min={0} max={trace.length} value={step} onChange={(event) => setStep(Number(event.target.value))} className="block w-full accent-rose-700" />
            </label>
            {step > 0 && (
                <CompareTable headers={['下标 i', 'a[i]', '可接在这些下标之后', 'dp[i]', '目前最大长度']} rows={
                    trace.slice(0, step).map(({ value, candidates, longest, best }, i) => [
                        String(i), String(value), candidates.map(({ index, length }) => index + '（接上后长 ' + length + '）').join('、') || '无', String(longest), String(best),
                    ])
                } />
            )}
        </div>
    );
}

function prefixTable(a, b, edit) {
    const dp = Array.from({ length: a.length + 1 }, (_, i) =>
        Array.from({ length: b.length + 1 }, (_, j) => edit && (i === 0 || j === 0) ? i + j : 0),
    );
    const steps = [];

    for (let i = 1; i <= a.length; ++i) {
        for (let j = 1; j <= b.length; ++j) {
            const same = a[i - 1] === b[j - 1];
            const up = dp[i - 1][j];
            const left = dp[i][j - 1];
            const diagonal = dp[i - 1][j - 1];
            let formula;

            if (edit) {
                const cost = same ? 0 : 1;
                dp[i][j] = Math.min(up + 1, left + 1, diagonal + cost);
                formula = 'min(' + up + ' + 1, ' + left + ' + 1, ' + diagonal + ' + ' + cost + ')';
            } else if (same) {
                dp[i][j] = diagonal + 1;
                formula = diagonal + ' + 1';
            } else {
                dp[i][j] = Math.max(up, left);
                formula = 'max(' + up + ', ' + left + ')';
            }
            steps.push({ i, j, same, formula });
        }
    }
    return { dp, steps };
}

function PrefixLab({ edit = false }) {
    const [example, setExample] = useState(0);
    const [step, setStep] = useState(0);
    const [a, b] = STRING_PAIRS[example];
    const { dp, steps } = prefixTable(a, b, edit);
    const current = steps[step - 1];

    return (
        <div className="space-y-4 rounded-2xl border border-rose-200 bg-rose-50 p-5">
            <h3 className="text-xl font-black">{edit ? '编辑距离填表' : 'LCS 填表'}</h3>
            <label className="block font-bold">
                字符串 A 与 B
                <select value={example} onChange={(event) => { setExample(Number(event.target.value)); setStep(0); }} className="ml-2 rounded-lg border border-rose-200 bg-white p-2 font-mono">
                    {STRING_PAIRS.map(([left, right], index) => <option key={index} value={index}>{left || '空串'} / {right}</option>)}
                </select>
            </label>
            <label className="block font-bold">
                已填 {step} / {steps.length} 个非边界格
                <input type="range" min={0} max={steps.length || 1} disabled={!steps.length} value={step} onChange={(event) => setStep(Number(event.target.value))} className="block w-full accent-rose-700" />
            </label>
            <div className="overflow-x-auto">
                <table className="min-w-full rounded-lg bg-white text-center font-mono">
                    <caption className="pb-2 text-left font-sans text-sm">行是 A 的前缀长度 i，列是 B 的前缀长度 j</caption>
                    <thead>
                        <tr>
                            <th scope="col" className="p-2">i / j</th>
                            {['∅', ...b].map((char, j) => <th key={j} scope="col" className="p-2">{j} {char}</th>)}
                        </tr>
                    </thead>
                    <tbody>
                        {dp.map((row, i) => (
                            <tr key={i} className="border-t border-rose-100">
                                <th scope="row" className="p-2">{i} {a[i - 1] ?? '∅'}</th>
                                {row.map((value, j) => {
                                    const shown = i === 0 || j === 0 || (i - 1) * b.length + j <= step;
                                    const active = i === current?.i && j === current?.j;
                                    return <td key={j} className={active ? 'bg-rose-700 p-2 font-bold text-white' : 'p-2'}>{shown ? value : '·'}</td>;
                                })}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <div aria-live="polite">
                {current ? (
                    <p><code>{a[current.i - 1]} {current.same ? '=' : '≠'} {b[current.j - 1]}，dp[{current.i}][{current.j}] = {current.formula} = {dp[current.i][current.j]}</code></p>
                ) : (
                    <p>{edit ? '边界已初始化为空串插入或删除的次数。' : '边界已初始化为 0，空串与任意字符串的 LCS 长度为 0。'}</p>
                )}
                {step === steps.length && <p className="font-bold">最终答案 {dp[a.length][b.length]}</p>}
            </div>
        </div>
    );
}

export default function Lesson9() {
    return (
        <CppLessonShell
            lessonNumber={9}
            lessonTitle="二维线性 DP：LIS、LCS 与编辑距离"
            lessonSubtitle="从枚举一个序列的前驱，到给两个序列的前缀填表"
            accent="rose"
            levelTitle="C++ 冲刺"
            levelCode="L7"
            sections={sections}
            previousPath="/lesson/7/8"
            nextPath="/lesson/7/10"
            prerequisites={['会写基本的一维 DP 递推', '知道子序列可以跳过元素', '会用二维数组或 vector 存表']}
            topSupport={<CppL7LessonSupport lessonId={9} />}
            bottomSupport={<CppL7LessonSupport lessonId={9} placement="bottom" />}
            hero={{
                title: '一个序列找前驱，两个序列看前缀',
                description: '从 LIS 的一维状态和双层枚举出发，再用二维状态 dp[i][j] 比较两个字符串的前缀，分别求公共子序列的长度和最少编辑次数。',
            }}
            goals={['会写 O(n²) 的 LIS 并从整行取最大值', '会用两个前缀长度定义 LCS 状态', '会初始化并计算单位代价的编辑距离']}
            childrenBySection={{
                1: (
                    <>
                        <p className="leading-7 text-slate-700">爬楼梯的状态只看固定的前几阶。LIS 要检查所有位置更早、值更小的前驱。LCS 和编辑距离同时维护两个前缀，需要分别记录 A 和 B 已经处理了多少字符。</p>
                        <CompareTable headers={['问题', '状态含义', '最后读取']} rows={[
                            ['LIS', 'dp[i] 为以 a[i] 结尾的最长严格上升子序列长度', '所有 dp[i] 的最大值'],
                            ['LCS', 'dp[i][j] 为 A 前 i 个、B 前 j 个字符的最长公共子序列长度', 'dp[n][m]'],
                            ['编辑距离', 'dp[i][j] 为把 A 前 i 个字符变成 B 前 j 个字符的最少编辑次数', 'dp[n][m]'],
                        ]} />
                    </>
                ),
                2: (
                    <>
                        <StepList title="用前驱更新 dp[i]" steps={[
                            '从左往右计算每个 i。单个元素已经构成长度为 1 的子序列。',
                            '枚举所有 j < i。只有 a[j] < a[i]，才用 dp[j] + 1 更新 dp[i]。',
                            '所有结尾都可能给出最长的长度，返回整行最大值。空序列返回 0。',
                        ]} />
                        <LisLab />
                        <CodeBlock>{`#include <algorithm>
#include <vector>

int lis(const std::vector<int>& a) {
    const int n = static_cast<int>(a.size());
    std::vector<int> dp(n, 1);
    int best = 0;
    for (int i = 0; i < n; ++i) {
        for (int j = 0; j < i; ++j) {
            if (a[j] < a[i]) dp[i] = std::max(dp[i], dp[j] + 1);
        }
        best = std::max(best, dp[i]);
    }
    return best;
}`}</CodeBlock>
                        <p className="leading-7 text-slate-700">LIS 的双层循环花费 O(n²) 时间，状态表只有一维，占 O(n) 空间。</p>
                    </>
                ),
                3: (
                    <>
                        <p className="leading-7 text-slate-700">子序列可以跳过字符，但保留原次序。用行号 i 和列号 j 表示两个前缀长度，所以当前末字符是 <code>A[i - 1]</code> 和 <code>B[j - 1]</code>。末字符相同就沿左上角延长 1，否则从上方和左方取最大值。</p>
                        <PrefixLab />
                        <CodeBlock>{`#include <algorithm>
#include <string>
#include <vector>

int lcs(const std::string& a, const std::string& b) {
    const int n = static_cast<int>(a.size());
    const int m = static_cast<int>(b.size());
    std::vector<std::vector<int>> dp(n + 1, std::vector<int>(m + 1, 0));

    for (int i = 1; i <= n; ++i) {
        for (int j = 1; j <= m; ++j) {
            if (a[i - 1] == b[j - 1]) {
                dp[i][j] = dp[i - 1][j - 1] + 1;
            } else {
                dp[i][j] = std::max(dp[i - 1][j], dp[i][j - 1]);
            }
        }
    }
    return dp[n][m];
}`}</CodeBlock>
                    </>
                ),
                4: (
                    <>
                        <Callout icon={ArrowRightLeft} title="从 A 编辑成 B，每次操作代价为 1" tone="blue">
                            从上方来，表示删除 A 的末字符。从左方来，表示插入 B 的末字符。从左上方来，表示匹配或替换两个末字符，代价分别为 0 和 1。初始化第一列为 i，第一行为 j。
                        </Callout>
                        <PrefixLab edit />
                        <CodeBlock>{`#include <algorithm>
#include <string>
#include <vector>

int editDistance(const std::string& a, const std::string& b) {
    const int n = static_cast<int>(a.size());
    const int m = static_cast<int>(b.size());
    std::vector<std::vector<int>> dp(n + 1, std::vector<int>(m + 1));

    for (int i = 0; i <= n; ++i) dp[i][0] = i;
    for (int j = 0; j <= m; ++j) dp[0][j] = j;

    for (int i = 1; i <= n; ++i) {
        for (int j = 1; j <= m; ++j) {
            int cost = (a[i - 1] == b[j - 1]) ? 0 : 1;
            dp[i][j] = std::min({dp[i - 1][j] + 1,
                                 dp[i][j - 1] + 1,
                                 dp[i - 1][j - 1] + cost});
        }
    }
    return dp[n][m];
}`}</CodeBlock>
                        <p className="leading-7 text-slate-700">LCS 和编辑距离都要按依赖顺序填表。上面两份代码各计算 (n + 1)(m + 1) 个格子，时间和空间都与表大小成正比。</p>
                    </>
                ),
                5: (
                    <>
                        <PredictCheck
                            prompt="数组 [1, 3, 5, 0] 的 LIS 长度等于最后一个 dp 值吗？"
                            options={['等于，长度为 1', '不等于，LIS 长度是 3']}
                            correctIndex={1}
                            explanation="最后一个 dp 值只描述以 0 结尾的子序列。整行最大值对应 1、3、5。"
                            misconception="读最终答案之前，先检查状态是否固定了结尾。"
                        />
                        <MiniQuiz items={[
                            { question: 'LCS 遇到末字符不同时，从哪个方向更新？', answer: '取上方和左方的较大值。', reason: '两个末字符无法配对，至少跳过其中一个。' },
                            { question: '把空串编辑成 ABC，dp[0][3] 是多少？', answer: '3。', reason: '需要插入 A、B、C 三个字符。' },
                        ]} />
                        <TransferCheck
                            prompt="比较 A = AB、B = BA。分别求 LCS 长度和编辑距离。"
                            hint="能同时保留两个字符的原顺序吗？两个位置各替换一次需要几步？"
                            answer="LCS 长度是 1，选 A 或 B 都可以。编辑距离是 2，任意一次操作都无法完成转换，两次替换即可。"
                        />
                        <MasteryCheck items={[
                            '我能写出 LIS 的严格比较条件，并从所有结尾取最大值。',
                            '我能说明 LCS 中 i、j 是前缀长度，以及每格读哪些邻格。',
                            '我能用空串初始化编辑距离表，并解释三种操作对应的方向。',
                        ]} />
                    </>
                ),
            }}
        />
    );
}
