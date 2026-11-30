import { BinaryGreedyModule } from './BinaryGreedyLab';
import { HighPrecisionListModule } from './HighPrecisionListLab';
import { LabPage } from './LabUI';
import { MathModule } from './MathLab';
import { Checklist, ExamTips, Quiz, TemplateLibrary } from './StudyUI';
import { templates } from './Templates';

const traceTopics = [
  ['数论与筛法', MathModule],
  ['高精度与链表', HighPrecisionListModule],
  ['二分、分治与贪心', BinaryGreedyModule],
];

const tips = [
  ['初等数论与筛法', [
    '筛素数时排除 0 和 1。埃氏筛从 p² 起标记，线性筛在 i % p == 0 后停止内层循环。',
    'p * p 可能溢出。试除条件可以写成 p <= n / p，试除结束若剩余值仍大于 1，要把它收进因子表。',
    '先处理 LCM 的零输入，再做 a / gcd(a, b) * b。先除能减小中间值，结果仍需适合所选类型。',
  ]],
  ['高精度与链表', [
    '加法测 999 + 1，乘法测 000 × 9，检查最高位进位和输出 0。减法区分大小并逐位借位，除以低精度时检查除数与余数。',
    '插入时先让新节点指向原后继。删除时保存旧节点，改接前驱后再释放。用空链表、首节点和尾节点检验。',
    '约瑟夫环删除后，从下一位重新报 1。单独测试出圈的是当前末尾元素、只剩一人或 m = 1。',
  ]],
  ['二分、分治与贪心', [
    '二分答案先证明 check(mid) 的真假有单调边界，再确定找最小可行值还是最大可行值。手测只有两个候选时能否结束。',
    '归并排序先分到长度不超过 1，再合并两个有序区间。记忆化递归要确保缓存键覆盖所有影响答案的状态。',
    '区间调度求最多活动时按结束时间排序。区间能否首尾相接取决于题目，读清端点规则后再确定比较符号。',
  ]],
];

const questions = [
  {
    prompt: '埃氏筛处理素数 7 时，通常应从哪个倍数开始标记？',
    options: ['7', '14', '42', '49'],
    correct: 3,
    explanation: '所有小于 7² 的非自身倍数都含有一个更小的质因子，之前已经处理过。',
  },
  {
    prompt: '在欧拉线性筛中，标记 i × p 后发现 p 整除 i，该怎么做？',
    options: ['结束当前的内层循环', '清空素数表', '从下一个更大的素数继续标记', '停止扫描所有 i'],
    correct: 0,
    explanation: '继续用更大的素数 q 乘 i 时，i × q 仍含因子 p，留给最小质因子筛出即可。',
  },
  {
    prompt: '对 48 和 18 使用辗转相除法，它们的 GCD 和 LCM 分别是多少？',
    options: ['3 和 288', '6 和 144', '6 和 72', '18 和 48'],
    correct: 1,
    explanation: '余数依次是 12、6、0，GCD 为 6，LCM = 48 ÷ 6 × 18 = 144。',
  },
  {
    prompt: '将 84 分解为质因数的乘积，哪一项正确？',
    options: ['2 × 3 × 14', '2³ × 3 × 7', '2² × 3 × 7', '2² × 21'],
    correct: 2,
    explanation: '84 依次除以 2、2、3，剩下质数 7，所有因子都必须是质数。',
  },
  {
    prompt: '高精度乘法把个位放在下标 0。a[2] 与 b[3] 的积先累加到哪里？',
    options: ['c[1]', 'c[2]', 'c[3]', 'c[5]'],
    correct: 3,
    explanation: '两个数字所在的权重分别是 10² 和 10³，乘积对应 10⁵。随后统一处理进位。',
  },
  {
    prompt: '在单链表节点 p 后插入 x，怎样保留原有后继？',
    options: ['先 p->next = x，再 x->next = p->next', '先 x->next = p->next，再 p->next = x', '先删除 p->next，再改接 x', '只修改 x->next'],
    correct: 1,
    explanation: '先让 x 保存原来的后继，再让 p 指向 x。反过来会让 x 指向自己。',
  },
  {
    prompt: '5 人编号 1～5，约瑟夫环从 1 报数，报到 3 出圈。第二个出圈的是谁？',
    options: ['1 号', '2 号', '4 号', '5 号'],
    correct: 0,
    explanation: '3 号先出圈，4 号、5 号、1 号接着报 1、2、3。',
  },
  {
    prompt: '二分最小可行值时维护闭区间 [L, R]。如果 check(mid) 为真，应怎样更新？',
    options: ['L = mid', 'L = mid + 1', 'R = mid', 'R = mid - 1'],
    correct: 2,
    explanation: 'mid 可行且可能就是最小可行值。保留它，并排除比它更大的候选。',
  },
  {
    prompt: '稳定归并时左右两段当前元素相等，该先取哪一个？',
    options: ['右段元素', '左段元素', '同时取两个但先写右段元素', '随机选一个'],
    correct: 1,
    explanation: '拆分之前左段元素在右段元素之前，先取左段才能维持相对顺序。',
  },
  {
    prompt: '要选最多的互不重叠半开区间，首轮应先选哪一个？',
    options: ['最早开始的', '时长最短的', '最早结束的', '时长最长的'],
    correct: 2,
    explanation: '用最早结束的活动替换任一最优解的首个活动，仍能保留它之后的活动。',
  },
];

const checks = [
  '我能解释埃氏筛从 p² 开始的原因，以及线性筛为什么不重复标记。',
  '我能处理 GCD、LCM 的零输入和分解后留下的最后一个质因数。',
  '我会检查高精度运算中的最终进位、借位、前导零与除数是否为零。',
  '我能画出链表首尾改接过程，并手推约瑟夫环的出圈顺序。',
  '我能写出二分的单调判定、初始区间和终止条件。',
  '我能写出归并的递归出口，并用换掉第一个选择的方式解释区间贪心。',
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
