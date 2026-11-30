import { exercise } from "./helper.js";

export const cppExercisesL3To4 = [
  exercise(3, 1, '读懂二进制', '按权展开与滚动转换',
    '输入一个二进制字符串，求它表示的十进制非负整数。',
    '一行仅含 0、1 的字符串，长度 1 到 16；允许前导零。', '输出对应的十进制整数。',
    [['1011', '11'], ['0', '0']], '从左到右读，每次让当前值乘 2 再加上新的一位。', '补测 0001 和 16 个 1；结果不超过 65535。',
    "    string s;\n    cin >> s;\n    int value = 0;\n    for (char c : s) value = value * 2 + (c - '0');\n    cout << value << \"\\n\";"),
  exercise(3, 2, '八位补码实验', '固定位宽与负数编码',
    '按本题约定的 8 位二进制补码模型，输出负整数 x 的 8 位表示。这里讨论位模式，不做有符号整数溢出运算。',
    '一个整数 x，-128 ≤ x ≤ -1。', '输出恰好 8 个二进制字符。',
    [['-5', '11111011'], ['-128', '10000000']], '先算 256+x 得到 0 到 255 的编码值，再从低位开始取 8 次余数。', '核对 -1 和 -128；输出必须保留开头的 1 和总共 8 位。',
    "    int x;\n    cin >> x;\n    int encoded = 256 + x, bits[8];\n    for (int i = 7; i >= 0; i--) {\n        bits[i] = encoded % 2;\n        encoded /= 2;\n    }\n    for (int i = 0; i < 8; i++) cout << bits[i];\n    cout << \"\\n\";"),
  exercise(3, 3, '三种逐位运算', '与、或、异或的结果比较',
    '输入两个非负整数，依次输出按位与、按位或、按位异或的结果。',
    '一行两个整数 x、y，0 ≤ x,y ≤ 255。', '输出三个十进制整数，用空格分隔。',
    [['6 3', '2 7 5'], ['0 7', '0 7 7']], '先把小数写成 8 位二进制，逐位比较后再用运算符验证。', '补测两个数相同和其中一个为 0。',
    "    int x, y;\n    cin >> x >> y;\n    cout << (x & y) << \" \" << (x | y) << \" \" << (x ^ y) << \"\\n\";"),
  exercise(3, 4, '检查并设置一位', '无符号整数位掩码',
    '位编号从右边最低位的 0 开始。输出 x 的第 k 位是否为 1，再输出将该位设为 1 后的数。',
    '一行两个整数 x、k，0 ≤ x < 2^20，0 ≤ k < 20。', '输出两个十进制整数，分别为 0/1 和设置后的值。',
    [['10 1', '1 10'], ['10 2', '0 14']], '用 1u<<k 生成掩码；检查结果要化为 0 或 1。', '补测 k=0、k=19；本题使用无符号整数，避开有符号移位风险。',
    "    unsigned int x, k;\n    cin >> x >> k;\n    unsigned int mask = 1u << k;\n    cout << ((x & mask) != 0u) << \" \" << (x | mask) << \"\\n\";"),
  exercise(3, 5, '最高分有几人', '数组与统计',
    '读入 n 个成绩，用数组保存，输出最高分和达到最高分的人数。',
    '第一行 n（1 ≤ n ≤ 1000）；第二行 n 个整数成绩，范围 0 到 100。', '输出最高分和人数，以空格分隔。',
    [['5\n80 95 95 60 90', '95 2'], ['1\n0', '0 1']], '先找到最大值，再遍历计数。', '所有人同分时人数应为 n。',
    "    int n, a[1000], best = 0, count = 0;\n    cin >> n;\n    for (int i = 0; i < n; i++) {\n        cin >> a[i];\n        if (a[i] > best) {\n            best = a[i];\n        }\n    }\n    for (int i = 0; i < n; i++) {\n        if (a[i] == best) {\n            count++;\n        }\n    }\n    cout << best << \" \" << count << \"\\n\";"),
  exercise(3, 6, '数组的总和与最大值', '数组遍历与两个统计状态',
    '读入一组整数，用固定容量数组保存，然后输出总和与最大值。',
    '第一行 n（1 ≤ n ≤ 1000）；第二行 n 个整数，每个在 -1000000 到 1000000。', '输出总和与最大值，用空格分隔。',
    [['4\n-2 5 -1 5', '7 5'], ['1\n-4', '-4 -4']], 'sum 用 long long；最大值从第一个元素初始化。', '全为负数、单个元素和总和超过 int 范围都要考虑。',
    "    int n, a[1000];\n    cin >> n;\n    for (int i = 0; i < n; i++) cin >> a[i];\n    long long sum = 0;\n    int best = a[0];\n    for (int i = 0; i < n; i++) {\n        sum += a[i];\n        if (a[i] > best) best = a[i];\n    }\n    cout << sum << \" \" << best << \"\\n\";"),
  exercise(3, 7, '整行里有几个空格', 'getline 与字符串遍历',
    '读入一整行文本，输出字符总数和其中普通空格的个数。',
    '一行长度 0 到 1000 的文本，只含可打印 ASCII 字符；空格可能在开头或结尾。', '输出长度和空格数，用空格分隔。',
    [['a b c', '5 2'], ['GESP', '4 0']], '用 getline 读取整行，再逐字符统计空格。', '补测空行、开头空格和末尾空格；cin>>s 会截断。',
    "    string s;\n    getline(cin, s);\n    int spaces = 0;\n    for (char c : s) if (c == ' ') spaces++;\n    cout << s.size() << \" \" << spaces << \"\\n\";"),
  exercise(3, 8, '单词里的数字', '字符串遍历与字符判断',
    '统计字符串中数字字符的个数，以及这些数字代表的数值之和。',
    '一个长度为 1 到 1000 的字符串，只含英文字母和数字，不含空格。', '输出数字字符个数和数值之和。',
    [['a2b90', '3 11'], ['GESP', '0 0']], "判断 '0' 到 '9' 后，用 c-'0' 转成数值。", '字符 0 也计入个数。',
    "    string s;\n    cin >> s;\n    int c = 0, sum = 0;\n    for (char x : s) {\n        if (x >= '0' && x <= '9') {\n            c++;\n            sum += x - '0';\n        }\n    }\n    cout << c << \" \" << sum << \"\\n\";"),
  exercise(3, 9, '首次出现的字母', '标记数组与字符串去重',
    '输入小写字母串，按首次出现的顺序只保留每种字母的第一次，输出不同字母数和去重后的字符串。',
    '一个长度 1 到 1000 的小写字母串。', '第一行输出不同字母数，第二行输出去重后的字符串。',
    [['abac', '3\nabc'], ['zzz', '1\nz']], '用 bool seen[26]={false}；遇到还未出现的字符才计数并追加。', '补测全相同、全不同和重复字母不相邻。',
    "    string s, result;\n    cin >> s;\n    bool seen[26] = {false};\n    int count = 0;\n    for (char c : s) {\n        int id = c - 'a';\n        if (!seen[id]) {\n            seen[id] = true;\n            count++;\n            result += c;\n        }\n    }\n    cout << count << \"\\n\" << result << \"\\n\";"),
  exercise(3, 10, '不重复的正整数数对', '双层枚举与去重范围',
    '统计满足 a+b=n 且 1≤a≤b 的正整数数对数量。(a,b) 和 (b,a) 不重复计数。',
    '一个整数 n，2 ≤ n ≤ 1000。', '输出数对数量。',
    [['7', '3'], ['2', '1']], 'a 从 1 开始枚举，b 从 a 开始枚举；满足和为 n 时计数。', '补测 n 为奇数和偶数；若从 1 枚举所有 b 会重复计数。',
    "    int n, count = 0;\n    cin >> n;\n    for (int a = 1; a <= n; a++) {\n        for (int b = a; b <= n; b++) {\n            if (a + b == n) count++;\n        }\n    }\n    cout << count << \"\\n\";"),
  exercise(3, 11, '机器人走方格', '双状态模拟与曼哈顿距离',
    '机器人从 (0,0) 出发。R/L 让横坐标加/减 1，U/D 让纵坐标加/减 1。输出终点坐标和到原点的曼哈顿距离。',
    '一行长度 1 到 1000 的指令串，只含 R、L、U、D。', '输出 x、y、|x|+|y|，用空格分隔。',
    [['RURD', '2 0 2'], ['LLD', '-2 -1 3']], '按输入顺序逐字更新 x、y，最后再求距离。', '往返移动可能回到原点；不要只统计移动步数。',
    "    string s;\n    cin >> s;\n    int x = 0, y = 0;\n    for (char c : s) {\n        if (c == 'R') x++;\n        else if (c == 'L') x--;\n        else if (c == 'U') y++;\n        else y--;\n    }\n    cout << x << \" \" << y << \" \" << abs(x) + abs(y) << \"\\n\";"),
  exercise(3, 12, '还原字母密码', '函数调用与反向位移',
    '给定只含小写字母的密文，把每个字母向前移动 k 位，越过 a 则从 z 继续。',
    '第一行小写字符串 s（长度 1 到 1000）；第二行整数 k，0 ≤ k ≤ 100000。', '输出解密后的字符串。',
    [['abc\n3', 'xyz'], ['mjqqt\n5', 'hello']], '先让 k%=26；把单个字符的处理封装成 decrypt(c,k)。', '补测 k=0、k=26 和从 a 绕回 z。',
    "    string s;\n    int k;\n    cin >> s >> k;\n    k %= 26;\n    for (char &c : s) c = decrypt(c, k);\n    cout << s << \"\\n\";",
    "char decrypt(char c, int k) {\n    int id = c - 'a';\n    return char('a' + (id - k + 26) % 26);\n}"),
  exercise(3, 13, '居中星号塔', '图形打印复习拓展',
    '输出 n 行居中的星号塔。第 i 行前面有 n-i 个空格，随后有 2*i-1 个连续星号，行末没有多余空格。',
    '一个整数 n，1 ≤ n ≤ 10。', '按要求输出 n 行图形。',
    [['3', '  *\n ***\n*****'], ['1', '*']], '先数每行的空格，再数星号，最后换行；本题属于嵌套循环复习拓展。', 'n=1 时没有前导空格，任何一行末尾都不应多打印空格。',
    "    int n;\n    cin >> n;\n    for (int i = 1; i <= n; i++) {\n        for (int j = 0; j < n - i; j++) cout << ' ';\n        for (int j = 0; j < 2 * i - 1; j++) cout << '*';\n        cout << \"\\n\";\n    }"),
  exercise(3, 14, '转换成二进制', '进制转换与逆序',
    '把十进制非负整数转换为二进制字符串，不输出多余前导零。', '输入整数 n，0 ≤ n ≤ 1000000000。', '输出二进制表示。',
    [['13', '1101'], ['0', '0']], '不断除以 2 收集余数，最后倒序输出；单独处理 0。', '连续除法得到的余数顺序与输出顺序相反。',
    "    int n;\n    cin >> n;\n    string s;\n    do {\n        s += char('0' + n % 2);\n        n /= 2;\n    } while (n);\n    reverse(s.begin(), s.end());\n    cout << s << \"\\n\";"),
  exercise(3, 15, '最高频字母与并列规则', '字符串、计数数组与枚举',
    '输入小写字母串，输出出现次数最多的字母及其次数。若有多个字母并列，输出字典序最小的字母。',
    '一个长度 1 到 1000 的小写字母串。', '输出一个字母和次数，用空格分隔。',
    [['abac', 'a 2'], ['bc', 'b 1']], '用 26 个计数格统计，再从 a 到 z 找最大值；并列时不要覆盖先找到的字母。', '全不同、全相同、并列最大值都要测试。',
    "    string s;\n    cin >> s;\n    int count[26] = {0};\n    for (char c : s) count[c - 'a']++;\n    int best = 0;\n    for (int i = 1; i < 26; i++) {\n        if (count[i] > count[best]) best = i;\n    }\n    cout << char('a' + best) << \" \" << count[best] << \"\\n\";"),
  exercise(3, 16, '循环字母密码', '字符串与取模模拟',
    '将小写字符串中的每个字母向后移动 k 位，越过 z 后回到 a。',
    '第一行小写字符串 s（长度 1 到 1000）；第二行整数 k，0 ≤ k ≤ 100000。', '输出变换后的字符串。',
    [['xyz\n3', 'abc'], ['abc\n26', 'abc']], "把字母转为 0 到 25 的编号，加 k 后对 26 取模。", '移动 0 位与 26 位都应保持不变。',
    "    string s;\n    int k;\n    cin >> s >> k;\n    for (char &c : s) {\n        c = char('a' + (c - 'a' + k) % 26);\n    }\n    cout << s << \"\\n\";"),
  exercise(4, 1, '镜像编号有几个', '函数声明、定义与调用',
    '如果一个整数的十进制数字正着读和倒着读相同，就称它为回文数。统计闭区间 [L,R] 中的回文数个数，要求编写函数判断一个数是否为回文数。',
    '一行两个整数 L、R，0 ≤ L ≤ R ≤ 100000。', '输出回文数的个数。',
    [['8 22', '4'], ['12 20', '0'], ['0 0', '1']],
    '先声明 isPalindrome 函数，在区间统计函数中调用它，再定义它的函数体。逆序数字前保存原值。',
    '0 和一位数都是回文数；区间两个端点都要检查。',
    String.raw`    int left, right;
    cin >> left >> right;
    cout << countPalindromes(left, right);`,
    String.raw`bool isPalindrome(int value);

int countPalindromes(int left, int right) {
    int total = 0;
    for (int value = left; value <= right; value++) {
        if (isPalindrome(value)) {
            total++;
        }
    }
    return total;
}

bool isPalindrome(int value) {
    int original = value;
    int reversed = 0;
    while (value > 0) {
        reversed = reversed * 10 + value % 10;
        value /= 10;
    }
    return reversed == original;
}`),
  exercise(4, 2, '维护温度记录', '引用参数与两个极值的更新',
    '按顺序接收气温记录。编写一个返回 void 的函数，通过两个引用参数更新当前最低和最高气温，最后在主函数输出两个极值。',
    '第一行一个整数 n（1 ≤ n ≤ 1000）；第二行 n 个整数气温，范围为 -100 到 100。',
    '依次输出最低气温和最高气温，用一个空格分隔。',
    [['5\n3 -8 4 -2 4', '-8 4'], ['3\n-7 -2 -9', '-9 -2'], ['1\n-5', '-5 -5']],
    '用第一条记录初始化两个极值。每次将新气温按值传入，将两个极值变量按引用传入。',
    '所有气温都是负数时，最高气温也可能为负数。只有一条记录时，两个极值相等。',
    String.raw`    int n, lowest;
    cin >> n >> lowest;
    int highest = lowest;
    for (int i = 1; i < n; i++) {
        int reading;
        cin >> reading;
        updateExtremes(reading, lowest, highest);
    }
    cout << lowest << ' ' << highest;`,
    String.raw`void updateExtremes(int reading, int &lowest, int &highest) {
    if (reading < lowest) {
        lowest = reading;
    }
    if (reading > highest) {
        highest = reading;
    }
}`),
  exercise(4, 3, '数组交给函数', '数组参数与返回值',
    '编写求和函数，接收数组及长度，返回元素总和；主函数负责读入和输出。',
    '第一行 n（1 ≤ n ≤ 1000）；第二行 n 个整数，每个在 -1000 到 1000 之间。', '输出数组元素之和。',
    [['4\n1 -2 3 4', '6'], ['1\n-5', '-5']], '数组参数还需要长度，函数内部不要读取新输入。', '和可能为负数或 0。',
    "    int n, a[1000];\n    cin >> n;\n    for (int i = 0; i < n; i++) {\n        cin >> a[i];\n    }\n    cout << sum(a, n) << \"\\n\";",
    'int sum(const int a[], int n) {\n    int result = 0;\n    for (int i = 0; i < n; i++) {\n        result += a[i];\n    }\n    return result;\n}'),
  exercise(4, 4, '拆开编号求和', '递归终止条件与数位分解',
    '给定一个非负整数，编写递归函数求它的各位数字之和。',
    '一个整数 n，0 ≤ n ≤ 1000000000000000000。', '输出各位数字之和。',
    [['407205', '18'], ['0', '0'], ['999999999999999999', '162']],
    '将个位 n % 10 与剩余数字 n / 10 的递归结果相加。',
    'n 为 0 时直接返回 0；用 long long 读入原数。',
    String.raw`    long long n;
    cin >> n;
    cout << digitSum(n);`,
    String.raw`int digitSum(long long n) {
    if (n == 0) {
        return 0;
    }
    return static_cast<int>(n % 10) + digitSum(n / 10);
}`),
  exercise(4, 5, '给计分器选目标', '取地址、指针赋值与解引用',
    '红队和蓝队各有一个计分变量。每次操作指定一支队伍并给出分数增量，要求先用指针指向对应变量，再通过解引用更新它。',
    '第一行三个整数 r、b、q，初始分数 r、b 的绝对值不超过 100000，0 ≤ q ≤ 1000；接下来 q 行，每行一个队伍字母（R 或 B）和一个绝对值不超过 1000 的整数增量。',
    '依次输出红队和蓝队的最终分数，用一个空格分隔。',
    [['10 5 3\nR 4\nB -7\nR -3', '11 -2'], ['-2 7 0', '-2 7'], ['0 0 2\nB 6\nB -6', '0 0']],
    '用 &red 或 &blue 取得目标地址，再用 *score += change 加减分。',
    '允许扣分和零次操作；交替操作两队时，每轮都要重新选择指针目标。',
    String.raw`    int red, blue, q;
    cin >> red >> blue >> q;
    for (int i = 0; i < q; i++) {
        char team;
        int change;
        cin >> team >> change;
        int *score = (team == 'R') ? &red : &blue;
        *score += change;
    }
    cout << red << ' ' << blue;`),
  exercise(4, 6, '看每段前缀的温差', '指针递增、区间末尾与前缀极差',
    '传感器按顺序记录了 n 次温度。每读到一条记录，计算从第一条到当前记录的最高温与最低温之差。要求用指针遍历存好的温度数组。',
    '第一行一个整数 n（1 ≤ n ≤ 100000）。第二行 n 个整数，每个温度在 -2000000000 到 2000000000 之间。',
    '按顺序输出 n 个前缀极差，相邻数字用一个空格分隔。',
    [['5\n3 1 5 5 -2', '0 2 4 4 7'], ['1\n-8', '0'], ['2\n-2000000000 2000000000', '0 4000000000']],
    '用第一个元素初始化最大值和最小值；每移动一次指针，更新两个极值，再求它们的差。',
    '末尾指针只用来判断遍历结束；极差可能超出 int 范围。',
    String.raw`    int n;
    cin >> n;
    vector<long long> temperatures(n);
    for (long long &value : temperatures) {
        cin >> value;
    }
    const long long *first = temperatures.data();
    const long long *end = first + n;
    long long lowest = *first, highest = *first;
    for (const long long *current = first; current != end; ++current) {
        lowest = min(lowest, *current);
        highest = max(highest, *current);
        if (current != first) {
            cout << ' ';
        }
        cout << highest - lowest;
    }`),
  exercise(4, 7, '给实验室挑选耗材', '结构体建模、条件筛选与多关键字排序',
    '实验室采购时只考虑单价不超过预算且库存不少于需求的耗材。把符合条件的耗材按单价从低到高列出；同价时编号较小的排在前面。',
    '第一行三个整数 n、budget、need（1 ≤ n ≤ 10000，0 ≤ budget,need ≤ 1000000）。接下来 n 行各有编号、单价、库存，编号互异且在 1 到 1000000 之间，单价和库存均在 0 到 1000000 之间。',
    '按要求输出符合条件的耗材编号，用一个空格分隔；没有符合条件的耗材时输出 NONE。',
    [['5 10 3\n8 10 3\n2 7 4\n1 7 3\n3 11 8\n4 5 2', '1 2 8'], ['2 4 2\n1 5 2\n2 4 1', 'NONE']],
    '用结构体把编号、单价和库存存到一起，先筛选，再对保留下来的记录排序。',
    '刚好达到预算或库存门槛时仍符合条件；同价时比较编号，比较符号用严格小于。',
    String.raw`    int n, budget, need;
    cin >> n >> budget >> need;
    vector<Supply> eligible;
    for (int i = 0; i < n; ++i) {
        Supply supply;
        cin >> supply.id >> supply.price >> supply.stock;
        if (supply.price <= budget && supply.stock >= need) {
            eligible.push_back(supply);
        }
    }
    sort(eligible.begin(), eligible.end(), [](const Supply &a, const Supply &b) {
        if (a.price != b.price) {
            return a.price < b.price;
        }
        return a.id < b.id;
    });
    if (eligible.empty()) {
        cout << "NONE";
    }
    for (size_t i = 0; i < eligible.size(); ++i) {
        if (i > 0) {
            cout << ' ';
        }
        cout << eligible[i].id;
    }`,
    String.raw`struct Supply {
    int id, price, stock;
};`),
  exercise(4, 8, '矩阵的两条对角线', '二维数组与重复位置',
    '求 n×n 矩阵主对角线与副对角线上的元素之和，两条对角线交点只加一次。',
    '第一行 n（1 ≤ n ≤ 100）；之后 n 行各 n 个整数，范围 -1000 到 1000。', '输出元素之和。',
    [['3\n1 2 3\n4 5 6\n7 8 9', '25'], ['1\n8', '8']], '下标从 0 开始时，条件为 i==j 或 i+j==n-1。', '奇数阶中心元素不要重复累加。',
    "    int n, a[100][100], s = 0;\n    cin >> n;\n    for (int i = 0; i < n; i++) {\n        for (int j = 0; j < n; j++) {\n            cin >> a[i][j];\n        }\n    }\n    for (int i = 0; i < n; i++) {\n        for (int j = 0; j < n; j++) {\n            if (i == j || i + j == n - 1) {\n                s += a[i][j];\n            }\n        }\n    }\n    cout << s << \"\\n\";"),
  exercise(4, 9, '排队时换了几次', '冒泡排序与相邻交换计数',
    '对一列整数执行冒泡排序。每轮从左到右检查尚未归位的相邻元素，左边严格大于右边时交换。输出序列排成非递减顺序所需的交换总次数。',
    '第一行一个整数 n（1 ≤ n ≤ 2000）；第二行 n 个整数，每个数的绝对值不超过 1000000。',
    '输出交换总次数。',
    [['5\n4 1 3 1 2', '6'], ['4\n-2 -2 0 6', '0'], ['4\n4 3 2 1', '6']],
    '每次交换后将计数加 1。一轮结束后，可以缩短下一轮的比较范围。',
    '相等的元素无需交换；已排好序和只有一个元素时，交换次数都为 0。',
    String.raw`    int n;
    cin >> n;
    vector<int> a(n);
    for (int &value : a) {
        cin >> value;
    }
    int swaps = 0;
    for (int end = n - 1; end > 0; end--) {
        for (int i = 0; i < end; i++) {
            if (a[i] > a[i + 1]) {
                swap(a[i], a[i + 1]);
                swaps++;
            }
        }
    }
    cout << swaps;`),
  exercise(4, 10, '插到第 k 轮就暂停', '插入排序与有序前缀',
    '用从小到大的插入排序处理数组。第 1 轮把第 2 个元素插入前面已有的有序区，以此类推。完成第 k 轮后暂停，输出此时的整个数组。',
    '第一行两个整数 n、k（1 ≤ n ≤ 2000，0 ≤ k < n）。第二行 n 个整数，每个数的绝对值不超过 1000000000。',
    '输出当前数组的 n 个元素，相邻数字用一个空格分隔。',
    [['5 2\n4 2 3 1 0', '2 3 4 1 0'], ['3 0\n3 1 2', '3 1 2'], ['4 3\n2 1 2 -1', '-1 1 2 2']],
    '暂存待插入元素，从右向左移动有序区中比它大的元素，最后把它放进空出来的位置。',
    'k 为 0 时直接输出原数组；找插入位置时先检查下标，再访问左邻元素。',
    String.raw`    int n, k;
    cin >> n >> k;
    vector<int> values(n);
    for (int &value : values) {
        cin >> value;
    }
    for (int round = 1; round <= k; ++round) {
        int value = values[round];
        int position = round;
        while (position > 0 && values[position - 1] > value) {
            values[position] = values[position - 1];
            --position;
        }
        values[position] = value;
    }
    for (int i = 0; i < n; ++i) {
        if (i > 0) {
            cout << ' ';
        }
        cout << values[i];
    }`),
  exercise(4, 11, '选择排序成绩单', '选择排序与下标',
    '用选择排序把 n 个整数从小到大排列，不调用 sort。',
    '第一行 n（1 ≤ n ≤ 1000）；第二行 n 个整数，范围 -10000 到 10000。', '输出排序后的整数，用空格分隔。',
    [['5\n3 1 3 -2 0', '-2 0 1 3 3'], ['1\n7', '7']], '每轮在尚未排序的部分找最小值，与当前位置交换。', '保留重复元素，已经有序也要正确。',
    "    int n, a[1000];\n    cin >> n;\n    for (int i = 0; i < n; i++) {\n        cin >> a[i];\n    }\n    for (int i = 0; i < n; i++) {\n        int p = i;\n        for (int j = i + 1; j < n; j++) {\n            if (a[j] < a[p]) {\n                p = j;\n            }\n        }\n        swap(a[i], a[p]);\n    }\n    for (int i = 0; i < n; i++) {\n        cout << (i ? \" \" : \"\") << a[i];\n    }\n    cout << \"\\n\";"),
  exercise(4, 12, '走到第 n 级台阶', '线性递推与初始状态',
    '从第 0 级台阶出发，每次上 1 级或 2 级，恰好走到第 n 级。步长顺序不同的走法分别计数。',
    '一个整数 n，0 ≤ n ≤ 91。', '输出走法总数。',
    [['5', '8'], ['0', '1'], ['91', '7540113804746346429']],
    '按最后一步的步长分类：走到第 i 级的方案来自第 i-1 级和第 i-2 级。',
    '停在第 0 级算一种方案；第 1 级也只有一种方案。方案数用 long long 保存。',
    String.raw`    int n;
    cin >> n;
    long long ways[92] = {1, 1};
    for (int i = 2; i <= n; i++) {
        ways[i] = ways[i - 1] + ways[i - 2];
    }
    cout << ways[n];`),
  exercise(4, 13, '清点读数日志', '逐行读取、字符串流与读到文件末尾',
    '日志的一条有效记录是一整行的一个十进制整数，允许正负号和首尾空白。统计有效记录的行数及读数之和。',
    '从标准输入读取日志直到文件末尾。共有 0 到 10000 行，每行最多 80 个 ASCII 字符。有效读数的范围是 -1000000000 到 1000000000。',
    '输出有效行数和读数之和，用一个空格分隔。',
    [[' 12  \n-5\n\n7 8\n18ms\n+3', '3 10'], ['\nmissing\n1000000001\n--2', '0 0'], ['', '0 0']],
    '用 getline 逐行读取，再用 istringstream 尝试读一个整数和额外字符。能读到额外的非空白字符就跳过该行。',
    '空行和越界读数都应跳过；最后一行即使没有换行符也要处理。总和用 long long。',
    String.raw`    string line;
    int validLines = 0;
    long long sum = 0;
    while (getline(cin, line)) {
        istringstream record(line);
        long long value;
        char extra;
        if (!(record >> value) || value < -1000000000 || value > 1000000000 || (record >> extra)) {
            continue;
        }
        ++validLines;
        sum += value;
    }
    cout << validLines << ' ' << sum;`),
  exercise(4, 14, '安全计算分摊账单', 'try-catch、越界防护与数对计数',
    '每条请求指定账单下标和分摊人数，输出整数商；下标无效时输出 INDEX，下标有效但人数为 0 时输出 ZERO。两种错误同时出现时先报 INDEX。最后统计成功结果按位置组成的无序数对数量。',
    '第一行 n、q（1 ≤ n,q ≤ 100000）。第二行 n 个整数表示金额，每个在 0 到 1000000000 之间。接下来 q 行各有两个整数 i、d，表示从 0 开始的下标和分摊人数，-1000000000 ≤ i ≤ 1000000000，0 ≤ d ≤ 1000000000。',
    '前 q 行按请求顺序各输出一个整数商或错误标记。最后一行输出成功结果的数对数量。',
    [['3 5\n8 3 21\n0 2\n3 0\n2 0\n2 4\n1 2', '4\nINDEX\nZERO\n5\n1\n3'], ['1 2\n9\n-1 2\n0 0', 'INDEX\nZERO\n0']],
    '在计算函数里依次检查下标和除数，用 throw 抛出错误标记；调用处用 try-catch 继续处理后续请求。设成功次数为 s，最后用 s × (s − 1) ÷ 2 直接求数对数。',
    '同一个商出现多次时按请求位置分别计数；不要逐个枚举数对，乘法用 long long。',
    String.raw`    int n, q;
    cin >> n >> q;
    vector<int> bills(n);
    for (int &bill : bills) {
        cin >> bill;
    }
    long long successful = 0;
    for (int request = 0; request < q; ++request) {
        int index, people;
        cin >> index >> people;
        try {
            int share = splitBill(bills, index, people);
            cout << share << '\n';
            ++successful;
        } catch (const char *error) {
            cout << error << '\n';
        }
    }
    cout << successful * (successful - 1) / 2;`,
    String.raw`int splitBill(const vector<int> &bills, int index, int people) {
    if (index < 0 || index >= static_cast<int>(bills.size())) {
        throw "INDEX";
    }
    if (people == 0) {
        throw "ZERO";
    }
    return bills[index] / people;
}`),
  exercise(4, 15, '更新展柜出库顺序', '结构体指针、成员更新与稳定比较',
    '展品按入库顺序编号。依次执行修改展品优先级的指令，再按优先级从高到低输出展品编号。同优先级的展品保持入库顺序。要求用指针访问和更新展品，并排序指针序列。',
    '第一行两个整数 n、q（1 ≤ n,q ≤ 100000）。第二行 n 个整数，依次是编号 1 到 n 的初始优先级。接下来 q 行各有编号 i 和新优先级 p，1 ≤ i ≤ n；所有优先级均在 0 到 1000000 之间。',
    '按出库顺序输出 n 个编号，用一个空格分隔。',
    [['4 2\n3 1 4 3\n2 3\n3 2', '1 2 4 3'], ['3 2\n4 4 4\n1 0\n1 4', '1 2 3']],
    '先把结构体数组中的地址按入库顺序加入指针数组，修改时通过指针访问成员。最后使用 stable_sort，比较函数只比较优先级。',
    '编号从 1 开始，数组下标从 0 开始；优先级相等时，比较函数对两个方向都应返回 false。',
    String.raw`    int n, q;
    cin >> n >> q;
    vector<Exhibit> exhibits(n);
    vector<Exhibit *> order(n);
    for (int i = 0; i < n; ++i) {
        order[i] = &exhibits[i];
        order[i]->id = i + 1;
        cin >> order[i]->priority;
    }
    for (int update = 0; update < q; ++update) {
        int id, priority;
        cin >> id >> priority;
        order[id - 1]->priority = priority;
    }
    stable_sort(order.begin(), order.end(), [](const Exhibit *a, const Exhibit *b) {
        return a->priority > b->priority;
    });
    for (int i = 0; i < n; ++i) {
        if (i > 0) {
            cout << ' ';
        }
        cout << order[i]->id;
    }`,
    String.raw`struct Exhibit {
    int id, priority;
};`),
  exercise(4, 16, '成绩排名规则', '结构体与多关键字排序',
    '每个学生有编号和成绩，按成绩从高到低排序，同分按编号从小到大排序。',
    '第一行 n（1 ≤ n ≤ 1000）；接下来 n 行各有编号 id 和成绩 s，编号互不相同且在 1 到 10000 之间，0 ≤ s ≤ 100。',
    '按排名输出学生编号，每行一个。',
    [['3\n3 90\n1 90\n2 80', '1\n3\n2'], ['1\n8 0', '8']], '用结构体保存信息，比较成绩相等与不等两种情况。', '比较函数不要使用 >=，自己补一组全同分数据。',
    "    struct Student {\n        int id, s;\n    };\n    int n;\n    cin >> n;\n    vector<Student> a(n);\n    for (auto &x : a) {\n        cin >> x.id >> x.s;\n    }\n    sort(a.begin(), a.end(),\n         [](Student x, Student y) { return x.s != y.s ? x.s > y.s : x.id < y.id; });\n    for (auto x : a) {\n        cout << x.id << \"\\n\";\n    }"),
];
