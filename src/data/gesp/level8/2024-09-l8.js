import { l8ProgrammingByPaper } from './programming.js';

// 2024年9月 GESP C++ 八级真题
export const paperData = {
    id: '2024-09-l8',
    title: '2024年9月 GESP C++ 八级真题',
    level: 8,
    year: 2024,
    month: 9,
    session: 7,
    timeLimit: 5400,
    questions: [
        ...l8ProgrammingByPaper['2024-09-l8'],
        {
            id: 1,
            type: "single",
            question: `下面关于 C++ 类和对象的说法，错误的是（ ）。`,
            options: [
                "类的析构函数可以为虚函数。",
                "类的构造函数不可以为虚函数。",
                "class 中成员的默认访问权限为 private 。",
                "struct 中成员的默认访问权限为 private 。",
            ],
            answer: 3,
            score: 2,
            explanation: `**答案：不正确的是 D（struct 默认是 public，不是 private）**

**核心解析：**
在 C++ 中，\`class\` 与 \`struct\` 的核心语法功能基本一致，最主要的区别在于**默认访问权限**和**默认继承权限**：
1. 使用 \`class\` 关键字定义的类，其成员变量与成员函数的默认访问控制级别为 \`private\`（私有），继承时的默认方式也是 \`private\`。
2. 使用 \`struct\` 关键字定义的类，为了最大程度向后兼容 C 语言的使用习惯，其成员默认访问控制级别为 \`public\`（公有），继承时的默认方式也是 \`public\`。
因此，选项 D 称 \`struct\` 中成员默认访问权限为 \`private\` 是错误的。

**选项逐项分析：**
- **A 类的析构函数可以为虚函数**：表述正确。在存在继承与多态的类层次结构中，基类的析构函数通常需要声明为虚析构函数（例如 \`virtual ~Base()\`）。这样在通过基类指针释放派生类对象（如 \`Base* ptr = new Derived(); delete ptr;\`）时，能够借助虚函数机制由底向上依次调用派生类和基类的析构函数，防止派生类特有资源未能释放而发生内存泄漏。
- **B 类的构造函数不可以为虚函数**：表述正确。虚函数的动态调用依赖于对象内存中的虚函数表指针（vptr），而 vptr 是在构造函数执行阶段才被初始化并绑定到对应类的虚函数表上的。在对象构造完成之前，虚机制尚不具备工作条件，因此 C++ 语法明确规定构造函数不能声明为 \`virtual\`。
- **C class 中成员的默认访问权限为 private**：表述正确。在 \`class\` 体内，如果在成员之前没有显式书写 \`public:\`、\`protected:\` 或 \`private:\` 标签，所有成员均默认为 \`private\`，外部无法直接访问，这体现了面向对象编程强调的封装性与数据隐藏原则。
- **D struct 中成员的默认访问权限为 private**：表述错误，符合题意。C++ 中 \`struct\` 内未显式指定访问修饰符的成员，其默认访问控制级别是 \`public\` 而非 \`private\`。

**易错提醒：**
- **区分 struct 与 class 的本质差异**：部分同学误以为 C++ 的 \`struct\` 只能包含数据成员、不能定义成员函数或进行继承。实际上 C++ 的 \`struct\` 拥有类的全部能力（支持成员函数、构造/析构函数、访问修饰符及派生多态），二者唯一的语言级差别仅在于未指定时的“默认访问权限”和“默认继承权限”。
- **构造函数与析构函数的虚特性区分**：牢记“构造不能虚，基类析构常要虚”。构造时对象类型与虚表尚未就绪，故无法使用虚机制；而基类析构函数声明为虚函数，则是保证多态删除时正确调用派生类析构函数的关键准则。`,
            tags: [
                "面向对象",
            ],
        },
        {
            id: 2,
            verificationNote: `AI-Codex 对照CCF原卷镜像 https://raw.githubusercontent.com/Dora321/gesp-official-pdfs/main/pdfs/2024%E5%B9%B49%E6%9C%88-C%2B%2B8%E7%BA%A7.pdf 第1页文本及渲染图核对。`,
            sourceUrl: `https://raw.githubusercontent.com/Dora321/gesp-official-pdfs/main/pdfs/2024%E5%B9%B49%E6%9C%88-C%2B%2B8%E7%BA%A7.pdf`,
            sourcePage: 1,
            sourcePages: [1],
            reviewedAt: "2026-11-07",
            reviewedBy: "AI · DeepSeek V4.1 Flash 初核 / GLM 5.3 Flash 独立复核",
            sourceVerified: true,
            type: "single",
            question: `对于一个具有n个顶点的无向图，若采用邻接矩阵表示，则该矩阵的大小为（ ）。`,
            options: ["n×(n/2)", "n×n", "(n-1)×(n-1)", "(n+1)×(n+1)"],
            answer: 1,
            score: 2,
            explanation: "**答案：B**\n\n**解析：**\nn 个顶点的邻接矩阵是 n×n 的二维数组，共 n² 个元素，与边数无关。A 的 n×(n/2) 不是矩阵规模；C 的 (n−1)×(n−1) 少一个顶点；D 的 (n+1)×(n+1) 多一个顶点。故选 B。\n\n**考点：** 邻接矩阵的存储规模。",
            tags: [
                "C++综合",
            ],
      "reviewedFields": ["explanation","reviewedBy","reviewedAt"],
        },
        {
            id: 3,
            type: "single",
            question: `设有编号为 A 、 B 、 C 、 D 、 E 的 5 个球和编号为 A 、 B 、 C 、 D 、 E 的 5 个盒子。现将这 5 个球投入 5 个盒子，要求 每个盒子放一个球，并且恰好有两个球的编号与盒子编号相同，问有多少种不同的方法？（ ）。`,
            options: [
                "5",
                "120",
                "20",
                "60",
            ],
            answer: 2,
            score: 2,
            explanation: `**答案：C（20）**

**核心解析：**

题目要求把编号为 A、B、C、D、E 的 5 个球放入编号同样为 A、B、C、D、E 的 5 个盒子，每个盒子一个球，并且**恰好有两个球与盒子同号**。分两步计数：

1. **第一步：选出与盒子编号相同的 2 个球**
   从 5 个不同的球中选出 2 个放入对应编号的盒子里，选法不考虑先后顺序，属于组合问题：
   选法数 = \`C(5, 2) = (5 × 4) / (2 × 1) = 10\` 种。

2. **第二步：剩余的 3 个球放入剩余的 3 个盒子，且都不能放进同号盒子**
   题目要求“恰好有两个”相同，因此剩下的 3 个球**绝对不能**有任何一个球放进自己同编号的盒子里，这就是典型的**错排（全错位排列）**问题。
   假设剩下的球和盒子编号分别为 X、Y、Z：
   - 球 X 不能进盒子 X，只能进盒子 Y 或 Z；
   - 若球 X 进盒子 Y，则球 Y 只能进盒子 Z，球 Z 只能进盒子 X（排列为 Y, Z, X）；
   - 若球 X 进盒子 Z，则球 Y 只能进盒子 X，球 Z 只能进盒子 Y（排列为 Z, X, Y）。
   因此，3 个元素的错排数只有 2 种（即 \`D(3) = 2\`）。

3. **第三步：由乘法原理计算总方案数**
   将两步的可能情况相乘，总方案数 = \`10 × 2 = 20\` 种。

**选项逐项分析：**
- **A 5**：❌ 错误。该选项通常是只考虑了单个位置的可能数（如只选 1 个固定位置），未完整计算组合与错排的搭配情况。
- **B 120**：❌ 错误。120 是 5 个球任意放入 5 个盒子的无限制全排列总数 \`5! = 5 × 4 × 3 × 2 × 1 = 120\`，完全忽略了“恰好两个同号”的限制条件。
- **C 20**：✅ 正确。先从 5 个球中选 2 个同号对应，方案数为 \`C(5, 2) = 10\` 种；剩余 3 个球进行全错位排列，方案数为 2 种；乘法原理计算得到 \`10 × 2 = 20\` 种。
- **D 60**：❌ 错误。常见误算是选定 2 个同号球后，剩余 3 个球未做错位限制，直接按全排列计算为 \`C(5, 2) × 3! = 10 × 6 = 60\`。这会包含剩余球中又有与盒子同号的情况，违背了“恰好两个”的前提。

**易错提醒：**
- **审清“恰好”而非“至少”**：题目要求“恰好 2 个”，因此剩余 3 个球必须全错位，千万不能直接对剩余 3 个球求全排列 \`3! = 6\`。
- **区分组合与排列**：选出哪 2 个球归位时，选出的两球没有顺序之分，应使用组合数 \`C(5, 2) = 10\`，而不是排列数 \`P(5, 2) = 20\`。

**知识延伸：**
3 个元素的错排只有 2 种。一般地 \`D(n) = (n - 1) * (D(n - 1) + D(n - 2))\`（\`n >= 3\`），且 \`D(2) = 1\`。`,
            tags: [
                "C++综合",
            ],
        },
        {
            id: 4,
            type: "single",
            question: `从甲地到乙地，可以乘高铁，也可以乘汽车，还可以乘轮船。一天中，高铁有 10 班，汽车有 5 班，轮船有 2 班。那么一天中乘坐这些交通工具从甲地到乙地共有多少种不同的走法？（ ）。`,
            options: [
                "100",
                "60",
                "30",
                "17",
            ],
            answer: 3,
            score: 2,
            explanation: `**答案：D（17）**

**核心解析：**
本题考查组合数学中的基础计数原理——**分类加法计数原理**（简称加法原理）。

完成一件事如果有若干类互不相交的方式，且每一类方式中的任意一种方法都能**独立完成**这件事，那么完成这件事的总方法数等于各类方法数之和。

审题可知，题目要求计算一天中从甲地到乙地的不同走法总数。乘客到达目的地有三类互不干扰的出行方式，每一类都可以独立把人从甲地送达乙地：
1. 第一类是乘坐高铁，共有 \`10\` 种不同的班次走法；
2. 第二类是乘坐汽车，共有 \`5\` 种不同的班次走法；
3. 第三类是乘坐轮船，共有 \`2\` 种不同的班次走法。

这三类方式互斥且彼此独立，只需选择其中任意一班即可完成整个行程，属于典型的“分类”问题。因此，一天的不同走法总数为各类别班次数之和：
\`10 + 5 + 2 = 17\`（种）。

**选项逐项分析：**
- **A 100**：❌ 错误。这是误用“分步乘法计数原理”计算出的结果（\`10 * 5 * 2 = 100\`）。乘法原理适用于“必须依次完成各个步骤”的场景；而本题是三选一直达，不是先坐高铁、再坐汽车、最后坐轮船，不能相乘。
- **B 60**：❌ 错误。通常是错误地混用了加法与乘法（例如先将高铁和轮船相加再与汽车相乘 \`(10 + 2) * 5 = 60\`），逻辑不成立。
- **C 30**：❌ 错误。运算逻辑错误，可能是将部分交通工具班次相乘计算（例如 \`(10 + 5) * 2 = 30\`），混淆了分类与分步的关系。
- **D 17**：✅ 正确。正确运用了分类加法计数原理，三种交通方式各自独立，总走法为 \`10 + 5 + 2 = 17\`。

**易错提醒：**
- **做题时区分“分类”与“分步”**：
  - **分类用加法**：每一种方法都能**独立搞定**全过程，彼此是“并列”关系（如直达交通工具的选择），总数用加法。
  - **分步用乘法**：每个步骤只是全过程的一部分，必须**步步做完**才算搞定，彼此是“连续”关系（如从甲到乙再到丙的转乘），总数用乘法。
- 审题要紧扣情境，识别是“直达三选一”还是“中途连续换乘”。

**知识延伸：**
在信息学奥赛与 GESP 高级算法中，加法原理和乘法原理是排列组合与动态规划（DP）状态转移的底层基石。例如在递推或计数 DP 中，若当前状态可以由若干个互斥的前驱状态转移而来，方案数遵循加法原理累加；若当前阶段由多个连续子任务依次拼接组合而成，方案数则遵循乘法原理相乘。`,
            tags: [
                "C++综合",
            ],
        },
        {
            id: 5,
            type: "single",
            question: "n 个结点的二叉树，执行释放全部结点操作的时间复杂度是（ ）。",
            options: ["O(n)","O(n log n)","O(log n)","O(2ⁿ)"],
            answer: 0,
            score: 2,
            explanation: "**答案：A**\n\n**解析：**\n释放一棵含 n 个结点的二叉树，需要遍历每个结点恰好一次并释放，时间复杂度 O(n)。\n\n- A O(n)：正确；\n- B O(n log n)：错误，无需按层或排序；\n- C O(log n)：错误，这是树高的量级；\n- D O(2ⁿ)：错误，与遍历全部结点无关。\n\n**考点：** 二叉树遍历的线性复杂度。",
            tags: [
                "树与二叉树",
            ],
      "reviewedBy": "AI · DeepSeek V4.1 Flash 初核 / GLM 5.3 Flash 独立复核",
      "reviewedAt": "2026-11-07",
      "sourcePage": 2,
      "reviewedFields": ["question","options","explanation","reviewedBy","reviewedAt","sourcePage"],
        },
        {
            id: 6,
            type: "single",
            question: "在一个单位圆上，随机分布 n 个点，求这 n 个点能被一个单位半圆周全部覆盖的概率（ ）。",
            options: ["n/2^(n-1)","1/n^2","1/n","1/2^n"],
            answer: 0,
            score: 2,
            explanation: "**答案：A**\n\n**解析：**\n经典几何概率结论——单位圆上随机分布 n 个点，它们能被某个单位半圆周全部覆盖的概率为 n/2^(n−1)。\n\n- **A n/2^(n-1)**：正确。固定某点为半圆的顺时针端点，其余 n−1 个点都落入其顺时针 180° 半圆内的概率为 (1/2)^(n−1)，再乘 n 种选择得 n/2^(n−1)。\n- **B 1/n²**：错误。与半圆覆盖模型不符。\n- **C 1/n**：错误。与半圆覆盖模型不符。\n- **D 1/2^n**：错误。缺少因子 n（未计入 n 个可能的端点选择）。\n\n**考点：** 几何概率与半圆覆盖模型。",
            tags: [
                "概率与期望",
            ],
      "reviewedBy": "AI · DeepSeek V4.1 Flash 初核 / GLM 5.3 Flash 独立复核",
      "reviewedAt": "2026-11-07",
      "sourcePage": 2,
      "reviewedFields": ["question","options","explanation","reviewedBy","reviewedAt","sourcePage"],
        },
        {
            id: 7,
            type: "single",
            question: "下面 pailie 函数是一个实现排列的程序，横线处可以填入的是（ ）。\n\n```cpp\n#include <iostream>\nusing namespace std;\nint sum = 0;\nvoid swap(int & a, int & b) {\n    int temp = a;\n    a = b;\n    b = temp;\n}\nvoid pailie(int begin, int end, int a[]) {\n    if (begin == end) {\n        for (int i = 0; i < end; i++)\n            cout << a[i];\n        cout << endl;\n    }\n    for (int i = begin; i < end; i++) {\n        ________ // 在此处填入选项\n    }\n}\n```",
            options: ["```cpp\nswap(a[begin + 1], a[i]);\npailie(begin + 1, end, a);\nswap(a[i], a[begin]);\n```","```cpp\nswap(a[begin], a[i]);\npailie(begin, end, a);\nswap(a[i], a[begin]);\n```","```cpp\nswap(a[begin], a[i]);\npailie(begin + 1, end, a);\nswap(a[i], a[begin]);\n```","```cpp\nswap(a[begin] + 1, a[i]);\npailie(begin + 1, end, a);\nswap(a[i], a[begin + 1]);\n```"],
            answer: 2,
            score: 2,
            explanation: "**答案：C**\n\n**解析：**\n程序在位置 begin 处依次把 a[begin] 与 a[i]（i 从 begin 到 end−1）交换，递归处理 begin+1，返回后再交换恢复现场。C 项正是 `swap(a[begin],a[i]); pailie(begin+1,end,a); swap(a[i],a[begin]);`。\n\n- A 项交换 begin+1 且回溯不完整；\n- B 项递归仍在 begin，未缩小问题；\n- D 项没有交换与回溯，只能输出原序列。\n\n**考点：** 全排列回溯。",
            tags: [
                "排列组合",
            ],
      "reviewedBy": "AI · DeepSeek V4.1 Flash 初核 / GLM 5.3 Flash 独立复核",
      "reviewedAt": "2026-11-07",
      "sourcePage": 2,
      "reviewedFields": ["question","options","explanation","reviewedBy","reviewedAt","sourcePage"],
        },
        {
            id: 8,
            type: "single",
            question: "上一题中，如果主函数为如下的程序，则最后的排列数是多少个？（ ）。\n\n```cpp\nint main() {\n    int a[5] = {1, 2, 3, 4, 5};\n    pailie(0, 5, a);\n    return 0;\n}\n```",
            options: [
                "120",
                "60",
                "240",
                "180",
            ],
            answer: 0,
            score: 2,
            explanation: `**答案：A（120）**

**核心解析：**
1. **程序功能分析**：上一题中的 \`pailie\` 函数是利用回溯法生成全排列的经典实现。在区间 \`[begin, end)\` 内，算法依次将当前位置 \`begin\` 与后续每一个位置 \`i\`（\`begin <= i < end\`）的元素进行交换（\`swap\`），固定当前位置后递归调用 \`pailie(begin + 1, end, a)\` 求解下一位置的排列；递归返回后，再次调用 \`swap\` 交换回来以恢复现场。当 \`begin == end\` 时触发递归基底，此时数组构成一个完整的排列。
2. **确定排列元素与规模**：主函数中定义了数组 \`int a[5] = {1, 2, 3, 4, 5};\`，包含 5 个互不相同的元素，随后调用 \`pailie(0, 5, a)\`。区间范围为 \`[0, 5)\`，对应的元素个数为 \`5 - 0 = 5\`，即对这 5 个不同元素进行全排列。
3. **排列总数计算**：
   - 第 1 个位置有 5 种选择；
   - 第 2 个位置剩余 4 种选择；
   - 第 3 个位置剩余 3 种选择；
   - 第 4 个位置剩余 2 种选择；
   - 第 5 个位置剩余 1 种选择。
   根据乘法原理，5 个不同元素的全排列总数为 \`5! = 5 * 4 * 3 * 2 * 1 = 120\` 种。

因此，主函数调用后最终生成的排列数为 120 个。

**选项逐项分析：**
- **A 120**：✅ 正确。5 个互不相同元素的全排列数为 \`5! = 120\`，与回溯程序遍历出的叶子节点总数一致。
- **B 60**：❌ 错误。60 是从 5 个元素中任选 3 个元素的排列数（即 \`A(5, 3) = 5 * 4 * 3 = 60\`），而本题是全部 5 个元素参与的全排列。
- **C 240**：❌ 错误。240 是 120 的两倍。回溯算法每一层循环均严格从 \`begin\` 到 \`end - 1\`，每个元素与每个位置仅对应一次，不会产生多余的成倍排列。
- **D 180**：❌ 错误。全排列个数遵循阶乘规律增长，180 不是阶乘相关的正确数值。

**易错提醒：**
- **注意区间左闭右开**：函数传参为 \`(0, 5, a)\`，处理的是下标 \`0\` 到 \`4\` 共 5 个数字，不要误以为是 6 个数字（0 到 5）或 4 个数字。
- **注意元素是否有重复**：题中数组为 \`{1, 2, 3, 4, 5}\`，5 个元素各不相同，直接套用公式 \`n!\` 即可。若数组中存在重复数字，朴素回溯交换会生成重复排列，需要去重。

**知识延伸：**
- 全排列问题的时间复杂度通常为 \`O(n * n!)\`，因为共有 \`n!\` 种排列，每种排列输出或处理需要 \`O(n)\` 的时间。
- 在 C++ 标准库 \`<algorithm>\` 中，提供了 \`std::next_permutation\` 函数，可以基于字典序快速生成下一个排列，是竞赛与日常开发中非常实用的全排列工具。`,
            tags: [
                "排列组合",
            ],
      "reviewedBy": "AI · DeepSeek V4.1 Flash 初核 / GLM 5.3 Flash 独立复核",
      "reviewedAt": "2026-11-07",
      "sourcePage": 3,
      "reviewedFields": ["question","reviewedBy","reviewedAt","sourcePage"],
        },
        {
            id: 9,
            type: "single",
            question: "下列程序实现了输出杨辉三角形，代码中横线部分应该填入的是（ ）。",
            options: [
                "a[i][j] = a[i-1][j-1]+a[i-1][j];",
                "a[i][j] = a[i][j-1]+a[i-1][j];",
                "a[i][j] = a[i-1][j]+a[i-1][j]; swap(a[begin], a[i]); pailie(begi$n+1$, end, a); swap(a[i], a[begin]); 1 2 3 swap(a[begin]+1, a[i]); pailie(begi$n+1$, end, a); swap(a[i], a[begi$n+1$]); 1 2 3 int main() { int a[5] = {1, 2, 3, 4, 5}; pailie(0, 5, a); return 0; } 1 2 3 4 5 #include <iostream> using namespace std; #define N 35 int a[N][N]; int main() { int n; cin >> n; for (int i = 1; i <= n; i++) for (int j = 1; j <= i; j++) { if (j == 1 || j == i) a[i][j] = 1; else __________ // 在此处填入选项 } for (int i = 1; i <= n; i++) { for (int j = 1; j <= i; j++) cout << a[i][j]; cout<<endl; } return 0; } 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21",
                "a[i][j] = a[i-1][j-1]+a[i][j];",
            ],
            answer: 0,
            score: 2,
            explanation: `**答案：A（\`a[i][j] = a[i - 1][j - 1] + a[i - 1][j];\`）**

**核心解析：**
杨辉三角（Pascal's Triangle）是二项式系数的一种几何排列。其核心性质为：每个数等于它“肩上”两个数之和。
在二维数组 \`a[i][j]\` 中，通常用行下标 \`i\` 表示杨辉三角的层数，列下标 \`j\` 表示该层中的第几个数字。
除两端固定的数字 1 之外，第 \`i\` 行第 \`j\` 列的元素，由它正上方的两个数字相加得到：
1. 上一行左上方的元素：行下标为 \`i - 1\`，列下标为 \`j - 1\`，即 \`a[i - 1][j - 1]\`。
2. 上一行正上方的元素：行下标为 \`i - 1\`，列下标为 \`j\`，即 \`a[i - 1][j]\`。

因此，杨辉三角内部元素的核心递推公式为：
\`a[i][j] = a[i - 1][j - 1] + a[i - 1][j];\`

**选项逐项分析：**
- **A \`a[i][j] = a[i - 1][j - 1] + a[i - 1][j];\`**：✅ 正确。加号两项的行下标均为 \`i - 1\`，分别对应上一行的左侧与当前列位置，严格遵循杨辉三角内部数值的递推定义。
- **B \`a[i][j] = a[i][j - 1] + a[i - 1][j];\`**：❌ 错误。第一项 \`a[i][j - 1]\` 位于当前行（第 \`i\` 行），这是棋盘网格路径计数（如从左格和上格走来）的递推式，而不是杨辉三角的上一行两数之和。
- **C \`a[i][j] = a[i - 1][j] + a[i - 1][j];\`**：❌ 错误。等号右侧两项均为 \`a[i - 1][j]\`，等价于 \`2 * a[i - 1][j]\`，漏掉了上一行左侧的数 \`a[i - 1][j - 1]\`。
- **D \`a[i][j] = a[i - 1][j - 1] + a[i][j];\`**：❌ 错误。等号右侧出现了尚未计算完成的当前项 \`a[i][j]\`，逻辑上形成了自我引用的错误，且缺少上一行正上方的项 \`a[i - 1][j]\`。

**易错提醒：**
- **混淆行下标与来源**：杨辉三角中新产生的值只依赖于**上一行**的数值，因此右侧两项的行下标必然都是 \`i - 1\`，若出现行下标为 \`i\` 则代表混淆了网格路径问题。
- **数组下标越界与边界初始化**：本题下标从 1 开始，每行首尾先写 \`a[i][1] = 1\` 与 \`a[i][i] = 1\`，中间才用递推式，避免 \`j - 1\` 越界。

**知识延伸：**
杨辉三角与组合数存在直接对应关系：第 \`n\` 行第 \`m\` 项（从 0 开始计数）的值等于组合数 \`C(n, m)\`。本题中的递推关系实际上就是组合恒等式：\`C(n, m) = C(n - 1, m - 1) + C(n - 1, m)\`。在算法竞赛与高精度计算中，常用该公式进行动态规划递推来预处理组合数，以避免计算阶乘时造成整数溢出。`,
            tags: [
                "C++综合",
            ],
      "code": "#include <iostream>\nusing namespace std;\n#define N 35\nint a[N][N];\nint main() {\n    int n;\n    cin >> n;\n    for (int i = 1; i <= n; i++)\n        for (int j = 1; j <= i; j++) {\n            if (j == 1 || j == i)\n                a[i][j] = 1;\n            else\n                ________ // 在此处填入选项\n        }\n    for (int i = 1; i <= n; i++) {\n        for (int j = 1; j <= i; j++)\n            cout << a[i][j];\n        cout << endl;\n    }\n    return 0;\n}",
      "reviewedBy": "AI · DeepSeek V4.1 Flash 初核 / GLM 5.3 Flash 独立复核",
      "reviewedAt": "2026-11-07",
      "reviewedFields": ["question","code","reviewedBy","reviewedAt"],
        },
        {
            id: 10,
            type: "single",
            question: "下面最小生成树的 Kruskal 算法程序中，横线处应该填入的是（ ）。\n\n```cpp\n#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nstruct Edge {\n    int u, v, weight;\n    bool operator <(const Edge & other) const {\n        return weight < other.weight;\n    }\n};\nint findParent(int vertex, vector<int> & parent) {\n    if (parent[vertex] == -1)\n        return vertex;\n    return parent[vertex] = findParent(parent[vertex], parent);\n}\nint main() {\n    int n, m;\n    cin >> n >> m; // n: 顶点数, m: 边数\n    vector<Edge> edges(m);\n    vector<int> parent(n, -1);\n    int totalWeight = 0;\n    for (int i = 0; i < m; i++)\n        cin >> edges[i].u >> edges[i].v >> edges[i].weight;\n    sort(edges.begin(), edges.end());\n\n    for (const auto & edge : edges) {\n        int uParent = findParent(edge.u, parent);\n        int vParent = findParent(edge.v, parent);\n        if (__________) { // 在此处填入选项\n            parent[uParent] = vParent;\n            totalWeight += edge.weight;\n        }\n    }\n}\n```",
            options: [
                "uParent == vParent",
                "uParent >= vParent",
                "uParent != vParent",
                "uParent <= vParent",
            ],
            answer: 2,
            score: 2,
            explanation: `**答案：C（uParent != vParent）**

**核心解析：**
Kruskal 算法是求解无向连通网最小生成树的经典贪心算法，其核心流程如下：
1. **边权排序**：将图中的所有边按权值从小到大进行升序排序。
2. **贪心选边与防环判定**：从权值最小的边开始依次遍历每条边 \`(u, v)\`。为了保证最终选出的边构成一棵无环的树，只有当顶点 \`u\` 与顶点 \`v\` 处于不同的连通分量时，该边才能被选入最小生成树；若两点已经在同一个连通分量中，则加入该边必然会导致图中出现环（回路），必须舍弃。
3. **并查集维护连通性**：算法中通常利用并查集（Disjoint Set Union）来动态维护各个连通分量。通过 \`find\` 函数分别求得顶点 \`u\` 和 \`v\` 所在集合的根节点（代表元）\`uParent\` 与 \`vParent\`：
   - 若 \`uParent == vParent\`，说明两端点已在同一集合内，处于连通状态，加入该边会成环；
   - 若 \`uParent != vParent\`，说明两端点分属两个独立的集合，加入该边安全且不会成环，此时应当将这两个集合合并（如 \`parent[uParent] = vParent;\`），并累加该边权值。

因此，代码中 \`if\` 分支用于执行合并操作和累加权值，横线处必须填入两点未连通的判断条件，即 \`uParent != vParent\`。

**选项逐项分析：**
- **A \`uParent == vParent\`**：❌ 错误。该条件表示两个顶点的代表元相同，即两点已经属于同一连通分量。如果在此条件下执行加边与合并，会连入冗余边从而破坏树的无环结构。
- **B \`uParent >= vParent\`**：❌ 错误。并查集中根节点的数值仅代表顶点的编号索引，其大小先后顺序没有任何图论意义，大于等于号无法作为连通性的判定依据。
- **C \`uParent != vParent\`**：✅ 正确。该条件准确表达了两顶点属于不同的集合，连接该边不会形成环，符合 Kruskal 算法合并两个连通分量的条件。
- **D \`uParent <= vParent\`**：❌ 错误。同选项 B，并查集利用等价关系维护集合连通性，大小比较关系与两点是否同属一个集合完全无关。

**易错提醒：**
- **混淆防环条件与成环条件**：做题时切记并查集加边操作的逻辑是“不连通才连通”，必须是根节点不等时才执行合并代码。
- **误将编号大小当成逻辑条件**：并查集中的节点编号只是标识符，切勿套用 \`>=\`、\`<=\` 等数值偏序判断。

**知识延伸：**
- Kruskal 算法的时间瓶颈通常在于对 \`E\` 条边的排序，复杂度为 \`O(E log E)\`。配合路径压缩的并查集，查询与合并的单次操作时间复杂度近乎常数 \`O(α(V))\`，因此该算法在处理稀疏图时效率极高。`,
            tags: [
                "最小生成树",
            ],
      "reviewedBy": "AI · DeepSeek V4.1 Flash 初核 / GLM 5.3 Flash 独立复核",
      "reviewedAt": "2026-11-07",
      "sourcePage": 4,
      "reviewedFields": ["question","reviewedBy","reviewedAt","sourcePage"],
        },
        {
            id: 11,
            type: "single",
            question: "下面 Prim 算法程序中，横线处应该填入的是（ ）。\n\n```cpp\n#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint prim(vector<vector<int>> & graph, int n) {\n    vector<int> key(n, INT_MAX);\n    vector<int> parent(n, -1);\n    key[0] = 0;\n    for (int i = 0; i < n; i++) {\n        int u = min_element(key.begin(), key.end()) - key.begin();\n        if (key[u] == INT_MAX)\n            break;\n        for (int v = 0; v < n; v++) {\n            if (__________) { // 在此处填入选项\n                key[v] = graph[u][v];\n                parent[v] = u;\n            }\n        }\n    }\n    int sum = 0;\n    for (int i = 0; i < n; i++) {\n        if (parent[i] != -1) {\n            cout << \"Edge: \" << parent[i] << \" - \" << i << \" Weight: \" << key[i] << endl;\n            sum += key[i];\n        }\n    }\n    return sum;\n}\nint main() {\n    int n, m;\n    cin >> n >> m;\n    vector<vector<int>> graph(n, vector<int>(n, 0));\n    for (int i = 0; i < m; i++) {\n        int u, v, w;\n        cin >> u >> v >> w;\n        graph[u][v] = w;\n        graph[v][u] = w;\n    }\n    int result = prim(graph, n);\n    cout << \"Total weight of the minimum spanning tree: \" << result << endl;\n    return 0;\n}\n```",
            options: [
                "graph[u][v] >= 0 && key[v] > graph[u][v]",
                "graph[u][v] <= 0 && key[v] > graph[u][v]",
                "graph[u][v] == 0 && key[v] > graph[u][v]",
                "graph[u][v] != 0 && key[v] > graph[u][v]",
            ],
            answer: 3,
            score: 2,
            explanation: `**答案：D（\`graph[u][v] != 0 && key[v] > graph[u][v]\`）**

**核心解析：**
邻接矩阵版 Prim 把点 \`u\` 加入生成树后，用 \`u\` 松弛其他点 \`v\`，两个条件缺一不可：
1. \`graph[u][v] != 0\`：本题用 0 表示无边，不等于 0 才是一条真实边；
2. \`key[v] > graph[u][v]\`：\`key[v]\` 是 \`v\` 连到当前生成树的最小边权，新边更小才更新。
因此横线填 \`graph[u][v] != 0 && key[v] > graph[u][v]\`。

**选项逐项分析：**
- **A \`graph[u][v] >= 0 && key[v] > graph[u][v]\`**：❌ \`>= 0\` 把无边的 0 也当成边，会错误松弛。
- **B \`graph[u][v] <= 0 && key[v] > graph[u][v]\`**：❌ \`<= 0\` 排除了正权边，又放过权值为 0 的无边。
- **C \`graph[u][v] == 0 && key[v] > graph[u][v]\`**：❌ \`== 0\` 表示没有边，不能用来更新距离。
- **D \`graph[u][v] != 0 && key[v] > graph[u][v]\`**：✅ 有边且边权更小，符合 Prim 松弛。

**易错提醒：**
- 题干前段混入了 Kruskal 的并查集代码，选项里的 \`graph\` 和 \`key\` 才对应 Prim。
- 若无边用 \`INF\` 而不是 0，条件应改成 \`graph[u][v] != INF\`。`,
            tags: [
                "最小生成树",
            ],
      "reviewedBy": "AI · DeepSeek V4.1 Flash 初核 / GLM 5.3 Flash 独立复核",
      "reviewedAt": "2026-11-07",
      "sourcePage": 4,
      "reviewedFields": ["question","reviewedBy","reviewedAt","sourcePage"],
        },
        {
            id: 12,
            type: "single",
            question: "下列 Dijkstra 算法中，横线处应该填入的是（ ）。\n\n```cpp\n#include <iostream>\nusing namespace std;\n#define N 100\nint n, e, s;\nconst int inf = 0x7fffff;\nint dis[N + 1];\nint cheak[N + 1];\nint graph[N + 1][N + 1];\nint main() {\n    for (int i = 1; i <= N; i++)\n        dis[i] = inf;\n    cin >> n >> e;\n    for (int i = 1; i <= e; i++) {\n        int a, b, c;\n        cin >> a >> b >> c;\n        graph[a][b] = c;\n    }\n    cin >> s;\n    dis[s] = 0;\n    for (int i = 1; i <= n; i++) {\n        int minn = inf, minx;\n        for (int j = 1; j <= n; j++) {\n            if (__________) { // 在此处填入选项\n                minn = dis[j];\n                minx = j;\n            }\n        }\n        cheak[minx] = 1;\n        for (int j = 1; j <= n; j++) {\n            if (graph[minx][j] > 0) {\n                if (minn + graph[minx][j] < dis[j]) {\n                    dis[j] = minn + graph[minx][j];\n                }\n            }\n        }\n    }\n}\n```",
            options: [
                "dis[j] > minn && cheak[j] == 0",
                "dis[j] < minn && cheak[j] == 0",
                "dis[j] >= minn && cheak[j] == 0",
                "dis[j] < minn && cheak[j] != 0",
            ],
            answer: 1,
            score: 2,
            explanation: `**答案：B（dis[j] < minn && cheak[j] == 0）**

**核心解析：**
朴素 Dijkstra 每一轮都在尚未确定最短路的点里，选出当前距离最小的点。\`minn\` 先设成极大值，再扫描顶点 \`j\`：
- \`cheak[j] == 0\`：这条最短路还没确定；
- \`dis[j] < minn\`：比手头记录的最小值更小，于是改写 \`minn\` 和 \`minx\`。
所以横线填 \`dis[j] < minn && cheak[j] == 0\`。选出 \`minx\` 后令 \`cheak[minx] = 1\`，再用它松弛邻接点。

**选项逐项分析：**
- **A \`dis[j] > minn && cheak[j] == 0\`**：❌ 大于号会去找最远点，和从近到远扩展相反。
- **B \`dis[j] < minn && cheak[j] == 0\`**：✅ 只在未确定的点中保留严格更小的距离。
- **C \`dis[j] >= minn && cheak[j] == 0\`**：❌ \`minn\` 初值为极大值时，更小的 \`dis[j]\` 不满足 \`>=\`，选不出最小值。
- **D \`dis[j] < minn && cheak[j] != 0\`**：❌ \`cheak[j] != 0\` 选中的是已经确定的点，剩下的点不会被处理。

**易错提醒：**
- \`cheak\` 为 0 表示未确定，选点必须带 \`cheak[j] == 0\`。
- 选点比较的是 \`dis[j]\` 与 \`minn\`；松弛比较的是 \`dis[v]\` 与 \`dis[u] + graph[u][v]\`。`,
            tags: [
                "最短路",
            ],
      "reviewedBy": "AI · DeepSeek V4.1 Flash 初核 / GLM 5.3 Flash 独立复核",
      "reviewedAt": "2026-11-07",
      "sourcePage": 5,
      "reviewedFields": ["question","reviewedBy","reviewedAt","sourcePage"],
        },
        {
            id: 13,
            type: "single",
            question: "下面 Floyd 算法中，横线处应该填入的是（ ）。\n\n```cpp\n#include <iostream>\nusing namespace std;\n\n#define N 21\n#define INF 99999999\nint map[N][N];\nint main() {\n    int n, m, t1, t2, t3;\n    cin >> n >> m;\n    for (int i = 1; i <= n; i++) {\n        for (int j = 1; j <= n; j++) {\n            if (i == j)\n                map[i][j] = 0;\n            else\n                map[i][j] = INF;\n        }\n    }\n    for (int i = 1; i <= m; i++) {\n        cin >> t1 >> t2 >> t3;\n        map[t1][t2] = t3;\n    }\n    for (int k = 1; k <= n; k++)\n        for (int i = 1; i <= n; i++)\n            for (int j = 1; j <= n; j++)\n                if (__________) // 在此处填入选项\n                    map[i][j] = map[i][k] + map[k][j];\n    for (int i = 1; i <= n; i++) {\n        for (int j = 1; j <= n; j++) {\n            cout.width(4);\n            cout << map[i][j];\n        }\n        cout << endl;\n    }\n}\n```",
            options: [
                "map[i][j] < map[i][k]+map[k][j]",
                "map[i][j] > map[i][k]+map[k][j]",
                "map[i][j] > map[i][k]-map[k][j]",
                "map[i][j] < map[i][k]-map[k][j]",
            ],
            answer: 1,
            score: 2,
            explanation: `**答案：B（map[i][j] > map[i][k]+map[k][j]）**

**核心解析：**
Floyd 算法（弗洛伊德算法）是一种基于动态规划思想求解**全源最短路径**的经典图论算法，能够计算出图中任意两点之间的最短距离。

其核心思想是「松弛操作」（Relaxation）：依次尝试将图中的每一个顶点 \`k\` 作为中转点。当考虑从起点 \`i\` 到终点 \`j\` 时，比较「当前已知的 \`i\` 到 \`j\` 的最短距离 \`map[i][j]\`」与「经过中转点 \`k\` 的新路径距离 \`map[i][k] + map[k][j]\`」：
- 状态转移方程为：\`map[i][j] = min(map[i][j], map[i][k] + map[k][j])\`。
- 若用 \`if\` 条件语句表达，只有在经过中转点 \`k\` 的路径比当前记录的距离更短时才进行更新，即满足 \`map[i][j] > map[i][k] + map[k][j]\` 时，执行 \`map[i][j] = map[i][k] + map[k][j]\`。

因此横线处应填入 \`map[i][j] > map[i][k]+map[k][j]\`。

**选项逐项分析：**
- **A \`map[i][j] < map[i][k]+map[k][j]\`**：❌ 不等号方向错误。该条件表示当前已知距离比经过中转点 \`k\` 的路径还要短，此时无需更新；若填入小于号，会把更长的路径甚至无穷大（INF）赋值给 \`map[i][j]\`，无法得到最短路径。
- **B \`map[i][j] > map[i][k]+map[k][j]\`**：✅ 正确。满足松弛条件，当经由中转点 \`k\` 的路径比直达或之前的路径更短时，更新当前最优值。
- **C \`map[i][j] > map[i][k]-map[k][j]\`**：❌ 运算符错误。从 \`i\` 经过 \`k\` 到达 \`j\` 的路径总长度是两段距离之和（\`+\`），而不是两者之差（\`-\`），减法在最短路问题中没有物理意义。
- **D \`map[i][j] < map[i][k]-map[k][j]\`**：❌ 不等号方向与运算符均错误。既误用了减号，又写反了比较关系。

**易错提醒：**
- **中转点循环必须在最外层**：Floyd 算法的三重循环结构中，最外层必须枚举中转点 \`k\`，内两层分别枚举起点 \`i\` 和终点 \`j\`。若将 \`k\` 放在最内层，会破坏动态规划的阶段推进与无后效性，导致漏掉部分更优路径。
- **防止加法溢出**：在实际编写代码时，如果两点之间没有连边通常初始化为无穷大（如 \`INF = 0x3f3f3f3f\`）。在执行 \`map[i][k] + map[k][j]\` 前，应确保两段距离都不是无穷大，避免由于数值相加造成整型溢出产生负数。

**知识延伸：**
Floyd 是三重循环，时间约 \`O(n*n*n)\`。可以处理负权边，但不能有负权环；若某个 \`map[i][i] < 0\`，说明存在负权环。`,
            tags: [
                "STL容器",
            ],
      "reviewedBy": "AI · DeepSeek V4.1 Flash 初核 / GLM 5.3 Flash 独立复核",
      "reviewedAt": "2026-11-07",
      "sourcePage": 6,
      "reviewedFields": ["question","reviewedBy","reviewedAt","sourcePage"],
        },
        {
            id: 14,
            type: "single",
            question: `下面程序的 \`Merge_Sort\` 函数时间复杂度为（ ）。

\`\`\`cpp
void Merge(int a[], int left, int mid, int right) {
    int temp[right - left + 1];
    int i = left;
    int j = mid + 1;
    int k = 0;
    while (i <= mid && j <= right) {
        if (a[i] < a[j])
            temp[k++] = a[i++];
        else
            temp[k++] = a[j++];
    }
    while (i <= mid)
        temp[k++] = a[i++];
    while (j <= right)
        temp[k++] = a[j++];
    for (int m = left, n = 0; m <= right; m++, n++)
        a[m] = temp[n];
}

void Merge_Sort(int a[], int left, int right) {
    if (left == right)
        return;
    int mid = (left + right) / 2;
    Merge_Sort(a, left, mid);
    Merge_Sort(a, mid + 1, right);
    Merge(a, left, mid, right);
}
\`\`\``,
            options: [
                "O(n log n)",
                "O(n²)",
                "O(2ⁿ)",
                "O(log n)",
            ],
            answer: 0,
            score: 2,
            sourceVerified: true,
            sourcePage: 7,
            reviewedBy: '本站校订',
            reviewedAt: '2026-07-27',
            explanation: `**答案：A（O(n log n)）**

**解析：** \`Merge_Sort\` 每次把长度为 \`n\` 的区间分成两个约为
\`n/2\` 的子区间，递归排序后再调用 \`Merge\`。一次合并会顺序处理区间中的
\`n\` 个元素，因此递推式为：

\`T(n)=2T(n/2)+O(n)\`。

递归树共有 \`O(log n)\` 层，每一层所有合并处理的元素总数都是
\`O(n)\`，所以总时间复杂度是 \`O(n log n)\`。

- B 的 \`O(n²)\` 常见于两层完整嵌套扫描，不符合这里“二分后线性合并”的结构。
- C 的 \`O(2ⁿ)\` 常见于产生大量重复子问题的指数递归；这里两个子区间互不重叠。
- D 的 \`O(log n)\` 只计算了递归深度，漏掉了每层的合并工作。

**考点**：归并排序、递归树、时间复杂度。`,
            tags: [
                "复杂度分析",
            ],
        },
        {
            id: 15,
            type: "single",
            question: "下面 fibonacci 函数的时间复杂度为（ ）。\n\n```cpp\nint fibonacci(int n) {\n    if (n <= 1)\n        return n;\n    else\n        return fibonacci(n - 1) + fibonacci(n - 2);\n}\n```",
            options: ["O(1)","O(φⁿ)，其中 φ = (√5−1)/2","O(n)","O(n log n)"],
            answer: 1,
            score: 2,
            explanation: "**原卷答案：B，公式有印刷错误。** 两路递归让运行时间满足 $T(n)=T(n-1)+T(n-2)+\\Theta(1)$，因此为 $\\Theta(\\varphi^n)$，其中 $\\varphi=(1+\\sqrt5)/2>1$。B 印成 $(\\sqrt5-1)/2<1$，无法描述增长。A、C、D 给出的常数、线性和线性对数上界也都不适用。",
            tags: [
                "复杂度分析",
            ],
            "reviewedBy": "AI · Codex 原卷争议复核",
            "reviewedAt": "2026-11-29",
            "sourcePage": 8,
            "reviewedFields": ["question","options","explanation","reviewedBy","reviewedAt","sourcePage","sourceIntegrity","examScoring","defectKind","integrityNote"],
            "sourceIntegrity": "official-source-defect",
            "examScoring": "excluded",
            "defectKind": "answer-key-conflict",
            "integrityNote": "原卷选 B，但指数底数印反。四项按原文都不能给出正确的上界。",
        },
        {
            id: 16,
            type: "judge",
            question: `表达式'3' & 1的结果为'1'。`,
            options: [
                "正确",
                "错误",
            ],
            answer: 1,            score: 2,
            explanation: `**答案：错误**

解析：'3' 是字符常量，其 ASCII 码为 51（二进制 00110011）。表达式 \`'3' & 1\` 中 '3' 先整型提升为 int 51，与 1 按位与：51 & 1 = 1（最低位为 1）。结果是 int 类型的数值 1，而字符 '1' 的 ASCII 码是 49。数值 1 ≠ 49，且结果的位模式（00000001）也不是字符 '1' 的位模式（00110001）。因此结果并不是 '1'。

**考点**：字符常量的整型值、按位与运算、字符 '1' 与整数 1 的区别。`,
            tags: [
                "C++综合",
            ],
        },
        {
            id: 17,
            type: "judge",
            question: `在 C++ 语言中，变量定义必须在某一个函数定义之内。`,
            options: [
                "正确",
                "错误",
            ],
            answer: 1,            score: 2,
            explanation: `**答案：错误**

**判定依据：**
在 C++ 语言中，变量既可以定义在函数体内，也可以定义在所有函数体之外。定义在所有函数之外的变量称为**全局变量**（Global Variable）或命名空间作用域变量。全局变量的作用域贯穿整个文件（或命名空间），生命周期从程序启动一直持续到程序结束，并在 \`main()\` 函数执行之前完成默认初始化。因此，变量定义“必须在某一个函数定义之内”的说法违背了 C++ 语法规则。

**选项分析：**
- **A 正确**：❌ 题干断定变量“必须”位于函数定义内，完全排除了全局变量与命名空间变量的存在，与语言规范不符。
- **B 错误**：✅ 只有局部变量（包括函数形参和块内变量）才定义在函数内部；全局变量、文件作用域变量以及类的静态数据成员均可在任意函数之外定义，故题干说法错误。

**易错提醒：**
- 初学者常在 \`main()\` 函数内部编写代码，容易形成“所有代码与变量都必须写在函数里”的误解。实际上，写在 \`#include\` 下方、所有函数外部的变量定义都是合法的全局变量。
- 注意区分“局部变量”与“全局变量”：局部变量在进入函数或代码块时创建、离开时销毁；全局变量随程序启动而分配，随程序终止而释放。

**知识延伸：**
虽然 C++ 语法允许在函数外部定义全局变量，但在工程实践与竞赛编程中，应尽量减少非必要的全局变量，避免命名污染与意外的数据修改；必要时可配合 \`static\` 关键字限制其仅在当前文件内可见，或使用 \`namespace\` 进行命名空间隔离。`,
            tags: [
                "C++综合",
            ],
        },
        {
            id: 18,
            type: "judge",
            question: `冒泡排序一般是不稳定的。`,
            options: [
                "正确",
                "错误",
            ],
            answer: 1,            score: 2,
            explanation: `**答案：错误**

**判定依据：**
冒泡排序在标准实现下是经典的**稳定**排序算法。题干中“冒泡排序一般是不稳定的”这一说法与事实完全相反。

1. **稳定性的定义**：在待排序序列中，若存在数值相同的元素，经过排序后它们之间的**先后相对次序依然保持不变**，该算法即为稳定排序；若相对次序可能被改变，则为不稳定排序。
2. **冒泡排序的交换机制**：标准冒泡排序从前往后比较相邻元素 \`a[j]\` 与 \`a[j+1]\`，仅当满足严格大于条件（即 \`a[j] > a[j+1]\`）时才会执行交换；当两数相等（\`a[j] == a[j+1]\`）时不会交换位置。由于相同大小的元素之间绝不发生越过彼此的交换，原本排在前面的元素在排序后依然位于前面，因此冒泡排序天然具备稳定性。

**选项分析：**
- **A 正确**：❌ 题干描述与算法特性相反，冒泡排序本身属于稳定排序，因此该判断不成立。
- **B 错误**：✅ 题干断言错误，符合题意。

**易错提醒：**
- 常见的**稳定排序**：冒泡排序、插入排序、归并排序、基数排序。
- 常见的**不稳定排序**：选择排序、快速排序（常规实现）、堆排序、希尔排序。
- 只有人为在代码中将交换条件写成 \`a[j] >= a[j+1]\` 等非规范写法时才会破坏稳定性，但这属于错误实现，不能代表算法本身的稳定性分类。`,
            tags: [
                "排列组合",
            ],
        },
        {
            id: 19,
            type: "judge",
            question: `二叉排序树的查找操作的平均时间复杂度，正比于树的高度。`,
            options: [
                "正确",
                "错误",
            ],
            answer: 0,
            score: 2,
            explanation: `**答案：正确**

**判定依据：**
二叉排序树（BST）的查找过程是从根节点出发，依次将目标值与当前节点进行比较：
1. 若目标值等于当前节点，查找成功；
2. 若目标值小于当前节点，进入左子树继续查找；
3. 若目标值大于当前节点，进入右子树继续查找。

每次比较后若还要继续，就会向下深入一层，比较次数由该节点的深度决定，与树的高度同阶。

综合整棵树来看：
- 查找成功时，比较次数取决于该节点的深度；
- 查找失败时，比较次数取决于从根走到空指针所经过的层数，而不是只看叶子深度。

平均情况与最坏情况都由树的形态决定，时间复杂度是 \`O(h)\`（\`h\` 为树高）。因此查找的平均时间复杂度正比于树的高度。

**选项逐项分析：**
- **A 正确**：✅ 描述无误。BST 查找每深入一层耗费常数时间 \`O(1)\`，平均查找路径长度直接与树高 \`h\` 紧密相关，平均时间复杂度正比于树高。
- **B 错误**：❌ 题干陈述准确，故该项不符。

**易错提醒：**
- 容易误认为「BST 查找时间复杂度一定是 \`O(log n)\`」。普通二叉排序树如果没有自平衡机制（如 AVL 树、红黑树），当依次插入有序数据时，树会退化成一条单支链表，此时树的高度 \`h = n\`，平均与最坏时间复杂度都会退化为 \`O(n)\`。因此，用树高 \`h\` 表述（\`O(h)\`）才是最准确、普适的结论。`,
            tags: [
                "排列组合",
            ],
        },
        {
            id: 20,
            type: "judge",
            question: `使用math.h或cmath头文件中的余弦函数，表达式cos(60)的结果类型为double、值约为0.5。`,
            options: [
                "正确",
                "错误",
            ],
            answer: 1,            score: 2,
            explanation: `**答案：错误**

解析：C/C++ 的 \`cos\` 函数参数为弧度而非角度。\`cos(60)\` 表示 cos(60 弧度)，60 rad 对 2π 取模后约 3.45 rad，cos(3.45) ≈ −0.95，并非 0.5。只有 cos(π/3)（即 60°）才约为 0.5。结果类型确为 double，但数值不是 0.5。

**考点**：cos 使用弧度制、角度与弧度的区别。`,
            tags: [
                "面向对象",
            ],
        },
        {
            id: 21,
            type: "judge",
            question: `你有三种硬币，分别面值 2 元、 5 元和 7 元，每种硬币都有足够多。买一本书需要 27 元，则最少可以用 5 个硬币 组合起来正好付清，且不需要对方找钱。`,
            options: [
                "正确",
                "错误",
            ],
            answer: 0,
            score: 2,
            explanation: `**答案：正确**

解析：用 2、5、7 元硬币凑 27 元，求最少枚数。尽量用 7 元：7×1 + 5×4 = 7 + 20 = 27，共 5 枚。能否 4 枚？4 枚最大 7×4 = 28，但组合不出 27（7×3+5=26、7×2+5×2+2×2=28、7×2+5+5+2×? 等均不行），故最少确为 5 枚。

**考点**：硬币凑整的最少枚数（贪心/枚举验证）。`,
            tags: [
                "排列组合",
            ],
        },
        {
            id: 22,
            verificationNote: `AI-Codex 对照CCF原卷镜像 https://raw.githubusercontent.com/Dora321/gesp-official-pdfs/main/pdfs/2024%E5%B9%B49%E6%9C%88-C%2B%2B8%E7%BA%A7.pdf 第8页文本及渲染图核对。`,
            sourceUrl: `https://raw.githubusercontent.com/Dora321/gesp-official-pdfs/main/pdfs/2024%E5%B9%B49%E6%9C%88-C%2B%2B8%E7%BA%A7.pdf`,
            sourcePage: 8,
            sourcePages: [8],
            reviewedAt: `2026-11-06`,
            reviewedBy: `AI-Codex`,
            sourceVerified: true,
            type: "judge",
            question: `现有n个完全相同的元素，要将其分为k组，允许每组可以有0个元素，则一共有 C(n-1,k-1) 种分组方案。`,
            options: [
                "正确",
                "错误",
            ],
            answer: 1,            score: 2,
            explanation: `答案为错误。

按原卷将k组视作可区分的组，允许空组时，计数非负整数解x₁+…+xₖ=n，隔板法得到C(n+k-1,k-1)。若要求每组至少一个，才得到C(n-1,k-1)。

例如n=2、k=2，允许空组时有(0,2)、(1,1)、(2,0)三种，原式仅为C(1,1)=1。允许0会改变隔板放置方式。`,
            tags: [
                "C++综合",
            ],
        },
        {
            id: 23,
            type: "judge",
            question: `已知int类型的变量a和b中分别存储着一个直角三角形的两条直角边的长度，则该三角形的面积可以通 过表达式a / 2.0 * b求得。`,
            options: [
                "正确",
                "错误",
            ],
            answer: 0,
            score: 2,
            explanation: `**答案：正确**

解析：a、b 为直角边，面积 = a×b/2。表达式 \`a / 2.0 * b\` 中 2.0 为 double，a 先被提升为 double 做浮点除法，再乘 b（也提升为 double），结果即 (a×b)/2.0，数值正确；即使 a 为奇数（如 3），3/2.0 = 1.5，×4 = 6.0，无误。

**考点**：整数与浮点混合运算、三角形面积公式。`,
            tags: [
                "面向对象",
            ],
        },
        {
            id: 24,
            verificationNote: `AI-Codex 对照CCF原卷镜像 https://raw.githubusercontent.com/Dora321/gesp-official-pdfs/main/pdfs/2024%E5%B9%B49%E6%9C%88-C%2B%2B8%E7%BA%A7.pdf 第8页文本及渲染图核对。`,
            sourceUrl: `https://raw.githubusercontent.com/Dora321/gesp-official-pdfs/main/pdfs/2024%E5%B9%B49%E6%9C%88-C%2B%2B8%E7%BA%A7.pdf`,
            sourcePage: 8,
            sourcePages: [8],
            reviewedAt: "2026-11-07",
            reviewedBy: "AI · DeepSeek V4.1 Flash 初核 / GLM 5.3 Flash 独立复核",
            sourceVerified: true,
            type: "judge",
            question: `已知等差数列的通项公式 aₙ=a₁+(n-1)·d，则前n项和的求和公式为 Sₙ=n·(a₁+aₙ)/2。使用这一公式计算Sₙ的时间复杂度是 O(1)。`,
            options: [
                "正确",
                "错误",
            ],
            answer: 0,
            score: 2,
            explanation: "**答案：正确**\n\n**解析：**\n等差数列前 n 项和可由闭式 Sₙ=n(a₁+aₙ)/2 直接计算，只需常数次算术运算，时间复杂度 O(1)。题干正确。\n\n**考点：** 闭式公式的复杂度。",
            tags: [
                "复杂度分析",
            ],
      "reviewedFields": ["explanation","reviewedBy","reviewedAt"],
        },
        {
            id: 25,
            type: "judge",
            question: `诚实国公民只说实话，说谎国公民只说谎话。你来到一处分岔口，一条通往诚实国，一条通往说谎国，但不知是哪一条通往哪里。正在为难之际，走来两位路人，他们都自称是诚实国公民，都说对方是说谎国公民。你想去说谎国，可以这样问其中一位路人：“我要去说谎国，如果我去问另一个路人，他会指向哪一条路？”`,
            options: [
                "正确",
                "错误",
            ],
            answer: 0,
            score: 2,
            sourceVerified: true,
            sourcePage: 8,
            reviewedBy: '本站校订',
            reviewedAt: '2026-07-26',
            explanation: `**答案：正确**

解析：两人中一诚实一说谎。无论问到谁，关于“另一个人会指向哪条路”的回答都会指向诚实国：诚实者会如实转述说谎者的错误指向，说谎者则会对诚实者的正确指向说谎。因此走回答所指方向的相反方向即可到达说谎国，题干方法正确。

**考点**：诚实者/说谎者逻辑谜题（双重否定取反）。`,
            tags: [
                "C++综合",
            ],
        }
    ]
};
