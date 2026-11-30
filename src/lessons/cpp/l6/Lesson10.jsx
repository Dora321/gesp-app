import React, { useState } from 'react';
import { PackageCheck } from 'lucide-react';
import CppL6LessonSupport from '../../../components/CppL6LessonSupport';
import CppLessonShell, { Callout, CodeBlock, CompareTable, MasteryCheck, MiniQuiz, PredictCheck, StepList, TransferCheck } from '../CppLessonShell';

const sections = [
    { id: 1, title: '栈与队列', category: 'LIFO 与 FIFO' },
    { id: 2, title: '栈与括号匹配', category: 'std::stack' },
    { id: 3, title: '后缀表达式求值', category: '操作数栈' },
    { id: 4, title: '队列与循环队列', category: 'std::queue' },
    { id: 5, title: '预测与练习', category: '容器选择' },
];

const EXPRESSIONS = ['8 2 3 + -', '10 3 / 2 *', '-4 6 + 2 *'];
const OPERATIONS = {
    '+': (left, right) => left + right,
    '-': (left, right) => left - right,
    '*': (left, right) => left * right,
    '/': (left, right) => Math.trunc(left / right),
};

function expressionSteps(expression) {
    const stack = [];
    return expression.split(' ').map((token) => {
        const apply = OPERATIONS[token];
        let action = token + ' 入栈';
        if (apply) {
            const right = stack.pop();
            const left = stack.pop();
            const result = apply(left, right);
            stack.push(result);
            action = left + ' ' + token + ' ' + right + ' = ' + result;
        } else {
            stack.push(Number(token));
        }
        return { token, action, stack: [...stack] };
    });
}

function ExpressionLab() {
    const [expression, setExpression] = useState(EXPRESSIONS[0]);
    const [step, setStep] = useState(0);
    const frames = expressionSteps(expression);
    const frame = frames[step - 1];

    return (
        <div className="space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
            <h3 className="text-xl font-black">操作数栈实验台</h3>
            <label className="block font-bold">
                后缀表达式
                <select value={expression} onChange={(event) => { setExpression(event.target.value); setStep(0); }} className="ml-2 rounded-lg border border-emerald-200 bg-white p-2 font-mono">
                    {EXPRESSIONS.map((value) => <option key={value}>{value}</option>)}
                </select>
            </label>
            <label className="block font-bold">
                已读词元 {step} / {frames.length}
                <input type="range" min={0} max={frames.length} value={step} onChange={(event) => setStep(Number(event.target.value))} className="block w-full accent-emerald-700" />
            </label>
            <div aria-live="polite" className="rounded-lg bg-white p-4">
                <p>{frame ? '当前词元 ' + frame.token + '，' + frame.action : '尚未读取词元'}</p>
                <p className="font-mono font-bold">栈底 → 栈顶：{frame?.stack.join(' → ') || '空'}</p>
                {step === frames.length && <p>求值结果为 {frame.stack[0]}。</p>}
            </div>
        </div>
    );
}

const QUEUE_CAPACITY = 4;
const EMPTY_QUEUE = { slots: Array(QUEUE_CAPACITY).fill(null), head: 0, tail: 0, size: 0, next: 1, message: '队列为空' };

function CircularQueueLab() {
    const [queue, setQueue] = useState(EMPTY_QUEUE);

    function enqueue() {
        setQueue((current) => {
            if (current.size === QUEUE_CAPACITY) return { ...current, message: '队列已满，入队失败' };
            const slots = [...current.slots];
            slots[current.tail] = current.next;
            return {
                ...current,
                slots,
                tail: (current.tail + 1) % QUEUE_CAPACITY,
                size: current.size + 1,
                next: current.next + 1,
                message: current.next + ' 入队',
            };
        });
    }

    function dequeue() {
        setQueue((current) => {
            if (current.size === 0) return { ...current, message: '队列为空，出队失败' };
            const slots = [...current.slots];
            const value = slots[current.head];
            slots[current.head] = null;
            return { ...current, slots, head: (current.head + 1) % QUEUE_CAPACITY, size: current.size - 1, message: value + ' 出队' };
        });
    }

    const order = Array.from({ length: queue.size }, (_, offset) => queue.slots[(queue.head + offset) % QUEUE_CAPACITY]);

    return (
        <div className="space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
            <h3 className="text-xl font-black">循环队列实验台</h3>
            <p>先入队四次，再出队一次、入队一次，观察新元素怎样写回下标 0。</p>
            <div className="flex flex-wrap gap-2">
                <button type="button" onClick={enqueue} className="rounded-lg bg-emerald-700 px-4 py-2 font-bold text-white">入队 {queue.next}</button>
                <button type="button" onClick={dequeue} className="rounded-lg border border-emerald-200 bg-white px-4 py-2 font-bold">出队</button>
                <button type="button" onClick={() => setQueue(EMPTY_QUEUE)} className="rounded-lg border border-emerald-200 bg-white px-4 py-2 font-bold">重置</button>
            </div>
            <ol aria-label="底层数组" className="grid grid-cols-4 gap-2">
                {queue.slots.map((value, index) => (
                    <li key={index} className="rounded-lg bg-white p-2 text-center">
                        <div className="text-sm">下标 {index}</div>
                        <div className="font-mono text-lg font-black">{value ?? '空'}</div>
                    </li>
                ))}
            </ol>
            <div aria-live="polite">
                <p className="font-mono font-bold">head = {queue.head}，tail = {queue.tail}，size = {queue.size}</p>
                <p>{queue.message}。队首 → 队尾：{order.join(' → ') || '空'}</p>
            </div>
        </div>
    );
}

export default function CppL6Lesson10() {
    return (
        <CppLessonShell
            prerequisites={['会用数组和字符串', '会用循环遍历输入', '理解取模运算']}
            lessonNumber={10}
            lessonTitle="栈与队列容器及表达式求值实战"
            lessonSubtitle="用栈处理最近的操作数，用队列按到达顺序处理任务"
            accent="emerald"
            levelTitle="C++ 大师"
            levelCode="L6"
            sections={sections}
            previousPath="/lesson/6/9"
            nextPath="/lesson/6/11"
            topSupport={<CppL6LessonSupport lessonId={10} />}
            bottomSupport={<CppL6LessonSupport lessonId={10} placement="bottom" />}
            hero={{
                title: '用栈匹配括号、算后缀式，用队列处理先到的元素',
                description: '练习 std::stack 和 std::queue 的基本操作，逐步跟踪操作数出栈的顺序，再用取模让固定数组循环入队。',
            }}
            goals={['能根据取出顺序选择栈或队列', '能用栈匹配括号和计算后缀表达式', '能用 head、tail、size 跟踪循环队列']}
            childrenBySection={{
                1: (
                    <CompareTable
                        headers={['容器', '取出规则', 'C++ 操作', '适用场景']}
                        rows={[
                            ['栈 std::stack<T>（<stack>）', '后进先出 LIFO', 'push 入栈，top 查看栈顶，pop 弹出', '括号匹配、撤销、后缀求值'],
                            ['队列 std::queue<T>（<queue>）', '先进先出 FIFO', 'push 入队，front 查看队首，back 查看队尾，pop 移除队首', '排队处理、按到达顺序调度'],
                        ]}
                    />
                ),
                2: (
                    <>
                        <StepList title="用栈检查 ()、[]、{}" steps={[
                            '遇到左括号就入栈，记录仍需闭合的括号。',
                            '遇到右括号，先查栈是否为空，再检查栈顶字符与当前右括号是否匹配。',
                            '匹配成功就弹栈。扫描结束时，栈为空才表示全部配对。',
                        ]} />
                        <CodeBlock>{`#include <stack>
#include <string>

bool bracketsMatch(const std::string& text) {
    std::stack<char> pending;
    for (char ch : text) {
        if (ch == '(' || ch == '[' || ch == '{') {
            pending.push(ch);
        } else if (ch == ')' || ch == ']' || ch == '}') {
            if (pending.empty()) return false;
            char left = pending.top();
            if ((ch == ')' && left != '(') ||
                (ch == ']' && left != '[') ||
                (ch == '}' && left != '{')) return false;
            pending.pop();
        }
    }
    return pending.empty();
}`}</CodeBlock>
                    </>
                ),
                3: (
                    <>
                        <Callout icon={PackageCheck} title="先弹右操作数，再弹左操作数" tone="emerald">
                            后缀式把运算符放在两个操作数之后，<code>8 2 -</code> 表示 8 − 2。每个数或运算符用空格分隔，可以写多位数和负数。这里使用整数除法，结果向零截断。
                        </Callout>
                        <ExpressionLab />
                        <CodeBlock>{`#include <sstream>
#include <stack>
#include <stdexcept>
#include <string>

// 假设数字为十进制整数，运算结果能用 long long 表示。
long long evalPostfix(const std::string& expression) {
    std::istringstream input(expression);
    std::stack<long long> operands;
    std::string token;
    while (input >> token) {
        if (token != "+" && token != "-" && token != "*" && token != "/") {
            std::size_t used = 0;
            long long number = std::stoll(token, &used);
            if (used != token.size()) throw std::invalid_argument("invalid integer");
            operands.push(number);
            continue;
        }

        if (operands.size() < 2) throw std::invalid_argument("missing operand");
        long long right = operands.top();
        operands.pop();
        long long left = operands.top();
        operands.pop();
        if (token == "+") operands.push(left + right);
        if (token == "-") operands.push(left - right);
        if (token == "*") operands.push(left * right);
        if (token == "/") {
            if (right == 0) throw std::invalid_argument("division by zero");
            operands.push(left / right);
        }
    }
    if (operands.size() != 1) throw std::invalid_argument("invalid expression");
    return operands.top();
}`}</CodeBlock>
                    </>
                ),
                4: (
                    <>
                        <CircularQueueLab />
                        <p className="leading-7 text-slate-700">
                            <code>head</code> 指向队首，<code>tail</code> 指向下一次写入的位置。下标更新为 <code>(下标 + 1) % 容量</code>。
                            空队列和满队列都可能有 <code>head == tail</code>，记录 <code>size</code> 就能区分。
                            普通的排队题可以直接用 <code>std::queue</code>，调用 <code>front()</code> 或 <code>pop()</code> 前先检查 <code>empty()</code>。
                        </p>
                        <CodeBlock>{`#include <iostream>
#include <queue>

int main() {
    std::queue<int> waiting;
    waiting.push(17);
    waiting.push(23);

    while (!waiting.empty()) {
        std::cout << waiting.front() << ' ';  // 17 23
        waiting.pop();
    }
}`}</CodeBlock>
                        <CodeBlock>{`class CircularQueue {
    static constexpr int capacity = 4;
    int data[capacity]{};
    int head = 0, tail = 0, size = 0;

public:
    bool push(int value) {
        if (size == capacity) return false;
        data[tail] = value;
        tail = (tail + 1) % capacity;
        ++size;
        return true;
    }

    bool pop(int& value) {
        if (size == 0) return false;
        value = data[head];
        head = (head + 1) % capacity;
        --size;
        return true;
    }
};`}</CodeBlock>
                    </>
                ),
                5: (
                    <>
                        <PredictCheck
                            prompt="后缀式 8 2 3 + - 的结果是多少？"
                            options={['3', '-3', '9']}
                            correctIndex={0}
                            explanation="先算 2 + 3 得到 5。处理减号时先弹出右操作数 5，再弹出左操作数 8，得到 8 - 5 = 3。"
                            misconception="容易把第一次弹出的数当成左操作数。"
                        />
                        <MiniQuiz items={[
                            { question: '为什么 ([)] 无法匹配？', answer: '读到 ) 时，栈顶是 [。', reason: '最近打开的括号必须先闭合。' },
                            { question: 'std::queue 的 pop() 会返回队首吗？', answer: 'pop() 只移除队首。', reason: '先调用 front() 读取，再调用 pop() 移除。' },
                        ]} />
                        <TransferCheck
                            prompt="容量 4 的空队列依次入队 1、2、3、4，出队两次，再入队 5、6。队首到队尾是什么？"
                            hint="分别跟踪 head 和 tail，每移动一次就模 4。"
                            answer="队首到队尾是 3、4、5、6。5 和 6 分别写到下标 0 和 1，head 和 tail 都为 2，size 为 4。"
                        />
                        <MasteryCheck items={[
                            '我能解释为什么括号匹配要看栈顶，并检查匹配结束时的栈。',
                            '我能按正确的左右顺序计算包含减法和除法的后缀表达式。',
                            '我能用 size 区分循环队列的空与满，并跟踪回绕后的出队顺序。',
                        ]} />
                    </>
                ),
            }}
        />
    );
}
