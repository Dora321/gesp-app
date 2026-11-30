import React, { useState } from 'react';
import { Binary } from 'lucide-react';
import CppL7LessonSupport from '../../../components/CppL7LessonSupport';
import CppLessonShell, { Callout, CodeBlock, CompareTable, MasteryCheck, MiniQuiz, PredictCheck, StepList, TransferCheck } from '../CppLessonShell';

const sections = [
    { id: 1, title: '哪些序列能唯一还原', category: '根与中序分界' },
    { id: 2, title: '从序列构造二叉树', category: '区间拆分' },
    { id: 3, title: '显式栈遍历', category: '前序、中序、后序' },
    { id: 4, title: '非递归遍历代码', category: '访问时机' },
    { id: 5, title: '预测与练习', category: '边界验证' },
];

const INORDER = 'DBEACF';
const SOURCE_ORDERS = {
    pre: { label: '前序 + 中序', sequence: 'ABDECF' },
    post: { label: '后序 + 中序', sequence: 'DEBFCA' },
};
const VISIT_ORDERS = {
    pre: { label: '前序', order: ['visit', 'left', 'right'] },
    in: { label: '中序', order: ['left', 'visit', 'right'] },
    post: { label: '后序', order: ['left', 'right', 'visit'] },
};

function reconstruct(order) {
    const trace = [];
    const sequence = SOURCE_ORDERS[order].sequence;

    function build(start, end, inStart, inEnd) {
        if (start === end) return null;

        const value = sequence[order === 'pre' ? start : end - 1];
        const split = INORDER.indexOf(value);
        const leftSize = split - inStart;
        const childStart = order === 'pre' ? start + 1 : start;
        const childEnd = order === 'pre' ? end : end - 1;
        trace.push({
            value,
            source: sequence.slice(start, end),
            left: INORDER.slice(inStart, split),
            right: INORDER.slice(split + 1, inEnd),
        });

        return {
            value,
            left: build(childStart, childStart + leftSize, inStart, split),
            right: build(childStart + leftSize, childEnd, split + 1, inEnd),
        };
    }

    return { tree: build(0, sequence.length, 0, INORDER.length), trace };
}

function ReconstructionLab() {
    const [order, setOrder] = useState('pre');
    const [step, setStep] = useState(1);
    const { trace } = reconstruct(order);

    return (
        <div className="space-y-4 rounded-2xl border border-teal-200 bg-teal-50 p-5">
            <h3 className="text-xl font-black">逐步还原二叉树</h3>
            <label className="block font-bold">
                已知遍历
                <select value={order} onChange={(event) => { setOrder(event.target.value); setStep(1); }} className="ml-2 rounded-lg border border-teal-200 bg-white p-2">
                    {Object.entries(SOURCE_ORDERS).map(([key, item]) => <option key={key} value={key}>{item.label}</option>)}
                </select>
            </label>
            <p>输入 <code>{SOURCE_ORDERS[order].sequence}</code> 与中序 <code>{INORDER}</code>。每一步从当前片段取根，再在中序里切开左右两棵子树。</p>
            <label className="block font-bold">
                已确定 {step} / {trace.length} 个根
                <input type="range" min={1} max={trace.length} value={step} onChange={(event) => setStep(Number(event.target.value))} className="block w-full accent-teal-700" />
            </label>
            <CompareTable
                headers={['当前片段', '取出的根', '左子树中序', '右子树中序']}
                rows={trace.slice(0, step).map(({ value, source, left, right }) => [source, value, left || '空', right || '空'])}
            />
        </div>
    );
}

function traversalSteps(tree, order) {
    const pending = tree ? [{ node: tree, visit: false }] : [];
    const output = [];
    const trace = [{
        action: tree ? '把根节点的展开任务压栈' : '空树，无需压栈',
        stack: tree ? ['展开 ' + tree.value] : [],
        output: [],
    }];

    while (pending.length) {
        const { node, visit } = pending.pop();
        if (visit) {
            output.push(node.value);
        } else {
            // 栈顶先执行，所以按目标遍历顺序的逆序压入任务。
            for (const task of [...VISIT_ORDERS[order].order].reverse()) {
                if (task === 'visit') pending.push({ node, visit: true });
                else if (node[task]) pending.push({ node: node[task], visit: false });
            }
        }
        trace.push({
            action: (visit ? '访问 ' : '展开 ') + node.value,
            stack: pending.map((task) => (task.visit ? '访问 ' : '展开 ') + task.node.value),
            output: [...output],
        });
    }

    return trace;
}

function TraversalLab() {
    const [order, setOrder] = useState('in');
    const [step, setStep] = useState(0);
    const { tree } = reconstruct('pre');
    const trace = traversalSteps(tree, order);
    const current = trace[step];

    return (
        <div className="space-y-4 rounded-2xl border border-teal-200 bg-teal-50 p-5">
            <h3 className="text-xl font-black">显式栈遍历实验台</h3>
            <label className="block font-bold">
                遍历顺序
                <select value={order} onChange={(event) => { setOrder(event.target.value); setStep(0); }} className="ml-2 rounded-lg border border-teal-200 bg-white p-2">
                    {Object.entries(VISIT_ORDERS).map(([key, item]) => <option key={key} value={key}>{item.label}</option>)}
                </select>
            </label>
            <p>每步弹出一个任务。展开节点时，先压最后要做的事，让最先要做的事留在栈顶。</p>
            <label className="block font-bold">
                已执行 {step} / {trace.length - 1} 步
                <input type="range" min={0} max={trace.length - 1} value={step} onChange={(event) => setStep(Number(event.target.value))} className="block w-full accent-teal-700" />
            </label>
            <div aria-live="polite" className="space-y-2 rounded-lg bg-white p-4">
                <p>{current.action}</p>
                <p>栈底 → 栈顶：<strong>{current.stack.join(' → ') || '空'}</strong></p>
                <p>已访问：<strong className="font-mono">{current.output.join(' ') || '无'}</strong></p>
            </div>
        </div>
    );
}

export default function Lesson2() {
    return (
        <CppLessonShell
            lessonNumber={2}
            lessonTitle="由遍历序列还原二叉树与非递归遍历"
            lessonSubtitle="在中序序列里切分子树，用显式栈控制访问时机"
            accent="teal"
            levelTitle="C++ 冲刺"
            levelCode="L7"
            sections={sections}
            previousPath="/lesson/7/1"
            nextPath="/lesson/7/3"
            prerequisites={['会写二叉树的前序、中序和后序递归遍历', '会使用栈', '能读懂左闭右开区间']}
            topSupport={<CppL7LessonSupport lessonId={2} />}
            bottomSupport={<CppL7LessonSupport lessonId={2} placement="bottom" />}
            hero={{
                title: '从两条遍历序列找回左右子树，再用栈走一遍',
                description: '先用前序或后序定位根，再用中序确定左右子树的边界。构造完成后，用自己维护的栈完成前序、中序和后序遍历。',
            }}
            goals={['能从前序 + 中序或后序 + 中序还原二叉树', '能用单孩子反例说明前序 + 后序的局限', '能用显式栈控制三种遍历的访问时机']}
            childrenBySection={{
                1: (
                    <>
                        <p className="leading-7 text-slate-700">本课假设节点标识互不相同，两条序列来自同一棵树。取出的根在中序中只有一个位置，左右子树的节点与数量因此都确定了。每棵子树继续应用同一规则，直到区间为空。</p>
                        <CompareTable headers={['输入组合', '怎样定位根与左右子树', '能否唯一还原一般二叉树']} rows={[
                            ['前序 + 中序', '前序首项是根，在中序中切分', '可以'],
                            ['后序 + 中序', '后序末项是根，在中序中切分', '可以'],
                            ['前序 + 后序', '能定位根，但单孩子在哪一侧无法确定', '一般不能'],
                        ]} />
                        <PredictCheck
                            prompt="前序 AB、后序 BA。B 是 A 的哪个孩子？"
                            options={['只能是左孩子', '只能是右孩子', '放在左侧或右侧都符合']}
                            correctIndex={2}
                            explanation="两种结构都先访问 A 再访问 B，也都先完成 B 再访问 A。中序 BA 对应左孩子，中序 AB 对应右孩子。"
                            misconception="知道根是谁，还需要确定孩子在左侧还是右侧。"
                        />
                    </>
                ),
                2: (
                    <>
                        <ReconstructionLab />
                        <StepList title="同时缩小两个左闭右开区间" steps={[
                            '用前序片段的首项或后序片段的末项找根。',
                            '用中序的位置表查根位置 split。左子树有 split - inStart 个节点。',
                            '从另一条遍历序列去掉根，剩余片段先是左子树，再是右子树。按左子树大小切开。',
                            '递归构造两个区间。空区间返回空指针。',
                        ]} />
                        <CodeBlock>{`#include <array>
#include <memory>
#include <string>

struct Node {
    unsigned char key;
    std::unique_ptr<Node> left, right;
};

// 前置条件：两条序列合法、等长，且每个节点标识唯一。
std::unique_ptr<Node> rebuild(const std::string& order,
                              const std::string& inorder,
                              bool usePreorder) {
    std::array<int, 256> position{};
    for (int i = 0; i < static_cast<int>(inorder.size()); ++i) {
        position[static_cast<unsigned char>(inorder[i])] = i;
    }

    auto build = [&](auto&& self, int start, int end, int inStart,
                     int inEnd) -> std::unique_ptr<Node> {
        if (inStart == inEnd) return nullptr;

        unsigned char key = order[usePreorder ? start : end - 1];
        int split = position[key];
        int firstChild = usePreorder ? start + 1 : start;
        int lastChild = usePreorder ? end : end - 1;
        int cut = firstChild + split - inStart;

        auto root = std::make_unique<Node>();
        root->key = key;
        root->left = self(self, firstChild, cut, inStart, split);
        root->right = self(self, cut, lastChild, split + 1, inEnd);
        return root;
    };
    return build(build, 0, order.size(), 0, inorder.size());
}`}</CodeBlock>
                        <p className="leading-7 text-slate-700">示例用单字节字符标识节点，位置表可常数时间查找。整棵树构造花费 O(n) 时间，递归栈使用 O(h) 空间，h 为树高。</p>
                    </>
                ),
                3: (
                    <>
                        <TraversalLab />
                        <CompareTable headers={['遍历', '执行顺序', '展开时的压栈顺序']} rows={[
                            ['前序', '访问根 → 展开左 → 展开右', '右、左、访问根'],
                            ['中序', '展开左 → 访问根 → 展开右', '右、访问根、左'],
                            ['后序', '展开左 → 展开右 → 访问根', '访问根、右、左'],
                        ]} />
                    </>
                ),
                4: (
                    <>
                        <p className="leading-7 text-slate-700">下面沿用前面定义的 <code>Node</code>。每个节点最多有一个展开任务和一个访问任务，总时间 O(n)。栈只保存当前路径尚待执行的任务，额外空间 O(h)，输出序列另占 O(n)。</p>
                        <CodeBlock>{`#include <stack>
#include <string>

enum class Order { Pre, In, Post };

std::string traverse(const Node* root, Order order) {
    struct Task {
        const Node* node;
        bool visit;
    };
    std::stack<Task> pending;
    if (root) pending.push({root, false});
    std::string output;

    while (!pending.empty()) {
        auto [node, visit] = pending.top();
        pending.pop();
        if (visit) {
            output += static_cast<char>(node->key);
            continue;
        }

        if (order == Order::Post) pending.push({node, true});
        if (node->right) pending.push({node->right.get(), false});
        if (order == Order::In) pending.push({node, true});
        if (node->left) pending.push({node->left.get(), false});
        if (order == Order::Pre) pending.push({node, true});
    }
    return output;
}`}</CodeBlock>
                        <Callout icon={Binary} title="用原序列验算" tone="blue">
                            用 <code>rebuild("DEBFCA", "DBEACF", false)</code> 构造树，再用 <code>traverse(root.get(), Order::Pre)</code> 得到前序 <code>ABDECF</code>。中序和后序也应与输入一致。
                        </Callout>
                    </>
                ),
                5: (
                    <>
                        <MiniQuiz items={[
                            { question: '后序 DEBFCA、中序 DBEACF，根和左右子树的中序是什么？', answer: '根 A，左 DBE，右 CF。', reason: '后序末项为根，中序中 A 的位置把序列切为两段。' },
                            { question: '后序展开节点时，为什么最先压入“访问根”？', answer: '它要等左右子树的任务执行完才从栈顶弹出。', reason: '显式栈后进先出。' },
                        ]} />
                        <TransferCheck
                            prompt="中序 CBA、后序 CBA。还原这棵树，并写出非递归前序输出。"
                            hint="从后序末尾取根，看看中序中根的右侧是否还有节点。"
                            answer="A 的左孩子是 B，B 的左孩子是 C，两个右孩子都为空。前序输出 ABC。"
                        />
                        <MasteryCheck items={[
                            '我能根据中序分段算出另一条遍历序列的子树区间。',
                            '我能画出前序与后序相同但孩子方向不同的两棵树。',
                            '我能为前、中、后序排出正确的任务压栈顺序，并在空树上验证边界。',
                        ]} />
                    </>
                ),
            }}
        />
    );
}
