// 2024年12月 GESP C++ 五级真题

const programmingQuestions = [
    {
      id: 26,
      type: 'programming',
      timeLimit: '1.0 s',
      memoryLimit: "512 MB",
      samples: [
        { input: `128`, output: `3` }
      ],
      question: "# [GESP202412 五级] 奇妙数字\n\n## 题目描述\n\n小杨认为一个数字 $x$ 是奇妙数字当且仅当 $x=p^a$，其中 $p$ 为任意质数且 $a$ 为正整数。例如，$8=2^3$，所以 $8$ 是奇妙的，而 $6$ 不是。\n\n对于一个正整数 $n$，小杨想要构建一个包含 $m$ 个奇妙数字的集合 $\\{x_1,x_2,\\cdots,x_m\\}$，使其满足以下条件：\n- 集合中不包含相同的数字。\n- $x_1\\times x_2\\times \\cdots\\times x_m$ 是 $n$ 的因子（即 $x_1,x_2,\\cdots,x_m$ 这 $m$ 个数字的乘积是 $n$ 的因子）。\n\n小杨希望集合包含的奇妙数字尽可能多，请你帮他计算出满足条件的集合最多包含多少个奇妙数字。\n\n## 输入格式\n\n第一行包含一个正整数 $n$，含义如题面所示。\n\n## 输出格式\n\n输出一个正整数，代表满足条件的集合最多包含的奇妙数字个数。\n\n## 数据范围\n\n对于 20% 的测试点，保证 $n \\le 10$；对于另外 20% 的测试点，保证 $n \\le 1000$；对于所有测试点，保证 $2 \\le n \\le 10^{12}$。",
      score: 25,
      explanation: `**解析：**

**1. 理解题意与数学模型**
- **奇妙数字的特征**：题目规定奇妙数字必须形如 \`p^a\`，其中 \`p\` 为质数，\`a\` 为正整数（如 \`2^1=2\`、\`2^3=8\`、\`3^2=9\` 等）。
- **因数与质因数分解**：将正整数 \`n\` 进行质因数分解，可表示为 \`n = (p1^e1) * (p2^e2) * ... * (pk^ek)\`。因为所选奇妙数字的乘积必须是 \`n\` 的因数，所以选出的每个奇妙数字的底数 \`p\` 只能是 \`n\` 的质因数之一，且同一质因数 \`p\` 的所有指数之和不能超过该质因数在 \`n\` 中的总指数 \`e\`。
- **独立性原则**：底数不同的奇妙数字显然互不相同（例如 \`2^a\` 绝不可能等于 \`3^b\`）。因此，每个质因子能贡献多少个不同的奇妙数字，彼此完全独立，互不影响。总的最大数量就是每个质因数所能贡献的最大数量之和。

**2. 贪心策略与最优分配**
对于某一个质因数 \`p\`，假设它在 \`n\` 中的最高次幂为 \`e\`：
- 我们需要选出若干个互不相同的指数 \`a1, a2, ..., am\`，满足 \`a1 + a2 + ... + am <= e\`。
- 要让选出的个数 \`m\` 尽可能多，每个指数应该尽可能小。最理想、最省指数的选法是从最小正整数开始连续选取：\`1, 2, 3, ..., m\`。
- 只要满足 \`1 + 2 + ... + m <= e\`，我们就能选出 \`m\` 个奇妙数字。即使和小于 \`e\`，多余的指数可以任意加到已有的某个数上（使其指数更大且不重复），或者干脆弃用（因为乘积只需是因数，指数总和小于等于 \`e\` 均合法）。
- 综上，对于指数 \`e\`，只需贪心地从 \`k = 1\` 开始依次扣除，直到剩余指数不足以构成下一个更大的整数，累计扣除的次数即为该质因子最多能提供的奇妙数字个数。

**3. 完整算法步骤**
1. **输入与变量定义**：读取正整数 \`n\`，用 \`long long\` 类型存储以防数据溢出；定义答案累加器 \`total = 0\`。
2. **试除法分解质因数**：
   - 枚举潜在质因子 \`i\`，从 \`2\` 开始遍历，循环条件为 \`i * i <= n\`。
   - 若 \`n % i == 0\`，说明 \`i\` 是 \`n\` 的一个质因子。
   - 用内部 \`while\` 循环统计质因子 \`i\` 的出现次数（即指数 \`e\`），每除以一次 \`i\` 就让 \`e++\`，同时 \`n /= i\`。
3. **贪心计算当前质因子的贡献**：
   - 初始化当前项数 \`k = 1\`，计数器 \`count = 0\`。
   - 当 \`e >= k\` 时，执行 \`e -= k\`，随后 \`k++\`，\`count++\`。
   - 将 \`count\` 累加到 \`total\` 中。
4. **处理剩余的大质数**：
   - 循环结束后，若 \`n > 1\`，说明 \`n\` 剩余部分是一个大于初始设定的单一质数（其指数为 \`1\`）。
   - 指数 \`1\` 恰好满足 \`1 <= 1\`，能贡献 \`1\` 个奇妙数字，因此执行 \`total += 1\`。
5. **输出结果**：输出最终统计的 \`total\`。

---

**样例走查：**

**样例：\`n = 128\`**

1. **质因数分解过程**：
   - 枚举 \`i = 2\`，满足 \`2 * 2 <= 128\`。
   - 发现 \`128 % 2 == 0\`，进入内层循环连续除以 \`2\`：
     - \`128 / 2 = 64\`（\`e = 1\`）
     - \`64 / 2 = 32\`（\`e = 2\`）
     - \`32 / 2 = 16\`（\`e = 3\`）
     - \`16 / 2 = 8\`（\`e = 4\`）
     - \`8 / 2 = 4\`（\`e = 5\`）
     - \`4 / 2 = 2\`（\`e = 6\`）
     - \`2 / 2 = 1\`（\`e = 7\`）
   - 统计得到质因子 \`2\` 的指数 \`e = 7\`，此时 \`n\` 变为 \`1\`。
2. **贪心分配指数**：
   - 初始 \`k = 1, count = 0, e = 7\`；
   - 第 1 轮：\`e >= 1\`，\`e\` 变为 \`6\`，\`k\` 变为 \`2\`，\`count = 1\`（选取 \`2^1\`）；
   - 第 2 轮：\`e >= 2\`，\`e\` 变为 \`4\`，\`k\` 变为 \`3\`，\`count = 2\`（选取 \`2^2\`）；
   - 第 3 轮：\`e >= 3\`，\`e\` 变为 \`1\`，\`k\` 变为 \`4\`，\`count = 3\`（选取 \`2^3\`）；
   - 第 4 轮：此时 \`e = 1 < 4\`，无法再选取新的更大整数，循环终止。
   - 质因子 \`2\` 贡献的奇妙数字数量为 \`3\`（可选集合为 \`{2^1, 2^2, 2^4}\`，其乘积为 \`2^7 = 128\`，互不相同且均为奇妙数字）。
   - \`total += 3\`，变为 \`3\`。
3. **收尾与输出**：
   - 循环条件 \`i * i <= n\`（此时 \`n = 1\`）不成立，退出循环。
   - 检查 \`n > 1\` 为假，不执行额外累加。
   - 最终输出结果：\`3\`。

---

**易错提醒：**
- **大于根号 n 的质因子遗漏**：试除法枚举到 \`i * i <= n\` 结束时，若最终 \`n > 1\`，说明原数包含一个大于 \`sqrt(n)\` 的质数，它的指数必然为 \`1\`，切勿忘记在循环外执行 \`total += 1\`。
- **变量类型与溢出**：输入的 \`n\` 范围通常较大，必须使用 \`long long\`；同时循环变量 \`i\` 也应设为 \`long long\`，防止在执行 \`i * i\` 时发生 32 位整型溢出导致死循环。
- **贪心终止条件**：奇妙数字乘积只需要是 \`n\` 的因子，不需要完全等于 \`n\`。因此多出来的指数无需凑齐，只要总和不超过 \`e\` 即可。`,
      tags: ["编程题", "数论", "质因数分解", "贪心"],
      template: "#include <iostream>\nusing namespace std;\n\nint main() {\n    long long n;\n    cin >> n;\n    // 在此编写代码\n    return 0;\n}",
      referenceCode: "#include <iostream>\n#include <vector>\nusing namespace std;\nint main() {\n    long long n; cin >> n;\n    int total = 0;\n    for (long long i = 2; i * i <= n; i++) {\n        if (n % i == 0) {\n            int e = 0;\n            while (n % i == 0) { e++; n /= i; }\n            // 将 e 分解为 1, 2, 3... 尽量多的项\n            int count = 0, k = 1;\n            while (e >= k) { e -= k; k++; count++; }\n            total += count;\n        }\n    }\n    if (n > 1) total += 1;\n    cout << total << endl;\n    return 0;\n}",
      answer: '',
      "reviewedBy": "AI · DeepSeek V4.1 Flash 初核 / GLM 5.3 Flash 独立复核",
      "reviewedAt": "2026-11-07",
      "sourcePage": 8,
      "reviewedFields": ["question","reviewedBy","reviewedAt","sourcePage","memoryLimit"],
    },
    {
      id: 27,
      type: 'programming',
      timeLimit: '1.0 s',
      memoryLimit: "512 MB",
      samples: [
        { input: `4 4
1 1
2 1
3 1
3 2`, output: `1` }
      ],
      question: "# [GESP202412 五级] 武器强化\n\n## 题目描述\n\n小杨有 $n$ 种武器和 $m$ 种强化材料。第 $i$ 种强化材料会适配第 $p_i$ 种武器，小杨可以花费 $c_i$ 金币将该材料对应的适配武器修改为任意武器。\n\n小杨最喜欢第 $1$ 种武器，因此他希望适配该武器的强化材料种类数**严格大于**其他的武器，请你帮小杨计算为了满足该条件最少需要花费多少金币。\n\n## 输入格式\n\n第一行包含两个正整数 $n,m$，含义如题面所示。\n\n之后 $m$ 行，每行包含两个正整数 $p_i,c_i$，代表第 $i$ 种强化材料的适配武器和修改花费。\n\n## 输出格式\n\n输出一个整数，代表能够使适配第 $1$ 种武器的强化材料种类数**严格大于**其他的武器最少需要花费的金币。\n\n## 数据范围\n\n对于 20% 的测试点，保证 $n=2$，$m \\le 1000$；对于另外 20% 的测试点，保证 $n \\le 1000$，$m=2$；对于所有测试点，保证 $1 \\le n,m \\le 1000$，$1 \\le p_i \\le n$，$1 \\le c_i \\le 10^9$。",
      score: 25,
      explanation: `**解析：**

**一、题目分析与核心转化**

题目要求修改若干强化材料的适配武器，使得适配 1 号武器的材料数量**严格大于**其他任意一种武器，并求出最小花费。

1. **修改策略**：由于目标是让 1 号武器的材料数严格最多，将任何其他武器的材料修改为 1 号武器永远是最优选择——这样不仅减少了竞争对手的材料数量，还直接增加了 1 号武器的材料数量。
2. **状态枚举（枚举上限法）**：如果直接贪心选择修改哪些材料，很难在“削弱对手”和“补强自身”之间平衡。但如果**枚举其他武器最终允许保留的材料数上限 \`cap\`**（范围为 \`0\` 到 \`m\`），问题就会变得非常清晰：
   - 任意武器 \`w\`（\`w >= 2\`）如果原本拥有的材料数超过了 \`cap\`，超出的部分**必须被强制修改为 1 号武器**。为了使花费最小，显然应该优先选择修改该武器中花费较小的材料。
   - 强制修改后，1 号武器此时拥有的材料总数设为 \`final1\`。因为 1 号武器的数量必须严格大于其他武器，所以 1 号武器最终的数量至少要达到 \`cap + 1\`。
   - 若此时 \`final1 <= cap\`，说明数量还不够，需要从所有武器剩余未被修改的材料中，从小到大贪心挑选出花费最小的材料补充给 1 号武器，直到总数达到 \`cap + 1\`。
   - 统计当前 \`cap\` 下的总花费，并在所有合法方案中取最小值。

---

**二、完整算法流程**

1. **输入与分组**：
   - 用一个计数器 \`cnt1\` 统计初始适配 1 号武器的材料数量。
   - 对于适配其他武器（\`2 <= w <= n\`）的材料，按武器编号分别存入数组 \`byWeapon[w]\` 中。
   - 对每种武器对应的材料花费数组进行从小到大排序，方便后续贪心选择。

2. **枚举上限 \`cap\`**：
   - 外层循环枚举 \`cap\` 从 \`0\` 到 \`m\`：
     - 初始化当前花费 \`cost = 0\`，强制转给 1 号武器的材料数量 \`moved = 0\`，并建立一个空列表 \`leftovers\` 收集未被强制修改的剩余材料。
     - 遍历武器 \`w\`（\`2 <= w <= n\`）：
       - 若该武器的材料总数 \`size > cap\`，则超出数量 \`excess = size - cap\`。将其中花费最小的前 \`excess\` 个材料计入 \`cost\`，同时 \`moved += excess\`；将剩余的花费较大的材料存入 \`leftovers\`。
       - 若未超过 \`cap\`，则将该武器的所有材料花费存入 \`leftovers\`。
     - 此时 1 号武器的材料数为 \`final1 = cnt1 + moved\`。
     - 若 \`final1 <= cap\`，计算缺口 \`extra = cap + 1 - final1\`：
       - 若剩余可用材料总数 \`leftovers.size() < extra\`，说明无论如何也无法达到要求，该 \`cap\` 无效，直接跳过。
       - 否则对 \`leftovers\` 从小到大排序，取前 \`extra\` 个最小花费累加到 \`cost\` 中。
     - 用当前的 \`cost\` 更新全局最小花费 \`best\`。

3. **输出答案**：
   - 枚举结束后，输出记录的最小花费 \`best\`。

---

**三、样例走查**

**样例输入：**
\`\`\`text
4 4
1 1
2 1
3 1
3 2
\`\`\`

**初始状态：**
- 武器 1：材料数 1 个（花费 1），\`cnt1 = 1\`。
- 武器 2：材料花费列表 \`[1]\`。
- 武器 3：材料花费列表 \`[1, 2]\`。
- 武器 4：材料数 0 个。

**枚举 \`cap\` 过程：**

1. **当 \`cap = 0\` 时**：
   - 其他武器最多保留 0 个材料。
   - 武器 2：超额 \`1 - 0 = 1\` 个，强制移走花费 \`1\`；
   - 武器 3：超额 \`2 - 0 = 2\` 个，强制移走花费 \`1\` 和 \`2\`；
   - 移走后 1 号武器拥有 \`1 + 3 = 4\` 个材料。此时 \`4 > 0\` 满足条件，花费为 \`1 + 1 + 2 = 4\`。

2. **当 \`cap = 1\` 时**：
   - 武器 2：材料数 1，未超额（保留花费 \`1\` 到 \`leftovers\`）。
   - 武器 3：超额 \`2 - 1 = 1\` 个，必须强制移走花费最小的 \`1\`，剩余的花费 \`2\` 放入 \`leftovers\`。
   - 强制移走 1 个材料后，1 号武器总数为 \`cnt1 + 1 = 2\`。
   - 此时 1 号武器拥有 2 个材料，严格大于 \`cap\`（\`2 > 1\`），不需要再从 \`leftovers\` 额外补充。
   - 本轮总花费为 \`1\`。

3. **当 \`cap = 2\` 时**：
   - 所有武器材料数均不超过 2，无需强制移走，\`moved = 0\`。
   - 此时 1 号武器材料数为 1，未达到 \`cap + 1 = 3\` 的要求，缺口 \`extra = 3 - 1 = 2\`。
   - \`leftovers\` 中包含 \`[1, 1, 2]\`，按花费从小到大选 2 个，额外花费 \`1 + 1 = 2\`。
   - 本轮总花费为 \`2\`。

4. **当 \`cap = 3\` 或更高时**：
   - 无法使 1 号武器数量达到 \`cap + 1\`，无解。

对比所有情况，最小花费为 \`cap = 1\` 时的 \`1\`，程序正确输出 \`1\`。

---

**易错提醒：**
- **严格大于的要求**：1 号武器的材料数必须**严格大于**其他武器，即当其他武器上限为 \`cap\` 时，1 号武器必须至少达到 \`cap + 1\`，不能是等于。
- **费用累加越界**：修改材料的花费可能较大，累计总花费必须使用 \`long long\` 类型，避免整型溢出。
- **剩余材料补充排序**：从 \`leftovers\` 中补足差额时，必须将所有武器剩下的材料统一汇总并按花费升序排序，切忌只从某一单项武器中盲目挑选。

---

**知识延伸：**
本题运用的思想是**枚举限制（或称枚举答案上界）结合贪心**。当约束条件互相牵扯难以直接求解时，通过枚举一个关键分界参数（如本题中的最大持有量 \`cap\`），将复杂的全局平衡问题拆解为固定的“超额惩罚”与“补齐差额”两步独立贪心，是算法竞赛中非常经典的处理技巧。`,
      tags: ["编程题", "模拟"],
      template: "#include <iostream>\nusing namespace std;\n\nint main() {\n    long long n;\n    cin >> n;\n    // 在此编写代码\n    return 0;\n}",
      referenceCode: "#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    int n, m;\n    cin >> n >> m;\n    vector<vector<long long>> byWeapon(n + 1);\n    int cnt1 = 0;\n    for (int i = 0; i < m; i++) {\n        int p;\n        long long cost;\n        cin >> p >> cost;\n        if (p == 1) cnt1++;\n        else byWeapon[p].push_back(cost);\n    }\n    for (auto &v : byWeapon) sort(v.begin(), v.end());\n    long long best = -1;\n    // 枚举其他武器允许的最大材料数 cap，超出的强制移给 1 号武器\n    for (int cap = 0; cap <= m; cap++) {\n        long long cost = 0;\n        int moved = 0;\n        vector<long long> leftovers;\n        for (int w = 2; w <= n; w++) {\n            const auto &v = byWeapon[w];\n            int excess = (int)v.size() - cap;\n            for (int i = 0; i < (int)v.size(); i++) {\n                if (i < excess) { cost += v[i]; moved++; }\n                else leftovers.push_back(v[i]);\n            }\n        }\n        int final1 = cnt1 + moved;\n        if (final1 <= cap) {\n            int extra = cap + 1 - final1;\n            if (extra > (int)leftovers.size()) continue;\n            sort(leftovers.begin(), leftovers.end());\n            for (int i = 0; i < extra; i++) cost += leftovers[i];\n            final1 += extra;\n        }\n        if (best == -1 || cost < best) best = cost;\n    }\n    cout << best << endl;\n    return 0;\n}",
      answer: '',
      "reviewedBy": "AI · DeepSeek V4.1 Flash 初核 / GLM 5.3 Flash 独立复核",
      "reviewedAt": "2026-11-07",
      "sourcePage": 10,
      "reviewedFields": ["question","reviewedBy","reviewedAt","sourcePage","memoryLimit"],
    }
];

export const paperData = {
    id: '2024-12-l5',
    title: '2024年12月 GESP C++ 五级真题',
    level: 5,
    year: 2024,
    month: 12,
    session: 4,
    timeLimit: 5400,
    questions: [
        {
            id: 1,
            type: "single",
            question: `下面关于链表和数组的描述，错误的是（ ）。`,
            options: [
                "当数据数量不确定时，为了应对各种可能的情况，需要申请一个较大的数组，可能浪费空间；此时用链表比较合适，大小可动态调整。",
                "在链表中访问节点的效率较低，时间复杂度为 $O(N)$。",
                "链表插入和删除元素效率较低，时间复杂度为 $O(N)$。",
                "链表的节点在内存中是分散存储的，通过指针连在一起。"
            ],
            answer: 2,
            score: 2,
            explanation: `**答案：不正确的是 C（链表插入和删除元素效率较低，时间复杂度为 O(N)）**

**核心解析：**
链表与数组在底层存储结构、访问机制以及增删操作上有本质区别：
1. **存储方式**：数组在内存中占据连续的地址空间，支持基于下标的随机访问，时间复杂度为 \`O(1)\`；而链表节点的内存地址通常是离散分布的，每个节点除了保存数据本身外，还必须维护指向相邻节点的指针。
2. **访问效率**：由于链表内存不连续且无下标索引，访问指定位置的节点只能从头节点开始沿指针依次向后遍历，平均与最坏时间复杂度均为 \`O(N)\`。
3. **插入与删除效率**：对于数组，在中间插入或删除元素需要将后续所有元素向后或向前逐一平移，耗时为 \`O(N)\`；而链表在已知目标位置指针（或前驱节点指针）的前提下，插入或删除节点只需修改几个指针的指向（例如让前驱节点直接指向后继节点），并不需要搬移任何其他数据，该操作的耗时为常数阶 \`O(1)\`。因此，链表的核心优势正是**插入和删除的高效性**，C 选项断言其效率低、复杂度为 \`O(N)\` 与事实不符。

**选项逐项分析：**
- **A 当数据数量不确定时，为了应对各种可能的情况，需要申请一个较大的数组，可能浪费空间；此时用链表比较合适，大小可动态调整。**：说法正确。常规普通数组在定义时需要预先设定固定大小，若数据规模难以预估，申请过小容易发生溢出，申请过大则会导致大量内存空间闲置浪费。而链表采用动态内存分配，每增加一个元素就申请一个节点，每删除一个元素就释放一个节点，空间利用灵活，非常适合数据量动态变化的场景。
- **B 在链表中访问节点的效率较低，时间复杂度为 O(N)。**：说法正确。链表不支持通过下标直接定位内存（即不支持随机访问），若要读取第 \`k\` 个节点，必须从头指针开始逐个向后遍历 \`k\` 次，平均需要访问半数甚至全部节点，因此时间复杂度为 \`O(N)\`。
- **C 链表插入和删除元素效率较低，时间复杂度为 O(N)。**：说法错误，符合题意。在链表中，已知插入/删除位置的前驱节点指针时，完成操作仅需修改指针连接（如 \`p->next = q->next\`），无需像数组那样逐一移动后续元素，操作的时间复杂度为 \`O(1)\`。高效率的插入和删除是链表相比数组最显著的优势之一。
- **D 链表的节点在内存中是分散存储的，通过指针连在一起。**：说法正确。链表节点是在程序运行期间按需动态申请的，各个节点在内存中的物理地址通常不连续，节点之间依靠自身保存的指针（如 \`next\` 指针）将逻辑上相邻的前后节点串联起来。

**易错提醒：**
- **区分「查找位置」与「执行增删」**：部分同学容易误以为链表插入或删除也是 \`O(N)\`，原因是在没有直接拿到位置指针时，需要先花费 \`O(N)\` 的时间从头遍历查找目标位置。但衡量「插入和删除操作本身」的数据结构特性时，核心是指在指定位置完成节点增删动作的代价：链表只需修改常数个指针，开销为 \`O(1)\`；而数组即使已经定位了下标，插入或删除仍然必须挪动后续元素，开销必然是 \`O(N)\`。`,
            tags: ["客观题", "单选题", "GESP5级", "数组", "链表", "复杂度分析"],
        },
        {
            id: 2,
            type: "single",
            question: `在循环单链表中，节点的 next 指针指向下一个节点，最后一个节点的 next 指针指向（ ）。`,
            options: ["当前节点", "nullptr", "第一个节点", "上一个节点"],
            answer: 2,
            score: 2,
            explanation: `**答案：C**

            **解析：**
            循环链表首尾相连。

            - **A 当前节点**：错误。
            - **B nullptr**：错误。
            - **C 第一个节点**：正确答案。
            - **D 上一个节点**：错误。

            **考点：** 链表
            `,
            tags: ["客观题", "单选题", "GESP5级", "链表"],
        },
        {
            id: 3,
            type: "single",
            question: `为了方便链表的增删操作，一些算法生成一个虚拟头节点，方便统一删除头节点和其他节点。下面代码实现了删除链表中值为 val 的节点，横线上应填的最佳代码是（　）。

\`\`\`cpp
struct LinkedNode {
    int val;
    LinkedNode* next;
    LinkedNode(int val):val(val), next(nullptr){}
};
void removeElements(LinkedNode* head, int val) {
    if (head == nullptr) {
        return;
    }
    LinkedNode* cur;
    LinkedNode* dummyHead = new LinkedNode(0); // 虚拟头节点
    ________________________________     // 在此处填入代码
    while(cur ->next != nullptr) {
        if(cur->next->val == val) {
            LinkedNode* tmp = cur->next;
\`\`\`

> ⚠️ 原卷该代码在官方 PDF 中跨栏排版，末尾若干行未能完整提取，其余部分与原卷一致。`,
            options: ["dummyHead->next = head; cur = dummyHead;", "dummyHead->next = head->next; cur = dummyHead;", "dummyHead->next = head; cur = dummyHead->next;", "dummyHead->next = head->next; cur = dummyHead->next;"],
            answer: 0,
            score: 2,
            explanation: `**答案：A（dummyHead->next = head; cur = dummyHead;）**

虚拟头节点的作用是让「删除头节点」和「删除中间节点」用同一套代码处理。要做到这一点需要两件事：

1. **把虚拟头接到真实链表前面**：\`dummyHead->next = head\`，这样原来的头节点就变成了「某个节点的 next」，不再特殊。
2. **让遍历指针从虚拟头开始**：\`cur = dummyHead\`。循环里判断的是 \`cur->next->val == val\` 并删除 \`cur->next\`，所以 cur 必须停在待删节点的**前一个**位置。若 \`cur = dummyHead->next\`（即真实头节点），就永远无法删除头节点本身。

**逐项分析**：
- **A**：正确，两个条件都满足。
- **B**：\`dummyHead->next = head->next\` 直接跳过了原头节点，头节点被漏掉。
- **C**：接链正确，但 cur 从真实头开始，删不掉头节点。
- **D**：两处都错。

**考点**：虚拟头节点（dummy head）的作用与遍历指针的起点`,
            tags: ["客观题", "单选题", "GESP5级", "链表", "指针"],
        },
        {
            id: 4,
            type: "single",
            question: `对下面两个函数，说法错误的是（ ）。`,
            options: ["两个函数的实现的功能相同。","fibA 采用递推方式。","fibB 采用的是递归方式。","fibA 时间复杂度为 $O(n)$，fibB 的时间复杂度为 $O(n^2)$。"],
            answer: 3,
            score: 2,
            explanation: "**答案：不正确的是 D（fibA 为 O(n)，fibB 为 O(2^n)，选项把 fibB 写成 O(n²)）**\n\n**核心解析：**\n- `fibA` 用单层循环从 2 递推到 n，循环体只做常数次加法与赋值，时间复杂度 O(n)，空间复杂度 O(1)。\n- `fibB` 为朴素双分支递归，T(n)=T(n-1)+T(n-2)+O(1)，调用次数随 n 指数增长，时间复杂度 O(2^n)，空间复杂度 O(n)（递归栈）。\n- 选项 D 写“fibA O(n)、fibB O(n²)”：fibA 的 O(n) 正确，但 fibB 不是多项式级，O(n²) 低估了其增长，因此 D 说法错误。\n\n**选项逐项分析：**\n- A 两个函数都返回第 n 项斐波那契数，功能相同，正确。\n- B fibA 用循环由前向后递推，正确。\n- C fibB 在函数体内调用自身，是递归，正确。\n- D 对 fibB 复杂度的表述错误，符合“选错误项”的要求。",
            tags: ["客观题", "单选题", "GESP5级", "递推", "递归", "复杂度分析"],
      "code": "int fibA(int n) {\n    if (n <= 1) return n;\n\n    int f1 = 0, f2 = 1;\n    for (int i = 2; i <= n; ++i) {\n        int temp = f2;\n        f2 = f1 + f2;\n        f1 = temp;\n    }\n    return f2;\n}\n\nint fibB(int n) {\n    if (n <= 1) return n;\n    return fibB(n - 1) + fibB(n - 2);\n}",
      "reviewedBy": "AI · DeepSeek V4.1 Flash 初核 / GLM 5.3 Flash 独立复核",
      "reviewedAt": "2026-11-07",
      "sourcePage": 2,
      "reviewedFields": ["options","explanation","code","reviewedBy","reviewedAt","sourcePage"],
        },
        {
            id: 5,
            type: "single",
            question: "两块长方形土地的长宽分别为 24 和 36 米，要将它们分成正方形的小块，使得正方形的尺寸尽可能大。小杨采用如下的辗转相除函数 gcd(24, 36) 来求正方形分块的边长，则函数 gcd 调用顺序为（ ）。\n\n```cpp\nint gcd(int a, int b) {\n    int big = a > b ? a : b;\n    int small = a < b ? a : b;\n    if (big % small == 0) {\n        return small;\n    }\n    return gcd(small, big % small);\n}\n```",
            options: ["gcd(24, 36)、gcd(24, 12)、gcd(12, 0)","gcd(24, 36)、gcd(12, 24)、gcd(0, 12)","gcd(24, 36)、gcd(24, 12)","gcd(24, 36)、gcd(12, 24)"],
            answer: 2,
            score: 2,
            explanation: "**答案：C（gcd(24, 36)、gcd(24, 12)）**\n\n**核心解析：**\n函数先令 big 为较大值、small 为较小值；若 big % small == 0 直接返回 small，否则递归调用 gcd(small, big % small)。\n\n- 初始调用 gcd(24, 36)：big=36，small=24，36 % 24 = 12 ≠ 0，递归调用 gcd(24, 12)；\n- gcd(24, 12)：big=24，small=12，24 % 12 = 0，直接返回 12，不再产生新的调用。\n\n因此调用序列只有 gcd(24, 36)、gcd(24, 12)，共两次，选 C。\n\nA、B、D 都多写了不存在的 gcd(12, 0)、gcd(0, 12)，或把第二次调用写成 gcd(12, 24)，均不符合函数实际执行过程。",
            tags: ["客观题","单选题","GESP5级","数论","最大公约数"],
      "reviewedBy": "AI · DeepSeek V4.1 Flash 初核 / GLM 5.3 Flash 独立复核",
      "reviewedAt": "2026-11-07",
      "sourcePage": 2,
      "reviewedFields": ["question","options","explanation","reviewedBy","reviewedAt","sourcePage","tags"],
        },
        {
            id: 6,
            type: "single",
            question: `唯一分解定理表明，每个大于 1 的自然数可以唯一地写成若干个质数的乘积。下面函数将自然数 n 的所有质因数找出来，横线上能填写的最佳代码是（　）。

\`\`\`cpp
#include <vector>
vector<int> get_prime_factors(int n) {
    vector<int> factors;
    if (n <= 1) {
        cout << " 输入的数必须是大于 1 的正整数 " << endl;
        return;
    }
    while (n % 2 == 0) {
        factors.push_back(2);
        n /= 2;
    }
    ________________________________    {    // 在此处填入代码
        while (n % i == 0) {
            factors.push_back(i);
            n /= i;
        }
    }
    if (n > 2) {
        factors.push_back(n);
    }
    return factors;
}
\`\`\``,
            options: ["for (int i = 3; i <= n; i ++)", "for (int i = 3; i * i <= n; i ++)", "for (int i = 3; i <= n; i += 2)", "for (int i = 3; i * i <= n; i += 2)"],
            answer: 3,
            score: 2,
            explanation: `**答案：D（for (int i = 3; i * i <= n; i += 2)）**

函数已经在前面把所有因子 2 除尽，所以进入循环时 n 一定是奇数，接下来只需检查奇数因子。两个优化各自对应选项中的一半：

- **上界用 \`i * i <= n\`**：若 n 还有大于 \`√n\` 的质因子，它只可能剩一个，循环结束后由 \`if (n > 2) factors.push_back(n)\` 兜底。写成 \`i <= n\` 虽然结果也对，但会白跑大量无用循环。
- **步长用 \`i += 2\`**：偶数已在前面处理干净，再检查偶数毫无意义。

两个优化都用上的只有 D。

**逐项分析**：
- **A \`i <= n\`**：结果正确但最慢，两个优化都没用。
- **B \`i * i <= n; i++\`**：用了平方上界，但仍在检查偶数。
- **C \`i <= n; i += 2\`**：跳过了偶数，但上界没优化。
- **D**：正确，兼顾两点。

**考点**：质因数分解的循环上界与步长优化`,
            tags: ["客观题", "单选题", "GESP5级", "数论", "质数判定", "循环"],
        },
        {
            id: 7,
            sourceUrl: `https://raw.githubusercontent.com/Dora321/gesp-official-pdfs/main/pdfs/2024%E5%B9%B412%E6%9C%88-C%2B%2B5%E7%BA%A7.pdf`,
            sourcePage: 3,
            sourcePages: [3, 4],
            sourceVerified: true,
            verificationNote: `AI-Codex 对照CCF原卷镜像 https://raw.githubusercontent.com/Dora321/gesp-official-pdfs/main/pdfs/2024%E5%B9%B412%E6%9C%88-C%2B%2B5%E7%BA%A7.pdf 第3,4页文本及渲染图核对。`,
            reviewedAt: `2026-11-06`,
            reviewedBy: `AI-Codex`,
            type: "single",
            question: `下述代码实现素数表的埃拉托色尼（埃氏）筛法，筛选出所有小于等于 n 的素数。下面说法，正确的是（　）。

\`\`\`cpp
vector<int> sieve_Eratosthenes(int n) {
    vector<bool> is_prime(n +1, true);
    vector<int> primes;
    for (int i = 2; i * i <= n; i++) {
        if (is_prime[i]) {
            primes.push_back(i);
            for (int j = i * i; j <= n; j += i) {
                is_prime[j] = false;
            }
        }
    }
    for (int i = sqrt(n) + 1; i <= n; i++) {
        if (is_prime[i]) {
            primes.push_back(i);
        }
    }
    return primes;
}
\`\`\``,
            options: ["代码的时间复杂度是 O(n√n)。", "在标记非素数时，代码从 i² 开始，可以减少重复标记。", "代码会输出所有小于等于 n 的奇数。", "调用函数sieve_Eratosthenes(10)，函数返回值的数组中包含的元素有2、3、5、7、9。"],
            answer: 1,
            score: 2,
            explanation: `答案为B。质数i的小于i²的合数倍数ki中，k<i，已有更小质因数，因而已被前面的筛选标记。从i²开始可减少重复标记。A给出O(n√n)，原算法的常见紧确分析为Θ(n log log n)，前者过于宽松，原卷按复杂度量级口径判定。C把素数与奇数混淆，2是素数而9不是。输入10返回2、3、5、7，D多出了已被3标记的9。`,
            tags: ["客观题", "单选题", "GESP5级", "筛法", "边界分析"],
        },
        {
            id: 8,
            type: "single",
            question: "下述代码实现素数表的线性筛法，筛选出所有小于等于 n 的素数。下面说法正确的是（　）。\n\n```cpp\nvector<int> sieve_linear(int n) {\n    vector<bool> is_prime(n +1, true);\n    vector<int> primes;\n    for (int i = 2; i <= n/2; i++) {\n        if (is_prime[i])\n            primes.push_back(i);\n        for (int j = 0; j < primes.size() && i * primes[j] <= n; j++) {\n            is_prime[ i * primes[j] ] = 0;\n            if (i % primes[j] == 0)\n                break;\n        }\n    }\n    for (int i = n/2 +1; i <= n; i++) {\n        if (is_prime[i])\n            primes.push_back(i);\n    }\n    return primes;\n}\n```",
            options: ["线性筛的时间复杂度是 $O(n)$。","每个合数会被其所有的质因子标记一次。","线性筛和埃拉托色尼筛的实现思路完全相同。","以上都不对"],
            answer: 0,
            score: 2,
            explanation: `**答案：A（线性筛的时间复杂度是 O(n)）**

线性筛之所以是 **O(n)**，关键在内层的 break：

\`\`\`cpp
is_prime[ i * primes[j] ] = 0;
if (i % primes[j] == 0)
    break;
\`\`\`

当 \`i % primes[j] == 0\` 时，\`primes[j]\` 就是 i 的最小质因子。此时立刻停止，保证**每个合数只会被它的最小质因子筛掉恰好一次**；由于每个合数只被处理一次，总操作数与 n 成正比，故为 O(n)。

**逐项分析**：
- **A**：正确，线性筛的时间复杂度为 O(n)。
- **B 每个合数会被其所有的质因子标记一次**：错误。那是**埃氏筛**的行为，正是线性筛用 break 消除掉的重复。
- **C 两者实现思路完全相同**：错误。埃氏筛从质数出发标记其倍数，线性筛从每个数出发乘以不超过其最小质因子的质数，思路不同。
- **D 以上都不对**：A 已正确。

**考点**：线性筛的时间复杂度及其与埃氏筛的区别`,
            tags: ["客观题", "单选题", "GESP5级", "线性筛", "复杂度分析"],
      "reviewedBy": "AI · DeepSeek V4.1 Flash 初核 / GLM 5.3 Flash 独立复核",
      "reviewedAt": "2026-11-07",
      "sourcePage": 4,
      "reviewedFields": ["options","question","reviewedBy","reviewedAt","sourcePage"],
        },
        {
            id: 9,
            type: "single",
            question: `考虑以下 C++ 代码实现的快速排序算法：

\`\`\`cpp
int partition(vector<int>& arr, int left, int right) {
    int pivot = arr[right]; // 基准值
    int i = left - 1;

    for (int j = left; j < right; j++) {
        if (arr[j] < pivot) {
            i++;
            swap(arr[i], arr[j]);
        }
    }
    swap(arr[i + 1], arr[right]);
    return i + 1;
}

// 快速排序
void quickSort(vector<int>& arr, int left, int right) {
    if (left < right) {
        int pi = partition(arr, left, right);
        quickSort(arr, left, pi - 1);
        quickSort(arr, pi + 1, right);
    }
}
\`\`\`

以下关于快速排序的说法，正确的是（ ）。`,
            options: [
                "快速排序通过递归对子问题进行求解。",
                "快速排序的最坏时间复杂度是 $O(n \\log n)$。",
                "快速排序是一个稳定的排序算法。",
                "在最优情况下，快速排序的时间复杂度是 $O(n)$。",
            ],
            answer: 0,
            score: 2,
            sourceVerified: true,
            sourcePage: 5,
            sourcePages: [5],
            sourceUrl: 'https://gesp.ccf.org.cn/101/attach/1733577765027904.pdf',
            reviewedBy: '本站校订',
            reviewedAt: '2026-07-27',
            explanation: `**答案：A（快速排序通过递归对子问题进行求解。）**

**推导过程：**

1. \`partition\` 以区间最右元素为基准，把小于基准的元素移到左侧，并返回基准的最终位置 \`pi\`。
2. \`quickSort\` 随后递归处理 \`[left, pi - 1]\` 和 \`[pi + 1, right]\` 两个子区间，所以 A 正确。
3. 若每次基准都落在区间一端，递归规模依次为 $n-1,n-2,\\ldots,1$，总比较次数为 $O(n^2)$，因此 B 错误。
4. 分区中的交换可能改变相等元素的先后次序，快速排序通常不稳定，因此 C 错误。
5. 划分最均衡时递归深度为 $O(\\log n)$，每层处理 $O(n)$ 个元素，最优时间复杂度为 $O(n\\log n)$，因此 D 错误。

**最小验证：** 对已经升序的数组使用最右元素作基准，每轮只能确定一个元素，正好出现最坏的 $O(n^2)$ 情况。

**考点：** 快速排序、分治、递归、时间复杂度、排序稳定性。`,
            tags: ["客观题", "单选题", "GESP5级", "快速排序", "分治", "递归", "时间复杂度", "排序稳定性"]
        },
        {
            id: 10,
            type: "single",
            question: "下面关于归并排序，描述正确的是（ ）。",
            options: ["归并排序是一个不稳定的排序算法。","归并排序的时间复杂度在最优、最差和平均情况下都是 $O(n\\log n)$。","归并排序需要额外的 $O(1)$ 空间。","对于输入数组 $\\{12, 11, 13, 5, 6, 7\\}$，代码输出结果为：7 6 5 13 12 11。"],
            answer: 1,
            score: 2,
            explanation: "**答案：B**\n\n经典归并排序递归划分序列，再合并有序子序列。划分到单元素需要 $O(\\log n)$ 层，每层合并共处理 $O(n)$ 个元素，最好、最坏和平均的时间均为 $O(n\\log n)$。\n\n合并时遇到相等元素优先取左侧可以保持稳定性，A 不成立。常见的数组实现需要 $O(n)$ 辅助空间，C 不成立。D 引用的代码未在原题给出，它列出的序列既非升序也非降序。",
            tags: ["客观题","单选题","GESP5级","排序算法","归并排序"],
      "reviewedBy": "AI · DeepSeek V4.1 Flash 初核 / GLM 5.3 Flash 独立复核",
      "reviewedAt": "2026-11-07",
      "sourcePage": 5,
      "reviewedFields": ["question","options","explanation","reviewedBy","reviewedAt","sourcePage","tags"],
        },
        {
            id: 11,
            type: "single",
            question: "给定一个长度为 n 的有序数组 nums，其中所有元素都是唯一的。下面的函数返回数组中元素 target 的索引。\n\n```cpp\nint binarySearch(vector<int>&nums, int target, int left, int right) {\n    if (left > right) {\n        return -1;\n    }\n\n    int middle = left + ((right - left) / 2);\n    if (nums[middle] == target) {\n        return middle;\n    }\n    else if (nums[middle] < target) {\n        return binarySearch(nums, target, middle + 1, right);\n    }\n    else\n        return binarySearch(nums, target, left, middle - 1);\n}\n\nint Find(vector<int>&nums, int target) {\n    int n = nums.size();\n    return binarySearch(nums, target, 0, n - 1);\n}\n```\n\n关于上述函数，描述不正确的是（ ）。",
            options: ["函数采用二分查找，每次计算搜索当前搜索区间的中点，然后根据中点的元素值排除一半搜索区间。","函数采用递归求解，每次问题的规模减小一半。","递归的终止条件是中间元素的值等于 target，若数组中不包含该元素，递归不会终止。","算法的复杂度为 $O(\\log n)$。"],
            answer: 2,
            score: 2,
            explanation: "**答案：不正确的是 C（递归的终止条件不仅包含找到目标元素，若数组中不含该元素，搜索区间为空时递归也会正常终止）**\n\n**核心解析：**\n题干描述为在元素互不相同的有序数组 `nums` 中查找目标值 `target` 的索引。结合各选项可知，本题重点考查**递归二分查找**的核心机制（题干已给出完整的 `binarySearch` 与 `Find` 函数，本题围绕有序数组中的递归二分查找展开）。\n\n二分查找借助数组的单调性，采用“分而治之”的思想，每次取搜索区间的中点元素 `nums[mid]` 与目标值 `target` 进行比较：\n1. **规模减半**：若 `target < nums[mid]`，说明目标只可能在左半区间，转为在 `[left, mid - 1]` 中查找；若 `target > nums[mid]`，则转为在 `[mid + 1, right]` 中查找。每次递归都排除了包含中点在内的一半区间，问题规模严格缩减一半。\n2. **递归终止条件（出口）**：任何递归算法都必须具备完备的终止条件。递归二分查找包含两个出口：\n   - **查找成功**：当 `nums[mid] == target` 时，命中目标，直接返回当前索引 `mid`，递归正常终止；\n   - **查找失败**：当目标元素不存在于数组中时，搜索区间不断缩小，直至出现 `left > right`（即搜索区间为空），此时触发递归基，函数返回 `-1`（表示未找到），**递归同样正常终止**。\n\n因此，若数组中不包含 `target`，递归也会在区间收缩为空时结束，绝不会出现“递归不会终止”的死循环。C 选项的说法错误。\n\n**选项逐项分析：**\n- **A 函数采用二分查找，每次计算搜索当前搜索区间的中点，然后根据中点的元素值排除一半搜索区间。**：✅ 说法正确。这正是二分查找的基本原理。利用数组的单调有序性，比较目标值与中点 `nums[mid]` 的大小后，可直接排除不可能包含目标的一半区间（左半或右半），只在剩下的一半区间内继续搜索。\n- **B 函数采用递归求解，每次问题的规模减小一半。**：✅ 说法正确。在递归实现的二分查找中，每一次递归调用仅进入左子区间或右子区间中的一个，待搜索区间的元素个数从 `n` 缩减为约 `n / 2`，问题规模严格减半。\n- **C 递归的终止条件是中间元素的值等于target，若数组中不包含该元素，递归不会终止。**：❌ 说法错误，符合题意。递归的终止条件除命中目标元素外，还必须包含“区间为空”的退出边界（如 `left > right`）。当数组中不存在 `target` 时，递归会在区间耗尽时终止并返回 `-1`，因此“若数组中不包含该元素，递归不会终止”是不符合算法事实的。\n- **D 算法的复杂度为 $O(\\log n)$。**：✅ 说法正确。由于问题规模每次折半（`n -> n/2 -> n/4 -> ... -> 1`），递归的最大深度为 `log2(n)` 层，每一层递归仅执行一次中点计算与常数级比较，因此该算法的时间复杂度为 `O(log n)`。\n\n**易错提醒：**\n- **审清反向设问**：题目设问为“描述不正确的是”，要求找出叙述有误的选项，切忌误选正确叙述。",
            tags: ["客观题", "单选题", "GESP5级", "二分查找", "递归"],
      "reviewedBy": "AI · DeepSeek V4.1 Flash 初核 / GLM 5.3 Flash 独立复核",
      "reviewedAt": "2026-11-07",
      "sourcePage": 5,
      "reviewedFields": ["question","options","explanation","reviewedBy","reviewedAt","sourcePage"],
        },
        {
            id: 12,
            type: "single",
            question: `给定一个长度为 n 的有序数组 nums，其中可能包含重复元素。下面的函数返回数组中某个元素 target 的左边界，若数组中不包含该元素，则返回 -1。例如在数组 nums = [5,7,7,8,8,10] 中查找 target=8，函数返回 8 在数组中的左边界的索引为 3。则横线上应填写的代码为（ ）。

\`\`\`cpp
int getLeftBoundary(vector<int>& nums, int target) {
    int left = 0;
    int right = nums.size() - 1;

    while (left < right) {
        int middle = left + ((right - left) / 2);
        if (target <= nums[middle])
            ________________________________ // 在此处填入代码
        else
            left = middle+1;
    }

    return nums[left]==target?left:-1;
}
\`\`\``,
            options: ["right = middle - 1;", "right = middle;", "right = middle + 1;", "以上都不对"],
            answer: 1,
            score: 2,
            sourceVerified: true,
            sourcePage: 6,
            sourcePages: [6, 7],
            sourceUrl: 'https://gesp.ccf.org.cn/101/attach/1733577765027904.pdf',
            reviewedBy: '本站校订',
            reviewedAt: '2026-10-28',
            explanation: `**答案：B（right = middle;）**

**核心解析：**

本题考查利用二分查找寻找有序数组中目标值 \`target\` 的**左边界**（即第一个等于 \`target\` 的元素下标）。

1. **区间定义与循环条件**：
   函数使用 \`left = 0\` 和 \`right = nums.size() - 1\`，循环条件为 \`while (left < right)\`。这意味着只要搜索区间内还有至少 2 个元素，循环就会继续进行；当区间缩短到只剩 1 个元素（即 \`left == right\`）时循环结束，最后只需检查 \`nums[left] == target\` 即可确定结果。

2. **条件分支判断**：
   在循环体中，\`middle = left + ((right - left) / 2)\` 向下取整计算中点。
   条件判断为 \`if (target <= nums[middle])\`，这包含了两种可能：
   - 当 \`nums[middle] > target\` 时：说明 \`target\` 必然在 \`middle\` 的左侧，答案区间在 \`middle\` 左边。
   - 当 \`nums[middle] == target\` 时：当前 \`middle\` 处的元素正好等于 \`target\`。但由于数组中可能存在重复元素，\`middle\` 既有可能是左边界本身，也有可能左侧还有相同的元素。因此，**\`middle\` 自身是一个潜在的合法解，绝不能被排除出搜索区间**。
   综合上述两种情况，左边界只可能出现在 \`middle\` 或者 \`middle\` 的左侧，新的候选区间应调整为 \`[left, middle]\`，因此右边界应更新为 \`right = middle;\`。

3. **\`else\` 分支的互补性**：
   在 \`else\` 分支中，满足 \`nums[middle] < target\`，说明 \`middle\` 及其左边的所有元素都严格小于 \`target\`，都不可能是答案，可以放心排除，因此执行 \`left = middle + 1;\`。

4. **死循环排查**：
   因为 \`middle = left + (right - left) / 2\` 是向下取整，在 \`left < right\` 的前提下，必然满足 \`middle < right\`。因此执行 \`right = middle\` 一定会使 \`right\` 变小，搜索区间严格单调缩减，不会发生死循环。

**选项逐项分析：**
- **A right = middle - 1;**：❌ 错误。当 \`nums[middle] == target\` 时，\`middle\` 本身可能恰好就是目标元素的第一个出现位置（左边界）。若写成 \`right = middle - 1\`，会将潜在的正确答案直接排除在搜索范围之外，导致找不到左边界或产生漏解。`,
            tags: ["客观题", "单选题", "GESP5级", "二分查找"]
        },
        {
            id: 13,
            type: "single",
            question: `假设有多个孩子，数组g保存所有孩子的胃口值。有多块饼干，数组s保存所有饼干的尺寸。小杨给孩子
们发饼干，每个孩子最多只能给一块饼干。饼干的尺寸大于等于孩子的胃口时，孩子才能得到满足。小杨的目标是
尽可能满足越多数量的孩子，因此打算采用贪心算法来找出能满足的孩子的数目，则横线上应填写的代码为（ ）。

\`\`\`cpp
int cooki4children(vector<int>& g, vector<int>& s) {
    sort(g.begin(), g.end());
    sort(s.begin(), s.end());

    int index = s.size() - 1; // 饼干数组下标
    int result = 0;
    for (int i = g.size() - 1; i >= 0; i--) {
        if (index >= 0 && s[index] >= g[i]) {
            ________________________________ // 在此处填入代码
        }
    }
    return result;
}
\`\`\``,
            options: ["result++; index--;", "result--; index--;", "result--; index++;", "result++; index++;"],
            answer: 0,
            score: 2,
            sourceVerified: true,
            sourcePage: 7,
            sourcePages: [7],
            sourceUrl: 'https://gesp.ccf.org.cn/101/attach/1733577765027904.pdf',
            reviewedBy: '本站校订',
            reviewedAt: '2026-07-27',
            explanation: `**答案：A（result++; index--;）**

**核心解析：**
本题考查经典贪心算法中的“分发饼干”问题，目标是用有限的饼干尽可能满足最多数量的孩子。

1. **排序与贪心策略：**
   - 代码先通过 \`sort\` 分别对孩子胃口数组 \`g\` 与饼干尺寸数组 \`s\` 进行了从小到大的升序排序。
   - 算法采用**“大饼干优先满足大胃口”**的贪心策略：如果当前最大的饼干能够满足当前胃口最大的孩子，就应当把这块饼干分给他，这样能最大化饼干的利用效率。
2. **指针与循环逻辑：**
   - \`index\` 初始化为 \`s.size() - 1\`，指向当前未分配的**最大饼干**；
   - \`for\` 循环从 \`g.size() - 1\` 倒序遍历到 \`0\`，每次考查当前未满足的**胃口最大孩子**；
   - 判断条件 \`if (index >= 0 && s[index] >= g[i])\` 成立时，说明饼干尚未耗尽，且当前最大的饼干尺寸大于等于该孩子的胃口，分配成功：
     - 已满足的孩子数加 1，应执行 \`result++\`；
     - 该块饼干已被消耗，指针必须向左移动一位去指向下一块次大饼干，应执行 \`index--\`。
   - 若 \`s[index] < g[i]\`，说明最大的饼干也无法满足该孩子，此时不消耗饼干，循环进入下一轮 \`i--\`，尝试用该饼干去满足胃口更小的孩子。

因此，横线处应填入 \`result++; index--;\`。

**选项逐项分析：**
- **A \`result++; index--;\`**：✅ 正确。孩子获得饼干后满足数增加（\`result++\`），且该饼干已被使用，下标向前移动一位以指向下一块可用饼干（\`index--\`）。
- **B \`result--; index--;\`**：❌ 错误。\`result\` 用于统计满足孩子的总数，初始值为 0，满足一名孩子应当累加计数，执行 \`result--\` 会导致计数错误递减为负数。
- **C \`result--; index++;\`**：❌ 错误。\`result--\` 错误递减了结果；同时 \`index\` 初始已在数组末尾，执行 \`index++\` 不仅会越界访问非法内存，方向也与倒序扫描相反。
- **D \`result++; index++;\`**：❌ 错误。虽然 \`result++\` 累加了满足人数，但数组是从大到小倒序遍历，\`index\` 初始为末尾下标，执行 \`index++\` 会导致下标越界，无法分配剩余饼干。

**易错提醒：**
- **注意遍历的方向**：本题的双指针是从数组尾部（最大值处）向头部倒序扫描。如果误以为是从下标 0 开始正序遍历，容易误选递增下标的选项 \`index++\`。
- **明确计数器的增减含义**：\`result\` 记录成功满足的孩子数量，每成功分配一次就要加 1，不可误写为自减。`,
            tags: ["客观题", "单选题", "GESP5级", "贪心算法", "排序", "双指针"]
        },
        {
            id: 14,
            type: "single",
            question: `关于分治算法，以下说法中不正确的是（ ）。`,
            options: ["分治算法将问题分成子问题，然后分别解决子问题，最后合并结果。", "归并排序采用了分治思想。", "快速排序采用了分治思想。", "冒泡排序采用了分治思想。"],
            answer: 3,
            score: 2,
            explanation: `**答案：不正确的是 D（冒泡排序采用了分治思想）**

**核心解析：**
分治法（Divide and Conquer，即“分而治之”）是计算机科学中的经典算法思想，核心逻辑包含明确的三步：
1. **分（Divide）**：将原问题分解为若干个规模较小、相互独立且与原问题结构相同的子问题；
2. **治（Conquer）**：若子问题规模足够小则直接求解（递归边界），否则继续递归求解各个子问题；
3. **合（Combine）**：将各个子问题的解合并为原问题的最终解。

在常见的经典排序算法中：
- **归并排序**是分治算法最典型的应用：先将待排序序列一分为二，递归对左右两半分别排序，最后将两个有序子序列合并成一个完整的有序序列。
- **快速排序**同样基于分治思想：选定一个基准元素（Pivot），通过一次划分操作将序列分成小于基准和大于基准的两部分，再分别递归处理左右两部分。
- **冒泡排序**则是基于“相邻元素比较与交换”的迭代排序算法。它通过双重循环，不断比较相邻元素并在逆序时交换，每轮仅将当前未排序部分的最大值（或最小值）像气泡一样逐步“浮”到一端。它没有把问题拆分成若干独立子问题并合并解的过程，因此**不属于**分治算法。

**选项逐项分析：**
- **A 分治算法将问题分成子问题，然后分别解决子问题，最后合并结果**：说法正确。该选项准确概括了分治法“分解、求解、合并”的标准三步流程。
- **B 归并排序采用了分治思想**：说法正确。归并排序把长度为 \`n\` 的区间均分为两个 \`n/2\` 的子区间，递归排好序后再通过双指针合并，是标准的分治设计。
- **C 快速排序采用了分治思想**：说法正确。快速排序以基准值为界划分数组，将原序列的排序问题分解为左半子区间和右半子区间两个独立子问题分别递归求解。
- **D 冒泡排序采用了分治思想**：说法错误。冒泡排序属于简单的比较交换类排序，依靠单步局部的相邻交换逐步推进，并未将原序列切分成独立子问题递归求解，没有运用分治思想。本题要求选出不正确的一项，故选 D。

**易错提醒：**
- **不要把“规模逐次减小”误当作“分治”**：冒泡排序虽然每跑完一轮外层循环，待排序元素就少 1 个，但这种单向线性的逐步缩减属于简单的迭代循环，并不具备“分解为多个独立子问题 + 递归求解 + 结果合并”的分治特征。
- **分治算法的典型标志**：代码结构上通常体现为「递归调用自身处理两个或多个子区间」以及「专门的子问题结果合并操作」。

**知识延伸：**
常见初等排序算法的思想归类：
- **分治法**：归并排序、快速排序。
- **减治/逐步缩小规模**：直接插入排序、折半查找。
- **暴力/枚举比较**：冒泡排序、选择排序。
- **堆/树形结构优化**：堆排序。`,
            tags: ["客观题", "单选题", "GESP5级", "分治", "排序算法"],
        },
        {
            id: 15,
            type: "single",
            question: "小杨编写了一个如下的高精度减法函数：\n\n```cpp\nvector<int> highPrecisionSubtract(vector<int> a, vector<int> b) {\n    vector<int> result;\n    int borrow = 0;\n\n    for (int i = 0; i < a.size(); ++i) {\n        int digitA = a[i];\n        int digitB = i < b.size() ? b[i] : 0;\n\n        int diff = digitA - digitB - borrow;\n        if (diff < 0) {\n            diff += 10;\n            borrow = 1;\n        }\n        else {\n            borrow = 0;\n        }\n        result.push_back(diff);\n    }\n\n    while (result.size() > 1 && result.back() == 0) {\n        result.pop_back();\n    }\n\n    return result;\n}\n```\n\n下面说法，正确的是（ ）。",
            options: ["如果数组 a 表示的整数小于 b 表示的整数，代码会正确返回二者的差为负数。","代码假设输入数字是以倒序存储的，例如 500 存储为 {0, 0, 5}。","代码的时间复杂度为 $O(a.size() + b.size())$。","当减法结果为 0 时，结果数组仍然会存储很多个元素 0。"],
            answer: 1,
            score: 2,
            explanation: "**原卷答案：B，C 也成立。** 程序从下标 0 起处理个位，因此数字的确以低位在前的顺序存储。函数体扫描 `a`，末尾删除高位补零的总开销也至多线性。按值传入普通左值时，还会复制 `a` 和 `b`，所以 C 的 $O(a.size()+b.size())$ 上界成立。程序没有处理负号，不能保证对 $a<b$ 返回正确的负数。结果为零时，末尾循环会删到只剩一个 0。",
            tags: ["客观题","单选题","GESP5级","高精度","模拟"],
            "reviewedBy": "AI · Codex 原卷争议复核",
            "reviewedAt": "2026-11-29",
            "sourcePage": 7,
            "reviewedFields": ["question","options","explanation","reviewedBy","reviewedAt","sourcePage","tags","sourceIntegrity","examScoring","defectKind","integrityNote"],
            "sourceIntegrity": "official-source-defect",
            "examScoring": "excluded",
            "defectKind": "multi-answer",
            "integrityNote": "原卷选 B。C 给出的时间上界也成立。",
        },
        {
            id: 16,
            type: "judge",
            question: `单链表只支持在表头进行插入和删除操作。`,
            options: ["正确", "错误"],
            answer: 1,
            score: 2,
            explanation: `**答案：错误**

            **判定依据：**
            可以在任意位置操作，只是效率不同。

            **纠错：** 原命题说法有误。可以在任意位置操作，只是效率不同。

            **易混概念：** 链表通过指针串联节点，插入/删除只需改指针指向，无需移动元素；注意空链表、头节点处理和指针丢失（先存后继再改指向）。

            **考点：** 链表
            `,
            tags: ["客观题", "判断题", "GESP5级", "链表"],
        },
        {
            id: 17,
            type: "judge",
            question: `线性筛相对于埃氏筛法，每个合数只会被它的最小质因数筛去一次，因此效率更高。`,
            options: ["正确", "错误"],
            answer: 0,
            score: 2,
            explanation: `**答案：正确**

            **判定依据：**
            线性筛的优势。

            **易混概念：** gcd(a,b)=gcd(b, a%b)，辗转相除法；质因数分解用试除法到 sqrt(n)。注意 1 既不是质数也不是合数。

            **考点：** 数论
            `,
            tags: ["客观题", "判断题", "GESP5级", "线性筛", "筛法"],
        },
        {
            id: 18,
            type: "judge",
            question: `任何一个大于 1 的自然数都可以分解成若干个不同的质数的乘积，且分解方式是唯一的。`,
            options: ["正确", "错误"],
            answer: 1,
            score: 2,
            explanation: `**答案：错误**

            **判定依据：**
            分解出来的质数不一定“不同”（可以有幂次）。

            **纠错：** 原命题说法有误。分解出来的质数不一定“不同”（可以有幂次）。

            **易混概念：** 埃氏筛：标记每个质数的倍数为合数，从 i*i 开始标记避免重复；欧拉筛每个合数只被最小质因子筛一次，效率更高。

            **考点：** 筛法
            `,
            tags: ["客观题", "判断题", "GESP5级", "数论"],
        },
        {
            id: 19,
            type: "judge",
            question: `贪心算法通过每一步选择当前最优解，从而一定能获得全局最优解。`,
            options: ["正确", "错误"],
            answer: 1,
            score: 2,
            explanation: `**答案：错误**

            **判定依据：**
            不一定。

            **纠错：** 原命题说法有误。不一定。

            **易混概念：** 注意区分相关概念的适用范围和边界条件。

            **考点：** C++基础
            `,
            tags: ["客观题", "判断题", "GESP5级", "贪心"],
        },
        {
            id: 20,
            type: "judge",
            question: `递归算法必须有一个明确的结束条件，否则会导致无限递归并可能引发栈溢出。`,
            options: ["正确", "错误"],
            answer: 0,
            score: 2,
            explanation: `**答案：正确**

            **判定依据：**
            递归的核心要求。

            **易混概念：** 递归三要素：终止条件、递归调用、状态传递。注意递归深度限制，深层递归可能导致栈溢出；尾递归可被优化。

            **考点：** 递归
            `,
            tags: ["客观题", "判断题", "GESP5级", "递归"],
        },
        {
            id: 21,
            type: "judge",
            question: `快速排序和归并排序的平均时间复杂度均为 $O(n log n)$，且都是稳定排序。`,
            options: ["正确", "错误"],
            answer: 1,
            score: 2,
            explanation: `**答案：错误**

            **判定依据：**
            快排不稳定。

            **纠错：** 原命题说法有误。快排不稳定。

            **易混概念：** 归并排序 O(n log n)，稳定，需要额外 O(n) 空间；核心是分解到最小再合并两个有序序列。

            **考点：** 归并排序
            `,
            tags: ["客观题", "判断题", "GESP5级", "快速排序", "归并排序", "稳定性"],
        },
        {
            id: 22,
            type: "judge",
            question: `快速排序的时间复杂度总比插入排序的时间复杂度低。`,
            options: ["正确", "错误"],
            answer: 1,
            score: 2,
            explanation: `**答案：错误**

            **判定依据：**
            不总。在数组已有序或近乎有序时，插入排序更高。

            **纠错：** 原命题说法有误。不总。在数组已有序或近乎有序时，插入排序更高。

            **易混概念：** 快速排序平均 O(n log n)，最坏 O(n²)（已有序且选端点为基准）。注意基准选取、partition 的双指针移动条件和边界。

            **考点：** 快速排序
            `,
            tags: ["客观题", "判断题", "GESP5级", "快速排序", "插入排序", "复杂度分析"],
        },
        {
            id: 23,
            type: "judge",
            question: `二分查找仅适用于数组而不适合链表，因为二分查找需要跳跃式访问元素，链表中执行跳跃式访问的效率低。`,
            options: ["正确", "错误"],
            answer: 0,
            score: 2,
            explanation: `**答案：正确**

            **判定依据：**
            正确。链表不支持随机访问。

            **易混概念：** 链表通过指针串联节点，插入/删除只需改指针指向，无需移动元素；注意空链表、头节点处理和指针丢失（先存后继再改指向）。

            **考点：** 链表
            `,
            tags: ["客观题", "判断题", "GESP5级", "二分查找", "链表"],
        },
        {
            id: 24,
            type: "judge",
            question: `对有序数组{5,13,19,21,37,56,64,75,88,92,100} 进行二分查找，成功查找元素 19 的比较次数是 2 。`,
            options: ["正确", "错误"],
            answer: 0,
            score: 2,
            explanation: `**答案：正确**

**判定依据：**
数组共有 11 个元素，下标范围 0~10，按 \`while(left<=right)\`、\`mid = (left+right)/2\` 的标准二分查找模拟：

1. 第 1 次：left=0，right=10，mid=5，nums[5]=56。56 > 19，目标在左半区间，right=mid-1=4。
2. 第 2 次：left=0，right=4，mid=2，nums[2]=19。19 == 目标，查找成功。

两次比较即命中，比较次数确实是 2，命题正确。

**易错提醒：**
- 二分查找的比较次数取决于 mid 依次落在的位置，不要按顺序遍历去数（如误认为要经过 13、21 才到 19）。
- 若用 \`mid = left + (right-left)/2\` 结果相同；但边界更新方式（\`right=mid-1\` 与 \`right=mid\`）会影响比较次数的计算，需与题目约定一致。

**考点：** 二分查找的执行过程与比较次数分析。`,
            tags: ["客观题", "判断题", "GESP5级", "二分查找"],
        },
        {
            id: 25,
            type: "judge",
            question: `递归函数每次调用自身时，系统都会为新开启的函数分配内存，以存储局部变量、调用地址和其他信息等，导致递归通常比迭代更加耗费内存空间。`,
            options: ["正确", "错误"],
            answer: 0,
            score: 2,
            explanation: `**答案：正确**

            **判定依据：**
            函数调用的栈开销。

            **易混概念：** 递归三要素：终止条件、递归调用、状态传递。注意递归深度限制，深层递归可能导致栈溢出；尾递归可被优化。

            **考点：** 递归
            `,
            tags: ["客观题", "判断题", "GESP5级", "递归", "内存管理"],
        },
        ...programmingQuestions
    ]
};
