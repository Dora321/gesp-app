// 原创课堂练习；等级表示当前课程位置，不作为官方考纲的逐项认定。
// 每条样例同时用于学生本机验收和 C++ 参考程序回归验证。
const referenceCode = (code, helpers) => {
  const source = `${helpers}\n${code}`;
  const headers = ['iostream'];
  for (const [header, pattern] of [
    ['iomanip', /setprecision/], ['string', /\bstring\b/], ['vector', /\bvector\b/],
    ['cstdio', /\b(printf|scanf)\b/], ['cstdlib', /\b(abs|rand|srand)\b/],
    ['algorithm', /\b(sort|stable_sort|reverse|max|min|max_element|count)\b/],
    ['queue', /\b(queue|priority_queue)\b/], ['stack', /\bstack\b/],
    ['functional', /\b(function|greater)\b/], ['utility', /\b(pair|swap|make_pair)\b/],
  ]) {
    if (pattern.test(source)) headers.push(header);
  }
  return `${headers.map(header => `#include <${header}>`).join('\n')}\nusing namespace std;\n\n${helpers ? `${helpers}\n\n` : ''}int main() {\n${code}\n    return 0;\n}\n`;
};

const exercise = (level, lesson, title, focus, statement, input, output, samples, hint, boundary, code, helpers = '') => ({
  id: `cpp-${level}-${lesson}`, level, lesson, title, focus, statement, input, output,
  samples: samples.map(([input, output]) => ({ input, output })), hint, boundary,
  referenceCode: referenceCode(code, helpers),
});

export const cppProgrammingExercises = [
  exercise(1, 1, '我的第一张程序名片', '程序结构与准确输出',
    '输出两行文字，向同学介绍你的第一个程序。大小写、空格和标点必须与要求一致。',
    '无输入。', '第一行输出 Hello, GESP!，第二行输出 I can code.。',
    [['', 'Hello, GESP!\nI can code.']],
    '用 cout 输出文字，用换行分隔两行。',
    '检查是否多了引号、提示语或空行；本课不要求读取输入。',
    "    cout << \"Hello, GESP!\\nI can code.\\n\";"),
  exercise(1, 2, '文具总价', '变量、const 常量、输入与算术表达式',
    '铅笔每支 2 元，本子每本 5 元。输入购买数量，计算总价。',
    '一行两个整数 a、b，分别为铅笔和本子的数量，0 ≤ a,b ≤ 100。', '输出总价（整数，单位元）。',
    [['3 2', '16'], ['0 0', '0']], '用 const 保存两个不变的单价；再读入两个数量变量并计算总价。', '某一种数量为 0 时也要正确；单价常量初始化后不再赋值。',
    "    const int PENCIL_PRICE = 2;\n    const int NOTEBOOK_PRICE = 5;\n    int pencilCount, notebookCount;\n    cin >> pencilCount >> notebookCount;\n    cout << PENCIL_PRICE * pencilCount + NOTEBOOK_PRICE * notebookCount << \"\\n\";"),
  exercise(1, 3, '分钟变时钟', '整除与取模',
    '把一段总分钟数换算成完整小时和剩余分钟。', '输入整数 n，0 ≤ n ≤ 100000。', '输出小时数和剩余分钟数，用一个空格分隔。',
    [['125', '2 5'], ['60', '1 0']], 'n/60 得到小时，n%60 得到剩余分钟。', '自己补测 0 和 59 分钟。',
    "    int n;\n    cin >> n;\n    cout << n / 60 << \" \" << n % 60 << \"\\n\";"),
  exercise(1, 4, '平均分的小数', '整数除法与浮点数',
    '输入两次测验的整数分数，输出平均分，保留一位小数。',
    '一行两个整数 a、b，0 ≤ a,b ≤ 100。', '输出平均分，固定一位小数。',
    [['80 81', '80.5'], ['100 100', '100.0']], '除数用 2.0；可用 fixed 和 setprecision(1) 控制显示位数。',
    '总分为奇数时，小数部分不能被整数除法丢掉。',
    "    int a, b;\n    cin >> a >> b;\n    cout << fixed << setprecision(1) << (a + b) / 2.0 << \"\\n\";"),
  exercise(1, 5, '交换两个数', '赋值与借助临时变量交换',
    '输入两个整数 a、b，先交换两个变量的值，再按 a b 的顺序输出。',
    '一行两个整数 a、b，-1000000 ≤ a,b ≤ 1000000。', '交换后按 a b 的顺序输出，用一个空格分隔。',
    [['3 8', '8 3'], ['5 5', '5 5']], '用第三个变量 t：t = a; a = b; b = t;。题目要求交换变量本身，不要只把输出顺序倒过来。',
    '两数相等或含负数时也要正确；只写 a = b; b = a; 会让两个变量都变成原来的 b。',
    "    int a, b, t;\n    cin >> a >> b;\n    t = a;\n    a = b;\n    b = t;\n    cout << a << \" \" << b << \"\\n\";"),
  exercise(1, 6, '时间格式', 'scanf 读入与 printf 补零',
    '输入小时和分钟，按 HH:MM 格式输出，不足两位时前面补 0。要求用 scanf 和 printf。',
    '一行两个整数 h、m，0 ≤ h ≤ 23，0 ≤ m ≤ 59。', '输出一行 HH:MM，小时和分钟各占两位。',
    [['9 5', '09:05'], ['23 59', '23:59']], '读入写 scanf("%d%d", &h, &m);，输出两个数都用 %02d，冒号是格式串里的普通字符。',
    '自己补测 0 0（应输出 00:00）；scanf 的变量前别漏写 &。',
    "    int h, m;\n    scanf(\"%d%d\", &h, &m);\n    printf(\"%02d:%02d\\n\", h, m);"),
  exercise(1, 7, '活动资格', '比较与逻辑运算',
    '活动要求年龄在 8 到 12 岁（含两端），且已报名。满足条件输出 1，否则输出 0。',
    '一行两个整数 age、registered，1 ≤ age ≤ 100，registered 为 0 或 1。', '输出 1 或 0。',
    [['8 1', '1'], ['12 0', '0']], '把两个年龄条件与报名条件用 && 连接，可直接输出 bool 表达式。',
    '自己补测 7、12、13 岁；不要写 8 <= age <= 12。',
    "    int age, registered;\n    cin >> age >> registered;\n    cout << (age >= 8 && age <= 12 && registered == 1) << \"\\n\";"),
  exercise(1, 8, '零钱够不够', 'if / else 与等号边界',
    '购买一件价格为 p 元的商品，带了 q 元。够钱时输出 Yes，否则输出 No。',
    '一行两个整数 p、q，0 ≤ p,q ≤ 10000。', '输出 Yes 或 No，注意大小写。',
    [['12 12', 'Yes'], ['12 11', 'No']], '比较 q 与 p；刚好够钱也应走 Yes 分支。', '验证少 1 元、刚好、多 1 元三种情况。',
    "    int p, q;\n    cin >> p >> q;\n    if (q >= p) {\n        cout << \"Yes\\n\";\n    } else {\n        cout << \"No\\n\";\n    }"),
  exercise(1, 9, '成绩分档', '多分支与区间覆盖',
    '分数 ≥90 为 A，≥80 且 <90 为 B，≥60 且 <80 为 C，其余为 D。',
    '输入整数 s，0 ≤ s ≤ 100。', '输出一个等级字母。',
    [['90', 'A'], ['59', 'D']], '按从高到低的顺序写 if / else if / else。', '自行检查 60、79、80、89。',
    "    int s;\n    cin >> s;\n    if (s >= 90) {\n        cout << \"A\";\n    } else if (s >= 80) {\n        cout << \"B\";\n    } else if (s >= 60) {\n        cout << \"C\";\n    } else {\n        cout << \"D\";\n    }\n    cout << \"\\n\";"),
  exercise(1, 10, '每天多读一页', 'for 循环与累加',
    '第 i 天读 i 页书，计算 n 天共读多少页。要求用循环实现。', '输入整数 n，1 ≤ n ≤ 1000。', '输出总页数。',
    [['4', '10'], ['1', '1']], '累加器初始化为 0，循环从 1 到 n。', '检查是否漏加第 n 天。',
    "    int n, sum = 0;\n    cin >> n;\n    for (int i = 1; i <= n; i++) {\n        sum += i;\n    }\n    cout << sum << \"\\n\";"),
  exercise(1, 11, '每次减半', 'while：次数事先不知道的循环',
    '反复执行 n = n / 2（整数除法），直到 n 变成 0，输出一共执行了几次。要求用 while 循环。',
    '输入正整数 n，1 ≤ n ≤ 1000000000。', '输出执行次数。',
    [['13', '4'], ['1', '1'], ['1000000000', '30']], '循环条件写 n > 0；循环体里先 n /= 2，再让计数器加 1。',
    '13 依次变成 6、3、1、0，共 4 次；n = 1 时执行 1 次就变成 0。',
    "    int n, cnt = 0;\n    cin >> n;\n    while (n > 0) {\n        n /= 2;\n        cnt++;\n    }\n    cout << cnt << \"\\n\";"),
  exercise(1, 12, '跳过三的倍数', 'continue 跳过本轮',
    '求 1 到 n 中所有不是 3 的倍数的整数之和，要求用 continue 跳过不需要的数。',
    '输入整数 n，1 ≤ n ≤ 1000。', '输出符合条件的整数之和。',
    [['6', '12'], ['1', '1']], '遇到 i%3==0 时 continue，累加语句放在后面。', '跳过一个数不等于结束整个循环。',
    "    int n, sum = 0;\n    cin >> n;\n    for (int i = 1; i <= n; i++) {\n        if (i % 3 == 0) {\n            continue;\n        }\n        sum += i;\n    }\n    cout << sum << \"\\n\";"),
  exercise(1, 13, '数字能量', '数位分离：% 10 取个位、/ 10 去个位',
    '求一个非负整数各位数字之和。', '输入整数 n，0 ≤ n ≤ 1000000000。', '输出各位数字之和。',
    [['3050', '8'], ['0', '0']], '用 n%10 取末位，用 n/=10 去掉末位，直到 n 为 0。', '输入为 0 时也需要输出 0。',
    "    int n, sum = 0;\n    cin >> n;\n    while (n > 0) {\n        sum += n % 10;\n        n /= 10;\n    }\n    cout << sum << \"\\n\";"),
  exercise(1, 14, '及格人数', '先读 n 再循环读入并计数',
    '输入 n 个学生的分数，统计分数大于等于 60 的人数。不需要数组。',
    '第一行一个正整数 n，1 ≤ n ≤ 100；第二行 n 个整数，每个在 0 到 100 之间。', '输出及格人数。',
    [['5\n90 45 60 59 100', '3'], ['1\n30', '0']], '计数器在循环外清 0；循环 n 次，每次读入一个分数，满足 x >= 60 时计数器加 1。',
    '60 分算及格；全部不及格时输出 0。计数器不能放进循环里每轮清 0。',
    "    int n, cnt = 0;\n    cin >> n;\n    for (int i = 1; i <= n; i++) {\n        int x;\n        cin >> x;\n        if (x >= 60) {\n            cnt++;\n        }\n    }\n    cout << cnt << \"\\n\";"),
  exercise(1, 15, '因数个数', '按定义逐个检验因数',
    '输入一个正整数 n，输出 n 的因数个数。能整除 n 的正整数都是 n 的因数。',
    '输入正整数 n，1 ≤ n ≤ 1000。', '输出因数个数。',
    [['12', '6'], ['1', '1'], ['7', '2']], 'i 从 1 试到 n，n % i == 0 时计数器加 1。',
    'i 必须从 1 开始，从 0 开始会出现除以 0；1 只有它自己一个因数。',
    "    int n, cnt = 0;\n    cin >> n;\n    for (int i = 1; i <= n; i++) {\n        if (n % i == 0) {\n            cnt++;\n        }\n    }\n    cout << cnt << \"\\n\";"),
  exercise(1, 16, '幸运号码求和', '循环、取模与去重判断',
    '在 [L,R] 中，个位为 k 或能被 k 整除的数称为幸运号码。求所有幸运号码之和，每个数只加一次。',
    '一行三个整数 k、L、R，2 ≤ k ≤ 9，1 ≤ L ≤ R ≤ 1000。', '输出幸运号码之和。',
    [['3 1 15', '58'], ['7 7 7', '7']], '用一个 || 条件统一判断，避免同时满足时重复累加。', '自测两种条件都满足与均不满足的情况。',
    "    int k, l, r, sum = 0;\n    cin >> k >> l >> r;\n    for (int i = l; i <= r; i++) {\n        if (i % 10 == k || i % k == 0) {\n            sum += i;\n        }\n    }\n    cout << sum << \"\\n\";"),

  exercise(2, 1, '容量换算员', '存储单位与整数范围',
    '输入存储容量的 KB 数，换算成字节数。约定本题 1 KB = 1024 B。',
    '一个整数 n，0 ≤ n ≤ 1000000。', '输出对应的字节数。',
    [['1', '1024'], ['1000000', '1024000000']], '用 long long 保存乘积；单位换算前先写出 1 KB 对应多少 B。', '检查 0 与最大容量；这里的 KB 按题目约定，不推断网络地址。',
    "    long long n;\n    cin >> n;\n    cout << n * 1024 << \"\\n\";"),
  exercise(2, 2, '字母的编码与位置', 'ASCII 编码与字符转整数',
    '输入一个大写英文字母，输出它的 ASCII 编码和在 A 到 Z 中从 0 开始的位置。',
    '一个大写英文字母 c。', '输出两个整数，用空格分隔。',
    [['A', '65 0'], ['Z', '90 25']], "字符可以转成整数；位置由 c-'A' 得到。", '检查 A 和 Z 两端；字符与数字字符不要混淆。',
    "    char c;\n    cin >> c;\n    cout << int(c) << \" \" << c - 'A' << \"\\n\";"),
  exercise(2, 3, '转换后再求平均', '显式类型转换与整数除法',
    '输入总分和人数，计算平均分，固定输出两位小数。',
    '一行两个整数 sum、n，0 ≤ sum ≤ 100000，1 ≤ n ≤ 1000。', '输出平均分，保留两位小数。',
    [['5 2', '2.50'], ['6 3', '2.00']], '先将一个操作数转换为 double，再做除法；最后设置固定两位小数。', 'sum/n 若先做整数除法，小数部分无法在赋给 double 后找回。',
    "    int sum, n;\n    cin >> sum >> n;\n    cout << fixed << setprecision(2) << double(sum) / n << \"\\n\";"),
  exercise(2, 4, '双层菜单', '嵌套 switch 与 default',
    '菜单有两个类别，每类两个选项。输入类别 a 和选项 b：1-1 输出 A，1-2 输出 B，2-1 输出 C，2-2 输出 D；其他组合输出 Invalid。',
    '一行两个整数 a、b，范围均为 0 到 3。', '输出对应的大写字母或 Invalid。',
    [['2 1', 'C'], ['1 3', 'Invalid']], '外层选择类别，内层选择选项；每个 case 结束时检查 break 作用在哪一层。', '类别和选项都要有 default；检查 1-1、2-2 与非法组合。',
    "    int a, b;\n    cin >> a >> b;\n    string ans = \"Invalid\";\n    switch (a) {\n        case 1:\n            switch (b) {\n                case 1: ans = \"A\"; break;\n                case 2: ans = \"B\"; break;\n                default: break;\n            }\n            break;\n        case 2:\n            switch (b) {\n                case 1: ans = \"C\"; break;\n                case 2: ans = \"D\"; break;\n                default: break;\n            }\n            break;\n        default: break;\n    }\n    cout << ans << \"\\n\";"),
  exercise(2, 5, '奇偶数对', '双层循环与条件计数',
    '分别从 1 到 n、1 到 m 选一个整数，统计两数之和为偶数的有序数对数量。',
    '一行两个整数 n、m，1 ≤ n,m ≤ 50。', '输出满足条件的数对数量。',
    [['2 3', '3'], ['1 1', '1']], '外层枚举第一个数，内层枚举第二个数；满足 (i+j)%2==0 时计数。', '内层每次都从 1 开始；检查 n=1、m=1。',
    "    int n, m, count = 0;\n    cin >> n >> m;\n    for (int i = 1; i <= n; i++) {\n        for (int j = 1; j <= m; j++) {\n            if ((i + j) % 2 == 0) count++;\n        }\n    }\n    cout << count << \"\\n\";"),
  exercise(2, 6, '空心方框', '嵌套循环与边界',
    '输出 n×n 的方框，边缘为 *，内部为 .。', '输入整数 n，1 ≤ n ≤ 30。', '输出 n 行，每行 n 个字符。',
    [['3', '***\n*.*\n***'], ['1', '*']], '行或列处在边缘时输出星号。', 'n=1、n=2 没有内部区域。',
    "    int n;\n    cin >> n;\n    for (int i = 0; i < n; i++) {\n        for (int j = 0; j < n; j++) {\n            cout << ((i == 0 || j == 0 || i == n - 1 || j == n - 1) ? '*' : '.');\n        }\n        cout << \"\\n\";\n    }"),
  exercise(2, 7, '把流程图写成程序', '循环回边与分支路径',
    '按文字流程图执行：读入 n；令 sum=0、i=1；若 i≤n，则仅在 i 为偶数时把 i 加入 sum，再让 i 加 1 并回到判断；否则输出 sum。',
    '一个整数 n，1 ≤ n ≤ 1000。', '输出 1 到 n 中偶数的和。',
    [['5', '6'], ['1', '0']], '先找流程图的判断框、循环回边和变量更新位置。', 'i++ 要在条件分支外；n=1 时也能结束。',
    "    int n, sum = 0, i = 1;\n    cin >> n;\n    while (i <= n) {\n        if (i % 2 == 0) sum += i;\n        i++;\n    }\n    cout << sum << \"\\n\";"),
  exercise(2, 8, '高度差与大小值', 'abs、max、min 的基础应用',
    '输入两个整数，依次输出它们的距离、较大值、较小值。距离定义为差的绝对值。',
    '一行两个整数 a、b，-10000 ≤ a,b ≤ 10000。', '输出三个整数，用空格分隔。',
    [['3 -2', '5 3 -2'], ['4 4', '0 4 4']], '使用 abs(a-b)、max(a,b)、min(a,b)，核对所需头文件。', '相等与负数都要测试；本题差值不会超出 int。',
    "    int a, b;\n    cin >> a >> b;\n    cout << abs(a - b) << \" \" << max(a, b) << \" \" << min(a, b) << \"\\n\";"),
  exercise(2, 9, '区间里的质数', '试除与计数',
    '统计闭区间 [L,R] 内的质数个数。质数是大于 1 且只有 1 和自身两个正因数的整数。',
    '一行两个整数 L、R，1 ≤ L ≤ R ≤ 10000。', '输出质数个数。',
    [['1 10', '4'], ['1 1', '0']], '对每个数尝试从 2 到平方根的除数。', '1 不是质数，平方数要试到其平方根。',
    "    int l, r, c = 0;\n    cin >> l >> r;\n    for (int x = l; x <= r; x++) {\n        bool ok = x >= 2;\n        for (int d = 2; d * d <= x; d++) {\n            if (x % d == 0) {\n                ok = false;\n            }\n        }\n        if (ok) {\n            c++;\n        }\n    }\n    cout << c << \"\\n\";"),
  exercise(2, 10, '倒着读数字', '数位分离与构造',
    '把非负整数的十进制数字逆序后输出为整数，逆序后的前导零不保留。',
    '输入整数 n，0 ≤ n ≤ 1000000000。', '输出逆序得到的整数。',
    [['1200', '21'], ['0', '0']], '每取出一位，令 ans=ans*10+这一位。', '原数尾部的零不会成为结果的前导零。',
    "    long long n, ans = 0;\n    cin >> n;\n    while (n) {\n        ans = ans * 10 + n % 10;\n        n /= 10;\n    }\n    cout << ans << \"\\n\";"),
  exercise(2, 11, '共同因数有几个', '整除判断与因数枚举',
    '统计两个正整数共有多少个正因数。', '一行两个整数 a、b，1 ≤ a,b ≤ 10000。', '输出共同正因数的个数。',
    [['12 18', '4'], ['7 9', '1']], '枚举到较小值，判断 a%d==0 且 b%d==0。', '1 一定是共同因数；两个数相等时也要正确。',
    "    int a, b, count = 0;\n    cin >> a >> b;\n    for (int d = 1; d <= min(a, b); d++) {\n        if (a % d == 0 && b % d == 0) count++;\n    }\n    cout << count << \"\\n\";"),
  exercise(2, 12, '三个采样点', '三级数组前瞻：容量与实际下标',
    '三个采样值按顺序存进固定长度数组，输出最大值及它第一次出现的位置，位置从 1 开始。',
    '一行三个整数，每个范围为 -1000 到 1000。', '输出最大值和位置，用空格分隔。',
    [['3 7 7', '7 2'], ['-5 -3 -4', '-3 2']], '用 int a[3] 保存；从 a[0] 初始化最大值，只有严格更大才更新位置。', '全为负数及最大值并列时均要正确；这是三级数组的前瞻练习。',
    "    int a[3];\n    for (int i = 0; i < 3; i++) cin >> a[i];\n    int best = a[0], pos = 1;\n    for (int i = 1; i < 3; i++) {\n        if (a[i] > best) { best = a[i]; pos = i + 1; }\n    }\n    cout << best << \" \" << pos << \"\\n\";"),
  exercise(2, 13, '机器人回到原点', '单状态模拟与输入顺序',
    '机器人从坐标 0 出发，逐个执行字符串中的 L 和 R：L 左移 1，R 右移 1。输出终点坐标和执行过程中回到 0 的次数。',
    '一行指令字符串，长度 1 到 1000，只含 L、R。', '输出终点坐标和回到原点次数，用空格分隔。',
    [['LRR', '1 1'], ['LL', '-2 0']], '每读一个字符先更新位置，再判断是否回到 0。', '初始位置不计入回到原点；指令顺序不可交换。',
    "    string s;\n    cin >> s;\n    int x = 0, back = 0;\n    for (char c : s) {\n        if (c == 'L') x--; else x++;\n        if (x == 0) back++;\n    }\n    cout << x << \" \" << back << \"\\n\";"),
  exercise(2, 14, '逐轮计分', '多状态模拟与更新顺序',
    '初始得分为 0，依次加入每轮得分变化。输出最终得分，以及包括初始状态在内曾达到的最高得分。',
    '第一行 n（1 ≤ n ≤ 1000）；第二行 n 个整数变化量，每个在 -100 到 100。', '输出最终得分和最高得分，用空格分隔。',
    [['4\n3 -2 5 -8', '-2 6'], ['1\n-3', '-3 0']], '当前分数先更新，再与最高分比较；最高分初始为 0。', '全程下降时最高分仍是初始的 0。',
    "    int n, score = 0, best = 0;\n    cin >> n;\n    for (int i = 0; i < n; i++) {\n        int delta; cin >> delta;\n        score += delta;\n        if (score > best) best = score;\n    }\n    cout << score << \" \" << best << \"\\n\";"),
  exercise(2, 15, '修好负数最大值', '初始化错误定位',
    '输入一组整数，输出最大值。重点检查错误写法“int best=0”在全部输入为负数时为什么失败。',
    '第一行 n（1 ≤ n ≤ 1000）；第二行 n 个整数，每个在 -10000 到 10000。', '输出最大值。',
    [['3\n-8 -3 -5', '-3'], ['1\n0', '0']], '第一个数读入后用它初始化 best，再处理剩余数字。', '补测全为负数、全相等和只有一个数。',
    "    int n, best, x;\n    cin >> n >> best;\n    for (int i = 1; i < n; i++) {\n        cin >> x;\n        if (x > best) best = x;\n    }\n    cout << best << \"\\n\";"),
  exercise(2, 16, '台阶储蓄计划', '分段规则与模拟',
    '第 1 到 7 天每天存 1 元，第 8 到 14 天每天存 2 元，以后每过 7 天每天多存 1 元。求 n 天总存款。',
    '输入整数 n，1 ≤ n ≤ 10000。', '输出总存款。',
    [['8', '9'], ['7', '7']], '第 i 天的存款可由 (i-1)/7+1 算出。', '比较第 7、8、14、15 天的规则。',
    "    int n;\n    cin >> n;\n    long long sum = 0;\n    for (int i = 1; i <= n; i++) {\n        sum += (i - 1) / 7 + 1;\n    }\n    cout << sum << \"\\n\";"),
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
  exercise(4, 16, '成绩排名规则', '结构体与多关键字排序',
    '每个学生有编号和成绩，按成绩从高到低排序，同分按编号从小到大排序。',
    '第一行 n（1 ≤ n ≤ 1000）；接下来 n 行各有编号 id 和成绩 s，编号互不相同且在 1 到 10000 之间，0 ≤ s ≤ 100。',
    '按排名输出学生编号，每行一个。',
    [['3\n3 90\n1 90\n2 80', '1\n3\n2'], ['1\n8 0', '8']], '用结构体保存信息，比较成绩相等与不等两种情况。', '比较函数不要使用 >=，自己补一组全同分数据。',
    "    struct Student {\n        int id, s;\n    };\n    int n;\n    cin >> n;\n    vector<Student> a(n);\n    for (auto &x : a) {\n        cin >> x.id >> x.s;\n    }\n    sort(a.begin(), a.end(),\n         [](Student x, Student y) { return x.s != y.s ? x.s > y.s : x.id < y.id; });\n    for (auto x : a) {\n        cout << x.id << \"\\n\";\n    }"),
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
  exercise(6, 16, '带障碍的路线', '网格 DP 与状态初始化',
    '从网格左上角到右下角，每次只能向右或向下。0 可走，1 为障碍，计算路线数量。',
    '第一行 n、m（1 ≤ n,m ≤ 20）；接下来 n 行，每行 m 个 01 字符，无空格。', '输出路线数，使用 64 位整数；端点为障碍则为 0。',
    [['3 3\n000\n010\n000', '2'], ['1 1\n1', '0']], '可走格子的方案来自上方和左方；起点单独初始化。', '第一行和第一列遇到障碍后不可越过。',
    "    int n, m;\n    cin >> n >> m;\n    vector<string> a(n);\n    for (auto &s : a) {\n        cin >> s;\n    }\n    vector<vector<long long>> d(n, vector<long long>(m));\n    for (int i = 0; i < n; i++) {\n        for (int j = 0; j < m; j++) {\n            if (a[i][j] == '1') {\n                continue;\n            }\n            if (i == 0 && j == 0) {\n                d[i][j] = 1;\n            } else {\n                if (i) {\n                    d[i][j] += d[i - 1][j];\n                }\n                if (j) {\n                    d[i][j] += d[i][j - 1];\n                }\n            }\n        }\n    }\n    cout << d[n - 1][m - 1] << \"\\n\";"),
  exercise(7, 5, '每个点的朋友数', '无向图与邻接表',
    '给定简单无向图，输出每个顶点的度数，即相邻顶点数量。',
    '第一行 n、m（1 ≤ n ≤ 10000，0 ≤ m ≤ 100000）；接下来 m 行各有 u、v（1 到 n），保证无自环、无重边。', '按 1 到 n 输出度数，以空格分隔。',
    [['4 2\n1 2\n2 3', '1 2 1 0'], ['1 0', '0']], '无向边要在两个端点的邻接表各记录一次。', '孤立点的度数是 0。',
    "    int n, m;\n    cin >> n >> m;\n    vector<vector<int>> g(n + 1);\n    while (m--) {\n        int u, v;\n        cin >> u >> v;\n        g[u].push_back(v);\n        g[v].push_back(u);\n    }\n    for (int i = 1; i <= n; i++) {\n        cout << (i > 1 ? \" \" : \"\") << g[i].size();\n    }\n    cout << \"\\n\";"),
  exercise(7, 7, '消息经过几次转发', '图上的 BFS 与不可达状态',
    '无向图每条边代表一次转发。求从 s 到 t 的最少转发次数，不连通输出 -1。',
    '第一行 n、m、s、t（1 ≤ n ≤ 10000，0 ≤ m ≤ 100000，1 ≤ s,t ≤ n）；之后 m 行各为边 u、v。保证无自环、无重边。', '输出最少次数或 -1。',
    [['4 3 1 4\n1 2\n2 3\n3 4', '3'], ['2 0 1 2', '-1']], '距离数组以 -1 表示未访问，源点距离为 0。', 's=t 时答案为 0。',
    "    int n, m, s, t;\n    cin >> n >> m >> s >> t;\n    vector<vector<int>> g(n + 1);\n    while (m--) {\n        int u, v;\n        cin >> u >> v;\n        g[u].push_back(v);\n        g[v].push_back(u);\n    }\n    vector<int> d(n + 1, -1);\n    queue<int> q;\n    q.push(s);\n    d[s] = 0;\n    while (!q.empty()) {\n        int u = q.front();\n        q.pop();\n        for (int v : g[u]) {\n            if (d[v] == -1) {\n                d[v] = d[u] + 1;\n                q.push(v);\n            }\n        }\n    }\n    cout << d[t] << \"\\n\";"),
  exercise(7, 9, '最长不下降队伍', '线性 DP 与状态转移',
    '从序列中选出若干数，保持原先顺序，要求后一个不小于前一个。求最多能选几个，所选元素不必连续。',
    '第一行 n（1 ≤ n ≤ 2000）；第二行 n 个整数，绝对值不超过 1000000000。', '输出最长不下降子序列长度。',
    [['5\n3 1 2 2 4', '4'], ['3\n5 4 3', '1']], 'dp[i] 表示以第 i 个数结尾的最优长度，从前面不大于它的数转移。', '相等的元素可以连续选入；不要求原数组连续。',
    "    int n;\n    cin >> n;\n    vector<int> a(n), d(n, 1);\n    for (int &x : a) {\n        cin >> x;\n    }\n    int ans = 1;\n    for (int i = 0; i < n; i++) {\n        for (int j = 0; j < i; j++) {\n            if (a[j] <= a[i]) {\n                d[i] = max(d[i], d[j] + 1);\n            }\n        }\n        ans = max(ans, d[i]);\n    }\n    cout << ans << \"\\n\";"),
  exercise(7, 16, '同分保持报名顺序', '稳定排序与数据关联',
    '按成绩从高到低排列参赛者，同分者保持输入时的先后顺序。输出姓名。',
    '第一行 n（1 ≤ n ≤ 10000）；接下来 n 行各有姓名和成绩。姓名是长度 1 到 20 的英文字母串，无空格，成绩为 0 到 100 的整数。', '每行输出一名参赛者姓名。',
    [['3\nBo 90\nAn 90\nCy 100', 'Cy\nBo\nAn'], ['1\nLi 0', 'Li']], '使用稳定排序，或保存报名序号作为第二关键字。', '同分不能按姓名排序。',
    "    int n;\n    cin >> n;\n    vector<pair<string, int>> a(n);\n    for (auto &p : a) {\n        cin >> p.first >> p.second;\n    }\n    stable_sort(a.begin(), a.end(),\n                [](const pair<string, int> &x, const pair<string, int> &y) { return x.second > y.second; });\n    for (auto p : a) {\n        cout << p.first << \"\\n\";\n    }"),
  exercise(8, 2, '选出代表队', '组合数与杨辉三角',
    '从 n 人中选 k 人组成队伍，不考虑顺序。求不同队伍的数量。',
    '一行两个整数 n、k，0 ≤ k ≤ n ≤ 50。', '输出组合数，使用 64 位整数。',
    [['5 2', '10'], ['0 0', '1']], 'C(n,k)=C(n-1,k-1)+C(n-1,k)，边界 C(n,0)=1。', '选 0 人也有一种方案。',
    "    int n, k;\n    cin >> n >> k;\n    long long c[51][51] = {};\n    c[0][0] = 1;\n    for (int i = 1; i <= n; i++) {\n        c[i][0] = 1;\n        for (int j = 1; j <= i; j++) {\n            c[i][j] = c[i - 1][j - 1] + c[i - 1][j];\n        }\n    }\n    cout << c[n][k] << \"\\n\";"),
  exercise(8, 7, '城市间最短路', 'Floyd 与重边处理',
    '给定带正权的无向图，求从 1 到 n 的最短距离，不连通输出 -1。',
    '第一行 n、m（1 ≤ n ≤ 100，0 ≤ m ≤ 10000）；之后 m 行各有 u、v、w（顶点编号 1 到 n，1 ≤ w ≤ 1000000），允许重边，无自环。',
    '输出最短距离或 -1。',
    [['3 3\n1 2 5\n2 3 2\n1 3 10', '7'], ['2 0', '-1']], '重边取最小权值，Floyd 的中转点 k 放最外层。', '单顶点时距离为 0；无穷大不能参与溢出的加法。',
    "    int n, m;\n    cin >> n >> m;\n    const long long INF = 1LL << 60;\n    vector<vector<long long>> d(n, vector<long long>(n, INF));\n    for (int i = 0; i < n; i++) {\n        d[i][i] = 0;\n    }\n    while (m--) {\n        int u, v;\n        long long w;\n        cin >> u >> v >> w;\n        --u;\n        --v;\n        d[u][v] = d[v][u] = min(d[u][v], w);\n    }\n    for (int k = 0; k < n; k++) {\n        for (int i = 0; i < n; i++) {\n            for (int j = 0; j < n; j++) {\n                if (d[i][k] != INF && d[k][j] != INF) {\n                    d[i][j] = min(d[i][j], d[i][k] + d[k][j]);\n                }\n            }\n        }\n    }\n    cout << (d[0][n - 1] == INF ? -1 : d[0][n - 1]) << \"\\n\";"),
  exercise(8, 9, '相邻石堆合并', '区间 DP 与划分点',
    'n 堆石子排成一行，每次只能合并相邻的两堆，代价等于两堆石子数之和。求合成一堆的最小总代价。',
    '第一行 n（1 ≤ n ≤ 100）；第二行 n 个正整数，每堆 1 到 1000 颗石子。', '输出最小总代价。',
    [['3\n1 2 3', '9'], ['1\n7', '0']], '按区间长度递增，枚举最后一次合并的划分点，用前缀和计算区间石子数。', '一堆石子无需合并；不能任意挑选不相邻的两堆。',
    "    int n;\n    cin >> n;\n    vector<long long> s(n + 1);\n    for (int i = 1; i <= n; i++) {\n        cin >> s[i];\n        s[i] += s[i - 1];\n    }\n    vector<vector<long long>> d(n, vector<long long>(n));\n    for (int len = 2; len <= n; len++) {\n        for (int l = 0; l + len <= n; l++) {\n            int r = l + len - 1;\n            d[l][r] = 1LL << 60;\n            for (int k = l; k < r; k++) {\n                d[l][r] = min(d[l][r], d[l][k] + d[k + 1][r] + s[r + 1] - s[l]);\n            }\n        }\n    }\n    cout << d[0][n - 1] << \"\\n\";"),
  exercise(8, 16, '大指数取模', '快速幂与复杂度验证',
    '计算 a 的 b 次方对 m 取余的结果，要求时间复杂度 O(log b)。',
    '一行三个整数 a、b、m，1 ≤ a,m ≤ 1000000000，0 ≤ b ≤ 1000000000。', '输出余数。',
    [['2 10 1000', '24'], ['5 0 1', '0']], '按指数的二进制位拆解，每步平方并取模。', '指数为 0 时先得到 1，再对 m 取模；乘法用 long long。',
    "    long long a, b, m;\n    cin >> a >> b >> m;\n    long long ans = 1 % m;\n    a %= m;\n    while (b) {\n        if (b & 1) {\n            ans = ans * a % m;\n        }\n        a = a * a % m;\n        b >>= 1;\n    }\n    cout << ans << \"\\n\";"),
];

export function getCppProgrammingExercise(level, lesson) {
  return cppProgrammingExercises.find(item => item.level === Number(level) && item.lesson === Number(lesson)) || null;
}

// 使用项目已收录的真题。专题练习与阶段综合卷分开标注，避免暗示一题覆盖整份考纲。
export const cppProgrammingBridges = {
  1: { paper: '2023-09-l1', title: '2023 年 9 月一级', problem: 'B3864', problemTitle: '小明的幸运数', focus: '从条件判断走向区间筛选、累加与去重。', after: '学完第 16 课后挑战，注意原题输入格式。' },
  2: { paper: '2023-06-l2', title: '2023 年 6 月二级', problem: 'B3840', problemTitle: '找素数', focus: '把单个数字的判断组合成区间枚举。', after: '学完第 9 课后可挑战该真题，完整试卷留到阶段复习。' },
  3: { paper: '2023-09-l3', title: '2023 年 9 月三级', problem: 'B3868', problemTitle: '进制判断', focus: '把字符、数位与进制规则组合起来。', after: '学完第 14 课后挑战，先核对原题的进制规则。' },
  4: { paper: '2023-12-l4', title: '2023 年 12 月四级', problem: 'B3927', problemTitle: '小杨的字典', focus: '复用数据组织与比较规则，再按题意设计查找过程。', after: '阶段综合迁移：学完本级课程再独立完成。' },
  5: { paper: '2023-12-l5', title: '2023 年 12 月五级', problem: 'B3930', problemTitle: '烹饪问题', focus: '结合按位与和贪心思考候选集合，练习证明策略而非只套模板。', after: '阶段综合迁移：学完贪心与复杂度后再挑战。' },
  6: { paper: '2023-12-l6', title: '2023 年 12 月六级', problem: 'P10108', problemTitle: '闯关游戏', focus: '先定义状态含义，再检查转移、初值与数据范围。', after: '阶段综合迁移：学完本级课程再独立完成。' },
  7: { paper: '2024-03-l7', title: '2024 年 3 月七级', problem: 'P10378', problemTitle: '交流问题', focus: '把题目关系转成图结构，再选择合适的搜索方法。', after: '阶段综合迁移：先阅读原题限制，不能直接照搬 BFS 模板。' },
  8: { paper: '2024-03-l8', title: '2024 年 3 月八级', problem: 'P10263', problemTitle: '公倍数问题', focus: '从数论性质出发推导算法，并用数据范围检验复杂度。', after: '阶段综合迁移：学完本级课程后限时独立尝试。' },
};
