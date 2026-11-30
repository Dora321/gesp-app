import React, { useState } from 'react';
import { AlertTriangle, Waves, Workflow } from 'lucide-react';
import CppL7LessonSupport from '../../../components/CppL7LessonSupport';
import CppLessonShell, { Callout, CodeBlock, CompareTable, MasteryCheck, MiniQuiz, PredictCheck, StepList, TransferCheck } from '../CppLessonShell';

const sections = [
    { id: 1, title: '一般图的等权最短路', category: '从坐标到邻接表' },
    { id: 2, title: '单源与多源演示', category: '跟踪队列和距离' },
    { id: 3, title: '为什么第一条路最短', category: '队列的层序不变量' },
    { id: 4, title: '有向边与无向边', category: '判断层差与可达性' },
    { id: 5, title: '练习与作业', category: '复盘输出' },
];

const vertices = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
const edges = [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'E'], ['E', 'A'], ['F', 'E']];
const sourceModes = [
    { label: '单源 A', starts: ['A'] },
    { label: '多源 A、F', starts: ['A', 'F'] },
    { label: '空源集合', starts: [] },
];

function recordBfs(directed, starts) {
    const graph = Object.fromEntries(vertices.map((vertex) => [vertex, []]));
    for (const [from, to] of edges) {
        graph[from].push(to);
        if (!directed) {
            graph[to].push(from);
        }
    }

    const dist = Object.fromEntries(vertices.map((vertex) => [vertex, -1]));
    const queue = [...new Set(starts)];
    for (const vertex of queue) {
        dist[vertex] = 0;
    }
    const events = [{
        queue: [...queue],
        dist: { ...dist },
        description: queue.length ? '所有不同起点以距离 0 入队。' : '没有起点，所有顶点保持 -1。',
    }];
    for (let head = 0; head < queue.length; head += 1) {
        const u = queue[head];
        const discovered = [];
        for (const v of graph[u]) {
            if (dist[v] === -1) {
                dist[v] = dist[u] + 1;
                queue.push(v);
                discovered.push(v);
            }
        }
        const update = discovered.length ? '首次发现并入队 ' + discovered.join('、') : '没有发现新的顶点';
        events.push({
            queue: queue.slice(head + 1),
            dist: { ...dist },
            description: '取出 ' + u + '（第 ' + dist[u] + ' 层），' + update + '。',
        });
    }
    return { graph, events };
}

function BfsLab() {
    const [directed, setDirected] = useState(true);
    const [sourceMode, setSourceMode] = useState(0);
    const [step, setStep] = useState(0);
    const { graph, events } = recordBfs(directed, sourceModes[sourceMode].starts);
    const frame = events[step];
    const buttonClass = 'rounded-lg border border-cyan-300 px-3 py-1.5 text-sm font-bold text-cyan-950 aria-pressed:bg-cyan-200 disabled:opacity-40';

    return (
        <div className="rounded-2xl border border-cyan-200 bg-cyan-50 p-5">
            <h3 className="text-lg font-black text-slate-950">逐步扫描邻接表</h3>
            <div className="mt-4 flex flex-wrap gap-4">
                <div role="group" aria-label="边的方向" className="flex gap-2">
                    <button type="button" className={buttonClass} aria-pressed={directed} onClick={() => { setDirected(true); setStep(0); }}>有向图</button>
                    <button type="button" className={buttonClass} aria-pressed={!directed} onClick={() => { setDirected(false); setStep(0); }}>无向图</button>
                </div>
                <div role="group" aria-label="起点集合" className="flex flex-wrap gap-2">
                    {sourceModes.map(({ label }, index) => (
                        <button
                            key={label}
                            type="button"
                            className={buttonClass}
                            aria-pressed={index === sourceMode}
                            onClick={() => { setSourceMode(index); setStep(0); }}
                        >
                            {label}
                        </button>
                    ))}
                </div>
            </div>
            <CompareTable
                headers={['顶点', '邻接表', 'dist']}
                rows={vertices.map((vertex) => [vertex, graph[vertex].join('、') || '空', String(frame.dist[vertex])])}
            />
            <div aria-live="polite" className="mt-4 space-y-2 text-sm leading-6 text-slate-800">
                <p>{frame.description}</p>
                <p>队列（队首在左）{frame.queue.length ? '：' + frame.queue.map((vertex) => vertex + '(' + frame.dist[vertex] + ')').join(' → ') : '为空，搜索结束。'}</p>
            </div>
            <div className="mt-4 flex items-center gap-2">
                <button type="button" className={buttonClass} disabled={step === 0} onClick={() => setStep(step - 1)}>上一步</button>
                <button type="button" className={buttonClass} disabled={step === events.length - 1} onClick={() => setStep(step + 1)}>下一步</button>
                <span className="text-sm text-slate-600">第 {step} 步，共 {events.length - 1} 次出队</span>
            </div>
        </div>
    );
}

export default function Lesson7() {
    return (
        <CppLessonShell
            lessonNumber={7}
            lessonTitle="图上 BFS：单源等权最短路与多源扩散"
            lessonSubtitle="从邻接表出发，求最少经过多少条边"
            accent="cyan"
            levelTitle="C++ 冲刺"
            levelCode="L7"
            sections={sections}
            previousPath="/lesson/7/6"
            nextPath="/lesson/7/8"
            prerequisites={['会用邻接表表示图', '会使用先进先出的队列', '能区分有向边与无向边']}
            topSupport={<CppL7LessonSupport lessonId={7} />}
            bottomSupport={<CppL7LessonSupport lessonId={7} placement="bottom" />}
            hero={{
                title: '一次搜索，求出每个顶点的最短距离',
                description: '把转发关系存入邻接表，用 dist 同时记录访问状态和最短距离。把多个起点同时放进第 0 层，就能找出每个顶点离最近起点有多远。',
            }}
            goals={['能用邻接表实现单源 BFS', '能初始化多源 BFS 并处理重复起点', '能解释有向图与无向图中的 BFS 层差']}
            childrenBySection={{
                1: (
                    <>
                        <Callout icon={Workflow} title="每条边代表一次转发" tone="blue">
                            若 u 可以直接把消息转给 v，就把 v 放进 graph[u]。从起点 s 开始，dist[v] 表示从 s 到 v 最少经过的边数，-1 表示尚未发现。若每次转发耗时相同，边数最少也意味着总耗时最短。
                        </Callout>
                        <CodeBlock>{`vector<int> bfs(const vector<vector<int>>& graph, const vector<int>& sources) {
    vector<int> dist(graph.size(), -1);
    queue<int> q;
    for (int source : sources) {
        if (dist[source] != -1) continue;
        dist[source] = 0;
        q.push(source);
    }
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        for (int v : graph[u]) {
            if (dist[v] != -1) continue;
            dist[v] = dist[u] + 1;
            q.push(v);
        }
    }
    return dist;
}

// 单源：bfs(graph, {s})
// 多源：bfs(graph, {s1, s2})`}</CodeBlock>
                        <p className="mt-4 leading-7 text-slate-700">每个顶点最多入队一次，每条邻接表记录最多扫描一次。设 V、E 分别为顶点数和边数，初始化并遍历的时间为 O(V + E)，另需 O(V) 空间存放队列和距离。若输入的起点列表包含重复项，还需扫描这份列表一次。</p>
                    </>
                ),
                2: (
                    <>
                        <BfsLab />
                        <PredictCheck
                            className="mt-6"
                            prompt="在演示的有向图里，把 A 和 F 同时作为起点，E 第一次入队时的距离是多少？"
                            options={['0', '1', '2', '3']}
                            correctIndex={1}
                            explanation="F 在第 0 层，沿 F→E 一步便到达 E，所以 dist[E] 为 1。A 到 E 的最短路有 3 条边，晚于 F 的扩散到达。"
                            misconception="容易先把 A 的搜索跑完再处理 F。多源 BFS 要在第一次出队前初始化所有起点。"
                        />
                    </>
                ),
                3: (
                    <>
                        <Callout icon={Waves} title="出队距离按非递减顺序排列" tone="blue">
                            初始队列只有距离为 0 的起点。取出距离为 d 的顶点时，发现的邻点以 d+1 入队，追加在队尾。因此第 d 层会先于第 d+1 层处理完。若某个邻点还能从更近的一层到达，它就会在那一层先入队。
                        </Callout>
                        <p className="mt-4 leading-7 text-slate-700">在入队的同一步写下 dist。演示里 B 和 C 都能到 D，先处理的顶点会把 D 设为 2，后处理的顶点读到 2 就跳过。多源时这一过程得到的是所有起点到该顶点的最小距离。</p>
                    </>
                ),
                4: (
                    <>
                        <CompareTable
                            headers={['图的类型', '邻接表写法', '相邻顶点的距离关系']}
                            rows={[
                                ['无向图', 'u→v 和 v→u 都加入', '对于可达的相邻点，|dist[u]−dist[v]| ≤ 1。'],
                                ['有向图', '只加入给定方向 u→v', '若 u 可达，则 v 可达且 dist[v] ≤ dist[u]+1。'],
                            ]}
                        />
                        <Callout icon={AlertTriangle} title="有向边可以指回更早的层" tone="amber">
                            有向单源演示中，E 在第 3 层，A 在第 0 层，E→A 跨回了三层。F 有边通往 E，但从 A 无法到达 F。分析有向图时，试着沿箭头逐条检查能走的方向。
                        </Callout>
                        <MiniQuiz items={[
                            { question: '无向图里，一条边能连接第 1 层和第 4 层吗？', answer: '不能。', reason: '从第 1 层的端点再走一条边，另一个端点至多在第 2 层。' },
                            { question: '演示中 G 的 dist 是多少？', answer: '-1。', reason: 'G 没有边，且没有被列为起点。若把 G 加进起点集合，它的距离就是 0。' },
                        ]} />
                    </>
                ),
                5: (
                    <>
                        <StepList title="动手任务" steps={[
                            '用邻接表输入一张有向图，分别从一个起点和两个起点出发，输出所有顶点的 dist。',
                            '测试重复起点、空起点集合、孤立点和两条最短路通往同一点的情况。',
                            '将同一份边表改成双向边，比较两次结果，并检查相邻可达点的层差。',
                        ]} />
                        <TransferCheck
                            className="mt-6"
                            prompt="已知多个补给站，想求每个顶点到最近补给站的最少步数。图是单向的，怎样用一次多源 BFS 解决？"
                            hint="从某个顶点沿原图的边走到站点。把整条路反过来，起点和终点会怎样变化？"
                            answer="先把每条有向边反向，再让所有补给站以距离 0 同时入队。原图中顶点到补给站的一条路径，反向后就是反图中补给站到该顶点的一条等长路径。因此反图 BFS 的 dist 给出每个点到最近补给站的距离，-1 表示无法抵达任何补给站。"
                        />
                        <MasteryCheck className="mt-6" items={[
                            '我能用 dist 数组在入队时标记，并解释第一次发现为什么是最短距离。',
                            '我能从多个起点同时扩散，并处理重复起点和不可达顶点。',
                            '我能区分有向图与无向图的层差性质，判断何时应在反图上运行 BFS。',
                        ]} />
                    </>
                ),
            }}
        />
    );
}
