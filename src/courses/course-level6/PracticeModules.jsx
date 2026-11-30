import { LabPage } from '../course-level5/LabUI';
import { Checklist, ExamTips, Quiz, TemplateLibrary } from '../course-level5/StudyUI';
import { ClassModule } from './ClassLab';
import { DpKnapsackModule } from './DpKnapsackLab';
import { TreeSearchModule } from './TreeSearchLab';
import { templates } from './Templates';

const traceTopics = [
  ['树、哈夫曼与搜索', TreeSearchModule],
  ['面向对象与栈/队列', ClassModule],
  ['一维 DP 与背包', DpKnapsackModule],
];

const tips = [
  ['树、哈夫曼与搜索', [
    '前序、中序、后序的区别是访问根节点的时机。递归前先判空，手画只有左孩子或只有右孩子的树检验。',
    '哈夫曼每轮取两个最小权值。C++ 的 priority_queue 默认是大根堆，构造时要明确指定小根堆。',
    'BFS 入队时就标记，避免同一格重复入队。DFS 求可达或连通块时保留访问标记，枚举所有路径时按题意撤销当前路径的标记。',
  ]],
  ['面向对象与栈/队列', [
    '构造先基类后派生类，析构顺序相反。成员初始化还受声明顺序影响。通过基类删除派生对象时，基类析构函数应为 virtual。',
    '多态调用通过基类引用或指针保留实际对象类型。派生类用 override 可让编译器检查函数签名是否匹配。',
    '调用 top()、front()、pop() 前判断是否为空。后缀表达式先弹右操作数，循环队列更新下标时用取模。',
    '格雷码相邻两项只差一位。由二进制编号 x 求格雷码可以用 x ^ (x >> 1)。',
  ]],
  ['一维 DP 与背包模型', [
    '先写清 dp[j] 表示容量最多为 j 还是恰好装满 j。恰好装满的最大化问题须区分未达状态与价值为 0 的状态。',
    '一件物品试两倍于它的容量。0/1 背包应该只选一次，完全背包可以重复，借此检查循环方向。',
    '网格路径先处理障碍、起点、首行和首列。路径数可能很大，按题目要求使用足够大的类型或取模。',
  ]],
];

const questions = [
  {
    prompt: '根 A 的左孩子为 B，右孩子为 C，B、C 都是叶子。中序遍历是什么？',
    options: ['A B C', 'B A C', 'B C A', 'C A B'],
    correct: 1,
    explanation: '中序遍历按左子树、根、右子树的顺序访问。',
  },
  {
    prompt: '叶子权值为 2、3、7。构造哈夫曼树后，WPL 为多少？',
    options: ['5', '12', '14', '17'],
    correct: 3,
    explanation: '先合并 2 和 3 得 5，再合并 5 和 7 得 12，WPL = 5 + 12 = 17。',
  },
  {
    prompt: '用 BFS 求无权图最短路。一个可达节点应该在什么时候标记已发现？',
    options: ['首次入队时', '出队时', '处理完它的全部邻居时', '遍历结束时'],
    correct: 0,
    explanation: '首次入队就得到最短距离，立即标记能避免节点被不同邻居重复加入队列。',
  },
  {
    prompt: '局部对象 Dog 公有继承 Animal。它退出作用域时，哪个析构函数先执行？',
    options: ['Animal 的析构函数', '两个同时执行', 'Dog 的析构函数', '根据继承权限而定'],
    correct: 2,
    explanation: '先析构派生类部分，再析构基类部分。',
  },
  {
    prompt: '设 const Animal& ref = dog，Dog 重写了 Animal 的虚函数 speak()。ref.speak() 调用哪个版本？',
    options: ['Animal 的版本', 'Dog 的版本', '两个都调用', '只能在编译时决定，信息不足'],
    correct: 1,
    explanation: '基类引用绑定实际的 Dog 对象，虚函数在运行时选择 Dog 的重写版本。',
  },
  {
    prompt: '按 C++ 的整数规则，后缀表达式 9 2 - 3 / 的结果是什么？',
    options: ['-2', '2', '3', '7'],
    correct: 1,
    explanation: '先算 9 − 2 = 7，再算 7 ÷ 3，整数除法截断得到 2。',
  },
  {
    prompt: '循环队列可用全部 4 个槽位，并维护 size。当 head == tail 且 size == 4 时是什么状态？',
    options: ['队列已空', '只剩 1 个元素', '需要再检查槽位值', '队列已满'],
    correct: 3,
    explanation: 'head 与 tail 在空和满时都可能重合，size 为容量时判为满。',
  },
  {
    prompt: '一件物品重 2、价值 3，背包容量为 4。用一维 DP 求 0/1 背包时，若误用正序，本轮 dp[4] 会得到多少？',
    options: ['0', '2', '3', '6'],
    correct: 3,
    explanation: '更新 dp[4] 时正序会读到本轮刚更新的 dp[2] = 3，于是把同一件物品选了两次。',
  },
  {
    prompt: '完全背包内层正序枚举容量，为何能重复选当前物品？',
    options: ['因为可以读到本轮更新后的 dp[j - w]', '因为 dp[j] 每轮清零', '因为容量会倒序回退', '因为初始价值都是负数'],
    correct: 0,
    explanation: 'dp[j - w] 可能已包含当前物品，再加一次当前价值就实现了重复选择。',
  },
  {
    prompt: '从左上到右下，每步只向右或向下。一个 3 × 3 网格只有中心格是障碍，共有几条路径？',
    options: ['0', '2', '4', '6'],
    correct: 1,
    explanation: '到中心格的路径数置 0，绕开的路线只有沿上边和右边、或沿左边和下边两种。',
  },
];

const checks = [
  '我能写出二叉树空节点的递归出口，区分前序、中序和后序的访问时机。',
  '我会用小根堆构造哈夫曼树，并用合并代价或带权深度求 WPL。',
  '我能区分 BFS 的入队标记和 DFS 的路径回退，判断题目是否需要撤销标记。',
  '我能说明封装的访问权限、构造与析构顺序，以及虚函数和 override 的作用。',
  '我会检查栈和队列是否为空，写对后缀表达式的操作数顺序与循环队列的判满。',
  '我能写清 DP 状态，正确选择背包更新方向，并处理网格的起点、障碍与边界。',
];

export function CodeTraceModule() {
  return <LabPage experiments={traceTopics} showCode label="选择代码追踪专题" />;
}

export function TemplatesModule() {
  return <TemplateLibrary templates={templates} />;
}

export function ExamTipsModule() {
  return <ExamTips groups={tips} />;
}

export function PracticeModule() {
  return <Quiz questions={questions} />;
}

export function CheckListModule() {
  return <Checklist items={checks} />;
}
