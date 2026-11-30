import { exercise } from "./helper.js";

export const cppExercisesL5To6 = [
  exercise(5, 1, '质数清单的第 k 项', '埃氏筛与按顺序统计质数',
    '用筛法找出 [2,n] 内所有质数。输出质数总数和从小到大排列后的第 k 个质数，若不足 k 个则用 -1 表示。',
    '一行两个整数 n、k，1 ≤ n,k ≤ 100000。', '输出两个整数，用一个空格分隔。',
    [['20 5', '8 11'], ['10 5', '4 -1'], ['1 1', '0 -1']],
    '用数组标记合数。枚举到尚未标记的 i 时，从 i² 开始，每隔 i 个位置标记一个合数。',
    '从 2 开始统计；即使已找到第 k 个质数，也要继续统计总数。',
    String.raw`    int n, k;
    cin >> n >> k;
    vector<bool> composite(n + 1, false);
    for (int i = 2; i * i <= n; i++) {
        if (composite[i]) {
            continue;
        }
        for (int multiple = i * i; multiple <= n; multiple += i) {
            composite[multiple] = true;
        }
    }
    int total = 0, kth = -1;
    for (int i = 2; i <= n; i++) {
        if (composite[i]) {
            continue;
        }
        total++;
        if (total == k) {
            kth = i;
        }
    }
    cout << total << ' ' << kth;`),
  exercise(5, 2, '公约数和公倍数', '欧几里得算法与整数范围',
    '输入两个正整数，输出最大公约数和最小公倍数。', '一行两个整数 a、b，1 ≤ a,b ≤ 1000000000。', '输出最大公约数和最小公倍数，用空格分隔。',
    [['12 18', '6 36'], ['1 1000000000', '1 1000000000']], '反复用余数缩小问题，最小公倍数用 a/gcd*b。', '使用 long long，先除后乘。',
    "    long long a, b;\n    cin >> a >> b;\n    long long x = a, y = b;\n    while (y) {\n        long long r = x % y;\n        x = y;\n        y = r;\n    }\n    cout << x << \" \" << a / x * b << \"\\n\";"),
  exercise(5, 3, '超过整数范围的加法', '高精度加法与进位',
    '计算两个非负十进制整数的和，数字长度可能超过内置整数类型。',
    '两行，各一个最多 100 位的非负整数；除数字 0 外无前导零。', '输出两数之和，不含多余前导零。',
    [['99999999999999999999\n1', '100000000000000000000'], ['0\n0', '0']], '用字符串从末位相加，循环条件包含最后的进位。', '最高位产生进位时长度会增加。',
    "    string a, b, s;\n    cin >> a >> b;\n    int i = int(a.size()) - 1, j = int(b.size()) - 1, c = 0;\n    while (i >= 0 || j >= 0 || c) {\n        if (i >= 0) {\n            c += a[i--] - '0';\n        }\n        if (j >= 0) {\n            c += b[j--] - '0';\n        }\n        s += char('0' + c % 10);\n        c /= 10;\n    }\n    reverse(s.begin(), s.end());\n    cout << s << \"\\n\";"),
  exercise(5, 4, '百位数乘法', '高精度乘低精度与逐位进位',
    '计算一个最多 100 位的非负整数 a 与一个较小的非负整数 b 的乘积。',
    '一行两个数 a、b。a 由 1 到 100 个十进制数字组成，允许前导零；b 是 0 到 10000 的整数。',
    '输出十进制乘积；积为 0 时输出一个 0，其余结果无前导零。',
    [['99999999999999999999 10000', '999999999999999999990000'], ['12345 0', '0'], ['0009 12', '108']],
    '从低位到高位，用当前位乘 b 加上进位。将结果对 10 取余得到这一位，再除以 10 得到新进位。',
    '最高输入位处理完后，进位可能还有多位。检查乘以 0 和输入带前导零的情况。',
    String.raw`    string a, product;
    int b;
    cin >> a >> b;
    int carry = 0;
    for (int i = static_cast<int>(a.size()) - 1; i >= 0; i--) {
        int current = (a[i] - '0') * b + carry;
        product += static_cast<char>('0' + current % 10);
        carry = current / 10;
    }
    while (carry > 0) {
        product += static_cast<char>('0' + carry % 10);
        carry /= 10;
    }
    while (product.size() > 1 && product.back() == '0') {
        product.pop_back();
    }
    reverse(product.begin(), product.end());
    cout << product;`),
  exercise(5, 5, '拆出质因数清单', '试除、质因数重数与剩余质因数',
    '把正整数 n 分解为质因数的乘积，按从小到大的顺序列出所有质因数，重复的质因数也逐个列出。',
    '一个整数 n，1 ≤ n ≤ 1000000000000。', '输出质因数，用一个空格分隔；n 为 1 时输出 1。',
    [['12', '2 2 3'], ['49', '7 7'], ['1', '1']],
    '从 2 开始试除。只要当前因数还能整除剩余的 n，就继续除并记录这个因数。',
    '试到 d² 大于当前剩余的 n 时，若 n 仍大于 1，它本身就是最后一个质因数。',
    String.raw`    long long n;
    cin >> n;
    vector<long long> factors;
    for (long long d = 2; d * d <= n; d++) {
        while (n % d == 0) {
            factors.push_back(d);
            n /= d;
        }
    }
    if (n > 1) {
        factors.push_back(n);
    }
    if (factors.empty()) {
        cout << 1;
    }
    for (size_t i = 0; i < factors.size(); i++) {
        cout << (i > 0 ? " " : "") << factors[i];
    }`),
  exercise(5, 6, '把新卡片接到两端', '单链表节点创建、头尾指针与遍历',
    '桌上最初没有卡片。每条指令给出一张带整数的卡片，要求把它加入单向链表的最前端或最后端。执行完所有指令后，从链表头开始读出卡片。',
    '第一行一个整数 n（1 ≤ n ≤ 100000）。接下来 n 行各有字符 H 或 T 和整数 x（绝对值不超过 1000000000），分别表示把 x 加到链表头或链表尾。',
    '依次输出卡片上的整数，相邻数字用一个空格分隔。',
    [['5\nT 4\nH 2\nT 7\nH 1\nT 7', '1 2 4 7 7'], ['3\nH -2\nT 0\nH 5', '5 -2 0']],
    '维护 head 和 tail。新建节点时让 next 为空；插入第一张卡片时，头尾同时指向新节点。',
    '头插时别丢掉原来的头节点；输出后释放节点前先保存 next。',
    String.raw`    int n;
    cin >> n;
    Node *head = nullptr, *tail = nullptr;
    for (int i = 0; i < n; ++i) {
        char side;
        int value;
        cin >> side >> value;
        Node *node = new Node{value, nullptr};
        if (head == nullptr) {
            head = tail = node;
        } else if (side == 'H') {
            node->next = head;
            head = node;
        } else {
            tail->next = node;
            tail = node;
        }
    }
    while (head != nullptr) {
        cout << head->value;
        Node *next = head->next;
        delete head;
        head = next;
        if (head != nullptr) {
            cout << ' ';
        }
    }`,
    String.raw`struct Node {
    int value;
    Node *next;
};`),
  exercise(5, 7, '编辑编号队列', '单链表插入、删除与前驱节点',
    '从空序列开始，用单链表执行插入和删除。I p x 表示把 x 插到第 p 个位置，原来从该位置开始的元素后移。D p 表示删除第 p 个元素。位置均从 1 开始。',
    '第一行一个整数 q（1 ≤ q ≤ 2000）；接下来 q 行各一条操作。当前长度为 s 时，插入满足 1 ≤ p ≤ s+1，删除满足 1 ≤ p ≤ s；|x| ≤ 1000000。',
    '按顺序输出最终序列，元素用一个空格分隔；序列为空时输出 Empty。',
    [['6\nI 1 5\nI 2 8\nI 2 7\nD 1\nI 1 4\nD 3', '4 7'], ['2\nI 1 -3\nD 1', 'Empty'], ['3\nI 1 2\nI 1 2\nI 3 0', '2 2 0']],
    '设置一个哑头节点，每次先找到第 p 个位置的前驱，再修改前驱的 next 指针。',
    '检查空表插入、表头删除和表尾插入。删除节点时先把后继接回链表，再释放节点。',
    String.raw`    int q;
    cin >> q;
    Node head{0, nullptr};
    for (int i = 0; i < q; i++) {
        char operation;
        int position;
        cin >> operation >> position;
        Node *previous = &head;
        for (int step = 1; step < position; step++) {
            previous = previous->next;
        }
        if (operation == 'I') {
            int value;
            cin >> value;
            previous->next = new Node{value, previous->next};
        } else {
            Node *removed = previous->next;
            previous->next = removed->next;
            delete removed;
        }
    }
    if (head.next == nullptr) {
        cout << "Empty";
    }
    while (head.next != nullptr) {
        Node *current = head.next;
        cout << current->value;
        head.next = current->next;
        delete current;
        if (head.next != nullptr) {
            cout << ' ';
        }
    }`,
    String.raw`struct Node {
    int value;
    Node *next;
};`),
  exercise(5, 8, '在环形展台上移动', '双向循环链表与整圈取余',
    'n 件展品围成一圈，当前停在第 1 件。每条指令指定移动方向和步数，输出移动后停在的展品编号。下一条指令从当前展品继续。',
    '第一行两个整数 n、q（1 ≤ n,q ≤ 2000）。展品从 1 到 n 顺时针编号。接下来 q 行各有字符 L 或 R 和整数 k（0 ≤ k ≤ 1000000000），分别表示逆时针或顺时针走 k 步。',
    '按指令顺序输出 q 个展品编号，相邻数字用一个空格分隔。',
    [['5 5\nL 1\nR 2\nR 5\nL 0\nL 8', '5 2 2 2 4'], ['1 3\nR 9\nL 1000000000\nR 0', '1 1 1']],
    '每个节点保存顺时针和逆时针邻居的指针。走满 n 步会回到原位，所以先对 n 取余。',
    '第一个和最后一个节点互为邻居；只有一个节点时，两个方向都指向自己。',
    String.raw`    int n, q;
    cin >> n >> q;
    vector<Stand> stands(n);
    for (int i = 0; i < n; ++i) {
        stands[i].id = i + 1;
        stands[i].previous = &stands[(i + n - 1) % n];
        stands[i].next = &stands[(i + 1) % n];
    }
    const Stand *current = &stands[0];
    for (int query = 0; query < q; ++query) {
        char direction;
        int steps;
        cin >> direction >> steps;
        steps %= n;
        for (int step = 0; step < steps; ++step) {
            current = (direction == 'L') ? current->previous : current->next;
        }
        if (query > 0) {
            cout << ' ';
        }
        cout << current->id;
    }`,
    String.raw`struct Stand {
    int id;
    Stand *previous;
    Stand *next;
};`),
  exercise(5, 9, '报数到点就出圈', '约瑟夫问题与循环链表模拟',
    'n 个人按编号 1 到 n 围成一圈，从 1 号开始报 1。报到 m 的人出圈，从他的下一位重新报 1，直到所有人出圈。',
    '一行两个整数 n、m，1 ≤ n ≤ 2000，1 ≤ m ≤ 1000000000。',
    '按出圈顺序输出 n 个编号，用一个空格分隔。',
    [['5 3', '3 1 5 2 4'], ['4 1', '1 2 3 4'], ['1 1000000000', '1']],
    '用 next[i] 记录 i 的下一位。从本轮报 1 的人开始走 m-1 步，走完整圈的步数可以取模去掉。',
    '删除后要从被删者的下一位重新报 1。m 为 1 时，本轮第一位直接出圈。',
    String.raw`    int n, m;
    cin >> n >> m;
    vector<int> next(n + 1);
    for (int i = 1; i < n; i++) {
        next[i] = i + 1;
    }
    next[n] = 1;
    int previous = n;
    for (int remaining = n; remaining > 0; remaining--) {
        int steps = (m - 1) % remaining;
        for (int i = 0; i < steps; i++) {
            previous = next[previous];
        }
        int removed = next[previous];
        cout << (remaining < n ? " " : "") << removed;
        next[previous] = next[removed];
    }`),
  exercise(5, 10, '第一次出现的位置', '二分与边界收缩',
    '在非递减数组中查找 x 第一次出现的位置。位置从 1 开始，不存在输出 -1，要求 O(log n) 查询。',
    '第一行 n、x（1 ≤ n ≤ 100000，|x| ≤ 1000000000）；第二行 n 个非递减整数，绝对值不超过 1000000000。', '输出位置或 -1。',
    [['5 3\n1 3 3 3 8', '2'], ['1 2\n1', '-1']], '找第一个大于等于 x 的位置，然后检查是否等于 x。', '重复值、x 小于最小值、大于最大值都要测试。',
    "    int n, x;\n    cin >> n >> x;\n    vector<int> a(n);\n    for (int &v : a) {\n        cin >> v;\n    }\n    int l = 0, r = n;\n    while (l < r) {\n        int m = l + (r - l) / 2;\n        if (a[m] < x) {\n            l = m + 1;\n        } else {\n            r = m;\n        }\n    }\n    cout << ((l < n && a[l] == x) ? l + 1 : -1) << \"\\n\";"),
  exercise(5, 11, '把两半各自排好', '分治、归并排序与辅助数组',
    '用归并排序将 n 个整数排成非递减顺序。把序列分成两半，递归排好每一半，再将两半合并。',
    '第一行一个整数 n（1 ≤ n ≤ 100000）；第二行 n 个整数，每个数的绝对值不超过 1000000000。',
    '输出排序后的 n 个整数，用一个空格分隔。',
    [['7\n8 -3 5 -3 2 9 0', '-3 -3 0 2 5 8 9'], ['1\n-8', '-8'], ['4\n4 3 2 1', '1 2 3 4']],
    '用两个下标分别指向两半未取出的第一个元素。每次取较小项写入辅助数组，最后复制回原数组。',
    '长度为 1 时结束递归。合并时如果一半先取完，要把另一半的剩余元素全部写入。',
    String.raw`    int n;
    cin >> n;
    vector<int> values(n), buffer(n);
    for (int &value : values) {
        cin >> value;
    }
    mergeSort(values, buffer, 0, n);
    for (int i = 0; i < n; i++) {
        cout << (i > 0 ? " " : "") << values[i];
    }`,
    String.raw`void mergeSort(vector<int> &values, vector<int> &buffer, int left, int right) {
    if (right - left <= 1) {
        return;
    }
    int middle = left + (right - left) / 2;
    mergeSort(values, buffer, left, middle);
    mergeSort(values, buffer, middle, right);

    int i = left, j = middle, position = left;
    while (i < middle && j < right) {
        if (values[i] <= values[j]) {
            buffer[position++] = values[i++];
        } else {
            buffer[position++] = values[j++];
        }
    }
    while (i < middle) {
        buffer[position++] = values[i++];
    }
    while (j < right) {
        buffer[position++] = values[j++];
    }
    for (int k = left; k < right; k++) {
        values[k] = buffer[k];
    }
}`),
  exercise(5, 12, '让接水队伍少等一会儿', '贪心排序与相邻交换论证',
    '只有一个水龙头，大家同时到达。每个人的等待时间等于排在他前面的人用水龙头的时间之和。重新安排队伍，求所有人等待时间之和的最小值。',
    '第一行一个整数 n（1 ≤ n ≤ 100000）。第二行 n 个接水时长，每个时长为 1 到 1000000 的整数。',
    '输出最小的总等待时间。',
    [['4\n5 2 2 1', '9'], ['1\n12', '0'], ['3\n5 5 5', '15']],
    '考虑相邻两人：先让耗时较短的人接水，只会缩短这两人中的等待时间，后面的人等待时间不变。因此按耗时从小到大排队。',
    '第一个人等待 0，最后一个人的接水时长不会增加任何人的等待时间；累加用 long long。',
    String.raw`    int n;
    cin >> n;
    vector<int> times(n);
    for (int &time : times) {
        cin >> time;
    }
    sort(times.begin(), times.end());
    long long elapsed = 0, totalWait = 0;
    for (int time : times) {
        totalWait += elapsed;
        elapsed += time;
    }
    cout << totalWait;`),
  exercise(5, 13, '递归分堆的记忆账本', '记忆化搜索与重叠子问题',
    '一堆物资含 n 件。空堆视为一个终点；非空堆分成大小为 n ÷ 2 和 n ÷ 3 的两堆（均向下取整），两堆分别继续处理。给出多个初始堆大小，分别求最终能得到多少个空堆。',
    '第一行一个整数 q（1 ≤ q ≤ 1000）。第二行 q 个整数 n（0 ≤ n ≤ 1000000000）。',
    '按查询顺序输出 q 个答案，相邻数字用一个空格分隔。',
    [['4\n0 1 2 6', '1 2 3 7'], ['3\n3 4 3', '4 5 4']],
    '令 f(0)=1。对于 n>0，先查缓存；缓存未命中时才递归计算 f(n/2)+f(n/3)，再保存结果。',
    '两个子堆大小相等时也要分别贡献终点数；多个查询可以共用缓存。',
    String.raw`    int q;
    cin >> q;
    map<int, long long> memo{{0, 1}};
    for (int query = 0; query < q; ++query) {
        int n;
        cin >> n;
        if (query > 0) {
            cout << ' ';
        }
        cout << emptyPiles(n, memo);
    }`,
    String.raw`long long emptyPiles(int size, map<int, long long> &memo) {
    auto found = memo.find(size);
    if (found != memo.end()) {
        return found->second;
    }
    long long left = emptyPiles(size / 2, memo);
    long long right = emptyPiles(size / 3, memo);
    long long result = left + right;
    memo[size] = result;
    return result;
}`),
  exercise(5, 14, '算法能赶上时限吗', '精确操作次数、倍增层数与 64 位整数',
    '评测器用可执行的基本操作数表示时间预算。算法 L 执行 n 次操作，算法 D 执行 n × ⌈log₂ n⌉ 次操作，算法 Q 执行 n² 次操作。对每组查询计算操作数，并判断是否超出预算。',
    '第一行一个整数 q（1 ≤ q ≤ 10000）。接下来 q 行各有算法代号 L、D 或 Q，以及两个整数 n、b（1 ≤ n ≤ 1000000000，0 ≤ b ≤ 1000000000000000000），b 是预算。',
    '每组查询输出一行，依次为操作次数和判定结果，中间用一个空格。次数不超过预算时输出 OK，否则输出 TIMEOUT。',
    [['4\nL 5 5\nQ 5 24\nD 9 36\nD 8 23', '5 OK\n25 TIMEOUT\n36 OK\n24 TIMEOUT'], ['2\nD 1 0\nQ 1000000000 1000000000000000000', '0 OK\n1000000000000000000 OK']],
    '从 1 开始不断翻倍，直到首次达到或超过 n；翻倍次数就是 ⌈log₂ n⌉，无需调用浮点函数。',
    'n 为 1 时 D 的操作次数为 0；恰好用完预算仍然符合时限。平方前确保乘法用 long long。',
    String.raw`    int q;
    cin >> q;
    for (int query = 0; query < q; ++query) {
        char algorithm;
        long long n, budget;
        cin >> algorithm >> n >> budget;
        long long operations = n;
        if (algorithm == 'Q') {
            operations = n * n;
        } else if (algorithm == 'D') {
            int layers = 0;
            for (long long size = 1; size < n; size *= 2) {
                ++layers;
            }
            operations = n * layers;
        }
        if (query > 0) {
            cout << '\n';
        }
        cout << operations << ' ' << (operations <= budget ? "OK" : "TIMEOUT");
    }`),
  exercise(5, 15, '切出尽可能长的灯带', '二分答案、可行性与闭区间边界',
    '有 n 根灯带，要切出至少 k 段等长的灯带。每段长度必须是正整数，不同灯带不能拼接，余料可以丢弃。求最大可行长度。',
    '第一行两个整数 n、k（1 ≤ n ≤ 100000，1 ≤ k ≤ 100000000000000）。第二行 n 个整数表示原灯带长度，每根长 1 到 1000000000。',
    '输出最大可行整数长度。如果连长度为 1 的段数都不足，输出 0。',
    [['4 11\n8 7 4 9', '2'], ['2 5\n2 2', '0'], ['2 1\n3 10', '10']],
    '试切长度 mid 时，每根灯带能提供 length/mid 段。够 k 段就记录 mid 并找更长的长度，否则找更短的长度。',
    '搜索从 1 开始，避免除以 0；总段数与目标段数都用 long long。',
    String.raw`    int n;
    long long target;
    cin >> n >> target;
    vector<int> lengths(n);
    int left = 1, right = 0, best = 0;
    for (int &length : lengths) {
        cin >> length;
        right = max(right, length);
    }
    while (left <= right) {
        int mid = left + (right - left) / 2;
        long long pieces = 0;
        for (int length : lengths) {
            pieces += length / mid;
        }
        if (pieces >= target) {
            best = mid;
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }
    cout << best;`),
  exercise(5, 16, '最多参加几场活动', '贪心与区间选择',
    '每场活动占用半开区间 [s,e)，同一时刻只能参加一场。求最多能完整参加多少场。结束时刻等于下一场开始时刻允许衔接。',
    '第一行 n（1 ≤ n ≤ 100000）；接下来 n 行各有 s、e，0 ≤ s < e ≤ 1000000000。', '输出最多场数。',
    [['4\n1 3\n2 4\n3 5\n5 6', '3'], ['2\n0 5\n0 5', '1']], '按结束时间排序，再依次选择不冲突的活动。', '解释为什么选最早结束的，而不是最早开始的。',
    "    int n;\n    cin >> n;\n    vector<pair<int, int>> a(n);\n    for (auto &p : a) {\n        cin >> p.second >> p.first;\n    }\n    sort(a.begin(), a.end());\n    int last = -1, c = 0;\n    for (auto p : a) {\n        if (p.second >= last) {\n            c++;\n            last = p.first;\n        }\n    }\n    cout << c << \"\\n\";"),
  exercise(6, 1, '查找树里的邻居', '完全二叉树编号与父子关系',
    '一棵完全二叉树从根开始逐层编号，每层从左到右，编号依次为 1 到 n。给定节点 x，找出它的父节点、左孩子和右孩子。',
    '一行两个整数 n、x，1 ≤ x ≤ n ≤ 1000000000。',
    '依次输出父节点、左孩子和右孩子编号，用一个空格分隔。相应节点不存在时输出 0。',
    [['6 3', '1 6 0'], ['7 1', '0 2 3'], ['1 1', '0 0 0']],
    '父节点编号为 x / 2，左、右孩子的候选编号分别为 2×x 和 2×x+1。',
    '根没有父节点。最后一层可能未填满，左右孩子要分别判断是否超出 n。',
    String.raw`    long long n, x;
    cin >> n >> x;
    long long left = 2 * x;
    long long right = left + 1;
    cout << x / 2 << ' ' << (left <= n ? left : 0) << ' ' << (right <= n ? right : 0);`),
  exercise(6, 2, '二叉树前序输出', '树存储与递归遍历',
    '给定以 1 为根的二叉树，按根、左子树、右子树的顺序输出节点编号。',
    '第一行 n（1 ≤ n ≤ 1000）；接下来 n 行，第 i 行给出节点 i 的左、右孩子编号，0 表示空。保证构成一棵包含全部节点的合法树。',
    '输出前序遍历，以空格分隔。',
    [['3\n2 3\n0 0\n0 0', '1 2 3'], ['1\n0 0', '1']], '编号为 0 时立即返回；先处理当前节点，再递归左右孩子。', '只有一个孩子的树也要能遍历。',
    "    int n;\n    cin >> n;\n    vector<int> l(n + 1), r(n + 1);\n    for (int i = 1; i <= n; i++) {\n        cin >> l[i] >> r[i];\n    }\n    bool first = true;\n    function<void(int)> dfs = [&](int u) {\n        if (!u) {\n            return;\n        }\n        cout << (first ? \"\" : \" \") << u;\n        first = false;\n        dfs(l[u]);\n        dfs(r[u]);\n    };\n    dfs(1);\n    cout << \"\\n\";"),
  exercise(6, 3, '果篮合并的代价', '哈夫曼合并、小根堆与累计代价',
    '有 n 篮水果，每次可以任选两篮合并成一篮，代价是这两篮的重量之和。求全部合成一篮的最小总代价。',
    '第一行一个整数 n（1 ≤ n ≤ 100000）；第二行 n 个整数表示各篮重量，每个重量在 1 到 1000000000 之间。',
    '输出最小总代价。',
    [['4\n8 2 4 6', '38'], ['1\n7', '0'], ['3\n1000000000 1000000000 1000000000', '5000000000']],
    '用小根堆反复取出当前最轻的两篮，将它们的总重量计入代价，再把合并后的重量放回堆。',
    '只剩一篮时停止；合并后的重量和总代价都要用 long long 保存。',
    String.raw`    int n;
    cin >> n;
    priority_queue<long long, vector<long long>, greater<long long>> weights;
    for (int i = 0; i < n; i++) {
        long long weight;
        cin >> weight;
        weights.push(weight);
    }
    long long total = 0;
    while (weights.size() > 1) {
        long long merged = weights.top();
        weights.pop();
        merged += weights.top();
        weights.pop();
        total += merged;
        weights.push(merged);
    }
    cout << total;`),
  exercise(6, 4, '迷宫最少步数', 'BFS 与入队判重',
    '从 n×m 网格左上角走到右下角，每步上下左右移动一格。0 可走，1 为墙；端点为墙或无法到达时输出 -1。',
    '第一行 n、m（1 ≤ n,m ≤ 50）；接下来 n 行，每行一个长度 m 的 01 字符串。', '输出最少移动步数，或 -1。',
    [['3 3\n000\n110\n000', '4'], ['1 1\n0', '0']], '用队列按距离扩展，入队时就记录访问状态。', '自行补测起点为墙和终点被包围。',
    "    int n, m;\n    cin >> n >> m;\n    vector<string> a(n);\n    for (auto &s : a) {\n        cin >> s;\n    }\n    vector<vector<int>> d(n, vector<int>(m, -1));\n    queue<pair<int, int>> q;\n    if (a[0][0] == '0') {\n        d[0][0] = 0;\n        q.push(make_pair(0, 0));\n    }\n    int dx[] = {1, -1, 0, 0}, dy[] = {0, 0, 1, -1};\n    while (!q.empty()) {\n        pair<int, int> cur = q.front();\n        int x = cur.first, y = cur.second;\n        q.pop();\n        for (int k = 0; k < 4; k++) {\n            int u = x + dx[k], v = y + dy[k];\n            if (u >= 0 && u < n && v >= 0 && v < m && a[u][v] == '0' &&\n                d[u][v] == -1) {\n                d[u][v] = d[x][y] + 1;\n                q.push(make_pair(u, v));\n            }\n        }\n    }\n    cout << d[n - 1][m - 1] << \"\\n\";"),
  exercise(6, 5, '数出地图上的绿地', '网格 DFS、四连通与访问标记',
    '地图中的 1 表示绿地，0 表示空地。两个绿地格子可以通过上下左右的绿地相互到达时，属于同一片绿地。用深度优先搜索统计有几片绿地。',
    '第一行两个整数 n、m（1 ≤ n,m ≤ 50）；接下来 n 行，每行是长度为 m 的 01 字符串。',
    '输出四连通的绿地块数。',
    [['3 4\n1100\n0010\n1011', '3'], ['2 2\n00\n00', '0'], ['1 4\n1111', '1']],
    '逐格扫描，每碰到一个未访问的 1 就将答案加 1，再用 DFS 把它所在的整块绿地标记掉。',
    '斜着相邻的格子不能直接连通；递归扩展之前就要标记当前格，避免反复走回。',
    String.raw`    int n, m;
    cin >> n >> m;
    vector<string> grid(n);
    for (string &row : grid) {
        cin >> row;
    }
    int components = 0;
    for (int row = 0; row < n; row++) {
        for (int col = 0; col < m; col++) {
            if (grid[row][col] == '1') {
                components++;
                visit(grid, row, col, n, m);
            }
        }
    }
    cout << components;`,
    String.raw`void visit(vector<string> &grid, int row, int col, int n, int m) {
    if (row < 0 || row >= n || col < 0 || col >= m || grid[row][col] == '0') {
        return;
    }
    grid[row][col] = '0';
    visit(grid, row - 1, col, n, m);
    visit(grid, row + 1, col, n, m);
    visit(grid, row, col - 1, n, m);
    visit(grid, row, col + 1, n, m);
}`),
  exercise(6, 6, '管理展厅人数计数器', '类封装、构造函数与成员方法',
    '展厅计数器有初始人数和人数上限。每条指令尝试增加或减少指定人数，更新后的计数始终限制在 0 到上限之间。设计一个类维护计数状态，并在每次更新后输出当前人数。',
    '第一行上限 limit、初始人数 start 和指令数 q（0 ≤ start ≤ limit ≤ 1000000000，1 ≤ q ≤ 100000）。接下来 q 行各有字符 + 或 -，以及人数 k（0 ≤ k ≤ 1000000000）。',
    '按指令顺序输出 q 个人数，相邻数字用一个空格分隔。',
    [['10 4 4\n+ 3\n+ 8\n- 12\n+ 2', '7 10 0 2'], ['0 0 3\n+ 2\n- 1\n+ 0', '0 0 0']],
    '把上限和人数设为私有成员，用构造函数初始化。增加与减少交给成员方法，再用只读方法返回当前人数。',
    '上限可以是 0；连续两条指令要在上一次更新后的状态上继续执行。',
    String.raw`    int limit, start, q;
    cin >> limit >> start >> q;
    VisitorCounter counter(limit, start);
    for (int i = 0; i < q; ++i) {
        char operation;
        int amount;
        cin >> operation >> amount;
        if (operation == '+') {
            counter.admit(amount);
        } else {
            counter.leave(amount);
        }
        if (i > 0) {
            cout << ' ';
        }
        cout << counter.current();
    }`,
    String.raw`class VisitorCounter {
    int limit, people;

public:
    VisitorCounter(int limit, int start) : limit(limit), people(start) {}

    void admit(int amount) {
        people = min(limit, people + amount);
    }

    void leave(int amount) {
        people = max(0, people - amount);
    }

    int current() const {
        return people;
    }
};`),
  exercise(6, 7, '合计实践课评价', '公有继承、基类构造与访问权限',
    '实践课的基础评价为完成项数的 4 倍减去迟交项数。每个学生另有现场演示分和小组协作分，最终评价为基础评价加上这两项分数。用基类保存并计算基础评价，由派生类计算最终评价。',
    '第一行一个整数 n（1 ≤ n ≤ 10000）。接下来 n 行依次给出完成项数、迟交项数、演示分、协作分，四个值都是 0 到 1000 的整数。',
    '按输入顺序输出每个学生的最终评价，相邻数字用一个空格分隔。',
    [['3\n3 1 5 2\n1 2 3 4\n0 3 1 1', '18 9 -1'], ['2\n0 0 0 0\n1000 0 1000 1000', '0 6000']],
    '让基类保持基础数据私有，通过 protected 成员方法给派生类提供基础分。派生类在初始化列表中调用基类构造函数。',
    '最后的评价可以为负数；每一行都要独立构造对象。',
    String.raw`    int n;
    cin >> n;
    for (int i = 0; i < n; ++i) {
        int completed, late, demo, teamwork;
        cin >> completed >> late >> demo >> teamwork;
        PracticeGrade grade(completed, late, demo, teamwork);
        if (i > 0) {
            cout << ' ';
        }
        cout << grade.total();
    }`,
    String.raw`class BaseGrade {
    int completed, late;

protected:
    int baseScore() const {
        return 4 * completed - late;
    }

public:
    BaseGrade(int completed, int late) : completed(completed), late(late) {}
};

class PracticeGrade : public BaseGrade {
    int demo, teamwork;

public:
    PracticeGrade(int completed, int late, int demo, int teamwork)
        : BaseGrade(completed, late), demo(demo), teamwork(teamwork) {}

    int total() const {
        return baseScore() + demo + teamwork;
    }
};`),
  exercise(6, 8, '给两种展板计算面积', '抽象基类、虚函数与运行期多态',
    '仓库有长方形和直角三角形展板，每条记录给出类型与两项尺寸。长方形的尺寸是两条邻边，直角三角形的尺寸是两条直角边。统一调用抽象基类的虚函数，输出每块展板面积的两倍。',
    '第一行一个整数 n（1 ≤ n ≤ 10000）。接下来 n 行各有类型 R 或 T 以及两个整数 a、b（1 ≤ a,b ≤ 1000000000），R 表示长方形，T 表示直角三角形。',
    '按输入顺序输出 n 个整数，分别是每块展板的两倍面积，相邻数字用一个空格分隔。',
    [['4\nR 3 5\nT 3 5\nT 1 1\nR 1 1', '30 15 1 2'], ['2\nR 1000000000 1000000000\nT 1000000000 1000000000', '2000000000000000000 1000000000000000000']],
    '声明纯虚函数 doubledArea，在两个派生类里分别返回 2ab 和 ab。读入类型后，将基类指针指向对应对象，再用同一行代码调用虚函数。',
    '三角形面积可能有半个单位，直接求两倍面积。尺寸乘积用 long long。',
    String.raw`    int n;
    cin >> n;
    for (int i = 0; i < n; ++i) {
        char type;
        long long a, b;
        cin >> type >> a >> b;
        Rectangle rectangle(a, b);
        RightTriangle triangle(a, b);
        const Board *board = &rectangle;
        if (type == 'T') {
            board = &triangle;
        }
        if (i > 0) {
            cout << ' ';
        }
        cout << board->doubledArea();
    }`,
    String.raw`class Board {
public:
    virtual long long doubledArea() const = 0;
    virtual ~Board() = default;
};

class Rectangle : public Board {
    long long width, height;

public:
    Rectangle(long long width, long long height) : width(width), height(height) {}

    long long doubledArea() const override {
        return 2 * width * height;
    }
};

class RightTriangle : public Board {
    long long legA, legB;

public:
    RightTriangle(long long legA, long long legB) : legA(legA), legB(legB) {}

    long long doubledArea() const override {
        return legA * legB;
    }
};`),
  exercise(6, 9, '编号换成格雷码', '格雷码编码、右移与按位异或',
    '给定非负整数 x，求它对应的格雷码。格雷码的最高位与原数相同，其余每位等于原数对应位与左边相邻位的异或。',
    '一个十进制整数 x，0 ≤ x ≤ 1000000000000000000。', '把格雷码的位模式当作一个无符号数，以十进制输出。',
    [['13', '11'], ['0', '0'], ['4294967296', '6442450944']],
    '将 x 右移一位，再与 x 按位异或。以 13 为例，1101 与 0110 异或得到 1011。',
    '用 unsigned long long 读入，避免较大的输入超出 32 位范围。',
    String.raw`    unsigned long long x;
    cin >> x;
    cout << (x ^ (x >> 1));`),
  exercise(6, 10, '检验括号配对', '栈、括号类型与嵌套顺序',
    '给定只含圆括号和方括号的字符串，判断每个右括号是否都能关闭最近一个尚未闭合且类型相同的左括号，且最终所有左括号都已闭合。',
    '一行长度为 1 到 100000 的字符串，只含 (、)、[、] 四种字符。',
    '合法输出 Yes，否则输出 No。',
    [['([])[]', 'Yes'], ['([)]', 'No'], ['(()', 'No']],
    '遇到左括号就压栈，遇到右括号时先确认栈非空，再用栈顶判断是否同类型。',
    '第一个字符可能就是右括号；扫完整行还要确认栈里没有未闭合的左括号。',
    String.raw`    string brackets;
    cin >> brackets;
    stack<char> open;
    for (char bracket : brackets) {
        if (bracket == '(' || bracket == '[') {
            open.push(bracket);
        } else {
            char expected = (bracket == ')') ? '(' : '[';
            if (open.empty() || open.top() != expected) {
                cout << "No";
                return 0;
            }
            open.pop();
        }
    }
    cout << (open.empty() ? "Yes" : "No");`),
  exercise(6, 11, '挑出收益最高的一段', '一维动态规划与连续子段',
    '记录了连续 n 天的收益，负数表示亏损。选出至少一天且日期连续的一段，求这一段可能达到的最大总收益。',
    '第一行一个整数 n（1 ≤ n ≤ 100000）。第二行 n 个整数，每天的收益在 -1000000000 到 1000000000 之间。',
    '输出最大总收益。',
    [['7\n-4 3 -1 5 -6 2 1', '7'], ['4\n-8 -3 -5 -6', '-3'], ['3\n1000000000 1000000000 1000000000', '3000000000']],
    '以第 i 天结尾的最优收益，等于单独选第 i 天或接在前一天的最优连续段之后，两者取大。全局答案要考虑每个结尾。',
    '必须选至少一天；初始答案取第一天的收益，避免把空段算进去。收益和用 long long。',
    String.raw`    int n;
    long long endingHere;
    cin >> n >> endingHere;
    long long best = endingHere;
    for (int i = 1; i < n; ++i) {
        long long gain;
        cin >> gain;
        endingHere = max(gain, endingHere + gain);
        best = max(best, endingHere);
    }
    cout << best;`),
  exercise(6, 12, '背包只选一次', '0/1 背包与更新顺序',
    '背包容量 W，有 n 件物品，每件最多选一次。总重量不超过 W，求最大价值。',
    '第一行 n、W（1 ≤ n ≤ 100，1 ≤ W ≤ 1000）；接下来 n 行各为重量 w 和价值 v，1 ≤ w ≤ 1000，1 ≤ v ≤ 10000。', '输出最大价值。',
    [['3 5\n2 3\n3 4\n4 5', '7'], ['1 4\n2 3', '3']], '一维 dp 的容量循环必须从大到小。', '第二组用于检验是否错误地重复使用同一物品。',
    "    int n, W;\n    cin >> n >> W;\n    vector<int> d(W + 1);\n    while (n--) {\n        int w, v;\n        cin >> w >> v;\n        for (int j = W; j >= w; j--) {\n            d[j] = max(d[j], d[j - w] + v);\n        }\n    }\n    cout << d[W] << \"\\n\";"),
  exercise(6, 13, '补给包可以重复装', '完全背包与容量正序更新',
    '有 n 种补给品，每种可以选任意件，也可以不选。背包容量为 W，总重量不能超过 W。求可获得的最大总价值。',
    '第一行两个整数 n、W（1 ≤ n ≤ 100，0 ≤ W ≤ 10000）；接下来 n 行，每行两个整数 w、v，表示一种补给品的重量和价值，1 ≤ w,v ≤ 1000000。',
    '输出最大总价值。',
    [['2 7\n2 3\n3 5', '11'], ['1 4\n2 3', '6'], ['2 0\n1 7\n2 9', '0']],
    '令 dp[c] 表示容量为 c 时的最大价值。处理某种物品时，从该物品重量开始正序枚举容量，让 dp[c-w] 可以包含同一种物品。',
    '容量为 0 或所有物品都过重时答案为 0。总价值可能超过 int 范围。',
    String.raw`    int n, capacity;
    cin >> n >> capacity;
    vector<long long> dp(capacity + 1, 0);
    for (int item = 0; item < n; item++) {
        int weight, value;
        cin >> weight >> value;
        for (int c = weight; c <= capacity; c++) {
            dp[c] = max(dp[c], dp[c - weight] + value);
        }
    }
    cout << dp[capacity];`),
  exercise(6, 14, '沿网格走到最高总分', '网格路径 DP、负权与第一行第一列',
    '从网格左上角走到右下角，每步只能向右或向下。路径得分是所有经过格子的权值之和，包括起点和终点。求最大路径得分。',
    '第一行两个整数 n、m（1 ≤ n,m ≤ 500）。接下来 n 行，每行 m 个整数，权值均在 -1000000000 到 1000000000 之间。',
    '输出最大路径得分。',
    [['2 3\n1 -4 5\n2 3 1', '7'], ['2 2\n-2 -8\n-3 -1', '-6'], ['1 1\n-7', '-7']],
    '每个格子的最优值来自上方或左方。用一行 dp 时，更新 dp[col] 之前，它是上方的值，dp[col-1] 则是已更新的左方值。',
    '第一行与第一列只有一个合法前驱，不能拿默认的 0 与负数比较。用 long long 保存路径和。',
    String.raw`    int n, m;
    cin >> n >> m;
    vector<long long> dp(m);
    for (int row = 0; row < n; ++row) {
        for (int col = 0; col < m; ++col) {
            long long value;
            cin >> value;
            if (col == 0) {
                dp[col] += value;
            } else if (row == 0) {
                dp[col] = dp[col - 1] + value;
            } else {
                dp[col] = max(dp[col], dp[col - 1]) + value;
            }
        }
    }
    cout << dp[m - 1];`),
  exercise(6, 15, '在可达库区选物资', 'BFS 起点边界与零容量 0/1 背包',
    '从库区左上角出发，允许上下左右经过空地。每件物资只可选一次，只有所在格能从起点到达才可选。背包允许容量为 0，物资也可能没有重量。求能带走的最大价值。',
    '第一行 n、m、k、W（1 ≤ n,m ≤ 50，0 ≤ k ≤ n×m，0 ≤ W ≤ 1000）。接下来 n 行各有 m 个字符，. 表示空地，# 表示墙。再接下来 k 行各有 r、c、w、v，表示从 1 开始的行列、重量和价值，0 ≤ w ≤ 1000，1 ≤ v ≤ 1000000，物资所在格互不相同。',
    '输出总重量不超过 W 的最大价值；若起点是墙，输出 0。',
    [['2 3 4 0\n.#.\n..#\n1 1 0 5\n2 1 0 7\n2 2 1 8\n1 3 0 100', '12'], ['1 2 1 8\n#.\n1 2 0 9', '0'], ['1 3 3 3\n...\n1 1 0 2\n1 2 2 5\n1 3 3 6', '8']],
    '先用 BFS 标记可达空地，再对可达物资倒序更新背包容量。重量为 0 的物资也要处理，容量循环从 W 一直取到 0。',
    '起点是墙时不能入队，且对角线不能直接相通。零重量物资在每个容量下只更新一次。',
    String.raw`    int n, m, itemCount, capacity;
    cin >> n >> m >> itemCount >> capacity;
    vector<string> grid(n);
    for (string &row : grid) {
        cin >> row;
    }
    vector<vector<bool>> reachable(n, vector<bool>(m, false));
    queue<pair<int, int>> pending;
    if (grid[0][0] == '.') {
        reachable[0][0] = true;
        pending.emplace(0, 0);
    }
    const int dr[] = {-1, 1, 0, 0};
    const int dc[] = {0, 0, -1, 1};
    while (!pending.empty()) {
        int row = pending.front().first, col = pending.front().second;
        pending.pop();
        for (int direction = 0; direction < 4; ++direction) {
            int r = row + dr[direction], c = col + dc[direction];
            if (r >= 0 && r < n && c >= 0 && c < m && grid[r][c] == '.' && !reachable[r][c]) {
                reachable[r][c] = true;
                pending.emplace(r, c);
            }
        }
    }
    vector<long long> dp(capacity + 1);
    for (int item = 0; item < itemCount; ++item) {
        int row, col, weight, value;
        cin >> row >> col >> weight >> value;
        if (!reachable[row - 1][col - 1]) {
            continue;
        }
        for (int c = capacity; c >= weight; --c) {
            dp[c] = max(dp[c], dp[c - weight] + value);
        }
    }
    cout << dp[capacity];`),
  exercise(6, 16, '带障碍的路线', '网格 DP 与状态初始化',
    '从网格左上角到右下角，每次只能向右或向下。0 可走，1 为障碍，计算路线数量。',
    '第一行 n、m（1 ≤ n,m ≤ 20）；接下来 n 行，每行 m 个 01 字符，无空格。', '输出路线数，使用 64 位整数；端点为障碍则为 0。',
    [['3 3\n000\n010\n000', '2'], ['1 1\n1', '0']], '可走格子的方案来自上方和左方；起点单独初始化。', '第一行和第一列遇到障碍后不可越过。',
    "    int n, m;\n    cin >> n >> m;\n    vector<string> a(n);\n    for (auto &s : a) {\n        cin >> s;\n    }\n    vector<vector<long long>> d(n, vector<long long>(m));\n    for (int i = 0; i < n; i++) {\n        for (int j = 0; j < m; j++) {\n            if (a[i][j] == '1') {\n                continue;\n            }\n            if (i == 0 && j == 0) {\n                d[i][j] = 1;\n            } else {\n                if (i) {\n                    d[i][j] += d[i - 1][j];\n                }\n                if (j) {\n                    d[i][j] += d[i][j - 1];\n                }\n            }\n        }\n    }\n    cout << d[n - 1][m - 1] << \"\\n\";"),
];
