import React, { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import CppL7LessonSupport from '../../../components/CppL7LessonSupport';
import CppLessonShell, { Callout, CodeBlock, CompareTable, MasteryCheck, MiniQuiz, PredictCheck, StepList, TransferCheck } from '../CppLessonShell';

const sections = [
    { id: 1, title: '图上的 DFS 实验', category: '邻接表与顶点状态' },
    { id: 2, title: '连通分量', category: '分量编号' },
    { id: 3, title: '图中有没有环', category: '父边与三色状态' },
    { id: 4, title: '二分图判定', category: '黑白染色' },
    { id: 5, title: '预测与练习', category: '辨别状态含义' },
];

const FOREST = { label: '森林与孤立点', size: 5, edges: [[0, 1], [1, 2], [0, 3]] };
const TRIANGLE = { label: '三角形与孤立点', size: 4, edges: [[0, 1], [1, 2], [2, 0]] };
const SQUARE = { label: '四边形', size: 4, edges: [[0, 1], [1, 2], [2, 3], [3, 0]] };
const DAG = { label: '两条路径汇合', size: 4, edges: [[0, 1], [0, 2], [1, 3], [2, 3]] };
const DIRECTED_CYCLE = { label: '箭头绕回起点', size: 3, edges: [[0, 1], [1, 2], [2, 0]] };
const MODES = {
    components: { title: '连通分量', graphs: [FOREST, TRIANGLE], labels: [] },
    undirected: { title: '无向图判环', graphs: [FOREST, SQUARE, TRIANGLE], labels: ['未访问', '已访问'] },
    directed: { title: '有向图判环', graphs: [DAG, DIRECTED_CYCLE], labels: ['白 · 未访问', '灰 · 搜索中', '黑 · 已完成'] },
    bipartite: { title: '二分图判定', graphs: [SQUARE, TRIANGLE, FOREST], labels: ['未染色', '黑', '白'] },
};

function graphSteps(mode, graph) {
    const labels = MODES[mode].labels;
    const directed = mode === 'directed';
    const adjacency = Array.from({ length: graph.size }, () => []);
    const marks = Array(graph.size).fill(0);
    const frames = [];
    let components = 0;
    let conflict = false;

    graph.edges.forEach(([u, v], id) => {
        adjacency[u].push({ to: v, id });
        if (!directed) adjacency[v].push({ to: u, id });
    });

    function record(action) {
        frames.push({
            action,
            components,
            conflict,
            states: marks.map((mark) => mode === 'components' ? (mark ? '分量 ' + mark : '未编号') : labels[mark]),
        });
    }

    function dfs(u, parentEdge, mark) {
        marks[u] = mark;
        record('进入顶点 ' + u);
        for (const { to: v, id } of adjacency[u]) {
            const edge = u + (directed ? ' → ' : ' — ') + v;
            if (mode === 'undirected' && id === parentEdge) {
                record(edge + ' 是来时的父边，跳过');
                continue;
            }

            if (marks[v] === 0) {
                record('沿 ' + edge + ' 进入未访问顶点');
                dfs(v, id, mode === 'bipartite' ? 3 - mark : mark);
            } else if (mode === 'undirected' || (directed && marks[v] === 1)) {
                conflict = true;
                record(edge + (directed ? ' 指向灰点，发现有向环' : ' 连到已访问顶点且不是父边，发现无向环'));
            } else if (mode === 'bipartite' && marks[u] === marks[v]) {
                conflict = true;
                record(edge + ' 两端同色，染色冲突');
            } else {
                record('检查 ' + edge + (directed ? '，终点是黑点，不构成回边' : '，无需再次进入'));
            }
        }
        if (directed) marks[u] = 2;
        record('完成顶点 ' + u);
    }

    record('尚未开始 DFS');
    for (let u = 0; u < graph.size; ++u) {
        if (marks[u] !== 0) continue;
        if (mode === 'components') ++components;
        dfs(u, -1, mode === 'components' ? components : 1);
    }
    record('检查完毕');
    return frames;
}

function GraphLab() {
    const [mode, setMode] = useState('components');
    const [example, setExample] = useState(0);
    const [step, setStep] = useState(0);
    const graph = MODES[mode].graphs[example];
    const frames = graphSteps(mode, graph);
    const frame = frames[step];

    let result;
    if (mode === 'components') {
        result = '已发现 ' + frame.components + ' 个分量';
    } else if (mode === 'bipartite') {
        result = frame.conflict ? '有同色边，不是二分图' : (step === frames.length - 1 ? '可以二染色，是二分图' : '尚未发现染色冲突');
    } else {
        result = frame.conflict ? '已发现环' : (step === frames.length - 1 ? '图中无环' : '尚未发现环');
    }

    return (
        <div className="space-y-4 rounded-2xl border border-violet-200 bg-violet-50 p-5">
            <h3 className="text-xl font-black">顶点标记实验台</h3>
            <div className="flex flex-wrap gap-3">
                <label className="font-bold">
                    判定任务
                    <select value={mode} onChange={(event) => { setMode(event.target.value); setExample(0); setStep(0); }} className="ml-2 rounded-lg border border-violet-200 bg-white p-2">
                        {Object.entries(MODES).map(([key, item]) => <option key={key} value={key}>{item.title}</option>)}
                    </select>
                </label>
                <label className="font-bold">
                    示例图
                    <select value={example} onChange={(event) => { setExample(Number(event.target.value)); setStep(0); }} className="ml-2 rounded-lg border border-violet-200 bg-white p-2">
                        {MODES[mode].graphs.map((item, index) => <option key={item.label} value={index}>{item.label}</option>)}
                    </select>
                </label>
            </div>
            <p>边：<strong className="font-mono">{graph.edges.map(([u, v]) => u + (mode === 'directed' ? ' → ' : ' — ') + v).join('，')}</strong></p>
            <label className="block font-bold">
                DFS 步骤 {step} / {frames.length - 1}
                <input type="range" min={0} max={frames.length - 1} value={step} onChange={(event) => setStep(Number(event.target.value))} className="block w-full accent-violet-700" />
            </label>
            <div aria-live="polite" className="space-y-3">
                <ol aria-label="顶点状态" className="flex flex-wrap gap-2">
                    {frame.states.map((state, vertex) => (
                        <li key={vertex} className="rounded-lg bg-white px-3 py-2"><strong>{vertex}</strong> · {state}</li>
                    ))}
                </ol>
                <p>{frame.action}。<strong>{result}。</strong></p>
            </div>
        </div>
    );
}

export default function Lesson6() {
    return (
        <CppLessonShell
            lessonNumber={6}
            lessonTitle="图上 DFS：连通分量、环检测与二分图判定"
            lessonSubtitle="沿邻接表搜索，根据题目选择顶点标记和判定条件"
            accent="violet"
            levelTitle="C++ 冲刺"
            levelCode="L7"
            sections={sections}
            previousPath="/lesson/7/5"
            nextPath="/lesson/7/7"
            prerequisites={['会用邻接表表示有向图和无向图', '理解递归如何进入和返回', '会用数组标记顶点']}
            topSupport={<CppL7LessonSupport lessonId={6} />}
            bottomSupport={<CppL7LessonSupport lessonId={6} placement="bottom" />}
            hero={{
                title: '同一张邻接表，三种不同的 DFS 判定',
                description: '给无向图的每个连通分量编号，区分无向图的父边和有向图的回边，再用黑白染色检查二分图。',
            }}
            goals={['能给无向图的连通分量编号并计数', '能分别检测无向图和有向图中的环', '能用 DFS 二染色判定二分图']}
            childrenBySection={{
                1: (
                    <>
                        <p className="leading-7 text-slate-700">网格搜索通过坐标生成邻居。本课从邻接表取邻居，额外处理箭头方向、父边和染色冲突。三类任务都要从每个尚未访问的顶点开始，才能覆盖整张图。</p>
                        <GraphLab />
                        <CompareTable headers={['任务', '顶点标记', '关键判断']} rows={[
                            ['无向图连通分量', '分量编号', '每找到一个未编号的起点，分量数加一'],
                            ['无向图判环', '已访问、来时的边', '跳过父边后，遇到已访问邻点'],
                            ['有向图判环', '白、灰、黑', '沿有向边指向当前路径上的灰点'],
                            ['无向图二分判定', '未染色、黑、白', '任一边连接两个同色顶点'],
                        ]} />
                    </>
                ),
                2: (
                    <>
                        <StepList title="按连通分量给顶点编号" steps={[
                            '初始编号全设为 0，表示尚未访问。',
                            '从每个编号为 0 的顶点启动 DFS，分量编号加一。',
                            '进入顶点时立即落下分量编号。与起点相通的顶点会得到同一个编号，孤立点独占一个编号。',
                        ]} />
                        <p className="leading-7 text-slate-700">以下无向图代码共用 <code>UndirectedGraph</code>。给第 id 条无向边 u−v 建表时，向两端的表中分别加入 <code>{'{v, id}'}</code> 和 <code>{'{u, id}'}</code>。</p>
                        <CodeBlock>{`#include <vector>

struct Edge {
    int to, id;
};
using UndirectedGraph = std::vector<std::vector<Edge>>;

int labelComponents(const UndirectedGraph& adj, std::vector<int>& mark) {
    const int n = static_cast<int>(adj.size());
    mark.assign(n, 0);
    int component = 0;

    auto dfs = [&](auto&& self, int u) -> void {
        mark[u] = component;
        for (const Edge& edge : adj[u]) {
            if (mark[edge.to] == 0) self(self, edge.to);
        }
    };

    for (int u = 0; u < n; ++u) {
        if (mark[u] == 0) {
            ++component;
            dfs(dfs, u);
        }
    }
    return component;
}`}</CodeBlock>
                    </>
                ),
                3: (
                    <>
                        <Callout icon={AlertTriangle} title="无向图跳过父边，有向图检查灰点" tone="amber">
                            无向边在邻接表中出现两次，走回同一条边的反向记录不算环。通过边编号跳过父边，也能正确处理允许自环或平行边的图。
                            有向图中，灰点仍在当前递归路径上，沿箭头接回灰点才闭成环。遇到黑点只表示另一段搜索已经完成。
                        </Callout>
                        <CodeBlock>{`bool hasUndirectedCycle(const UndirectedGraph& adj) {
    const int n = static_cast<int>(adj.size());
    std::vector<bool> visited(n, false);

    auto dfs = [&](auto&& self, int u, int parentEdge) -> bool {
        visited[u] = true;
        for (const Edge& edge : adj[u]) {
            if (edge.id == parentEdge) continue;
            if (visited[edge.to] || self(self, edge.to, edge.id)) return true;
        }
        return false;
    };

    for (int u = 0; u < n; ++u) {
        if (!visited[u] && dfs(dfs, u, -1)) return true;
    }
    return false;
}`}</CodeBlock>
                        <CodeBlock>{`#include <vector>

bool hasDirectedCycle(const std::vector<std::vector<int>>& adj) {
    const int n = static_cast<int>(adj.size());
    std::vector<int> state(n, 0);  // 0 白，1 灰，2 黑

    auto dfs = [&](auto&& self, int u) -> bool {
        state[u] = 1;
        for (int v : adj[u]) {
            if (state[v] == 1) return true;
            if (state[v] == 0 && self(self, v)) return true;
        }
        state[u] = 2;
        return false;
    };

    for (int u = 0; u < n; ++u) {
        if (state[u] == 0 && dfs(dfs, u)) return true;
    }
    return false;
}`}</CodeBlock>
                        <PredictCheck
                            prompt="检查有向边 2 → 3 时，3 已标成黑色。仅凭这条边能判定有环吗？"
                            options={['能，3 已访问', '不能，3 已完成 DFS']}
                            correctIndex={1}
                            explanation="黑色表示 3 已退出当前递归路径。这条边只有指向灰点时，才能与当前搜索路径组成有向环。"
                            misconception="给有向图判环时，只用一个 visited 标志区分所有顶点。"
                        />
                    </>
                ),
                4: (
                    <>
                        <p className="leading-7 text-slate-700">二分图能把顶点分成两组，使每条边都连接不同组。给相邻顶点染不同颜色，未染色就递归，已染色就核对。无向图中出现奇环时，交替染色走一圈必然冲突。</p>
                        <CodeBlock>{`bool isBipartite(const UndirectedGraph& adj) {
    const int n = static_cast<int>(adj.size());
    std::vector<int> color(n, -1);  // -1 未染色，0 黑，1 白

    auto dfs = [&](auto&& self, int u, int shade) -> bool {
        color[u] = shade;
        for (const Edge& edge : adj[u]) {
            int v = edge.to;
            if (color[v] == shade) return false;
            if (color[v] == -1 && !self(self, v, 1 - shade)) return false;
        }
        return true;
    };

    for (int u = 0; u < n; ++u) {
        if (color[u] == -1 && !dfs(dfs, u, 0)) return false;
    }
    return true;
}`}</CodeBlock>
                        <p className="leading-7 text-slate-700">这些算法都只扫描顶点和邻接表中的边，时间 O(V + E)，邻接表之外的标记和递归栈使用 O(V) 空间。</p>
                    </>
                ),
                5: (
                    <>
                        <MiniQuiz items={[
                            { question: '两条边 0−1、2−3，顶点还有孤立的 4。DFS 要从几个起点发起？', answer: '三个。', reason: '两个连通的点对各占一个分量，4 单独一个分量。' },
                            { question: '四边形有环，为什么仍是二分图？', answer: '环长为偶数，可以交替黑白染色。', reason: '走完最后一条边时，颜色仍与起点相合。' },
                        ]} />
                        <TransferCheck
                            prompt="无向图的边为 0−1、1−2、2−3、3−0、4−5、5−6、6−4。它有几个连通分量？有环吗？是二分图吗？"
                            hint="分别检查四边形分量和三角形分量。"
                            answer="有两个连通分量。四边形和三角形都有环，三角形是奇环，所以整张图无法二染色。"
                        />
                        <MasteryCheck items={[
                            '我会在整张无向图中编号并统计连通分量。',
                            '我能区分无向图的父边与有向图的灰色回边。',
                            '我会用 DFS 把相邻顶点染成不同颜色，并检查所有分量。',
                        ]} />
                    </>
                ),
            }}
        />
    );
}
