import { l8ProgrammingByPaper } from './programming.js';

// 编程题 2「割裂」按官方 PDF（2025 年 3 月 C++ 八级，第 10–11 页）校正：
// 官方输出样例为 2（可删除结点为 2 与 6），原录入的 1 与参考程序判据均有误。
const programmingQuestions = l8ProgrammingByPaper['2025-03-l8'].map((q) => {
    if (q.id !== 27) return q;
    return {
        ...q,
        samples: [
            {
                input: '6 2\n1 3\n1 5\n3 6\n3 2\n5 4\n5 4\n5 3\n2 6',
                output: '2',
            },
        ],
        explanation:
            '删掉结点 u 后，树上任意两点仍然连通当且仅当 u 不在它们的路径上（u 本身是端点时视为不连通）。因此：坏点对必须被切断 → u 必须落在坏点对的路径上；好点对必须全部保持连通 → u 不能落在任何一个好点对的路径上。答案为「坏点对路径上的结点数」减去「同时出现在某个好点对路径上的结点数」。用 LCA + 树上差分统计每条路径覆盖的结点（`d[u]++, d[v]++, d[lca]--, d[par[lca]]--`，按 DFS 序自底向上累加），复杂度 O((n+a) log n)。样例中好点对路径为 5–4 与 5–1–3，坏点对路径为 2–3–6，坏路径上只有结点 2 和 6 未被好路径覆盖，故答案为 2。',
        referenceCode: `#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, k;
    if (!(cin >> n >> k)) return 0;

    vector<vector<int>> g(n + 1);
    for (int i = 1; i < n; ++i) {
        int u, v;
        cin >> u >> v;
        g[u].push_back(v);
        g[v].push_back(u);
    }

    // 迭代 DFS 确定父子关系与深度（n 可达 1e6，避免递归爆栈）
    vector<int> par(n + 1, 0), dep(n + 1, 0), order;
    order.reserve(n);
    vector<char> vis(n + 1, 0);
    vector<int> st;
    st.push_back(1);
    vis[1] = 1;
    while (!st.empty()) {
        int u = st.back();
        st.pop_back();
        order.push_back(u);
        for (int v : g[u]) {
            if (!vis[v]) {
                vis[v] = 1;
                par[v] = u;
                dep[v] = dep[u] + 1;
                st.push_back(v);
            }
        }
    }

    // 倍增表求 LCA
    int LOG = 1;
    while ((1 << LOG) <= n) ++LOG;
    vector<vector<int>> up(LOG, vector<int>(n + 1, 0));
    for (int i = 1; i <= n; ++i) up[0][i] = par[i];
    for (int j = 1; j < LOG; ++j)
        for (int i = 1; i <= n; ++i) up[j][i] = up[j - 1][up[j - 1][i]];

    auto lca = [&](int u, int v) {
        if (dep[u] < dep[v]) swap(u, v);
        int d = dep[u] - dep[v];
        for (int j = 0; j < LOG; ++j)
            if ((d >> j) & 1) u = up[j][u];
        if (u == v) return u;
        for (int j = LOG - 1; j >= 0; --j)
            if (up[j][u] != up[j][v]) { u = up[j][u]; v = up[j][v]; }
        return up[0][u];
    };

    // 树上差分：给路径 (u,v) 上的每个结点计数
    vector<int> good(n + 1, 0), bad(n + 1, 0);
    auto addPath = [&](vector<int> &d, int u, int v) {
        int l = lca(u, v);
        ++d[u];
        ++d[v];
        --d[l];
        if (par[l]) --d[par[l]];
    };

    for (int i = 0; i < k; ++i) {
        int u, v;
        cin >> u >> v;
        addPath(good, u, v);
    }
    int bu, bv;
    cin >> bu >> bv;
    addPath(bad, bu, bv);

    // 自底向上累加差分
    for (int i = (int)order.size() - 1; i >= 0; --i) {
        int u = order[i];
        if (par[u]) {
            good[par[u]] += good[u];
            bad[par[u]] += bad[u];
        }
    }

    // 可删除：坏点对路径上的结点（bad>0），且不在任何好点对路径上（good==0）
    int ans = 0;
    for (int u = 1; u <= n; ++u)
        if (bad[u] > 0 && good[u] == 0) ++ans;
    cout << ans << '\\n';
    return 0;
}`,
    };
});

// 2025年3月 GESP C++ 八级真题
export const paperData = {
    id: '2025-03-l8',
    title: '2025年3月 GESP C++ 八级真题',
    level: 8,
    year: 2025,
    month: 3,
    session: 9,
    timeLimit: 5400,
    questions: [
        ...programmingQuestions,
        {
            id: 1,
            type: "single",
            question: `国家 “ 以旧换新 ” 政策仍在继续，小杨家决定在家里旧的冰箱、电视、洗衣机、微波炉中选两种换新。其中， 冰箱有 4 种型号可选，电视有 6 种型号可选，洗衣机有 3 种型号可选，微波炉有 5 种型号可选。请问小杨家共有多少种 换新的方案？（ ）。`,
            options: [
                "18",
                "119",
                "238",
                "360",
            ],
            answer: 1,
            score: 2,
            explanation: `**答案：B（119）**

**核心解析：**
题目要求从冰箱、电视、洗衣机、微波炉这 4 种旧家电中选出 2 种进行换新，并确定具体的型号搭配方案。解决本题需要综合运用**分类加法计数原理**和**分步乘法计数原理**：

1. **第一步：确定家电种类的搭配（组合）**  
   从 4 种家电中不考虑顺序地选出 2 种，所有可能的组合数为 \`C(4, 2) = (4 * 3) / (2 * 1) = 6\` 种。
2. **第二步：计算每种搭配的具体型号方案数（分步乘法）**  
   对于选定的任意两种家电，每种家电挑选一种型号，其方案数等于两种家电的可选型号数相乘：
   - 冰箱与电视搭配：\`4 * 6 = 24\` 种；
   - 冰箱与洗衣机搭配：\`4 * 3 = 12\` 种；
   - 冰箱与微波炉搭配：\`4 * 5 = 20\` 种；
   - 电视与洗衣机搭配：\`6 * 3 = 18\` 种；
   - 电视与微波炉搭配：\`6 * 5 = 30\` 种；
   - 洗衣机与微波炉搭配：\`3 * 5 = 15\` 种。
3. **第三步：汇总所有方案（分类加法）**  
   上述 6 种搭配之间互斥互不干扰，将各种情况相加即可得到总方案数：  
   \`24 + 12 + 20 + 18 + 30 + 15 = 119\` 种。

---

**选项逐项分析：**
- **A 18**：❌ 错误。18 是四种家电可选型号数的直接总和（\`4 + 6 + 3 + 5 = 18\`）。题干明确要求选出“两种”家电换新，两类家电的型号选取是分步乘法关系，而非只选一件或单纯相加。
- **B 119**：✅ 正确。先从 4 种家电中任选 2 种组合出 6 种互斥搭配，再分别按乘法原理计算每组搭配的型号数并求和，计算结果为 119。
- **C 238**：❌ 错误。238 刚好是正确答案 119 的 2 倍。这是因为错误地考虑了选择的先后顺序（例如将“先选冰箱再选电视”与“先选电视再选冰箱”当作两种不同的情况重复计算），实际上换新的两件家电组合无先后次序。
- **D 360**：❌ 错误。360 是将四种家电的型号数全部连乘的结果（\`4 * 6 * 3 * 5 = 360\`），这对应的是“四种家电各选一种换新”，不符合题干中“只选两种”的要求。

---

**易错提醒：**
- **分清“分类”与“分步”**：在同一种搭配内部挑选两种不同电器的型号，属于“分步”，应用乘法；不同的家电搭配组合之间属于“分类”，应用加法。
- **避免排列组合混淆**：题目中的“选两种”只是选出一个集合，不存在先后次序。如果按排列数 \`A(4, 2)\` 来展开，就会导致每种组合被重复计算 2 次而误选 C。`,
            tags: [
                "进制转换",
            ],
        },
        {
            id: 2,
            type: "single",
            question: "小杨和 3 位朋友约好一起去看电影“哪吒 2”。打开购票软件，他们发现，已经没有同一排连续的四个座位了。朋友们商量了一下，决定分为两组，每组两人在同一排的相邻两个座位，且两组之间至少有一对座位是前后相邻的。请问共有多少种购票方案？\n\n（图示：影厅共 3 排 6 列；已售红色座位为第 1 排第 3、4 列，第 2 排第 4 列，第 3 排第 4、5、6 列，其余为空座。）",
            options: [
                "495",
                "96",
                "7",
                "4",
            ],
            answer: 2,
            score: 2,
            explanation: `**答案：C（7）**

**核心解析：**
影厅 3 排、每排 6 列，红色为已售。空座：第 1 排第 1、2 列与第 5、6 列；第 2 排第 1、2、3 列与第 5、6 列；第 3 排第 1、2、3 列。

同排相邻双人座：第 1 排 (1-2)、(5-6)；第 2 排 (1-2)、(2-3)、(5-6)；第 3 排 (1-2)、(2-3)。两组必须在相邻排，且至少有一列前后对齐。第 1 排与第 3 排隔开，不能配对。

第 1 排配第 2 排：
- (1-2) 可配 (1-2) 或 (2-3)，2 种；
- (5-6) 只配 (5-6)，1 种。
共 3 种。

第 2 排配第 3 排：
- 第 3 排 (1-2) 配第 2 排 (1-2) 或 (2-3)，2 种；
- 第 3 排 (2-3) 配第 2 排 (1-2) 或 (2-3)，2 种。
第 2 排 (5-6) 与第 3 排没有同列重叠。共 4 种。

合计 \`3+4=7\`。

**选项逐项分析：**
- **A 495**：❌ 空座共 12 个，\`C(12,4)=(12*11*10*9)/(4*3*2*1)=495\`，是不限相邻条件的选座数。
- **B 96**：❌ 把部分方案再乘 \`4!=24\`（如 \`4*24=96\`），多算了人员入座顺序。
- **C 7**：✅ 第 1–2 排 3 种，第 2–3 排 4 种。
- **D 4**：❌ 只算两排完全对齐的 4 种，漏了错开一位但仍有一列前后相邻的 3 种。

**易错提醒：**
- 至少一对前后相邻即可，例如第 1 排 (1-2) 配第 2 排 (2-3) 也合法。
- 购票方案按座位集合计，不乘 \`4!\`。`,
            tags: [
                "排列组合",
            ],
      "reviewedBy": "AI · DeepSeek V4.1 Flash 初核 / GLM 5.3 Flash 独立复核",
      "reviewedAt": "2026-11-07",
      "reviewedFields": ["question","reviewedBy","reviewedAt"],
        },
        {
            id: 3,
            type: "single",
            question: `下面关于 C++ 类构造和析构函数的说法，错误的是（ ）。`,
            options: [
                "构造函数不能声明为虚函数。",
                "析构函数必须声明为虚函数。",
                "类的默认构造函数可以被声明为 private 。",
                "类的析构函数可以被声明为 private 。",
            ],
            answer: 1,
            score: 2,
            explanation: `**答案：B（析构函数必须声明为虚函数）**

**解析：**
- A 构造函数不能声明为虚函数 ✅ 正确：构造时对象尚未完整，没有 vptr 可供虚调用。
- B 析构函数“必须”声明为虚函数 ❌ 错误：只有需要通过基类指针 \`delete\` 派生类对象时才应把基类析构设为虚；普通情形并不强制。
- C 默认构造函数可以声明为 private ✅ 正确（如单例模式）。
- D 析构函数可以声明为 private ✅ 正确（如只允许在堆/友元中销毁的对象）。

本题问“错误的是”，故选 B。

**考点**：构造函数/析构函数与 virtual 关键字。`,
            tags: [
                "面向对象",
            ],
        },
        {
            id: 4,
            type: "single",
            question: `下列关于树和图的说法，错误的是（ ）。`,
            options: ["树是一种有向无环图，有向无环图都是一棵树。","如果把树看做有向图，每个节点指向其子节点，则该图是弱连通图。","N个顶点且连通的无向图，其最小生成树一定包含N-1个条边。","N+1个顶点、N条边的有向图，一定不是强连通的。"],
            answer: 0,
            score: 2,
            explanation: `**答案：不正确的是 A（有向无环图不一定都是树）**

**核心解析：**
题干要求选出关于树和图说法**错误**的一项。

若将树中的每条边看作由父节点指向子节点，则图中不存在任何环路，这确实是一个有向无环图（DAG）。但反过来，**有向无环图并不都是树**：
1. **结构形态不同**：有向无环图可以存在多个入度为 0 的顶点（树只有一个根节点）；也可以存在某个顶点的入度大于 1（例如菱形结构：节点 A 指向 B 和 C，B 和 C 同时指向 D），而树中除根节点外，每个节点的入度必须严格为 1。
2. **连通性不同**：有向无环图可能是非连通的（例如相互独立的两个有向点对），而树必须是整体连通的。

因此，“有向无环图都是一棵树”的说法违背了图论定义，A 是错误的说法，符合题意。

**选项逐项分析：**
- **A 树是一种有向无环图，有向无环图都是一棵树。**：❌ 说法错误，符合题意。前半句正确，若将树按“父节点指向子节点”定向，由于树本身无环，得到的必定是有向无环图；但后半句错误，DAG 涵盖的图结构远比树丰富，存在分叉后再汇聚的多亲节点、甚至不连通的情况，不能等同于树。
- **B 如果把树看做有向图，每个节点指向其子节点，则该图是弱连通图。**：✅ 说法正确，不符合题意。有向图的“弱连通”是指将图中所有有向边替换为无向边后，图是连通的。树本身就是无向连通图，忽略有向边的箭头后自然整体连通，因此得到的有向图是弱连通图。
- **C 个顶点且连通的无向图，其最小生成树一定包含 个条边。**：✅ 说法正确，不符合题意。本选项原意为“\`n\` 个顶点且连通的无向图，其最小生成树一定包含 \`n-1\` 条边”。在包含 \`n\` 个顶点的连通无向图中，任意生成树都是包含全部 \`n\` 个顶点的极小连通子图，边数恒为 \`n-1\` 条，最小生成树也不例外。
- **D 个顶点、 条边的有向图，一定不是强连通的。**：✅ 说法正确，不符合题意。本选项原意为“\`n\` 个顶点、\`n-1\` 条边的有向图，一定不是强连通的”（\`n >= 2\`）。强连通图要求图中任意两点之间均存在双向可达的有向路径，这意味着每个顶点的入度和出度均至少为 1，总边数至少需要 \`n\` 条（例如形成一个包含 \`n\` 个顶点的简单有向环）。仅有 \`n-1\` 条边时必然无法实现全员双向互达，因此绝不可能是强连通图。

**易错提醒：**
- **概念包含关系**：定向后的树属于有向无环图（DAG），但 DAG 包含树、森林以及带汇聚顶点的复杂网络，切勿将充分条件与必要条件颠倒。
- **有向图连通性对比**：
  - **弱连通**：忽略有向边方向（变为无向边）后图连通。
  - **强连通**：任意两个顶点之间都有相互到达的有向路径。\`n\` 个顶点的有向图要达到强连通，边数至少为 \`n\` 条。

**知识延伸：**
在有向树（外向树）中，顶点与边满足严格约束：有且仅有 1 个根节点入度为 0，其余 \`n-1\` 个顶点的入度均为 1，且全图无环；而一般 DAG 仅限制无环，对顶点入度、出度及整体连通性均无此类特殊限制。`,
            tags: [
                "最小生成树",
            ],
      "reviewedBy": "AI · DeepSeek V4.1 Flash 初核 / GLM 5.3 Flash 独立复核",
      "reviewedAt": "2026-11-07",
      "sourcePage": 2,
      "reviewedFields": ["options","reviewedBy","reviewedAt","sourcePage"],
        },
        {
            id: 5,
            type: "single",
            question: `从 1 到 2025 这 2025 个数中，包含数字 5 的个数（ ）。`,
            options: [
                "600",
                "601",
                "602",
                "603",
            ],
            answer: 3,
            score: 2,
            explanation: `**答案：D（603）**

**核心解析：**
按各选项的数值，这里统计的是 1 到 2025 中数字 5 出现的总次数，按位累加。

- 个位：\`10*k+5\`，从 5 到 2025，\`k\` 从 0 到 202，共 \`202-0+1=203\` 次。
- 十位：每 100 个数中 50～59 有 10 次。0～1999 有 20 个完整百段，\`20*10=200\` 次；2000～2025 的十位只有 0、1、2，为 0 次。
- 百位：500～599 与 1500～1599 各 100 次，共 200 次；2025 不到 2500。
- 千位：最大千位是 2，为 0 次。

合计 \`203+200+200+0=603\`。

**选项逐项分析：**
- **A 600**：❌ 只算到 1～2000 的整段（200+200+200），漏了 2005、2015、2025 的 3 个个位。
- **B 601**：❌ 尾部 3 次里少算了 2 次。
- **C 602**：❌ 少算了端点 2025 这 1 次。
- **D 603**：✅ 个位 203、十位 200、百位 200、千位 0。

**易错提醒：**
若改成“至少含一个数字 5 的整数个数”，容斥结果是 545，不在选项里。按整百切块后要单独检查 2000～2025。`,
            tags: [
                "C++综合",
            ],
        },
        {
            id: 6,
            type: "single",
            question: "已定义 double 类型的变量 r 和 theta，分别表示图中圆半径和圆心角。下列表达式中可以求出弦长 s 的是（ ）。\n\n（图示：圆半径为 r，圆心角为 θ，s 为该圆心角所对的弦。）",
            options: [
                "r * cos(theta)",
                "r * cos(theta / 2) * 2",
                "r * sin(theta)",
                "r * sin(theta / 2) * 2",
            ],
            answer: 3,
            score: 2,
            explanation: `**答案：D (r * sin(theta / 2) * 2)**

**解析：** 半径为 r、圆心角为 θ（弧度）的弦长公式为 s = 2r·sin(θ/2)。选项 D 即 \`r * sin(theta / 2) * 2\` = 2r·sin(θ/2)，正确。
- A \`r * cos(theta)\` 与 C \`r * sin(theta)\` 量纲/形式都不对。
- B \`r * cos(theta / 2) * 2\` = 2r·cos(θ/2) 是直径在弦垂直方向上的投影，不是弦长。

**考点**：三角函数与弦长公式。`,
            tags: [
                "面向对象",
            ],
      "reviewedBy": "AI · DeepSeek V4.1 Flash 初核 / GLM 5.3 Flash 独立复核",
      "reviewedAt": "2026-11-07",
      "sourcePage": 2,
      "reviewedFields": ["question","reviewedBy","reviewedAt","sourcePage"],
        },
        {
            id: 7,
            type: "single",
            question: "N 个节点的平衡二叉树的高为（ ）。",
            options: ["⌊log₂ N⌋","⌈log₂ N⌉","⌊log₂ N⌋+1","无法确定。"],
            answer: 3,
            score: 2,
            explanation: "**答案：D**\n\n**解析：**\n“平衡二叉树”只要求每个结点左右子树高度差受限（如 AVL），并没有唯一确定树形。N 个结点的平衡树高度会随具体形态在 Θ(log N) 范围内变化；若再区分“高度是否计根层”“是否要求完全平衡”，结果又会落在 ⌊log₂N⌋、⌈log₂N⌉ 或 ⌊log₂N⌋+1 等不同值。因此仅凭 N 无法确定唯一高度，选 D。\n\n**考点：** 平衡二叉树高度的定义与不确定性。",
            tags: [
                "树与二叉树",
            ],
      "reviewedBy": "AI · DeepSeek V4.1 Flash 初核 / GLM 5.3 Flash 独立复核",
      "reviewedAt": "2026-11-07",
      "sourcePage": 2,
      "reviewedFields": ["question","options","explanation","reviewedBy","reviewedAt","sourcePage"],
        },
        {
            id: 8,
            type: "single",
            question: `下列关于算法的说法，错误的是（ ）。`,
            options: [
                "如果有足够的时间和空间，枚举法能解决一切有限的问题。",
                "分治算法将原问题分为多个子问题进行求解，且分解出的子问题必须相互独立。",
                "如果能找到合理的贪心原则，贪心算法往往能够比其他方法更快求解。",
                "倍增法在搜索未知长度的有序数组时，通过动态倍增或减半步长，快速定位目标范围。",
            ],
            answer: 1,
            score: 2,
            explanation: `**答案：不正确的是 B（分治算法分解出的子问题必须相互独立）**

**核心解析：**
分治算法（Divide and Conquer）的核心思想是“分而治之”，即把一个规模较大的问题分解成若干个规模较小但结构相同的子问题，递归求解各子问题，最后将子问题的解合并为原问题的解。
在分治的实际应用中，子问题相互独立是实现高效分治（如归并排序、快速排序）的理想情形，但绝不是分治算法的硬性前提。即使子问题之间不独立、存在重叠，分治框架依然能够展开（例如朴素递归计算斐波那契数列本质也是分治结构，只是重复计算导致效率较低；在平面最近点对等算法中，各部分子问题也存在边界信息的交互）。将“相互独立”表述为“必须”过于绝对，因此选项 B 的说法是错误的。

**选项逐项分析：**
- **A 如果有足够的时间和空间，枚举法能解决一切有限的问题**：说法正确。枚举法（暴力穷举法）的基本逻辑是遍历问题的所有可能解并逐一验证。只要问题的解空间是有限的，在时间和存储空间完全充足的理想前提下，遍历完所有情况必然能够找到正确解或判定无解。本题要求选择错误项，故不选。
- **B 分治算法将原问题分为多个子问题进行求解，且分解出的子问题必须相互独立**：说法错误，符合题意。分治法要求子问题与原问题形式相同，便于递归求解，但并不强制要求子问题“必须相互独立”。若子问题相互独立，分治算法通常能够获得非常优异的时间复杂度；若子问题包含重叠，常规分治虽然效率可能退化，但算法逻辑依然成立（通常会引入记忆化或动态规划来消除重复计算）。
- **C 如果能找到合理的贪心原则，贪心算法往往能够比其他方法更快求解**：说法正确。贪心算法在每一步决策时直接选取当前状态下的局部最优解，既不需要全局回溯，也不需要像动态规划那样维护庞大的状态表格。只要问题满足“贪心选择性质”与“最优子结构”，贪心算法通常只需单次遍历或配合排序即可完成，时间复杂度多为 \`O(n)\` 或 \`O(n log n)\`，求解效率往往明显高于搜索和动态规划。本题要求选择错误项，故不选。
- **D 倍增法在搜索未知长度的有序数组时，通过动态倍增或减半步长，快速定位目标范围**：说法正确。在搜索长度未知的有序数组（如无界二分查找）时，倍增法从步长 1 开始按 2 的幂次（\`1, 2, 4, 8, ...\`）快速扩大探测范围，直到探测到大于等于目标值的边界，从而在 \`O(log k)\` 步内锁定目标区间；随后再利用减半步长（二分折半思想）逐步精确定位目标位置。本题要求选择错误项，故不选。

**易错提醒：**
- 审题时务必看清题干要求选出“错误的是”，切勿因为选项 A、C、D 表述合理而匆忙误选。
- 容易将分治法的“最佳适用场景”误当成“定义约束”。子问题重叠时常用动态规划消掉重复计算，但分治定义并不要求子问题必须相互独立。`,
            tags: [
                "分治",
            ],
        },
        {
            id: 9,
            type: "single",
            question: "2025 是个神奇的数字，因为它是由两个数 20 和 25 拼接而成，而且 2025 = (20 + 25)²。小杨决定写个程序找找小于 N 的正整数中共有多少这样神奇的数字。下面程序横线处应填入的是（ ）。\n\n```cpp\n#include <string>\nint count_miracle(int N) {\n    int cnt = 0;\n    for (int n = 1; n * n < N; n++) {\n        int n2 = n * n;\n        std::string s = std::to_string(n2);\n        for (int i = 1; i < s.length(); i++) {\n            if (s[i] != '0') {\n                std::string sl = s.substr(0, i);\n                std::string sr = s.substr(i);\n                int nl = std::stoi(sl);\n                int nr = std::stoi(sr);\n                if (________) // 在此处填入选项\n                    cnt++;\n            }\n        }\n    }\n    return cnt;\n}\n```",
            options: [
                "nl + nr == n",
                "nl + nr == n2",
                "(nl + nr) * (nl + nr) == n",
                "(nl + nr) ^ 2 == n2",
],
            answer: 0,
            score: 2,
            explanation: `**答案：A**

**解析：**
程序统计“神奇数字”：令 n²（记为 n2）的十进制串在位置 i 处拆分为左段 nl 与右段 nr（即 n2 由 nl、nr 拼接而成），神奇的条件是 nl 与 nr 之和恰好等于原数字 n。因此横线处应填入判断 \`nl + nr == n\`，对应选项 A。

- **A nl + nr == n**：正确。它检验拼接出的两段之和是否还原为原数 n。
- **B nl + nr == n2**：错误。nl、nr 是 n2 的拆分，其和不可能等于 n2 本身（题面已用 \`s[i] != '0'\` 排除段为 0 的情况）。
- **C (nl + nr) * (nl + nr) == n**：错误。平方关系不符合“拼接且相加还原”的题意。
- **D (nl + nr) ^ 2 == n2**：错误。同样使用平方关系，且 C++ 中 \`^\` 为按位异或，语义也不符。`,
            tags: [
                "C++综合",
            ],
      "reviewedBy": "AI · DeepSeek V4.1 Flash 初核 / GLM 5.3 Flash 独立复核",
      "reviewedAt": "2026-11-07",
      "sourcePage": 2,
      "reviewedFields": ["question","reviewedBy","reviewedAt","sourcePage"],
        },
        {
            id: 10,
            type: "single",
            question: "2025 是个神奇的数字，因为它是由两个数 20 和 25 拼接而成，而且 2025 = (20 + 25)²。小杨决定写个程序找找小于 N 的正整数中共有多少这样神奇的数字。该函数的时间复杂度为（ ）。\n\n```cpp\n#include <string>\nint count_miracle(int N) {\n    int cnt = 0;\n    for (int n = 1; n * n < N; n++) {\n        int n2 = n * n;\n        std::string s = std::to_string(n2);\n        for (int i = 1; i < s.length(); i++) {\n            if (s[i] != '0') {\n                std::string sl = s.substr(0, i);\n                std::string sr = s.substr(i);\n                int nl = std::stoi(sl);\n                int nr = std::stoi(sr);\n                if (________) // 在此处填入选项\n                    cnt++;\n            }\n        }\n    }\n    return cnt;\n}\n```",
            options: [
                "O(N log N)",
                "O(N^(1/2))",
                "O(N^(1/2) log N)",
                "O(N^(1/2)(log N)^2)",
],
            answer: 3,
            score: 2,
            explanation: `**答案：D**

**解析：**
外层循环 \`for (int n = 1; n * n < N; n++)\` 执行约 √N 次；对每个 n，内层遍历其平方串 s（长度 O(log N)）的拆分位置，并对每个拆分做 substr 截取与 stoi 转换（各 O(log N)）。总代价约 √N × log N × log N = O(√N · log²N)，即 O(N^(1/2)(log N)^2)。

- **A O(N log N)**：错误。外层只循环到 √N，并非 N 次。
- **B O(N^(1/2))**：错误。忽略了内层对字符串拆分位置的枚举。
- **C O(N^(1/2) log N)**：错误。只算了一层对数（枚举拆分位置），漏掉每次截取/转换的对数代价。
- **D O(N^(1/2)(log N)^2)**：正确。√N 次外层 × O(log N) 个拆分位置 × 每次 O(log N) 的字符串操作。`,
            tags: [
                "复杂度分析",
            ],
      "reviewedBy": "AI · DeepSeek V4.1 Flash 初核 / GLM 5.3 Flash 独立复核",
      "reviewedAt": "2026-11-07",
      "sourcePage": 3,
      "reviewedFields": ["question","reviewedBy","reviewedAt","sourcePage"],
        },
        {
            id: 11,
            type: "single",
            question: "下面的欧氏筛法程序中，两个横线处应填入的分别是（ ）。\n\n```cpp\nint primes[MAXP], num = 0;\nbool isPrime[MAXN + 1] = {false};\nvoid sieve() {\n    for (int n = 2; n <= MAXN; n++) {\n        if (!isPrime[n])\n            primes[num++] = n;\n        for (int i = 0; i < num && ________; i++) { // 在此处填入选项\n            isPrime[n * primes[i]] = true;\n            if (________) // 在此处填入选项\n                break;\n        }\n    }\n}\n```",
            options: ["n * primes[i] < MAXN\nn % primes[i] == 0","n * primes[i] < MAXN\nprimes[i] > n","n * primes[i] <= MAXN\nn % primes[i] == 0","n * primes[i] <= MAXN\nprimes[i] > n"],
            answer: 2,
            score: 2,
            explanation: "**答案：C**\n\n**解析：**\n这是欧拉筛：外层枚举 n，内层用已求出的素数 primes[i] 标记 n*primes[i]。第一个空要保证乘积不越界，且 MAXN 是数组最大下标，应填 `n * primes[i] <= MAXN`；第二个空当 `n % primes[i] == 0` 时 break，保证每个合数只被最小质因子标记一次。故 C。A/B 用 `< MAXN` 会漏掉边界；B/D 的 `primes[i] > n` 不能保证线性。\n\n**考点：** 欧拉筛（线性筛）。",
            tags: [
                "数论",
            ],
      "reviewedBy": "AI · DeepSeek V4.1 Flash 初核 / GLM 5.3 Flash 独立复核",
      "reviewedAt": "2026-11-07",
      "sourcePage": 4,
      "reviewedFields": ["question","options","explanation","reviewedBy","reviewedAt","sourcePage"],
        },
        {
            id: 12,
            type: "single",
            question: "下面 Floyd 算法中，横线处应该填入的是（ ）。\n\n```cpp\n#include <iostream>\nusing namespace std;\n#define N 21\n#define INF 99999999\nint map[N][N];\nint main() {\n    int n, m, t1, t2, t3;\n    cin >> n >> m;\n    for (int i = 1; i <= n; i++) {\n        for (int j = 1; j <= n; j++) {\n            if (i == j)\n                map[i][j] = 0;\n            else\n                map[i][j] = INF;\n        }\n    }\n    for (int i = 1; i <= m; i++) {\n        cin >> t1 >> t2 >> t3;\n        map[t1][t2] = t3;\n    }\n    for (int k = 1; k <= n; k++)\n        for (int i = 1; i <= n; i++)\n            for (int j = 1; j <= n; j++)\n                if (map[i][j] > map[i][k] + map[k][j])\n                    ________; // 在此处填入选项\n    for (int i = 1; i <= n; i++) {\n        for (int j = 1; j <= n; j++) {\n            cout.width(4);\n            cout << map[i][j];\n        }\n        cout << endl;\n    }\n}\n```",
            options: ["map[i][j] = map[i][k] + map[k][j]","map[i][k] = map[i][j] - map[k][j]","map[i][j] = map[i][k] - map[k][j]","map[k][j] = map[i][j] - map[i][k]"],
            answer: 0,
            score: 2,
            explanation: "**答案：A**\n\n**解析：**\nFloyd 的三重循环以 k 为中转点，当 `map[i][j] > map[i][k] + map[k][j]` 时用更短的 `map[i][k]+map[k][j]` 更新 `map[i][j]`。因此横线应填 `map[i][j] = map[i][k] + map[k][j]`，即 A。B、C、D 或是减法、或更新了错误的下标，均不成立。\n\n**考点：** Floyd–Warshall 松弛。",
            tags: [
                "C++综合",
            ],
      "reviewedBy": "AI · DeepSeek V4.1 Flash 初核 / GLM 5.3 Flash 独立复核",
      "reviewedAt": "2026-11-07",
      "sourcePage": 4,
      "reviewedFields": ["question","options","explanation","reviewedBy","reviewedAt","sourcePage"],
        },
        {
            id: 13,
            type: "single",
            question: "下面 Floyd 算法程序的时间复杂度为（ ）。\n\n```cpp\n#include <iostream>\nusing namespace std;\n#define N 21\n#define INF 99999999\nint map[N][N];\nint main() {\n    int n, m, t1, t2, t3;\n    cin >> n >> m;\n    for (int i = 1; i <= n; i++) {\n        for (int j = 1; j <= n; j++) {\n            if (i == j)\n                map[i][j] = 0;\n            else\n                map[i][j] = INF;\n        }\n    }\n    for (int i = 1; i <= m; i++) {\n        cin >> t1 >> t2 >> t3;\n        map[t1][t2] = t3;\n    }\n    for (int k = 1; k <= n; k++)\n        for (int i = 1; i <= n; i++)\n            for (int j = 1; j <= n; j++)\n                if (map[i][j] > map[i][k] + map[k][j])\n                    ________; // 在此处填入选项\n    for (int i = 1; i <= n; i++) {\n        for (int j = 1; j <= n; j++) {\n            cout.width(4);\n            cout << map[i][j];\n        }\n        cout << endl;\n    }\n}\n```",
            options: ["O(N)","O(N²)","O(N³)","O(N² log N)"],
            answer: 2,
            score: 2,
            explanation: "**答案：C**\n\n**解析：**\nFloyd–Warshall 算法对每个中转点 k、起点 i、终点 j 做三重循环松弛，三层循环各约 N 次，因此时间复杂度为 O(N³)。\n\n- A O(N)：错误，忽略了三重循环；\n- B O(N²)：错误，只算了两层；\n- C O(N³)：正确；\n- D O(N² log N)：错误，Floyd 没有对数因子。\n\n**考点：** Floyd 算法复杂度。",
            tags: [
                "复杂度分析",
            ],
      "reviewedBy": "AI · DeepSeek V4.1 Flash 初核 / GLM 5.3 Flash 独立复核",
      "reviewedAt": "2026-11-07",
      "sourcePage": 5,
      "reviewedFields": ["question","options","explanation","reviewedBy","reviewedAt","sourcePage"],
        },
        {
            id: 14,
            type: "single",
            question: "下列程序实现了输出杨辉三角形，代码中横线部分应该填入的是（ ）。",
            options: [
                "if (i == j) map[i][j] = 0; else map[i][j] = INF; } } for (int i = 1; i <= m; i++) { cin >> t1 >> t2 >> t3; map[t1][t2] = t3; } for (int k = 1; k <= n; k++) for (int i = 1; i <= n; i++) for (int j = 1; j <= n; j++) if (map[i][j] > map[i][k]+map[k][j]) ________; // 在此处填入选项 for (int i = 1; i <= n; i++) { for (int j = 1; j <= n; j++) { cout.width(4); cout << map[i][j]; } cout << endl; } } 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26 27 28 29 30 31 32 33 34 #include <iostream> using namespace std; #define N 35 int a[N]; int main() { int n; cin >> n; for (int i = 0; i < n; i++) { a[i] = 1; for (int j = i-1; j > 0; j--) ________; // 在此处填入选项 for (int j = 0; j <= i; j++) cout << a[j] << \" \"; cout << endl; } return 0; } 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 a[j] += a[j+1]1 题号 1 2 3 4 5 6 7 8 9 10 答案",
                "选项B",
                "选项C",
                "选项D",
            ],
            answer: 1,
            score: 2,
            explanation: `**答案：B（a[j] += a[j - 1]）**

**核心解析：**
杨辉三角的性质是：除两端的 1 之外，内部每个位置的数值等于上一行正上方与左上方两个数值之和。在二维表示中，其核心递推关系为 \`c[i][j] = c[i - 1][j] + c[i - 1][j - 1]\`。

本题代码采用一维数组 \`a[N]\` 进行原地滚动更新（空间优化），逐行生成并输出杨辉三角：
1. **边界初始化**：全局数组初始为 0，第 0 行时 \`a[0] = 1\`；每进入新的一行（第 \`i\` 行），先执行 \`a[i] = 1\` 设定当前行末尾的 1，而行首 \`a[0]\` 始终保持为 1。
2. **中间项递推规律**：对于第 \`i\` 行的内部元素 \`a[j]\`（其中 \`0 < j < i\`），其新值应等于上一行的 \`a[j]\`（正上方）加上上一行的 \`a[j - 1]\`（左上方）。原地累加的形式即为 \`a[j] = a[j] + a[j - 1]\`，简写为 \`a[j] += a[j - 1]\`。
3. **倒序遍历的必要性**：内层循环为 \`for (int j = i - 1; j > 0; j--)\`，采用从右向左（倒序）更新。因为计算新的 \`a[j]\` 需要依赖尚未被覆盖的旧值 \`a[j - 1]\`（即上一行的历史值）。倒序遍历确保在更新 \`a[j]\` 时，左侧的 \`a[j - 1]\` 依然保留上一行的状态；若正序更新，\`a[j - 1]\` 会被提前改写为当前行的新值，导致递推数据被污染。

因此横线处应填入 \`a[j] += a[j - 1]\`。

**选项逐项分析：**
- **A. a[j] += a[j + 1]**：❌ 错误。杨辉三角的递推是当前列与左侧一列（\`j - 1\`）相加，而不是与右侧一列（\`j + 1\`）相加；且在倒序遍历时，\`a[j + 1]\` 已经是本行计算后的新值，方向与逻辑均错误。
- **B. a[j] += a[j - 1]**：✅ 正确。等价于 \`a[j] = a[j] + a[j - 1]\`，由于内层循环倒序执行，此时 \`a[j - 1]\` 仍是上一行的数据，正好实现上一行同列项与左侧项相加得到当前行新值。
- **C. a[j - 1] += a[j]**：❌ 错误。该语句更新的是 \`a[j - 1]\` 而非当前循环变量控制的 \`a[j]\`；提前修改 \`a[j - 1]\` 会破坏后续循环轮次要用到的历史数据。
- **D. a[j + 1] += a[j]**：❌ 错误。该语句修改的是右侧的 \`a[j + 1]\`，不仅当前位置 \`a[j]\` 未得到更新，还会破坏右侧已经确定的数值。

**易错提醒：**
- **遍历顺序与状态覆盖**：若改成从左到右 \`for (int j = 1; j < i; j++)\`，左侧会先变成当前行的新值，右侧再相加就用错了数据。
- **目标变量的识别**：内层循环的指针是 \`j\`，每轮迭代要计算的正是第 \`j\` 项的值，因此被赋值的左值必须是 \`a[j]\`。`,
            tags: [
                "STL容器",
            ],
      "reviewedBy": "AI · DeepSeek V4.1 Flash 初核 / GLM 5.3 Flash 独立复核",
      "reviewedAt": "2026-11-07",
      "reviewedFields": ["question","reviewedBy","reviewedAt","code"],
      "code": "#include <iostream>\nusing namespace std;\n#define N 35\nint a[N];\nint main() {\n    int n;\n    cin >> n;\n    for (int i = 0; i < n; i++) {\n        a[i] = 1;\n        for (int j = i - 1; j > 0; j--)\n            ________; // 在此处填入选项\n        for (int j = 0; j <= i; j++)\n            cout << a[j] << \" \";\n        cout << endl;\n    }\n    return 0;\n}",
        },
        {
            id: 15,
            type: "single",
            question: `下列程序实现了输出杨辉三角形，其时间复杂度为（ ）。

\`\`\`cpp
#include <iostream>
using namespace std;
#define N 35

int a[N];

int main() {
    int n;
    cin >> n;

    for (int i = 0; i < n; i++) {
        a[i] = 1;
        for (int j = i - 1; j > 0; j--)
            ________; // 在此处填入选项
        for (int j = 0; j <= i; j++)
            cout << a[j] << " ";
        cout << endl;
    }
    return 0;
}
\`\`\`
`,
            options: [
                "O(n)",
                "O(n log n)",
                "O(n²)",
                "O(n³)",
],
            answer: 2,
            score: 2,
            explanation: `**答案：C**

**解析：**
输出杨辉三角形第 i 行包含 i+1 个数，前 n 行共输出约 n²/2 个元素；每个元素由前一行相邻两数相加得到，也只需常数时间。因此整体时间复杂度为 O(n²)。

- **A O(n)**：错误。总共输出约 n²/2 个数，规模是平方级而非线性 O(n)。
- **B O(n log n)**：错误。递推与输出均无对数因子，不是 O(n log n)。
- **C O(n²)**：正确。输出 n²/2 量级的元素，整体为 O(n²)。
- **D O(n³)**：错误。三层循环才有立方级，本程序只有两层。`,
            tags: [
                "复杂度分析",
            ],
        },
        {
            id: 16,
            type: "judge",
            question: `表达式'5'-3.0的结果为2.0，类型为double。`,
            options: [
                "正确",
                "错误",
            ],
            answer: 1,
            score: 2,
            explanation: `**答案：错误**

**解析：** \`'5'\` 是 char 字面量，其 ASCII 值为 53。表达式 \`'5' - 3.0\` 中，char 先整数提升为 int(53)，再与 double 3.0 做算术运算，结果类型为 double、值为 50.0，而非 2.0。题干“结果为 2.0”错误。

**考点**：字符字面量提升、算术类型转换（char→int→double）。`,
            tags: [
                "面向对象",
            ],
        },
        {
            id: 17,
            type: "judge",
            question: `在 C++ 语言中，如果想要在一个函数内调用一个类的私有方法，可以在该类中将该函数声明为友元函数。`,
            options: [
                "正确",
                "错误",
            ],
            answer: 0,
            score: 2,
            explanation: `**答案：正确**

**解析：** 在函数前用 \`friend\` 将其声明为类的友元函数后，该函数即被授予访问该类 private / protected 成员的权限，因此可以在函数体内调用该类的私有方法。

**考点**：友元函数（friend）的访问权限。`,
            tags: [
                "面向对象",
            ],
        },
        {
            id: 18,
            type: "judge",
            question: `插入排序一般是稳定的。`,
            options: [
                "正确",
                "错误",
            ],
            answer: 0,
            score: 2,
            explanation: `**答案：正确**

**判定依据：**
1. **排序稳定性的定义**：在待排序序列中，如果存在多个数值相等的元素，经过排序后，它们的相对先后顺序依然保持不变，则称该排序算法是**稳定**的；反之，若相等元素的先后顺序可能被颠倒，则称为**不稳定**。
2. **插入排序的执行机制**：直接插入排序在将待插入元素插入到已排序区间时，通常从右向左逐个比较已排序元素。当遇到与待插入元素数值**相等**的元素时，标准实现会停止比较并保持待插入元素位于其右侧（即仅在严格满足 \`<\` 或 \`>\` 条件时才移位）。由于不会越过相同的元素，相等元素的相对次序得以完整保留，因此直接插入排序在常规实现下是稳定的。

**选项逐项分析：**
- **A 正确**：✅ 题干关于插入排序一般具有稳定性的陈述符合排序算法的基本性质，判断正确。
- **B 错误**：❌ 插入排序的常规实现能有效维护相等元素的相对次序，并非不稳定排序，判断错误。

**易错提醒：**
- **代码实现细节**：稳定性取决于比较条件的编写。如果在从后往前找插入位置时使用了 \`<=\` 而非 \`<\`（即遇到相等元素仍继续跨越前移），会人为破坏稳定性；但算法理论与教材规范中，直接插入排序默认采用保持稳定性的写法。
- **混淆希尔排序**：希尔排序（Shell Sort）虽然属于插入排序的衍生与改进版本，但由于引入了多轮跨步长分组插入，相等元素在不同子序列中移动可能导致次序颠倒，因此**希尔排序是不稳定的**。

**知识延伸：**
- **常见稳定排序**：冒泡排序、插入排序、归并排序、基数排序。
- **常见不稳定排序**：选择排序、快速排序、堆排序、希尔排序。`,
            tags: [
                "排列组合",
            ],
        },
        {
            id: 19,
            type: "judge",
            question: `5 个相同的红球和 4 个相同的蓝球排成一排，要求蓝球不能相邻，则一共有 15 种排列方案。`,
            options: [
                "正确",
                "错误",
            ],
            answer: 0,
            score: 2,
            explanation: `**答案：正确**

**解析：** 5 个相同红球排成一排，产生 6 个空隙（含两端）。4 个相同蓝球放入不同空隙即可保证互不相邻，方案数为 C(6,4) = 15。故“一共有 15 种排列方案”正确。

**考点**：不相邻排列（插空法）。`,
            tags: [
                "排列组合",
            ],
        },
        {
            id: 20,
            type: "judge",
            question: `使用 math.h 或 cmath 头文件中的函数，表达式 pow(2, 5) 的结果类型为 int、值为 32。`,
            options: [
                "正确",
                "错误",
            ],
            answer: 1,
            score: 2,
            explanation: `**答案：错误**

**解析：** \`<cmath>\` / \`<math.h>\` 中的 \`pow\` 返回类型为 **double**（即使传入整数参数，如 \`pow(2, 5)\` 的值虽为 32.0，但类型是 double 而非 int）。题干称“结果类型为 int”错误。

**考点**：cmath 函数返回类型（pow 返回 double）。`,
            tags: [
                "面向对象",
            ],
        },
        {
            id: 21,
            type: "judge",
            question: `C++ 是一种面向对象编程语言， C 则不是。多态是面向对象三大特性之一，虚函数是动态多态的代表特性。 因此，使用 C 语言无法实现虚函数。`,
            options: [
                "正确",
                "错误",
            ],
            answer: 1,
            score: 2,
            explanation: `**答案：错误**

**解析：** C 语言虽没有内建的 \`virtual\` 关键字，但完全可以用“结构体 + 函数指针表（手动 vtable）”来模拟虚函数与运行时多态。因此“使用 C 语言无法实现虚函数”的说法错误。

**考点**：虚函数/多态的实现机制（C 可通过函数指针模拟）。`,
            tags: [
                "面向对象",
            ],
        },
        {
            id: 22,
            verificationNote: `AI-Codex 对照CCF原卷镜像 https://raw.githubusercontent.com/Dora321/gesp-official-pdfs/main/pdfs/2025%E5%B9%B43%E6%9C%88-C%2B%2B8%E7%BA%A7.pdf 第7,8页文本及渲染图核对。`,
            sourceUrl: `https://raw.githubusercontent.com/Dora321/gesp-official-pdfs/main/pdfs/2025%E5%B9%B43%E6%9C%88-C%2B%2B8%E7%BA%A7.pdf`,
            sourcePage: 7,
            sourcePages: [7, 8],
            reviewedAt: "2026-11-29",
            reviewedBy: "AI · Codex 原卷争议复核",
            sourceVerified: true,
            integrityNote: "答案表判错。平衡二叉树是否也具有搜索树的键有序性，会改变最坏查找复杂度。",
            sourceIntegrity: "official-source-defect",
            type: "judge",
            question: `在N个节点的平衡二叉树中查找指定元素的最差时间复杂度为 O(N)。`,
            options: [
                "正确",
                "错误",
            ],
            answer: 1,
            score: 2,
            explanation: "**原卷答案：错误。** 如果「平衡二叉树」指高度为 $O(\\log N)$ 的平衡二叉搜索树，可以按键值排除一侧子树，最坏查找为 $\\Theta(\\log N)$。如果只保证树高平衡、节点无序，最坏必须查看全部节点，为 $\\Theta(N)$。题干未说明有序性，也未区分紧确量级与宽松上界。",
            tags: [
                "树与二叉树",
            ],
            "examScoring": "excluded",
            "defectKind": "ambiguous-statement",
            "reviewedFields": ["answer","explanation","reviewedBy","reviewedAt","sourceIntegrity","examScoring","defectKind","integrityNote"],
        },
        {
            id: 23,
            type: "judge",
            question: "定义 int 类型的变量 a 和 b，求二次函数 $y=x^2+ax+b$ 取最小值时 $x$ 的值，可以通过表达式 -a / 2.0 求得。",
            options: [
                "正确",
                "错误",
            ],
            answer: 0,
            score: 2,
            explanation: "**答案：正确**\n\n**解析：**\n对 y=x²+ax+b 配方得 y=(x+a/2)²+b−a²/4，故当 x=−a/2 时取最小值。表达式 `-a / 2.0` 中 2.0 为 double，a 先转换为 double 再做除法，得到 −a/2 的浮点值，正确。\n\n**考点：** 二次函数最值与浮点除法。",
            tags: [
                "面向对象",
            ],
      "reviewedBy": "AI · DeepSeek V4.1 Flash 初核 / GLM 5.3 Flash 独立复核",
      "reviewedAt": "2026-11-07",
      "sourcePage": 8,
      "reviewedFields": ["answer","question","explanation","reviewedBy","reviewedAt","sourcePage"],
        },
        {
            id: 24,
            type: "judge",
            question: `判断无向图中是否有环，可以通过广度优先搜索实现。`,
            options: [
                "正确",
                "错误",
            ],
            answer: 0,
            score: 2,
            explanation: `**答案：正确**

**解析：** 对无向图做 BFS 遍历时，若访问某节点发现它的某个邻居已被访问、且该邻居不是当前节点的父节点，则说明存在非树边即环。因此 BFS 可以判断无向图是否有环（DFS 亦可）。

**考点**：BFS 判断无向图是否存在环。`,
            tags: [
                "C++综合",
            ],
        },
        {
            id: 25,
            verificationNote: "核对原卷第 7 页答案表和第 8 页题面。四个职务互异，四人选出后仍有 4! 种分工，排列数为 863040。",
            sourceUrl: `https://raw.githubusercontent.com/Dora321/gesp-official-pdfs/main/pdfs/2025%E5%B9%B43%E6%9C%88-C%2B%2B8%E7%BA%A7.pdf`,
            sourcePage: 7,
            sourcePages: [7, 8],
            reviewedAt: "2026-11-25",
            reviewedBy: "AI-Codex",
            sourceVerified: true,
            type: "judge",
            question: `从32名学生中选出4人分别担任班长、副班长、学习委员和组织委员，共有 C(32,4) 种不同的选法。`,
            options: [
                "正确",
                "错误",
            ],
            answer: 1,
            score: 2,
            explanation: "**答案：错误**\n\n班长、副班长、学习委员和组织委员是四个不同职务。依次选人有 $32\\times31\\times30\\times29=863040$ 种方案。$\\binom{32}{4}$ 只计算选出的四个人。每组人选还有 $4!$ 种任职安排。",
            tags: [
                "排列组合",
            ],
      "reviewedFields": ["answer","explanation","reviewedBy","reviewedAt","verificationNote"],
        }
    ]
};
