import React, { useState } from 'react';
import { Layers } from 'lucide-react';
import CppL7LessonSupport from '../../../components/CppL7LessonSupport';
import CppLessonShell, { Callout, CodeBlock, CompareTable, MasteryCheck, MiniQuiz, PredictCheck, StepList, TransferCheck } from '../CppLessonShell';

const sections = [
    { id: 1, title: '关联容器怎么选', category: '有序树与哈希表' },
    { id: 2, title: 'std::set 去重与查找', category: '有序的键' },
    { id: 3, title: 'std::map 按键存值', category: '查找与插入' },
    { id: 4, title: '命名空间与作用域', category: '限定名与遮蔽' },
    { id: 5, title: '预测与练习', category: '容器语义与名字解析' },
];

function setTrace() {
    const keys = new Set();
    const frames = [{ line: 'std::set<int> ids;', content: '空', result: '创建空集' }];
    const orderedKeys = () => [...keys].sort((a, b) => a - b);

    for (const id of [7, 3, 5, 3]) {
        const added = !keys.has(id);
        keys.add(id);
        frames.push({
            line: 'ids.insert(' + id + ');',
            content: orderedKeys().join(' '),
            result: added ? '插入新键' : '键已存在，集合大小不变',
        });
    }
    const bound = orderedKeys().find((key) => key >= 4);
    frames.push({ line: 'ids.lower_bound(4);', content: orderedKeys().join(' '), result: '首个不小于 4 的键是 ' + bound });
    keys.delete(5);
    frames.push({ line: 'ids.erase(5);', content: orderedKeys().join(' '), result: '删除键 5' });
    return frames;
}

function mapTrace() {
    const scores = new Map();
    const frames = [{ line: 'std::map<int, int> scores;', content: '空', result: '创建空映射' }];

    function record(line, result) {
        const content = [...scores].sort(([a], [b]) => a - b).map(([key, value]) => key + ' → ' + value);
        frames.push({ line, content: content.join('，') || '空', result });
    }

    scores.set(7, 2);
    record('scores[7] = 2;', '键 7 对应的值是 2');
    scores.set(3, 1);
    record('++scores[3];', '键 3 初始值为 0，再加到 1');
    if (!scores.has(7)) scores.set(7, 9);
    record('scores.insert({7, 9});', '已存在的键 7 保留原值 ' + scores.get(7));
    record('scores.find(9);', scores.has(9) ? '找到键 9' : '返回 end()，大小不变');
    if (!scores.has(9)) scores.set(9, 0);
    record('int value = scores[9];', '插入键 9，读到默认值 ' + scores.get(9));
    return frames;
}

function ContainerLab() {
    const [container, setContainer] = useState('set');
    const [step, setStep] = useState(0);
    const frames = container === 'set' ? setTrace() : mapTrace();
    const current = frames[step];

    return (
        <div className="space-y-4 rounded-2xl border border-stone-200 bg-stone-50 p-5">
            <h3 className="text-xl font-black">关联容器操作实验台</h3>
            <label className="block font-bold">
                容器
                <select value={container} onChange={(event) => { setContainer(event.target.value); setStep(0); }} className="ml-2 rounded-lg border border-stone-200 bg-white p-2 font-mono">
                    <option value="set">std::set</option>
                    <option value="map">std::map</option>
                </select>
            </label>
            <label className="block font-bold">
                操作进度 {step} / {frames.length - 1}
                <input type="range" min={0} max={frames.length - 1} value={step} onChange={(event) => setStep(Number(event.target.value))} className="block w-full accent-stone-700" />
            </label>
            <div aria-live="polite" className="space-y-2 rounded-lg bg-white p-4">
                <p><code className="font-bold">{current.line}</code></p>
                <p>按键遍历：<strong className="font-mono">{current.content}</strong></p>
                <p>{current.result}。</p>
            </div>
        </div>
    );
}

const SCOPE_CASES = [
    { label: '局部名字', expression: 'count', answer: '4', reason: '查找从当前块开始，局部变量遮蔽同名的全局变量。' },
    { label: '全局限定名', expression: '::count', answer: '1', reason: '开头的 :: 直接指定全局作用域。' },
    { label: '命名空间限定名', expression: 'Classroom::count', answer: '2', reason: '限定名指定从 Classroom 中查找 count。' },
    { label: 'using 指令导致歧义', expression: 'count', useNamespace: true, answer: '编译错误', reason: '这里没有局部 count，using 指令让 Classroom::count 参与非限定查找，与 ::count 同时成为候选。' },
];

function ResolutionLab() {
    const [index, setIndex] = useState(0);
    const { expression, useNamespace, answer, reason } = SCOPE_CASES[index];
    const declaration = useNamespace ? 'using namespace Classroom;\n' : '    int count = 4;\n';

    return (
        <div className="space-y-4 rounded-2xl border border-stone-200 bg-stone-50 p-5">
            <h3 className="text-xl font-black">名字解析实验台</h3>
            <label className="block font-bold">
                查找方式
                <select value={index} onChange={(event) => setIndex(Number(event.target.value))} className="ml-2 rounded-lg border border-stone-200 bg-white p-2">
                    {SCOPE_CASES.map(({ label }, id) => <option key={label} value={id}>{label}</option>)}
                </select>
            </label>
            <CodeBlock>{`#include <iostream>

int count = 1;
namespace Classroom { int count = 2; }
${useNamespace ? declaration : ''}
int main() {
${useNamespace ? '' : declaration}    std::cout << ${expression};
}`}</CodeBlock>
            <p aria-live="polite"><strong>{answer}。</strong>{reason}</p>
        </div>
    );
}

export default function Lesson13() {
    return (
        <CppLessonShell
            lessonNumber={13}
            lessonTitle="STL 关联容器 (map/set) 与命名空间作用域"
            lessonSubtitle="用键查找数据，用限定名查找声明"
            accent="stone"
            levelTitle="C++ 冲刺"
            levelCode="L7"
            sections={sections}
            previousPath="/lesson/7/12"
            nextPath="/lesson/7/14"
            prerequisites={['会用 STL 容器和迭代器', '知道键与值的区别', '知道局部变量和全局变量的区别']}
            topSupport={<CppL7LessonSupport lessonId={13} />}
            bottomSupport={<CppL7LessonSupport lessonId={13} placement="bottom" />}
            hero={{
                title: '键会排序，名字要看作用域',
                description: '用 std::set 去重并查找范围，用 std::map 按键计数，再比较哈希表的代价。使用 std::、自定义命名空间和全局限定名区分同名声明。',
            }}
            goals={['会用 set 去重、查找与查边界', '会用 map 按键统计并比较它与 unordered_map', '会用 :: 明确指定作用域并处理名字歧义']}
            childrenBySection={{
                1: (
                    <>
                        <p className="leading-7 text-slate-700">关联容器按键访问元素。<code>std::set</code> 存不同的键，<code>std::map</code> 给每个键关联一个值。这两个容器通常用红黑树实现。标准保证按比较器有序遍历，以及常规查找和单元素插入的对数复杂度。默认比较器按键升序。</p>
                        <CompareTable headers={['容器与头文件', '存储内容', '遍历与范围查找', '查找和单次插入']} rows={[
                            ['std::set（<set>）', '唯一的键', '有序，支持 lower_bound、upper_bound', 'O(log n)'],
                            ['std::map（<map>）', '唯一的键与对应的值', '按键有序，支持 lower_bound、upper_bound', 'O(log n)'],
                            ['std::unordered_map（<unordered_map>）', '唯一的键与对应的值', '哈希表组织，不保证键序，也没有按键序的范围查找', '平均 O(1)，最坏 O(n)'],
                        ]} />
                        <Callout icon={Layers} title="先看输出是否依赖键序" tone="blue">
                            要按分数升序输出频次，选 <code>std::map</code>。只查某个编号的频次并且无需按键输出，<code>std::unordered_map</code> 可以利用哈希查找，碰撞较多时性能会下降。
                        </Callout>
                    </>
                ),
                2: (
                    <>
                        <ContainerLab />
                        <StepList title="读懂 set 的迭代器" steps={[
                            'insert 插入键，重复插入已有的键时元素个数不变。',
                            'find(k) 寻找等于 k 的键。查不到返回 end()，先比较迭代器再解引用。',
                            '对默认升序的容器，lower_bound(k) 找第一个大于等于 k 的键，upper_bound(k) 找第一个大于 k 的键。',
                        ]} />
                        <CodeBlock>{`#include <iostream>
#include <set>

int main() {
    std::set<int> ids{7, 3, 5, 3};
    for (int id : ids) std::cout << id << ' ';  // 3 5 7
    std::cout << '\\n';

    auto first = ids.lower_bound(4);
    if (first != ids.end()) std::cout << *first << '\\n';  // 5

    if (ids.find(3) != ids.end()) ids.erase(3);
}`}</CodeBlock>
                    </>
                ),
                3: (
                    <>
                        <p className="leading-7 text-slate-700">频次表中的键是元素值，映射值是出现次数。对 <code>std::map&lt;int, int&gt;</code>，<code>++freq[key]</code> 会先给缺失键插入初值 0，再递增。只查值时用 <code>find</code>，这样查询缺失键也不会改变容器。</p>
                        <CodeBlock>{`#include <iostream>
#include <map>

int main() {
    std::map<int, int> freq;
    for (int key : {7, 3, 7, 5}) ++freq[key];

    for (const auto& [key, count] : freq) {
        std::cout << key << ": " << count << '\\n';
    }  // 3: 1、5: 1、7: 2

    auto it = freq.find(4);
    if (it != freq.end()) std::cout << it->second << '\\n';
}`}</CodeBlock>
                        <PredictCheck
                            prompt="一张空的 std::map<int, int> 先调用 find(8)，再执行 int x = m[8];。最后 size() 和 x 各是多少？"
                            options={['0 和 0', '1 和 0', '1 和 8']}
                            correctIndex={1}
                            explanation="find(8) 返回 end()，不修改容器。m[8] 插入一条键为 8 的记录，int 值初始化为 0。"
                            misconception="把 map 的下标访问当成只读查找。"
                        />
                    </>
                ),
                4: (
                    <>
                        <p className="leading-7 text-slate-700">标准库把名字放在 <code>std</code> 命名空间中，<code>std::map</code> 指定从那里查找 <code>map</code>。同样可以用 <code>namespace</code> 把自己的名字组织起来，用 <code>Classroom::scores</code> 指定命名空间。对实验里的普通变量，非限定查找从内层作用域向外层查找，内层同名变量会遮蔽外层。</p>
                        <ResolutionLab />
                        <CompareTable headers={['写法', '效果']} rows={[
                            ['std::map', '使用 std 中的 map'],
                            ['::count', '在全局作用域查找 count'],
                            ['using std::map;', '把单个名字 map 引入当前作用域'],
                            ['using namespace Classroom;', '让指定命名空间的名字参与非限定查找，可能产生歧义'],
                        ]} />
                        <CodeBlock>{`#include <iostream>
#include <map>

namespace Classroom {
    std::map<int, int> scores{{7, 90}};
}

namespace Contest {
    std::map<int, int> scores{{7, 100}};
}

int main() {
    namespace C = Classroom;
    std::cout << C::scores.at(7) << '\\n';        // 90
    std::cout << Contest::scores.at(7) << '\\n';  // 100
}`}</CodeBlock>
                    </>
                ),
                5: (
                    <>
                        <MiniQuiz items={[
                            { question: 'set 中有 2、4、7，lower_bound(4) 与 upper_bound(4) 指向什么？', answer: '分别指向 4 和 7。', reason: '默认升序时，一个找第一个大于等于目标的键，另一个找第一个严格大于目标的键。' },
                            { question: '全局和函数内都声明了 count，函数内怎么读全局变量？', answer: '写 ::count。', reason: '前导 :: 指定全局作用域。' },
                        ]} />
                        <TransferCheck
                            prompt="读取一批学号，按升序输出各学号的出现次数，还要查询学号 42 是否已出现。如何定义容器与查询语句？"
                            hint="输出要有键序，查询缺失学号时大小应保持原样。"
                            answer="用 std::map<int, int> freq，读入 id 时执行 ++freq[id]，遍历 freq 就按学号升序。用 freq.find(42) != freq.end() 判断学号是否出现。"
                        />
                        <MasteryCheck items={[
                            '我能在只存键和按键存值的题目之间选择 set 或 map。',
                            '我能区分 map 与 unordered_map 的键序和查找复杂度。',
                            '我能预测 find、insert 和 operator[] 对容器大小的影响。',
                            '我能用 std::、命名空间名和前导 :: 指定需要查找的作用域。',
                        ]} />
                    </>
                ),
            }}
        />
    );
}
