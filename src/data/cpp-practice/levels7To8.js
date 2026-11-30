import { exercise } from "./helper.js";

export const cppExercisesL7To8 = [
  exercise(7, 1, '清点倍增扫描次数', '交换循环计数次序与对数复杂度',
    '原程序的外层 i 从 1 枚举到 n；每轮内层令 j 从 1 开始，每次翻倍，只要 j ≤ i 就调用一次 record()。求总调用次数。n 很大，请将计算次数控制在 O(log n)。',
    '一行一个整数 n（0 ≤ n ≤ 10^15）。', '输出 record() 的总调用次数。',
    [['5', '11'], ['0', '0'], ['8', '21']],
    '固定 j 来计数。每个不超过 n 的 2 的幂 j，会在 i 从 j 到 n 时各出现一次。',
    'n 是 2 的幂时要计入 i = n、j = n 这一轮；总数用 long long 保存。',
    String.raw`    long long n;
    cin >> n;
    long long calls = 0;
    for (long long j = 1; j <= n; j *= 2) {
        calls += n - j + 1;
    }
    cout << calls;`),
  exercise(7, 2, '用两种遍历找出第三种', '前序根节点、中序切分与后序遍历',
    '给定同一棵二叉树的前序和中序遍历，每个节点用一个互不相同的大写字母标记。求这棵树的后序遍历。',
    '输入两行等长字符串，分别是前序和中序。字符串长度为 1 到 26，均只含互不相同的英文字母 A 到 Z，保证来自同一棵二叉树。',
    '输出一个无空格的后序遍历字符串。',
    [['ABDECF\nDBEAFC', 'DEBFCA'], ['ABCD\nABCD', 'DCBA'], ['Z\nZ', 'Z']],
    '前序区间的第一个字母是根。用根在中序区间的位置求左子树的长度，对左右子树递归，最后输出根。',
    '左子树或右子树可以为空；前序中右子树从根之后再跳过整个左子树的位置开始。',
    String.raw`    string preorder, inorder;
    cin >> preorder >> inorder;
    int inorderPosition[26] = {};
    for (int i = 0; i < static_cast<int>(inorder.size()); ++i) {
        inorderPosition[inorder[i] - 'A'] = i;
    }
    printPostorder(preorder, inorderPosition, 0, 0, static_cast<int>(preorder.size()));`,
    String.raw`void printPostorder(const string &preorder, const int inorderPosition[],
                    int preorderStart, int inorderStart, int length) {
    if (length == 0) {
        return;
    }
    char root = preorder[preorderStart];
    int middle = inorderPosition[root - 'A'];
    int leftLength = middle - inorderStart;
    printPostorder(preorder, inorderPosition, preorderStart + 1, inorderStart, leftLength);
    printPostorder(preorder, inorderPosition, preorderStart + 1 + leftLength,
                   middle + 1, length - 1 - leftLength);
    cout << root;
}`),
  exercise(7, 3, '查二叉搜索树里的层数', 'BST 插入、查找与退化边界',
    '把给定的互异整数按输入顺序插入一棵空的二叉搜索树。插入时比当前节点小就向左，大就向右。随后查找指定整数并输出其深度，根节点深度为 0。',
    '第一行两个整数 n、q（1 ≤ n,q ≤ 2000）。第二行 n 个互异整数，第三行 q 个查询整数。各整数的绝对值不超过 1000000000。',
    '按查询顺序输出 q 个深度，相邻数字用一个空格分隔；查找不到时输出 -1。',
    [['5 4\n8 3 10 1 6\n8 6 10 4', '0 2 1 -1'], ['4 3\n-4 -3 -2 -1\n-1 -4 0', '3 0 -1']],
    '用节点下标记录左右孩子，-1 表示没有该孩子。插入与查找都从根出发，每次只向一边移动。',
    '单调输入可能形成一条链，最深节点的深度是 n−1。查找走到空孩子时输出 -1。',
    String.raw`    int n, q, key;
    cin >> n >> q >> key;
    vector<SearchNode> tree;
    tree.reserve(n);
    tree.push_back({key, -1, -1});
    for (int i = 1; i < n; ++i) {
        cin >> key;
        int current = 0;
        while (true) {
            int &child = (key < tree[current].key) ? tree[current].left : tree[current].right;
            if (child == -1) {
                child = static_cast<int>(tree.size());
                tree.push_back({key, -1, -1});
                break;
            }
            current = child;
        }
    }
    for (int i = 0; i < q; ++i) {
        cin >> key;
        int current = 0, depth = 0;
        while (current != -1 && tree[current].key != key) {
            current = (key < tree[current].key) ? tree[current].left : tree[current].right;
            ++depth;
        }
        if (i > 0) {
            cout << ' ';
        }
        cout << (current == -1 ? -1 : depth);
    }`,
    String.raw`struct SearchNode {
    int key, left, right;
};`),
  exercise(7, 4, '冲突后去哪个槽位', '哈希取模与线性探测',
    '向初始为空的 M 槽哈希表依次插入键。每个键从 key % M 对应的槽位开始，遇到占用就向下一个槽位探测，从表尾回到表首。输出每个键实际占用的槽位。',
    '第一行两个整数 M、n（1 ≤ M,n ≤ 5000）。第二行 n 个互异的非负整数，每个不超过 1000000000。',
    '按插入顺序输出 n 个结果，用一个空格分隔。槽位编号为 0 到 M−1，表满时本次输出 -1。',
    [['5 6\n4 9 14 0 3 10', '4 0 1 2 3 -1'], ['1 2\n0 7', '0 -1']],
    '用 -1 标记空槽，冲突时把槽位更新为 (slot+1)%M。另存占用数，表满时直接报告失败。',
    '键 0 可以正常插入；最后一个槽位冲突时要回到下标 0。',
    String.raw`    int slotCount, n;
    cin >> slotCount >> n;
    vector<int> table(slotCount, -1);
    int occupied = 0;
    for (int i = 0; i < n; ++i) {
        int key;
        cin >> key;
        int slot = -1;
        if (occupied < slotCount) {
            slot = key % slotCount;
            while (table[slot] != -1) {
                slot = (slot + 1) % slotCount;
            }
            table[slot] = key;
            ++occupied;
        }
        if (i > 0) {
            cout << ' ';
        }
        cout << slot;
    }`),
  exercise(7, 5, '每个点的朋友数', '无向图与邻接表',
    '给定简单无向图，输出每个顶点的度数，即相邻顶点数量。',
    '第一行 n、m（1 ≤ n ≤ 10000，0 ≤ m ≤ 100000）；接下来 m 行各有 u、v（1 到 n），保证无自环、无重边。', '按 1 到 n 输出度数，以空格分隔。',
    [['4 2\n1 2\n2 3', '1 2 1 0'], ['1 0', '0']], '无向边要在两个端点的邻接表各记录一次。', '孤立点的度数是 0。',
    "    int n, m;\n    cin >> n >> m;\n    vector<vector<int>> g(n + 1);\n    while (m--) {\n        int u, v;\n        cin >> u >> v;\n        g[u].push_back(v);\n        g[v].push_back(u);\n    }\n    for (int i = 1; i <= n; i++) {\n        cout << (i > 1 ? \" \" : \"\") << g[i].size();\n    }\n    cout << \"\\n\";"),
  exercise(7, 6, '数出独立的通信区域', '图上 DFS、邻接表与连通分量',
    '每条通信线路都可以双向传递消息。能通过若干线路互相到达的站点属于同一区域，一个没有连接的站点也自成一个区域。求独立区域的数量。',
    '第一行两个整数 n、m（1 ≤ n ≤ 100000，0 ≤ m ≤ 200000）。接下来 m 行各有两个站点编号 u、v（1 ≤ u,v ≤ n），表示一条无向边，允许重边和自环。',
    '输出无向图的连通分量数量。',
    [['6 5\n1 2\n2 3\n3 1\n4 5\n4 5', '3'], ['4 0', '4'], ['1 1\n1 1', '1']],
    '扫描所有顶点。每遇到一个未访问的顶点，就将答案加一，并从它开始用栈做 DFS，标记整个分量。',
    '无向边要记入两个端点的邻接表；顶点入栈时就标记，防止重复入栈。',
    String.raw`    int n, m;
    cin >> n >> m;
    vector<vector<int>> neighbors(n + 1);
    for (int edge = 0; edge < m; ++edge) {
        int u, v;
        cin >> u >> v;
        neighbors[u].push_back(v);
        neighbors[v].push_back(u);
    }
    vector<bool> visited(n + 1, false);
    stack<int> pending;
    int regions = 0;
    for (int start = 1; start <= n; ++start) {
        if (visited[start]) {
            continue;
        }
        ++regions;
        visited[start] = true;
        pending.push(start);
        while (!pending.empty()) {
            int u = pending.top();
            pending.pop();
            for (int v : neighbors[u]) {
                if (!visited[v]) {
                    visited[v] = true;
                    pending.push(v);
                }
            }
        }
    }
    cout << regions;`),
  exercise(7, 7, '消息经过几次转发', '图上的 BFS 与不可达状态',
    '无向图每条边代表一次转发。求从 s 到 t 的最少转发次数，不连通输出 -1。',
    '第一行 n、m、s、t（1 ≤ n ≤ 10000，0 ≤ m ≤ 100000，1 ≤ s,t ≤ n）；之后 m 行各为边 u、v。保证无自环、无重边。', '输出最少次数或 -1。',
    [['4 3 1 4\n1 2\n2 3\n3 4', '3'], ['2 0 1 2', '-1']], '距离数组以 -1 表示未访问，源点距离为 0。', 's=t 时答案为 0。',
    "    int n, m, s, t;\n    cin >> n >> m >> s >> t;\n    vector<vector<int>> g(n + 1);\n    while (m--) {\n        int u, v;\n        cin >> u >> v;\n        g[u].push_back(v);\n        g[v].push_back(u);\n    }\n    vector<int> d(n + 1, -1);\n    queue<int> q;\n    q.push(s);\n    d[s] = 0;\n    while (!q.empty()) {\n        int u = q.front();\n        q.pop();\n        for (int v : g[u]) {\n            if (d[v] == -1) {\n                d[v] = d[u] + 1;\n                q.push(v);\n            }\n        }\n    }\n    cout << d[t] << \"\\n\";"),
  exercise(7, 8, '用最少配重拼出目标', '子集搜索、剩余和剪枝与最优性剪枝',
    '有 n 块配重，每块最多选一次。选出的质量总和必须恰好等于目标 t，求最少选几块。相同质量的配重可以同时选用。',
    '第一行两个整数 n、t（1 ≤ n ≤ 24，0 ≤ t ≤ 240000）；第二行 n 个整数，表示每块配重的质量（1 到 10000）。',
    '输出最少块数；无解输出 -1。',
    [['5 13\n9 8 5 3 2', '2'], ['3 7\n2 4 6', '-1'], ['2 0\n5 5', '0'], ['3 10\n5 5 12', '2']],
    '递归枚举每块的选与不选。先算出每个位置之后的剩余总质量，并把已找到的最少块数作为上界。',
    '剩余目标等于后缀和时仍可能有解；目标为 0 时空集就能达成。',
    String.raw`    int n, target;
    cin >> n >> target;
    vector<int> weight(n), suffix(n + 1, 0);
    for (int &value : weight) {
        cin >> value;
    }
    sort(weight.begin(), weight.end(), greater<int>());
    for (int i = n - 1; i >= 0; --i) {
        suffix[i] = weight[i] + suffix[i + 1];
    }
    int best = n + 1;
    searchWeights(weight, suffix, 0, target, 0, best);
    cout << (best <= n ? best : -1);`,
    String.raw`void searchWeights(const vector<int> &weight, const vector<int> &suffix,
                   int index, int remaining, int used, int &best) {
    if (used >= best || remaining < 0 || remaining > suffix[index]) {
        return;
    }
    if (remaining == 0) {
        best = used;
        return;
    }
    // 当 index 到达末尾时，正的 remaining 已经被后缀和剪掉。
    searchWeights(weight, suffix, index + 1, remaining - weight[index], used + 1, best);
    searchWeights(weight, suffix, index + 1, remaining, used, best);
}`),
  exercise(7, 9, '最长不下降队伍', '线性 DP 与状态转移',
    '从序列中选出若干数，保持原先顺序，要求后一个不小于前一个。求最多能选几个，所选元素不必连续。',
    '第一行 n（1 ≤ n ≤ 2000）；第二行 n 个整数，绝对值不超过 1000000000。', '输出最长不下降子序列长度。',
    [['5\n3 1 2 2 4', '4'], ['3\n5 4 3', '1']], 'dp[i] 表示以第 i 个数结尾的最优长度，从前面不大于它的数转移。', '相等的元素可以连续选入；不要求原数组连续。',
    "    int n;\n    cin >> n;\n    vector<int> a(n), d(n, 1);\n    for (int &x : a) {\n        cin >> x;\n    }\n    int ans = 1;\n    for (int i = 0; i < n; i++) {\n        for (int j = 0; j < i; j++) {\n            if (a[j] <= a[i]) {\n                d[i] = max(d[i], d[j] + 1);\n            }\n        }\n        ans = max(ans, d[i]);\n    }\n    cout << ans << \"\\n\";"),
  exercise(7, 10, '库存有限的救援背包', '多重背包、二进制拆分与倒序更新',
    '救援站有 n 种物资，每种物资的单件重量、价值和库存已知。每种最多拿库存件数，总重量不能超过背包容量。求背包可装物资的最大总价值。',
    '第一行两个整数 n、W（1 ≤ n ≤ 100，0 ≤ W ≤ 10000）。接下来 n 行各有三个整数 w、v、c，分别为重量、价值、库存（1 ≤ w ≤ 100000，1 ≤ v ≤ 1000000，0 ≤ c ≤ 1000000000）。',
    '输出最大总价值。',
    [['3 10\n2 3 2\n3 5 2\n5 9 1', '17'], ['1 8\n2 7 2', '14'], ['2 0\n1 7 10\n2 9 0', '0']],
    '先用 W/w 限制实际可能选的件数，再按 1、2、4 等件数拆出整组，最后一组取剩余件数。每组作为一个 0/1 背包物品处理，容量从大到小更新。',
    '库存为 0 或物品放不进背包时无需处理；组价值和答案都可能超出 int 范围。',
    String.raw`    int n, capacity;
    cin >> n >> capacity;
    vector<long long> dp(capacity + 1);
    for (int type = 0; type < n; ++type) {
        int weight, value, stock;
        cin >> weight >> value >> stock;
        int remaining = min(stock, capacity / weight);
        for (int power = 1; remaining > 0; power *= 2) {
            int take = min(power, remaining);
            remaining -= take;
            int groupWeight = take * weight;
            long long groupValue = 1LL * take * value;
            for (int c = capacity; c >= groupWeight; --c) {
                dp[c] = max(dp[c], dp[c - groupWeight] + groupValue);
            }
        }
    }
    cout << dp[capacity];`),
  exercise(7, 11, '复制实验记录盒', '自动与动态对象、深拷贝构造和静态存活计数',
    '一个记录盒独占一块动态分配的整数空间。先创建自动对象 a，存入 x。在内层作用域用 a 拷贝构造 b，用 b 拷贝构造动态对象 c，再分别把 b、c 的值改为 y、z。离开内层作用域后，读取 a、c，再显式删除 c。用类的静态变量记录存活对象数。',
    '一行三个整数 x、y、z（绝对值不超过 1000000000）。',
    '输出四行：第一行输出创建 a 后的存活数；第二行输出内层修改后的存活数及 a、b、c 的值；第三行输出离开内层后的存活数及 a、c 的值；第四行输出删除 c 后的存活数。同一行用空格分隔。',
    [['4 9 -2', '1\n3 4 9 -2\n2 4 -2\n1'], ['0 0 8', '1\n3 0 0 8\n2 0 8\n1']],
    '拷贝构造时为副本申请新空间并复制整数。普通构造和拷贝构造均加一，析构减一，静态成员函数返回计数。',
    '内层花括号结束时只析构 b；指针变量 c 声明在外层，动态对象要等到显式 delete 才析构。',
    String.raw`    int x, y, z;
    cin >> x >> y >> z;
    Record a(x);
    cout << Record::alive() << '\n';
    Record *c;
    {
        Record b(a);
        c = new Record(b);
        b.write(y);
        c->write(z);
        cout << Record::alive() << ' ' << a.read() << ' ' << b.read() << ' ' << c->read() << '\n';
    }
    cout << Record::alive() << ' ' << a.read() << ' ' << c->read() << '\n';
    delete c;
    cout << Record::alive();`,
    String.raw`class Record {
    int *value;
    static int liveCount;

public:
    explicit Record(int initial) : value(new int(initial)) { ++liveCount; }
    Record(const Record &other) : value(new int(*other.value)) { ++liveCount; }
    Record &operator=(const Record &) = delete;
    ~Record() { delete value; --liveCount; }

    int read() const { return *value; }
    void write(int next) { *value = next; }
    static int alive() { return liveCount; }
};

int Record::liveCount = 0;`),
  exercise(7, 12, '终端的两种报告方式', '基类指针的静态类型与虚函数动态分派',
    '有三种终端：基础型（0）、倍增型（1）和偏移型（2）。虚函数 report(x) 分别返回 x、2x、x+5；同名非虚函数 label() 分别返回 0、1、2。每次把对应对象交给 Terminal* 指针，再用该指针调用这两个函数。',
    '第一行一个整数 q（1 ≤ q ≤ 100000）。接下来 q 行各有 type、x（0 ≤ type ≤ 2，|x| ≤ 10^9）。',
    '每次查询输出 report(x) 和 label() 的实际返回值，用一个空格分隔。',
    [['3\n0 7\n1 7\n2 7', '7 0\n14 0\n12 0'], ['2\n1 -1000000000\n2 -5', '-2000000000 0\n0 0']],
    '使用 override 让编译器检查覆盖。指针指向的对象决定 report 的实现，指针的声明类型决定非虚函数 label 的实现。',
    '三种对象可以提前构造并重复使用。即使指针改指另一个对象，它仍是 Terminal*。',
    String.raw`    int q;
    cin >> q;
    Terminal basic;
    Doubler doubler;
    Offset offset;
    Terminal *terminals[] = {&basic, &doubler, &offset};
    for (int i = 0; i < q; ++i) {
        int type;
        long long x;
        cin >> type >> x;
        Terminal *terminal = terminals[type];
        if (i > 0) {
            cout << '\n';
        }
        cout << terminal->report(x) << ' ' << terminal->label();
    }`,
    String.raw`class Terminal {
public:
    virtual long long report(long long x) const { return x; }
    int label() const { return 0; }
    virtual ~Terminal() = default;
};

class Doubler : public Terminal {
public:
    long long report(long long x) const override { return 2 * x; }
    int label() const { return 1; }
};

class Offset : public Terminal {
public:
    long long report(long long x) const override { return x + 5; }
    int label() const { return 2; }
};`),
  exercise(7, 13, '哪些关键词跨组出现', 'STL set 组内去重与 map 有序计数',
    '每个兴趣小组提交若干关键词，同一组重复提交的词只计一次。统计每个词出现过的小组数量，输出至少在 t 个不同小组出现的词和对应组数。',
    '第一行两个整数 g、t（1 ≤ t ≤ g ≤ 1000）。接下来 g 行各有整数 k（0 ≤ k ≤ 100），后面跟着 k 个词。每个词由 1 到 20 个英文小写字母组成。',
    '按字典序输出符合条件的词，每行输出一个词和出现的组数，用空格分隔；若没有符合条件的词，输出 NONE。',
    [['3 2\n4 robot lens robot map\n3 lens robot lens\n2 robot map', 'lens 2\nmap 2\nrobot 3'], ['2 2\n3 code code code\n0', 'NONE']],
    '每读一组，先用 set 去重；再对 set 中的词更新 map 中的组数。遍历 map 时，词已按字典序排列。',
    '每组要创建新的 set；重复提交次数不能用来替代出现的组数。',
    String.raw`    int groups, threshold;
    cin >> groups >> threshold;
    map<string, int> groupFrequency;
    for (int group = 0; group < groups; ++group) {
        int words;
        cin >> words;
        set<string> uniqueWords;
        for (int i = 0; i < words; ++i) {
            string word;
            cin >> word;
            uniqueWords.insert(word);
        }
        for (const string &word : uniqueWords) {
            ++groupFrequency[word];
        }
    }
    bool printed = false;
    for (const auto &entry : groupFrequency) {
        if (entry.second >= threshold) {
            if (printed) {
                cout << '\n';
            }
            cout << entry.first << ' ' << entry.second;
            printed = true;
        }
    }
    if (!printed) {
        cout << "NONE";
    }`),
  exercise(7, 14, '审查排序后的原始位置', '键值顺序、排列合法性与排序稳定性',
    '给出原始的 n 个键，以及某排序程序输出的 n 个原始下标。判断这次结果是不是完整的按键升序排列，再判断相同键的记录是否保持了原始顺序。',
    '第一行一个整数 n（1 ≤ n ≤ 100000）；第二行 n 个整数键（绝对值不超过 10^9）；第三行 n 个原始下标（0 到 n+1，合法下标为 1 到 n）。',
    '如果下标越界、重复，或键出现降序，输出 INVALID；否则，同键记录保持原始顺序输出 STABLE，其余输出 UNSTABLE。',
    [['5\n3 1 3 2 1\n2 5 4 1 3', 'STABLE'], ['5\n3 1 3 2 1\n5 2 4 1 3', 'UNSTABLE'], ['3\n4 4 8\n1 1 3', 'INVALID'], ['3\n4 4 8\n2 1 0', 'INVALID'], ['3\n4 4 8\n3 1 2', 'INVALID']],
    '先判下标范围和重复，再比较相邻两项的键；键相等时才检查原始下标是否递增。一次扫描即可。',
    '即使已经发现同键逆序，也要继续检查结果是否合法；少于两个同键元素的输出可以是 STABLE。',
    String.raw`    int n;
    cin >> n;
    vector<int> key(n + 1);
    for (int i = 1; i <= n; ++i) {
        cin >> key[i];
    }
    vector<bool> seen(n + 1, false);
    bool stable = true;
    int previous = 0;
    for (int i = 0; i < n; ++i) {
        int id;
        cin >> id;
        if (id < 1 || id > n || seen[id] || (previous != 0 && key[id] < key[previous])) {
            cout << "INVALID";
            return 0;
        }
        if (previous != 0 && key[previous] == key[id] && previous > id) {
            stable = false;
        }
        seen[id] = true;
        previous = id;
    }
    cout << (stable ? "STABLE" : "UNSTABLE");`),
  exercise(7, 15, '按片区整组选派', '无向图连通分量与恰好装满的 0/1 背包',
    '一张无向图的每个顶点是一个站点，带有非负收益。每个连通片区必须整组选取或整组放弃。求恰好选 k 个站点时能得到的最大收益。',
    '第一行三个整数 n、m、k（1 ≤ n ≤ 600，0 ≤ m ≤ 3000，0 ≤ k ≤ n）；第二行 n 个整数收益（0 到 10^9）。接下来 m 行各有两个 1 到 n 的端点，允许重边。',
    '输出最大收益；无法恰好选到 k 个站点时输出 -1。',
    [['5 2 3\n3 4 8 1 5\n1 2\n3 4', '14'], ['4 3 1\n0 0 0 0\n1 2\n1 2\n3 4', '-1'], ['1 0 0\n9', '0'], ['1 0 1\n0', '0']],
    '先对每个连通片区求大小和总收益，把它当成一件背包物品。只令 dp[0] = 0，其余初始值为 -1。',
    '孤立点是大小为 1 的片区；倒序更新容量，跳过不可达的前驱，区分零收益与无解。',
    String.raw`    int n, m, target;
    cin >> n >> m >> target;
    vector<long long> value(n + 1);
    for (int v = 1; v <= n; ++v) {
        cin >> value[v];
    }
    vector<vector<int>> graph(n + 1);
    for (int i = 0; i < m; ++i) {
        int u, v;
        cin >> u >> v;
        graph[u].push_back(v);
        graph[v].push_back(u);
    }
    vector<bool> visited(n + 1, false);
    vector<long long> best(target + 1, -1);
    best[0] = 0;
    for (int root = 1; root <= n; ++root) {
        if (visited[root]) {
            continue;
        }
        vector<int> component{root};
        visited[root] = true;
        long long reward = 0;
        for (size_t i = 0; i < component.size(); ++i) {
            int u = component[i];
            reward += value[u];
            for (int v : graph[u]) {
                if (!visited[v]) {
                    visited[v] = true;
                    component.push_back(v);
                }
            }
        }
        int size = static_cast<int>(component.size());
        for (int used = target; used >= size; --used) {
            if (best[used - size] != -1) {
                best[used] = max(best[used], best[used - size] + reward);
            }
        }
    }
    cout << best[target];`),
  exercise(7, 16, '同分保持报名顺序', '稳定排序与数据关联',
    '按成绩从高到低排列参赛者，同分者保持输入时的先后顺序。输出姓名。',
    '第一行 n（1 ≤ n ≤ 10000）；接下来 n 行各有姓名和成绩。姓名是长度 1 到 20 的英文字母串，无空格，成绩为 0 到 100 的整数。', '每行输出一名参赛者姓名。',
    [['3\nBo 90\nAn 90\nCy 100', 'Cy\nBo\nAn'], ['1\nLi 0', 'Li']], '使用稳定排序，或保存报名序号作为第二关键字。', '同分不能按姓名排序。',
    "    int n;\n    cin >> n;\n    vector<pair<string, int>> a(n);\n    for (auto &p : a) {\n        cin >> p.first >> p.second;\n    }\n    stable_sort(a.begin(), a.end(),\n                [](const pair<string, int> &x, const pair<string, int> &y) { return x.second > y.second; });\n    for (auto p : a) {\n        cout << p.first << \"\\n\";\n    }"),
  exercise(8, 1, '给巡展排有顺序的节目', '乘法原理与首位受限的排列',
    '有 n 个互不相同的节目，要选 k 个并把它们排成一列，每个节目最多使用一次。其中恰有 m 个节目可以放在首位，后续位置对节目没有额外限制。求不同节目单的数量。',
    '一行三个整数 n、k、m（0 ≤ k,m ≤ n ≤ 20）。',
    '输出节目单数量；不选节目时，空节目单算一种。',
    [['5 3 2', '24'], ['5 3 0', '0'], ['0 0 0', '1'], ['20 20 20', '2432902008176640000']],
    'k>0 时，首位有 m 种选择，第二位还有 n−1 种选择，再往后每排一位就少一种选择。用乘法原理把各位置的选择数相乘。',
    '首位不能排的节目仍然可以排在后续位置；20! 需要用 long long 保存。',
    String.raw`    int n, k, starters;
    cin >> n >> k >> starters;
    long long arrangements = 1;
    if (k > 0) {
        arrangements = starters;
        for (int position = 1; position < k; ++position) {
            arrangements *= n - position;
        }
    }
    cout << arrangements;`),
  exercise(8, 2, '选出代表队', '组合数与杨辉三角',
    '从 n 人中选 k 人组成队伍，不考虑顺序。求不同队伍的数量。',
    '一行两个整数 n、k，0 ≤ k ≤ n ≤ 50。', '输出组合数，使用 64 位整数。',
    [['5 2', '10'], ['0 0', '1']], 'C(n,k)=C(n-1,k-1)+C(n-1,k)，边界 C(n,0)=1。', '选 0 人也有一种方案。',
    "    int n, k;\n    cin >> n >> k;\n    long long c[51][51] = {};\n    c[0][0] = 1;\n    for (int i = 1; i <= n; i++) {\n        c[i][0] = 1;\n        for (int j = 1; j <= i; j++) {\n            c[i][j] = c[i - 1][j - 1] + c[i - 1][j];\n        }\n    }\n    cout << c[n][k] << \"\\n\";"),
  exercise(8, 3, '抽到目标和的概率', '等可能无序数对、频次与最简分数',
    '袋中装有 n 张带数字的卡片，任意抽出两张，不放回。卡片即使数字相同也视为不同，每个由两张不同卡片组成的无序对等可能。求两张卡片上的数相加等于目标值的概率。',
    '第一行两个整数 n、target（2 ≤ n ≤ 100000，target 的绝对值不超过 2000000000）。第二行 n 个整数，数字的绝对值不超过 1000000000。',
    '以最简分数 p/q 输出概率，概率为 0 时输出 0/1，为 1 时输出 1/1。',
    [['5 4\n1 3 2 2 3', '3/10'], ['3 7\n-1 2 4', '0/1'], ['4 -2\n-1 -1 -1 -1', '1/1'], ['4 0\n-2 -1 1 2', '1/3']],
    '总方案数是 n×(n−1)/2。从左到右读取每张卡片，先累加前面数字等于 target−当前数字的卡片数，再记录当前数字。最后用最大公约数约分。',
    '先计数再加入频次表，避免卡片与自己配对。数对数量及 target−当前数字都要用 long long。',
    String.raw`    int n;
    long long target;
    cin >> n >> target;
    map<long long, int> previous;
    long long favorable = 0;
    for (int i = 0; i < n; ++i) {
        long long value;
        cin >> value;
        auto match = previous.find(target - value);
        if (match != previous.end()) {
            favorable += match->second;
        }
        ++previous[value];
    }
    long long total = 1LL * n * (n - 1) / 2;
    long long divisor = greatestCommonDivisor(favorable, total);
    cout << favorable / divisor << '/' << total / divisor;`,
    String.raw`long long greatestCommonDivisor(long long a, long long b) {
    while (b != 0) {
        long long remainder = a % b;
        a = b;
        b = remainder;
    }
    return a;
}`),
  exercise(8, 4, '给仪器做独立备份', '动态数组所有权、深拷贝与自赋值',
    '有两个整数缓冲区 A（编号 0）和 B（编号 1）。初始化 B 时要从 A 拷贝构造，此后两份数据互相独立。操作可以修改某个槽位、将一个缓冲区整体赋值给另一个，或读取一个槽位。',
    '第一行两个整数 n、q（1 ≤ n ≤ 1000，1 ≤ q ≤ 10000）；第二行 n 个初始整数。接下来 q 行，格式为 SET b i x、COPY d s 或 GET b i。b、d、s 为缓冲区编号，i 为 0 到 n−1 的下标，x 和初始整数的绝对值不超过 10^9。至少有一次 GET。',
    '每次 GET 输出一行对应槽位的值。COPY d s 表示把 s 的内容赋给 d，允许 d 与 s 相等。',
    [['3 7\n4 5 6\nSET 1 0 9\nGET 0 0\nCOPY 0 1\nSET 1 0 3\nGET 0 0\nGET 1 0\nGET 0 2', '4\n9\n3\n6'], ['1 3\n-4\nCOPY 0 0\nGET 0 0\nGET 1 0', '-4\n-4']],
    '用拷贝构造创建临时副本，成功后交换指针和长度。临时对象离开时会释放原来的缓冲区。',
    '自赋值必须保留内容；先申请再交换也能保证申请失败时原缓冲区仍有效。',
    String.raw`    int n, q;
    cin >> n >> q;
    Buffer a(n);
    for (int i = 0; i < n; ++i) {
        cin >> a.at(i);
    }
    Buffer b(a);
    Buffer *buffers[] = {&a, &b};
    bool printed = false;
    for (int i = 0; i < q; ++i) {
        string command;
        int index, slot;
        cin >> command >> index >> slot;
        if (command == "SET") {
            cin >> buffers[index]->at(slot);
        } else if (command == "COPY") {
            *buffers[index] = *buffers[slot];
        } else {
            if (printed) {
                cout << '\n';
            }
            cout << buffers[index]->at(slot);
            printed = true;
        }
    }`,
    String.raw`class Buffer {
    int length;
    int *data;

public:
    explicit Buffer(int n) : length(n), data(new int[n]{}) {}
    Buffer(const Buffer &other) : Buffer(other.length) {
        for (int i = 0; i < length; ++i) {
            data[i] = other.data[i];
        }
    }
    Buffer &operator=(const Buffer &other) {
        if (this != &other) {
            Buffer copy(other);
            swap(length, copy.length);
            swap(data, copy.data);
        }
        return *this;
    }
    ~Buffer() { delete[] data; }

    int &at(int index) { return data[index]; }
};`),
  exercise(8, 5, '给二维向量定义运算', '类模板、加法、点积与比较运算符',
    '实现类模板 Vec2<T>，用同一坐标类型表示二维向量。重载 + 得到坐标和，重载 * 得到点积，重载 < 按长度平方比较向量。用 Vec2<long long> 接收输入。',
    '一行四个整数 ax、ay、bx、by（绝对值不超过 10^9），依次表示向量 a、b 的坐标。',
    '共三行：第一行输出 a+b 的两个坐标，用空格分隔；第二行输出 a*b 的点积；第三行按长度平方比较，a 较短输出 -1，长度相同输出 0，a 较长输出 1。',
    [['1 2 3 -4', '4 -2\n-5\n-1'], ['3 4 -4 3', '-1 7\n0\n0'], ['1000000000 1000000000 1 0', '1000000001 1000000000\n1000000000\n1']],
    '比较长度平方可以避免开根号和浮点误差。利用同一个 < 分别判断 a<b 和 b<a。',
    '负坐标也按平方比较；相同长度的向量可以有不同坐标。乘法之前坐标就要是 long long。',
    String.raw`    Vec2<long long> a, b;
    cin >> a.x >> a.y >> b.x >> b.y;
    Vec2<long long> sum = a + b;
    cout << sum.x << ' ' << sum.y << '\n';
    cout << a * b << '\n';
    if (a < b) {
        cout << -1;
    } else {
        cout << (b < a ? 1 : 0);
    }`,
    String.raw`template <typename T>
struct Vec2 {
    T x, y;

    Vec2 operator+(const Vec2 &other) const {
        return {x + other.x, y + other.y};
    }

    T operator*(const Vec2 &other) const {
        return x * other.x + y * other.y;
    }

    bool operator<(const Vec2 &other) const {
        return (*this * *this) < (other * other);
    }
};`),
  exercise(8, 6, '统计数据管线的出入口', '有向图建模、入度出度与自环重边',
    '给出一张有向图。统计每个顶点的入度和出度，再统计入度为 0 的源点个数和出度为 0 的汇点个数。每条记录是一条边，重边逐条计数，自环为同一个顶点各贡献一个入度和出度。',
    '第一行两个整数 n、m（1 ≤ n ≤ 100000，0 ≤ m ≤ 200000）；接下来 m 行各有两个整数 u、v（1 ≤ u,v ≤ n），表示 u 指向 v。',
    '前 n 行按顶点编号输出入度和出度；最后一行输出源点个数和汇点个数。同一行用空格分隔。',
    [['4 4\n1 2\n1 2\n2 2\n2 3', '0 2\n3 2\n1 0\n0 0\n2 2'], ['2 0', '0 0\n0 0\n2 2']],
    '每读一条 u→v，只增加 u 的出度和 v 的入度。计数完成后再扫描所有顶点。',
    '孤立点既是源点又是汇点；源点和汇点也可能都不存在。',
    String.raw`    int n, m;
    cin >> n >> m;
    vector<int> incoming(n + 1, 0), outgoing(n + 1, 0);
    for (int i = 0; i < m; ++i) {
        int u, v;
        cin >> u >> v;
        ++outgoing[u];
        ++incoming[v];
    }
    int sources = 0, sinks = 0;
    for (int v = 1; v <= n; ++v) {
        cout << incoming[v] << ' ' << outgoing[v] << '\n';
        sources += incoming[v] == 0;
        sinks += outgoing[v] == 0;
    }
    cout << sources << ' ' << sinks;`),
  exercise(8, 7, '城市间最短路', 'Floyd 与重边处理',
    '给定带正权的无向图，求从 1 到 n 的最短距离，不连通输出 -1。',
    '第一行 n、m（1 ≤ n ≤ 100，0 ≤ m ≤ 10000）；之后 m 行各有 u、v、w（顶点编号 1 到 n，1 ≤ w ≤ 1000000），允许重边，无自环。',
    '输出最短距离或 -1。',
    [['3 3\n1 2 5\n2 3 2\n1 3 10', '7'], ['2 0', '-1']], '重边取最小权值，Floyd 的中转点 k 放最外层。', '单顶点时距离为 0；无穷大不能参与溢出的加法。',
    "    int n, m;\n    cin >> n >> m;\n    const long long INF = 1LL << 60;\n    vector<vector<long long>> d(n, vector<long long>(n, INF));\n    for (int i = 0; i < n; i++) {\n        d[i][i] = 0;\n    }\n    while (m--) {\n        int u, v;\n        long long w;\n        cin >> u >> v >> w;\n        --u;\n        --v;\n        d[u][v] = d[v][u] = min(d[u][v], w);\n    }\n    for (int k = 0; k < n; k++) {\n        for (int i = 0; i < n; i++) {\n            for (int j = 0; j < n; j++) {\n                if (d[i][k] != INF && d[k][j] != INF) {\n                    d[i][j] = min(d[i][j], d[i][k] + d[k][j]);\n                }\n            }\n        }\n    }\n    cout << (d[0][n - 1] == INF ? -1 : d[0][n - 1]) << \"\\n\";"),
  exercise(8, 8, '用最少成本连通观测站', 'Kruskal、并查集与连通性检查',
    '观测站之间有若干条可以铺设的双向线路，每条线路都有建设成本。选择线路使所有观测站连通，并使总建设成本最低。',
    '第一行两个整数 n、m（1 ≤ n ≤ 100000，0 ≤ m ≤ 200000）。接下来 m 行各有 u、v、w（1 ≤ u,v ≤ n，0 ≤ w ≤ 1000000000），表示一条候选线路及成本，允许重边和自环。',
    '输出最小生成树的总权值，无法连通全部观测站时输出 -1。',
    [['4 6\n1 2 3\n1 2 1\n2 3 2\n3 4 4\n1 4 8\n3 3 0', '7'], ['4 2\n1 2 1\n3 4 1', '-1'], ['1 0', '0']],
    '按成本从小到大扫描边。用并查集判断两端是否已经连通，只加入能合并两个分量的边。',
    '加入的边数必须达到 n−1；只有一个站点时无需建线。总成本用 long long。',
    String.raw`    int n, m;
    cin >> n >> m;
    vector<Edge> edges(m);
    for (Edge &edge : edges) {
        cin >> edge.u >> edge.v >> edge.cost;
    }
    sort(edges.begin(), edges.end(), [](const Edge &a, const Edge &b) {
        return a.cost < b.cost;
    });
    DisjointSets sets(n);
    int chosen = 0;
    long long total = 0;
    for (const Edge &edge : edges) {
        if (sets.join(edge.u, edge.v)) {
            total += edge.cost;
            if (++chosen == n - 1) {
                break;
            }
        }
    }
    cout << (chosen == n - 1 ? total : -1);`,
    String.raw`struct Edge {
    int u, v, cost;
};

class DisjointSets {
    vector<int> parent, size;

    int root(int vertex) {
        if (parent[vertex] != vertex) {
            parent[vertex] = root(parent[vertex]);
        }
        return parent[vertex];
    }

public:
    explicit DisjointSets(int n) : parent(n + 1), size(n + 1, 1) {
        for (int i = 1; i <= n; ++i) {
            parent[i] = i;
        }
    }

    bool join(int a, int b) {
        a = root(a);
        b = root(b);
        if (a == b) {
            return false;
        }
        if (size[a] < size[b]) {
            swap(a, b);
        }
        parent[b] = a;
        size[a] += size[b];
        return true;
    }
};`),
  exercise(8, 9, '相邻石堆合并', '区间 DP 与划分点',
    'n 堆石子排成一行，每次只能合并相邻的两堆，代价等于两堆石子数之和。求合成一堆的最小总代价。',
    '第一行 n（1 ≤ n ≤ 100）；第二行 n 个正整数，每堆 1 到 1000 颗石子。', '输出最小总代价。',
    [['3\n1 2 3', '9'], ['1\n7', '0']], '按区间长度递增，枚举最后一次合并的划分点，用前缀和计算区间石子数。', '一堆石子无需合并；不能任意挑选不相邻的两堆。',
    "    int n;\n    cin >> n;\n    vector<long long> s(n + 1);\n    for (int i = 1; i <= n; i++) {\n        cin >> s[i];\n        s[i] += s[i - 1];\n    }\n    vector<vector<long long>> d(n, vector<long long>(n));\n    for (int len = 2; len <= n; len++) {\n        for (int l = 0; l + len <= n; l++) {\n            int r = l + len - 1;\n            d[l][r] = 1LL << 60;\n            for (int k = l; k < r; k++) {\n                d[l][r] = min(d[l][r], d[l][k] + d[k + 1][r] + s[r + 1] - s[l]);\n            }\n        }\n    }\n    cout << d[0][n - 1] << \"\\n\";"),
  exercise(8, 10, '两次大幂相减再取模', '同余、负数取模与二进制快速幂',
    '给出两个可能为负的底数 a、b，求 a 的 e 次方与 b 的 e 次方之差，对 m 取模后的最小非负余数。指数为 0 时，两项幂均按 1 计算。',
    '一行四个整数 a、b、e、m。底数的绝对值不超过 1000000000，0 ≤ e ≤ 1000000000000000000，1 ≤ m ≤ 1000000000。',
    '输出 0 到 m−1 之间的一个整数。',
    [['2 3 3 7', '2'], ['-2 1 3 5', '1'], ['0 7 0 13', '0'], ['9 3 10 1', '0']],
    '分别用快速幂求两项的余数。先把底数归一到 0 到 m−1 的区间，相减后加 m 再取模。',
    '模数为 1 时结果一定是 0；指数和两个余数的乘积都用 long long。',
    String.raw`    long long a, b, exponent, modulus;
    cin >> a >> b >> exponent >> modulus;
    long long first = modularPower(a, exponent, modulus);
    long long second = modularPower(b, exponent, modulus);
    cout << (first - second + modulus) % modulus;`,
    String.raw`long long modularPower(long long base, long long exponent, long long modulus) {
    base = (base % modulus + modulus) % modulus;
    long long result = 1 % modulus;
    while (exponent > 0) {
        if (exponent & 1) {
            result = result * base % modulus;
        }
        base = base * base % modulus;
        exponent >>= 1;
    }
    return result;
}`),
  exercise(8, 11, '拆出二进制里所有亮位', 'lowbit、置位计数与无符号运算',
    '非负整数的二进制中，每个值为 1 的位都对应一个 2 的幂。统计这样的位数，并把各位对应的值按从小到大列出来。',
    '输入一个十进制整数 x（0 ≤ x ≤ 18446744073709551615）。',
    '先输出二进制中 1 的个数，再输出每个 1 对应的十进制值，用空格分隔。x 为 0 时只输出 0。',
    [['22', '3 2 4 16'], ['0', '0'], ['9223372036854775813', '3 1 4 9223372036854775808']],
    '在无符号类型中，用 x & (0ULL - x) 取得最低的一个 1 对应的值。减去该值再重复，就会从低位到高位拆完。',
    'x 可能超过带符号 64 位整数的最大值；使用 unsigned long long。x 为 0 时不进入循环。',
    String.raw`    unsigned long long x;
    cin >> x;
    vector<unsigned long long> bits;
    while (x != 0) {
        unsigned long long lowest = x & (0ULL - x);
        bits.push_back(lowest);
        x -= lowest;
    }
    cout << bits.size();
    for (unsigned long long bit : bits) {
        cout << ' ' << bit;
    }`),
  exercise(8, 12, '分治树总共做了多少事', '分治递推式逐层展开与 64 位计数',
    '规模为 1 时消耗 d 个工作单位。规模为 n>1 时，算法产生 a 个规模为 n/b 的子问题，并另外消耗 c×n 个单位。初始规模恰为 b^k，请计算整棵递归树的精确工作量。',
    '一行五个整数 a、b、k、c、d（1 ≤ a ≤ 10，2 ≤ b ≤ 10，0 ≤ k ≤ 12，0 ≤ c,d ≤ 1000）。',
    '输出 T(b^k) 的整数值。',
    [['2 2 3 1 1', '32'], ['3 2 2 1 2', '28'], ['7 3 0 12 5', '5'], ['10 10 12 1000 1000', '13000000000000000']],
    '从 T(1)=d 出发，每轮把规模乘以 b，再用 T(n)=a×T(n/b)+c×n 更新工作量。只做 k 轮。',
    '叶节点的 d 也要乘以对应的叶子数量；避免用浮点 pow 计算整数规模。',
    String.raw`    int a, b, k, c, d;
    cin >> a >> b >> k >> c >> d;
    long long size = 1, work = d;
    for (int level = 1; level <= k; ++level) {
        size *= b;
        work = a * work + c * size;
    }
    cout << work;`),
  exercise(8, 13, '清点顺序颠倒的货号', '归并计数、相等元素与 64 位逆序对',
    '给定一列货号，统计所有满足 i < j 且 a[i] > a[j] 的位置对。',
    '先输入一个整数 n（0 ≤ n ≤ 200000），再输入 n 个整数，每个数的绝对值不超过 1000000000。',
    '输出逆序对数量。',
    [['5\n3 1 2 2 0', '7'], ['4\n2 2 2 2', '0'], ['0', '0']],
    '将区间分成两半，递归求各自逆序对。归并时，如果右侧当前值严格小于左侧当前值，它会和左侧尚未归并的每个元素产生一个逆序对。',
    '相等时优先取左侧元素。降序序列的逆序对最多，n 较大时计数会超过 int 范围。',
    String.raw`    int n;
    cin >> n;
    vector<int> values(n), buffer(n);
    for (int &value : values) {
        cin >> value;
    }
    cout << countInversions(values, buffer, 0, n);`,
    String.raw`long long countInversions(vector<int> &values, vector<int> &buffer, int left, int right) {
    if (right - left <= 1) {
        return 0;
    }
    int middle = left + (right - left) / 2;
    long long total = countInversions(values, buffer, left, middle);
    total += countInversions(values, buffer, middle, right);
    int i = left, j = middle;
    for (int destination = left; destination < right; ++destination) {
        if (j == right || (i < middle && values[i] <= values[j])) {
            buffer[destination] = values[i++];
        } else {
            buffer[destination] = values[j++];
            total += middle - i;
        }
    }
    for (int index = left; index < right; ++index) {
        values[index] = buffer[index];
    }
    return total;
}`),
  exercise(8, 14, '游标越界后继续读写', '指针偏移、动态数组、异常捕获与状态保持',
    '整数带由动态数组保存，游标初始指向下标 0。MOVE d 把游标移动 d 格；SET d x 把当前游标偏移 d 格的位置写成 x，游标留在原处。若目标下标越界，抛出并捕获异常，随后继续处理剩余指令。失败的操作不更改游标或数组。',
    '第一行两个整数 n、q（1 ≤ n ≤ 10000，1 ≤ q ≤ 10000）；第二行 n 个初始值。接下来 q 行，每行是 MOVE d 或 SET d x。偏移、初始值及 x 的绝对值均不超过 10^9。',
    '每条指令输出一行：成功时输出 OK，越界时输出 ERR；随后输出处理后的游标下标及该下标当前的值，三项用空格分隔。',
    [['3 6\n8 9 10\nMOVE 1\nSET -1 4\nMOVE 2\nSET -2 7\nMOVE -1\nSET 0 -5', 'OK 1 9\nOK 1 9\nERR 1 9\nERR 1 9\nOK 0 4\nOK 0 -5'], ['1 3\n7\nMOVE -1000000000\nSET 1 9\nMOVE 0', 'ERR 0 7\nERR 0 7\nOK 0 7']],
    '先用整数算目标下标并检查范围，之后才做指针加法。用资源管理对象保证离开作用域时自动释放数组。',
    '游标不能指向尾后位置；越界后，下一条指令仍然从原游标位置计算。',
    String.raw`    int n, q;
    cin >> n >> q;
    Tape tape(n);
    for (int i = 0; i < n; ++i) {
        cin >> tape.at(i);
    }
    int cursor = 0;
    for (int i = 0; i < q; ++i) {
        string command;
        int offset;
        cin >> command >> offset;
        int destination = cursor + offset;
        int value = 0;
        if (command == "SET") {
            cin >> value;
        }
        if (i > 0) {
            cout << '\n';
        }
        try {
            int &cell = tape.at(destination);
            if (command == "MOVE") {
                cursor = destination;
            } else {
                cell = value;
            }
            cout << "OK";
        } catch (const OutsideTape &) {
            cout << "ERR";
        }
        cout << ' ' << cursor << ' ' << tape.at(cursor);
    }`,
    String.raw`struct OutsideTape {};

class Tape {
    int length;
    int *data;

public:
    explicit Tape(int n) : length(n), data(new int[n]{}) {}
    Tape(const Tape &) = delete;
    Tape &operator=(const Tape &) = delete;
    ~Tape() { delete[] data; }

    int &at(int index) {
        if (index < 0 || index >= length) {
            throw OutsideTape{};
        }
        return *(data + index);
    }
};`),
  exercise(8, 15, '从同一通信区选代表', '无向图连通分量、组合数与取模',
    '在无向图中选 k 个不同顶点组成无序代表队，队员必须全部属于同一个连通分量。求方案数对 p 取模的结果。k 为 0 时，整张图只产生一个空队。',
    '第一行四个整数 n、m、k、p（1 ≤ n ≤ 1000，0 ≤ m ≤ 10000，0 ≤ k ≤ n，1 ≤ p ≤ 2000000000）。接下来 m 行各给两个端点（1 到 n），允许重边和自环。',
    '输出方案数对 p 取模的结果。',
    [['6 5 2 3\n1 2\n1 2\n2 3\n4 5\n6 6', '1'], ['4 0 2 12', '0'], ['3 0 0 8', '1'], ['2 1 0 1\n1 2', '0']],
    '统计每种连通分量大小的出现次数。用杨辉三角从小到大滚动计算 C(s,k)，再按大小 s 汇总各分量的贡献。',
    '重边和自环不会增加分量大小；k>0 时每支队只属于一个分量。模数可以是合数或 1。',
    String.raw`    int n, m, k;
    long long modulus;
    cin >> n >> m >> k >> modulus;
    if (k == 0) {
        cout << 1 % modulus;
        return 0;
    }
    vector<vector<int>> graph(n + 1);
    for (int i = 0; i < m; ++i) {
        int u, v;
        cin >> u >> v;
        graph[u].push_back(v);
        graph[v].push_back(u);
    }
    vector<int> frequency(n + 1, 0);
    vector<bool> visited(n + 1, false);
    for (int start = 1; start <= n; ++start) {
        if (visited[start]) {
            continue;
        }
        vector<int> component{start};
        visited[start] = true;
        for (size_t i = 0; i < component.size(); ++i) {
            for (int neighbor : graph[component[i]]) {
                if (!visited[neighbor]) {
                    visited[neighbor] = true;
                    component.push_back(neighbor);
                }
            }
        }
        ++frequency[component.size()];
    }
    vector<long long> ways(k + 1, 0);
    ways[0] = 1 % modulus;
    long long answer = 0;
    for (int size = 1; size <= n; ++size) {
        for (int chosen = min(size, k); chosen >= 1; --chosen) {
            ways[chosen] = (ways[chosen] + ways[chosen - 1]) % modulus;
        }
        answer = (answer + frequency[size] * ways[k]) % modulus;
    }
    cout << answer;`),
  exercise(8, 16, '大指数取模', '快速幂与复杂度验证',
    '计算 a 的 b 次方对 m 取余的结果，要求时间复杂度 O(log b)。',
    '一行三个整数 a、b、m，1 ≤ a,m ≤ 1000000000，0 ≤ b ≤ 1000000000。', '输出余数。',
    [['2 10 1000', '24'], ['5 0 1', '0']], '按指数的二进制位拆解，每步平方并取模。', '指数为 0 时先得到 1，再对 m 取模；乘法用 long long。',
    "    long long a, b, m;\n    cin >> a >> b >> m;\n    long long ans = 1 % m;\n    a %= m;\n    while (b) {\n        if (b & 1) {\n            ans = ans * a % m;\n        }\n        a = a * a % m;\n        b >>= 1;\n    }\n    cout << ans << \"\\n\";"),
];
