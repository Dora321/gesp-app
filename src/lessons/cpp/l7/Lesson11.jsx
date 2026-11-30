import React, { useState } from 'react';
import { AlertTriangle, Boxes, Wrench } from 'lucide-react';
import CppL7LessonSupport from '../../../components/CppL7LessonSupport';
import CppLessonShell, { Callout, CodeBlock, CompareTable, MasteryCheck, MiniQuiz, PredictCheck, StepList, TransferCheck } from '../CppLessonShell';

const sections = [
    { id: 1, title: '自动、动态与静态对象', category: '追踪构造与析构顺序' },
    { id: 2, title: '默认拷贝与资源所有权', category: '观察指针指向哪里' },
    { id: 3, title: '实现深拷贝', category: '构造、赋值与析构' },
    { id: 4, title: '静态成员与计数', category: '整个类共享一份状态' },
    { id: 5, title: '练习与作业', category: '复盘输出' },
];

const timeline = [
    { object: 'first', action: '构造', reason: '同一源文件中，命名空间作用域的 first 先声明。' },
    { object: 'second', action: '构造', reason: '随后构造同一源文件中的 second。' },
    { object: 'outer', action: '构造', reason: '进入 main，初始化外层自动对象。' },
    { object: 'heap', action: '构造', reason: 'new 构造动态对象，p 保存它的地址。' },
    { object: 'inner', action: '构造', reason: '进入内层块，初始化自动对象 inner。' },
    { object: 'cached', action: '构造', reason: '第一次执行到局部 static 声明，完成一次初始化。' },
    { object: 'inner', action: '析构', reason: '离开内层块，inner 析构，cached 继续存活。' },
    { object: 'tail', action: '构造', reason: '在 main 的外层块继续构造 tail。' },
    { object: 'heap', action: '析构', reason: 'delete p 立刻销毁动态对象。' },
    { object: 'tail', action: '析构', reason: 'main 返回，同一块中后构造的自动对象先销毁。' },
    { object: 'outer', action: '析构', reason: '接着销毁外层块的 outer。' },
    { object: 'cached', action: '析构', reason: '正常退出时，示例里最后完成构造的静态对象先析构。' },
    { object: 'second', action: '析构', reason: '静态对象 second 在 first 之后完成构造，先于 first 析构。' },
    { object: 'first', action: '析构', reason: 'first 最先构造，最后析构。' },
];

const buttonClass = 'rounded-lg border border-indigo-300 px-3 py-1.5 text-sm font-bold text-indigo-950 aria-pressed:bg-indigo-200 disabled:opacity-40';

function LifecycleLab() {
    const [step, setStep] = useState(0);
    const live = new Set();
    for (const { object, action } of timeline.slice(0, step)) {
        if (action === '构造') {
            live.add(object);
        } else {
            live.delete(object);
        }
    }
    const event = timeline[step - 1];

    return (
        <div className="mt-5 rounded-2xl border border-indigo-200 bg-indigo-50 p-5">
            <h3 className="text-lg font-black text-slate-950">逐步执行上面的程序</h3>
            <div aria-live="polite" className="mt-3 space-y-2 text-sm leading-6 text-slate-800">
                <p>{event ? event.action + ' ' + event.object + '。' + event.reason : '程序即将初始化第一个静态对象。'}</p>
                <p>当前存活 {live.size} 个对象{live.size > 0 && '：' + [...live].join('、')}</p>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
                <button type="button" className={buttonClass} disabled={step === 0} onClick={() => setStep(step - 1)}>上一步</button>
                <button type="button" className={buttonClass} disabled={step === timeline.length} onClick={() => setStep(step + 1)}>下一步</button>
                <span className="text-sm text-slate-600">{step} / {timeline.length}</span>
            </div>
        </div>
    );
}

const copyFrames = [
    {
        label: '复制完成',
        shallow: { cells: ['块 1，值 4', '块 1，值 4'], note: '默认拷贝构造复制指针地址，a 和 b 指向同一块内存。' },
        deep: { cells: ['块 1，值 4', '块 2，值 4'], note: '自定义拷贝构造申请第二块内存，再复制其中的整数。' },
    },
    {
        label: '把 b 改成 9',
        shallow: { cells: ['块 1，值 9', '块 1，值 9'], note: '写入 b 所指向的内存，会改变 a 下次读取到的值。' },
        deep: { cells: ['块 1，值 4', '块 2，值 9'], note: 'b 的修改只影响它独占的第二块内存。' },
    },
    {
        label: '析构 b',
        shallow: { cells: ['块 1 已释放，指针悬垂', '已销毁'], note: '若再解引用 a 的指针，或在析构 a 时再次释放同一块内存，都会产生未定义行为。' },
        deep: { cells: ['块 1，值 4', '已销毁'], note: 'b 只归还第二块内存，a 仍可读，最终由 a 释放第一块。' },
    },
];

function CopyLab() {
    const [mode, setMode] = useState('shallow');
    const [step, setStep] = useState(0);
    const frame = copyFrames[step][mode];

    return (
        <div className="rounded-2xl border border-indigo-200 bg-indigo-50 p-5">
            <h3 className="text-lg font-black text-slate-950">跟踪 a 和 b 的内存</h3>
            <div role="group" aria-label="拷贝方式" className="mt-4 flex flex-wrap gap-2">
                <button type="button" className={buttonClass} aria-pressed={mode === 'shallow'} onClick={() => setMode('shallow')}>浅拷贝</button>
                <button type="button" className={buttonClass} aria-pressed={mode === 'deep'} onClick={() => setMode('deep')}>深拷贝</button>
            </div>
            <div role="group" aria-label="操作阶段" className="mt-2 flex flex-wrap gap-2">
                {copyFrames.map(({ label }, index) => (
                    <button key={label} type="button" className={buttonClass} aria-pressed={step === index} onClick={() => setStep(index)}>{label}</button>
                ))}
            </div>
            <div aria-live="polite">
                <CompareTable headers={['对象', '指向的内存']} rows={frame.cells.map((cell, index) => [index === 0 ? 'a' : 'b', cell])} />
                <p className="mt-3 text-sm leading-6 text-slate-800">{frame.note}</p>
            </div>
        </div>
    );
}

export default function Lesson11() {
    return (
        <CppLessonShell
            lessonNumber={11}
            lessonTitle="对象生命周期、深浅拷贝与静态成员"
            lessonSubtitle="沿着作用域、所有权和计数器追踪每个对象"
            accent="indigo"
            levelTitle="C++ 冲刺"
            levelCode="L7"
            sections={sections}
            previousPath="/lesson/7/10"
            nextPath="/lesson/7/12"
            prerequisites={['会定义构造函数和析构函数', '会使用 new、delete 与指针', '能判断变量的作用域']}
            topSupport={<CppL7LessonSupport lessonId={11} />}
            bottomSupport={<CppL7LessonSupport lessonId={11} placement="bottom" />}
            hero={{
                title: '对象何时消失，资源由谁释放',
                description: '先跟踪自动、动态和静态对象的销毁时机，再用一个独占动态内存的类说明拷贝与释放的关系。',
            }}
            goals={['能推导对象的构造和析构顺序', '能实现有独立所有权的深拷贝', '能使用静态成员记录存活对象数']}
            childrenBySection={{
                1: (
                    <>
                        <CompareTable
                            headers={['存储期', '示例', '销毁时机']}
                            rows={[
                                ['自动（通常在栈上）', '局部对象 outer、inner、tail', '离开各自作用域时，同一作用域内按构造完成的逆序析构。'],
                                ['动态（通常在堆上）', 'new Trace("heap")', '通过对应的 delete 显式销毁。'],
                                ['静态', '全局 first、second 和局部 static cached', '正常退出时析构。示例中按静态对象构造完成的逆序销毁。'],
                            ]}
                        />
                        <CodeBlock>{`#include <iostream>
using namespace std;

struct Trace {
    const char* name;
    explicit Trace(const char* name) : name(name) { cout << "+ " << name << '\\n'; }
    ~Trace() { cout << "- " << name << '\\n'; }
};

Trace first("first");
Trace second("second");

int main() {
    Trace outer("outer");
    Trace* p = new Trace("heap");
    {
        Trace inner("inner");
        static Trace cached("cached");
    }
    Trace tail("tail");
    delete p;
}`}</CodeBlock>
                        <LifecycleLab />
                        <Callout icon={Boxes} title="先看存储期，再看先后顺序" tone="blue">
                            动态对象由 delete 的位置决定销毁时机。局部 static 首次执行到声明时初始化，跨多次调用继续存活。全局对象的例子放在同一个源文件里，跨源文件的初始化顺序需要单独分析。
                        </Callout>
                    </>
                ),
                2: (
                    <>
                        <CopyLab />
                        <PredictCheck
                            className="mt-6"
                            prompt="a 独占一个 new int(4)，b 由默认拷贝构造得到。b 先析构并 delete 自己的指针，此时能安全读取 *a.value 吗？"
                            options={['能，结果为 4', '能，结果固定为 0', '不能，a 的指针已悬垂', 'a 同时被析构']}
                            correctIndex={2}
                            explanation="默认拷贝只复制了地址。b 释放这块内存后，a 对象仍存活，它的指针却指向已经释放的存储。解引用会产生未定义行为。"
                            misconception="指针成员的值仍然有一个地址。是否能解引用，取决于那个地址上的对象是否依然存活。"
                        />
                    </>
                ),
                3: (
                    <>
                        <CodeBlock>{`class Box {
    int* value;
    static int liveCount;

public:
    explicit Box(int initial) : value(new int(initial)) { ++liveCount; }
    Box(const Box& other) : value(new int(*other.value)) { ++liveCount; }

    Box& operator=(const Box& other) {
        if (this != &other) {
            int* replacement = new int(*other.value);
            delete value;
            value = replacement;
        }
        return *this;
    }

    ~Box() {
        delete value;
        --liveCount;
    }

    int read() const { return *value; }
    void write(int next) { *value = next; }
    static int alive() { return liveCount; }
};

int Box::liveCount = 0;`}</CodeBlock>
                        <Callout icon={Wrench} title="三法则" tone="blue">
                            类负责释放原始指针时，要一起考虑析构函数、拷贝构造函数和拷贝赋值运算符。Box b = a 创建一个新对象；已有 b 再执行 b = a，会替换它管理的内存。赋值先申请并复制新资源，成功后才释放旧资源，自赋值直接返回。
                        </Callout>
                        <p className="mt-4 leading-7 text-slate-700">本例用单个 int 观察所有权。如果改用 new int[n]，就要逐项复制并用 delete[] 释放。</p>
                    </>
                ),
                4: (
                    <>
                        <Callout icon={AlertTriangle} title="存活数统计构造与析构" tone="amber">
                            每个 Box 都有自己的 value 指针。同一个类的对象共享 liveCount，C++11 里用 int Box::liveCount = 0; 在类外定义它。Box::alive() 可以直接由类名调用。静态成员函数没有 this，若要读某个 Box 的非静态成员，需要明确提供那个对象。
                        </Callout>
                        <MiniQuiz items={[
                            { question: '先执行 Box a(4); Box b = a;，再执行 b = a;。最后 Box::alive() 是多少？', answer: '2。', reason: '前两句各构造一个对象；最后一句只改动已有对象的资源。' },
                            { question: '内层函数里的局部 static Box 离开函数时会从存活数扣掉吗？', answer: '正常退出前仍计入。', reason: '局部 static 的作用域在函数里，存储期持续到程序正常退出。' },
                        ]} />
                    </>
                ),
                5: (
                    <>
                        <StepList title="动手任务" steps={[
                            '运行生命周期示例，把 delete p 移到内层块里，先写出改变后的析构顺序再验证。',
                            '用 Box b(a) 和 b = a 做两次检查，每次改写 b 后读取 a，确认两者独立。',
                            '为进入和退出内层块、自赋值、new 与 delete 打印存活数，观察何时增加或减少。',
                        ]} />
                        <TransferCheck
                            className="mt-6"
                            prompt="同学把赋值写成先 delete value; 再 value = new int(*other.value);。为什么 b = b 可能出错？即使对象不同，new 失败又会怎样？"
                            hint="自赋值时 other.value 与 value 是同一个成员。分别看 delete 执行后和 new 抛出时还剩什么。"
                            answer="自赋值时，删除 value 就释放了 other.value 所指向的内存，下一句会解引用悬垂指针。若对象不同但 new 抛出异常，左侧对象仍保留刚释放的旧地址，之后可能重复释放。可以先检查 this == &other，然后申请并复制新值，成功后再删除旧值并接管新指针。"
                        />
                        <MasteryCheck className="mt-6" items={[
                            '我能分别指出自动、动态和静态对象的析构时机。',
                            '我能说明浅拷贝为何可能造成悬垂指针或二次释放，并写出安全深拷贝。',
                            '我能通过静态成员函数查看存活对象数，区分构造、拷贝构造与赋值。',
                        ]} />
                    </>
                ),
            }}
        />
    );
}
