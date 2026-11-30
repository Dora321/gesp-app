export const pythonProgrammingExercises = [
  {
    lessonId: 'f1',
    kind: 'foundation',
    title: '社团义卖小票',
    focus: '变量、整数输入、金额计算与 f-string 格式化',
    statement: '社团用义卖收入购买材料。输入商品单价和售出数量，计算总收入，再把以分为单位的金额写成带两位小数的小票。',
    input: '两行各有一个整数。第一行是单价（1 至 10000 分），第二行是售出数量（0 至 1000 件）。',
    output: '输出一行，格式为「Total: X.YY」。X 是整数元数，YY 是余下的分数值，不足两位时补前导 0。',
    samples: [
      { input: '235\n3', output: 'Total: 7.05' },
      { input: '99\n0', output: 'Total: 0.00' },
    ],
    hint: '先把两次 input() 的结果转成整数，再算总分数。用 // 100 和 % 100 得到元和分，用 :02d 补齐分数。',
    boundary: '用单价 99 分、数量 2 件验证进位，再用恰好 100 分的总额检查末尾的 .00。',
    referenceCode: `price = int(input())
quantity = int(input())
total = price * quantity
yuan = total // 100
cents = total % 100
print(f"Total: {yuan}.{cents:02d}")`,
  },
  {
    lessonId: 'f2',
    kind: 'foundation',
    title: '操场开放时段',
    focus: '用循环读取数据，用条件分支筛选和计数',
    statement: '学校每个时段记录一次操场的湿度。低于 40% 时标为干燥，40% 至 65% 时可开放，高于 65% 时标为潮湿。统计三类时段各有多少个。',
    input: '第一行是时段数 n（0 至 1000）。接下来 n 行各有一个整数，表示湿度百分比（0 至 100）。',
    output: '输出一行，依次写出干燥、可开放、潮湿的时段数，用单个空格分隔。',
    samples: [
      { input: '6\n39\n40\n65\n66\n10\n55', output: '2 3 1' },
      { input: '0', output: '0 0 0' },
    ],
    hint: '先把三个计数器设为 0。每读到一个湿度，用 if / elif / else 让它只进入一类。',
    boundary: '分别单独输入 40 和 65，确认两个端点都算作可开放。',
    referenceCode: `n = int(input())
dry = 0
open_slots = 0
wet = 0
for _ in range(n):
    humidity = int(input())
    if humidity < 40:
        dry += 1
    elif humidity <= 65:
        open_slots += 1
    else:
        wet += 1
print(dry, open_slots, wet)`,
  },
  {
    lessonId: 'f3',
    kind: 'foundation',
    title: '图书角借阅记录',
    focus: '用列表保存输入顺序，用字典统计每个书号的频次',
    statement: '图书角按时间记录每次借阅的书号。汇总不同书号的数量，并按书号第一次出现在记录中的顺序列出各自的借阅次数。',
    input: '第一行是借阅记录数 n（0 至 1000）。第二行是 n 个由单个空格分隔的书号，每个书号由 1 至 12 个大写英文字母或数字组成。n 为 0 时，第二行为空行。',
    output: '第一行输出不同书号的数量。此后每个书号占一行，依次输出书号和借阅次数，中间用单个空格分隔。',
    samples: [
      { input: '6\nB07 A01 B07 C03 A01 B07', output: '3\nB07 3\nA01 2\nC03 1' },
      { input: '0\n', output: '0' },
    ],
    hint: '用 split() 把书号读成列表。遍历列表，用字典的 get(书号, 0) 读取原次数。Python 3.7 及以上的字典按键的插入顺序遍历。',
    boundary: '用 4 个相同的书号验证报告中只有一条汇总记录。',
    referenceCode: `n = int(input())
book_ids = input().split()
counts = {}
for book_id in book_ids:
    counts[book_id] = counts.get(book_id, 0) + 1

print(len(counts))
for book_id, count in counts.items():
    print(book_id, count)`,
  },
  {
    lessonId: 'f4',
    kind: 'foundation',
    title: '拼图尺寸检查器',
    focus: '封装参数和返回值，处理转换异常，使用 math 模块',
    statement: '拼图工具收到一批格子数。为每条记录计算能用这些格子拼出的最大正方形边长。遇到无法转换为整数、负数或超出范围的记录时，输出 INVALID，再处理下一条。',
    input: '第一行是记录数 n（1 至 100）。接下来 n 行各是一段最多 30 个字符的文本，可为空。按 Python 的 int() 转换规则读取，合法格子数为 0 至 10¹²。',
    output: '每条记录输出一行。合法记录输出最大的整数边长 s，满足 s × s 不大于格子数。无效记录输出 INVALID。',
    samples: [
      { input: '4\n20\n16\nabc\n-3', output: '4\n4\nINVALID\nINVALID' },
      { input: '4\n0\n+9\n1000000000001\n', output: '0\n3\nINVALID\nINVALID' },
    ],
    hint: '写一个接受文本并返回结果的函数。用 try / except ValueError 捕获 int() 的转换异常，确认数值合法后调用 math.isqrt()。',
    boundary: '再试 15、16 和 17，检查跨过完全平方数时边长何时变化。',
    referenceCode: `from math import isqrt


def largest_square_side(text):
    try:
        tiles = int(text)
    except ValueError:
        return "INVALID"
    if not 0 <= tiles <= 10**12:
        return "INVALID"
    return isqrt(tiles)


n = int(input())
for _ in range(n):
    print(largest_square_side(input()))`,
  },
  {
    lessonId: 'f5',
    kind: 'foundation',
    title: '海龟停在哪个顶点',
    focus: '正多边形的内外角、海龟朝向和坐标累加',
    statement: '海龟从原点 (0, 0) 出发，面向 x 轴正方向。沿正多边形走指定条边，每次先直走一条边的长度，再逆时针左转一个外角。求多边形的外角、内角，以及海龟最后停下的坐标。',
    input: '一行三个整数 n、s、k，分别表示边数、边长和移动次数。n 为 3、4 或 6，1 ≤ s ≤ 100，0 ≤ k ≤ n。',
    output: '第一行输出外角和内角（单位为度，均为整数）。第二行输出 x 和 y 坐标，各保留两位小数，舍入为零的坐标写作 0.00。两行中的数均用单个空格分隔。',
    samples: [
      { input: '4 5 2', output: '90 90\n5.00 5.00' },
      { input: '3 10 2', output: '120 60\n5.00 8.66' },
      { input: '6 3 6', output: '60 120\n0.00 0.00' },
    ],
    hint: '外角是 360 ÷ n。每条边的坐标增量是边长乘朝向的 cos 和 sin，记得把角度转换为弧度。',
    boundary: '用 k = 0 检查出发点，再用 k = n 检查闭合时是否输出两个 0.00。',
    referenceCode: `from math import cos, radians, sin


def format_coordinate(value):
    text = f"{value:.2f}"
    return "0.00" if text == "-0.00" else text


n, side, steps = map(int, input().split())
exterior = 360 // n
x = 0
y = 0
for step in range(steps):
    heading = radians(step * exterior)
    x += side * cos(heading)
    y += side * sin(heading)

print(exterior, 180 - exterior)
print(format_coordinate(x), format_coordinate(y))`,
  },
  {
    lessonId: 'f6',
    kind: 'foundation',
    title: '随机落点实验',
    focus: '固定种子、生成可重复的伪随机落点、循环统计命中率',
    statement: '在坐标均为 0 至 9 的网格上模拟落点。把随机种子作为初始状态，每生成一个坐标前按“新状态 = (21 × 旧状态 + 17) % 100”更新，再取新状态除以 10 的整数商作为坐标。每个点先生成 x，再生成 y，状态在点与点之间继续更新。若 x² + y² ≤ 25，记为一次命中。',
    input: '一行两个整数 seed 和 n，分别表示种子（0 至 99）和落点次数（1 至 10000）。',
    output: '输出一行，先写命中次数，再按 Python 的 .2% 格式输出命中比例（即两位小数和百分号），两者之间用单个空格分隔。',
    samples: [
      { input: '1 5', output: '2 40.00%' },
      { input: '99 1', output: '0 0.00%' },
    ],
    hint: '一轮循环里要更新两次状态。先手推第一对坐标，确认 x 和 y 分别取自哪一次更新。',
    boundary: '用种子 17 和 n = 3 验证第三个点 (0, 5) 恰好落在边界，也应当计入命中。',
    referenceCode: `state, n = map(int, input().split())
hits = 0
for _ in range(n):
    state = (21 * state + 17) % 100
    x = state // 10
    state = (21 * state + 17) % 100
    y = state // 10
    if x * x + y * y <= 25:
        hits += 1

print(hits, f"{hits / n:.2%}")`,
  },
  {
    lessonId: 'f7',
    kind: 'foundation',
    title: '两个小组的植物清单',
    focus: '集合去重、交集、并集和双向差集',
    statement: '两个小组分别登记校园植物编号，同一小组可能重复登记。统计共同发现、合计发现、仅第一组发现和仅第二组发现的不同植物数量。',
    input: '第一行是两个小组的记录数 n 和 m，各为 0 至 1000。第二行和第三行分别有 n 个和 m 个植物编号（1 至 10000 的整数），用空格分隔。记录数为 0 的一行留空。',
    output: '输出一行，依次写出交集、并集、第一组减第二组、第二组减第一组的元素数，用单个空格分隔。',
    samples: [
      { input: '5 4\n1 2 2 4 5\n2 3 4 4', output: '2 5 2 1' },
      { input: '0 2\n\n7 7', output: '0 1 0 1' },
    ],
    hint: '读入后分别转成 set。交集用 &，并集用 |，求某一组独有的元素时，要把那一组放在 - 的左边。',
    boundary: '输入两份相同且各有重复项的清单，检查两个差集的大小都为 0。',
    referenceCode: `n, m = map(int, input().split())
first = set(map(int, input().split()))
second = set(map(int, input().split()))
print(len(first & second), len(first | second), len(first - second), len(second - first))`,
  },
  {
    lessonId: 'bridge',
    kind: 'foundation',
    title: '猜数字对局回放',
    focus: '组合输入、循环、分支和计数，模拟一局猜数字游戏',
    statement: '给定一个目标数字和一串预先记录的猜测，按顺序回放游戏。每次猜测都输出提示，第一次猜中时立即结束。如果整串猜测都没猜中，就在最后一次猜测后结束。',
    input: '第一行是目标数字和猜测记录数 n，用空格分隔。第二行是 n 个猜测，用空格分隔。1 ≤ n ≤ 100，目标数字和每个猜测都是 1 至 100 的整数。',
    output: '为每次实际处理的猜测输出一行「Too high」「Too low」或「Correct」。最后一行按「Attempts: k」输出处理过的次数，猜中的那一次也计入。',
    samples: [
      { input: '42 5\n50 30 42 41 42', output: 'Too high\nToo low\nCorrect\nAttempts: 3' },
      { input: '1 2\n2 100', output: 'Too high\nToo high\nAttempts: 2' },
    ],
    hint: '在循环里先给次数加 1，再比较猜测和目标。猜中时先输出提示，再用 break 跳出循环。',
    boundary: '让第一个猜测就猜中，再附上几条记录，确认总次数仍为 1。',
    referenceCode: `target, n = map(int, input().split())
guesses = list(map(int, input().split()))
attempts = 0
for guess in guesses:
    attempts += 1
    if guess == target:
        print("Correct")
        break
    elif guess > target:
        print("Too high")
    else:
        print("Too low")

print(f"Attempts: {attempts}")`,
  },
  {
    lessonId: 'a1',
    kind: 'project',
    title: '零件装盒的最少方案',
    focus: '枚举候选方案、寻找最少盒数、检验贪心策略',
    statement: '工作坊有两种库存充足的盒子，每盒恰好装 4 个或 7 个零件。所有使用的盒子都要装满，且每个零件都要装进盒子。给定零件数量，求最少需要几个盒子。',
    input: '一行一个整数 n，表示零件数量（0 至 10000）。',
    output: '输出一行，写出最少盒数。无可行方案时输出 -1。',
    samples: [
      { input: '12', output: '3' },
      { input: '28', output: '4' },
      { input: '10', output: '-1' },
    ],
    hint: '枚举 7 格盒子的数量，查看剩余零件能否均分进 4 格盒子。用 n = 12 检查“先尽量拿大盒子”的策略会发生什么。',
    boundary: '用 0 个零件验证最少需要 0 个盒子，再用 7 个零件验证单盒方案。',
    referenceCode: `n = int(input())
best = n + 1
for large_boxes in range(n // 7 + 1):
    remaining = n - 7 * large_boxes
    if remaining % 4 == 0:
        best = min(best, large_boxes + remaining // 4)

print(best if best <= n else -1)`,
  },
  {
    lessonId: 'binary-search',
    kind: 'project',
    title: '仓库货架编号定位',
    focus: '二分查找的闭区间、中点更新和比较轮数',
    statement: '仓库把货架编号按从小到大排列。用二分查找定位目标：从整个闭区间开始，每轮取中点（向下取整），比较中点编号与目标，相等就停止。找不到时在区间变空时停止。每次查看一个中点记为一轮。',
    input: '第一行是列表长度 n（0 至 10000）和目标编号。第二行是 n 个严格递增的编号，用空格分隔。n 为 0 时，第二行留空。编号均为 0 至 10⁹ 的整数。',
    output: '输出一行，依次写出目标下标（从 0 开始）和比较轮数，中间用单个空格分隔。找不到时，下标输出 -1。',
    samples: [
      { input: '6 24\n2 5 11 17 24 31', output: '4 2' },
      { input: '5 7\n1 3 6 8 13', output: '-1 2' },
      { input: '0 3\n', output: '-1 0' },
    ],
    hint: '左右端点都参与查找。中点已经比较过，舍弃一半时用 mid + 1 或 mid - 1 更新端点。',
    boundary: '用单元素列表测试命中和未命中，确认两种情况都只比较一轮。',
    referenceCode: `n, target = map(int, input().split())
numbers = list(map(int, input().split()))
left = 0
right = n - 1
rounds = 0
index = -1
while left <= right:
    mid = (left + right) // 2
    rounds += 1
    if numbers[mid] == target:
        index = mid
        break
    if numbers[mid] < target:
        left = mid + 1
    else:
        right = mid - 1

print(index, rounds)`,
  },
  {
    lessonId: 'sorting',
    kind: 'project',
    title: '成绩卡换位记录',
    focus: '冒泡排序、相邻交换和提前结束',
    statement: '按分数从低到高排列成绩卡。用冒泡排序，每轮从左到右比较相邻两张卡片，左边分数严格大于右边才交换。每轮结束后，缩短下一轮检查的范围，已移到右端的卡片无需再比较。输出排序结果和实际交换的总次数。',
    input: '第一行是卡片数量 n（1 至 500）。第二行是 n 个整数分数（0 至 100），用空格分隔。',
    output: '第一行输出从小到大排列的分数，用单个空格分隔。第二行输出交换总次数。',
    samples: [
      { input: '5\n4 2 4 1 3', output: '1 2 3 4 4\n6' },
      { input: '4\n0 5 5 100', output: '0 5 5 100\n0' },
    ],
    hint: '外层循环决定这一轮的右端点，内层循环比较相邻元素。若一整轮没有交换，就可以提前结束。',
    boundary: '试 3 张分数完全相同的卡片，对比 3 张严格逆序的卡片，预期交换次数分别为 0 和 3。',
    referenceCode: `n = int(input())
scores = list(map(int, input().split()))
swaps = 0
for right in range(n - 1, 0, -1):
    swapped = False
    for i in range(right):
        if scores[i] > scores[i + 1]:
            scores[i], scores[i + 1] = scores[i + 1], scores[i]
            swaps += 1
            swapped = True
    if not swapped:
        break

print(*scores)
print(swaps)`,
  },
  {
    lessonId: 'encryption',
    kind: 'project',
    title: '社团密令收发器',
    focus: '凯撒密码、ASCII 字符分类和取模回绕',
    statement: '按凯撒密码收发一行密令。加密时沿字母表向后移动 k 位，解密时向前移动 k 位。越过字母表端点时回绕。大写和小写各自在自己的字母表内移动，其他字符原样保留。',
    input: '第一行是模式 E（加密）或 D（解密），以及整数 k（0 至 10000），中间用空格分隔。第二行是待处理文本，长度为 0 至 200 个字符，可包含空格和非 ASCII 字符。移动范围仅限 ASCII 字母 A–Z 和 a–z。',
    output: '输出一行转换后的文本。原文中的空格、标点、数字和其他非 ASCII 字母保持原位置。',
    samples: [
      { input: 'E 3\nZoo 9: 猫!', output: 'Crr 9: 猫!' },
      { input: 'D 29\n  Ab-C? ', output: '  Xy-Z? ' },
    ],
    hint: '用 ord() 将字母转换为 0 至 25 的偏移，加上位移再对 26 取模，最后用 chr() 转回字母。解密可以使用负位移。',
    boundary: '试试 k = 26、空文本和含中文的文本，检查整圈回绕与非字母保留。',
    referenceCode: `mode, shift_text = input().split()
shift = int(shift_text)
if mode == "D":
    shift = -shift

result = []
for char in input():
    if "A" <= char <= "Z":
        base = ord("A")
    elif "a" <= char <= "z":
        base = ord("a")
    else:
        result.append(char)
        continue
    result.append(chr(base + (ord(char) - base + shift) % 26))

print("".join(result))`,
  },
  {
    lessonId: 'morse',
    kind: 'project',
    title: '广播站摩斯转码台',
    focus: '用双向字典映射字母与摩斯码，处理词边界',
    statement: '广播站用国际摩斯电码转换仅含 A–Z 的消息。按 A 到 Z 的顺序，码表为：.- -... -.-. -.. . ..-. --. .... .. .--- -.- .-.. -- -. --- .--. --.- .-. ... - ..- ...- .-- -..- -.-- --..。在编码结果中，每个摩斯码和单词分隔符 / 都是独立记号，记号之间用一个空格。',
    input: '第一行是 E（编码）或 D（解码）。第二行是 1 至 500 个字符。编码输入只含 A–Z，单词间以单个空格分隔。解码输入只含合法摩斯码和词间分隔符 /，所有记号用单个空格分隔。两种输入都至少有一个字母，且没有首尾分隔符。',
    output: '输出一行。编码时输出摩斯码及词间分隔符 /，记号间用单个空格。解码时输出大写英文消息，单词间用单个空格。',
    samples: [
      { input: 'E\nGO UP', output: '--. --- / ..- .--.' },
      { input: 'D\n... --- ... / .- --..', output: 'SOS AZ' },
    ],
    hint: '先做“字母 → 电码”的字典，再反转键和值做解码字典。把字母消息中的空格映射成 /，反向映射也一起生成。',
    boundary: '用只有一个字母的消息验证输出没有多余的空格，再把它的编码送回解码程序。',
    referenceCode: `from string import ascii_uppercase

codes = (
    ".- -... -.-. -.. . ..-. --. .... .. .--- -.- .-.. -- "
    "-. --- .--. --.- .-. ... - ..- ...- .-- -..- -.-- --.."
).split()
to_morse = dict(zip(ascii_uppercase, codes))
to_morse[" "] = "/"
to_letter = {code: letter for letter, code in to_morse.items()}

mode = input()
message = input()
if mode == "E":
    print(" ".join(to_morse[letter] for letter in message))
else:
    print("".join(to_letter[code] for code in message.split()))`,
  },
  {
    lessonId: 'file-ops',
    kind: 'project',
    title: '值班日志汇总器',
    focus: '逐行解析文本日志、按状态筛选、汇总记录',
    statement: '实验室的值班日志每行记录设备编号、状态和运行分钟数。按设备汇总状态为 OK 的运行分钟数，报告按设备编号排序。只出现过 FAIL 的设备从报告中略过。为方便在不同机器运行，从标准输入读取日志内容。',
    input: '第一行是记录数 n（0 至 1000）。接下来 n 行各有三个空格分隔的字段：由 1 至 12 个大写英文字母或数字组成的设备编号，状态 OK 或 FAIL，以及 0 至 1440 的整数分钟数。',
    output: '第一行输出有 OK 记录的设备数量。此后每台设备输出一行，依次为设备编号和累计分钟数，中间用单个空格分隔。设备编号按字符串升序排列。',
    samples: [
      { input: '5\nB02 OK 10\nA01 FAIL 90\nB02 OK 15\nA01 OK 0\nC03 FAIL 30', output: '2\nA01 0\nB02 25' },
      { input: '2\nA01 FAIL 5\nA01 FAIL 9', output: '0' },
    ],
    hint: '用 split() 拆开每行，只在状态为 OK 时更新字典。输出前对字典的键排序，即使某台设备只有 0 分钟的 OK 记录，也要保留。',
    boundary: '用 0 条记录检查空日志，再用同一设备交替出现 OK 和 FAIL 的日志检查过滤。',
    referenceCode: `n = int(input())
minutes_by_device = {}
for _ in range(n):
    device, status, minutes_text = input().split()
    if status == "OK":
        minutes_by_device[device] = minutes_by_device.get(device, 0) + int(minutes_text)

print(len(minutes_by_device))
for device in sorted(minutes_by_device):
    print(device, minutes_by_device[device])`,
  },
  {
    lessonId: 'a2',
    kind: 'project',
    title: '2048 单行左移',
    focus: '列表压缩、相邻配对和单次合并约束',
    statement: '模拟 2048 的一行向左滑动。先忽略空格（用 0 表示），再从左到右把相邻且数值相同的两个方块合成两倍的方块。本次滑动新产生的方块要等到下一次滑动才能参与合并。最后在右侧补 0，使长度保持为四。',
    input: '一行四个整数，用空格分隔，每个数为 0 或 2 至 2048 之间的 2 的整数次幂。',
    output: '输出左移后的一行四个整数，用单个空格分隔。',
    samples: [
      { input: '2 2 4 0', output: '4 4 0 0' },
      { input: '2 0 2 2', output: '4 2 0 0' },
      { input: '4 4 4 4', output: '8 8 0 0' },
    ],
    hint: '先用一个列表装非零方块，再用下标从左到右扫描。能配成一对时跳过两个旧方块，否则只跳过一个。',
    boundary: '试全为 0 的一行，以及「2 4 4 8」。后一组应得到「2 8 8 0」。',
    referenceCode: `row = list(map(int, input().split()))
tiles = [tile for tile in row if tile != 0]
merged = []
i = 0
while i < len(tiles):
    if i + 1 < len(tiles) and tiles[i] == tiles[i + 1]:
        merged.append(tiles[i] * 2)
        i += 2
    else:
        merged.append(tiles[i])
        i += 1

merged.extend([0] * (len(row) - len(merged)))
print(*merged)`,
  },
  {
    lessonId: 'ai',
    kind: 'project',
    title: '机器人零件分类',
    focus: '用二维特征、平方距离和最近邻做分类',
    statement: '质检机器人用两个整数特征描述零件。给定一批带类别的示例零件，为每个待判定零件找到特征距离最近的示例，并采用该示例的类别。距离相同时，采用输入顺序更早的示例。',
    input: '第一行是示例数 n 和待判定数 q（各为 1 至 100）。接下来 n 行各有两个整数特征和一个由 1 至 12 个大写英文字母组成的类别。最后 q 行各有两个整数特征。所有特征均为 −1000 至 1000 的整数，各字段用空格分隔。',
    output: '按待判定零件的输入顺序，每行输出一个类别。用欧氏距离选最近的示例。',
    samples: [
      { input: '3 3\n0 0 A\n4 0 B\n0 4 C\n2 0\n5 0\n0 3', output: 'A\nB\nC' },
      { input: '2 2\n-3 1 BLUE\n2 -2 RED\n2 -2\n-4 1', output: 'RED\nBLUE' },
    ],
    hint: '比较 (x₁ − x₂)² + (y₁ − y₂)² 就可以判断谁更近。只有找到严格更小的距离时才更新类别。',
    boundary: '让两个不同类别的示例具有完全相同的坐标，再用该坐标预测，确认返回靠前的类别。',
    referenceCode: `n, q = map(int, input().split())
examples = []
for _ in range(n):
    x, y, label = input().split()
    examples.append((int(x), int(y), label))

for _ in range(q):
    x, y = map(int, input().split())
    best_distance = float("inf")
    best_label = ""
    for example_x, example_y, label in examples:
        distance = (x - example_x)**2 + (y - example_y)**2
        if distance < best_distance:
            best_distance = distance
            best_label = label
    print(best_label)`,
  },
  {
    lessonId: 'crawler',
    kind: 'project',
    title: '活动页链接清单',
    focus: '离线解析 HTML，识别标签和属性，按顺序提取信息',
    statement: '活动页缓存中有一段 HTML。提取所有 a 标签的 href 属性值并按标签出现顺序输出。没有 href 或 href 去掉首尾空白后为空的标签跳过。相同的链接出现多次时逐条输出。保留相对路径，解码属性中的 HTML 字符引用。',
    input: '第一行是 HTML 片段的行数 n（0 至 100），接下来 n 行是 HTML，每行至多 500 个字符。标签名和属性名大小写不限。每个 a 标签最多有一个 href 属性，解码后的属性值不含换行。',
    output: '第一行输出提取到的链接数量，随后每行输出一个去掉首尾空白的 href 值。',
    samples: [
      { input: '3\n<A HREF="events.html?a=1&amp;b=2">活动</A>\n<div><a href=" news.html ">新闻</a><a href="news.html">再看新闻</a></div>\n<a>标题</a>', output: '3\nevents.html?a=1&b=2\nnews.html\nnews.html' },
      { input: '2\n<!-- <a href="comment.html">注释</a> -->\n<img src="a.png"><a href=" ">占位</a><a href>无值</a>', output: '0' },
    ],
    hint: '用标准库 HTMLParser 的 handle_starttag() 处理每个开始标签。标签为 a 时，从 attrs 中找 href 并去掉首尾空白。',
    boundary: '试空片段，再把 a 标签名与 href="schedule.html" 属性分在两行，测试跨行标签。',
    referenceCode: String.raw`from html.parser import HTMLParser


class LinkParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []

    def handle_starttag(self, tag, attrs):
        if tag == "a":
            href = dict(attrs).get("href")
            if href and href.strip():
                self.links.append(href.strip())


n = int(input())
html = "\n".join(input() for _ in range(n))
parser = LinkParser()
parser.feed(html)
parser.close()
print(len(parser.links))
for link in parser.links:
    print(link)`,
  },
].map(exercise => ({ id: `py-${exercise.lessonId}`, ...exercise }));

export function getPythonProgrammingExercise(lessonId) {
  return pythonProgrammingExercises.find(exercise => exercise.lessonId === lessonId);
}
