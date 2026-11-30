import { createSequentialCourseSupport, defineCourse } from './courseSchema.js';
import { cppL6Lessons } from './cppLessonTitles.js';

export { cppL6Lessons } from './cppLessonTitles.js';

const qualityByLesson = {
  1: {
    accent: 'teal',
    goals: ['能说出树的基本概念和 n-1 条边性质', '能区分父节点、孩子、叶子和根', '能用邻接表保存一棵树'],
    deliverables: ['画出样例树并标出根、叶子、父子关系', '写出无向边建邻接表的 C++ 模板', '整理 parent 数组、度数和叶子统计表'],
    checks: ['能用 n-1 条边检查树输入是否合法', '能区分节点编号、父节点编号和孩子列表', '能在邻接表中双向加边并避免遍历时走回父节点'],
  },
  2: {
    accent: 'indigo',
    goals: ['能手推三种遍历序列', '能写出二叉树递归遍历模板', '能说明根节点访问时机的区别'],
    deliverables: ['手推一棵二叉树的前序、中序、后序结果', '写出 preorder、inorder、postorder 三个递归函数', '用前序加中序定位根节点并拆分左右子树'],
    checks: ['能准确说出根节点在三种遍历中的访问位置', '能处理空子树和叶子节点的递归出口', '能保持左子树、右子树顺序不反转'],
  },
  3: {
    accent: 'amber',
    goals: ['能手推哈夫曼合并过程', '能用 priority_queue 取最小权值', '能计算合并总代价'],
    deliverables: ['手推一组权值的完整哈夫曼合并表', '写出 priority_queue 小根堆实现', '统计每轮合并权值并累加总代价'],
    checks: ['能记住 C++ 默认 priority_queue 是大根堆', '能把合并后的新权值重新放回堆里', '能用 long long 保存累计代价避免溢出'],
  },
  4: {
    accent: 'blue',
    goals: ['能解释 BFS 按层扩展的过程', '能写出网格最短路模板', '能正确使用队列、visited 和 dist'],
    deliverables: ['画出样例网格前两层 BFS 扩展过程', '写出带 dist 数组的网格 BFS 模板', '整理入队、标记、出队和扩展的顺序清单'],
    checks: ['能说明队列先进先出如何保证按层扩展', '能理解无权图第一次到达就是最短距离', '能在入队时标记 visited 并拒绝用于带权最短路'],
  },
  5: {
    accent: 'purple',
    goals: ['能解释 DFS 的递归调用过程', '能写出选择、递归、撤销的回溯模板', '能用 visited 求连通块'],
    deliverables: ['画出全排列 DFS 的前三层递归树', '写出选择、递归、撤销的回溯模板', '完成网格连通块 DFS 并统计块数'],
    checks: ['能明确递归出口和当前层参数含义', '能在进入分支前标记 used 或 visited', '能在回溯题中恢复 path 和 used 的现场'],
  },
  6: {
    accent: 'teal',
    goals: ['能区分类和对象', '能写出带构造函数的简单类', '能说明 public 和 private 的区别'],
    deliverables: ['写出一个类的成员变量、构造函数和成员函数清单', '实现 Point 或 Counter 类并创建对象测试', '整理 public、private 和构造函数的职责表'],
    checks: ['能说明类是蓝图、对象是实例', '能让构造函数把对象初始化为合法状态', '能避免为了方便把所有成员变量直接设为 public'],
  },
  7: {
    accent: 'emerald',
    goals: ['能判断适合继承的 is-a 关系', '能写出简单父类和派生类', '能解释 public、protected、private 的区别'],
    deliverables: ['画出 Person/Student 或 Animal/Cat 的父子类图', '写出 public 继承和 protected 成员访问示例', '整理继承与组合的判断卡'],
    checks: ['能先判断子类是不是一种父类', '能用初始化列表调用父类构造函数', '能区分外部访问、类内访问和子类访问范围'],
  },
  8: {
    accent: 'rose',
    goals: ['能解释虚函数和动态绑定', '能用基类指针调用派生类函数', '能说明 override 和虚析构的价值'],
    deliverables: ['实现 Shape、Circle、Rectangle 的多态 area 示例', '对比去掉 virtual 前后的调用结果', '整理 virtual、override、虚析构和对象切片检查表'],
    checks: ['能把父类接口声明为 virtual', '能通过指针或引用触发动态绑定', '能给基类析构函数加 virtual 并用 override 检查重写'],
  },
  9: {
    accent: 'slate',
    goals: ['能解释格雷码相邻只差一位', '能用镜像法生成 n 位格雷码', '能写出 n^(n>>1) 公式'],
    deliverables: ['输出 3 位和 4 位格雷码序列', '用 n^(n>>1) 生成 0 到 15 的格雷码表', '写出镜像构造中中间衔接只差一位的说明'],
    checks: ['能保证第二半序列必须反向镜像', '能正确使用右移和异或运算符', '能按固定位数补前导 0 输出编码'],
  },
  10: {
    accent: 'emerald',
    goals: ['掌握栈 (LIFO) 与队列 (FIFO) 的操作语义及 STL stack/queue 用法', '能用栈解决括号匹配、进制/逆序与后缀表达式求值问题', '能用循环队列与队列模拟排队及与 BFS 队列衔接'],
    deliverables: ['手写数组模拟栈和队列并对比 STL stack/queue 接口', '实现一道包含 ()[]{} 的多层括号匹配检验程序', '完成后缀表达式求值或单调栈基础推演笔记'],
    checks: ['能说明调用 pop() 或 top()/front() 前为什么必须先判空 empty()', '能手推后缀表达式通过操作数栈求值的全过程', '能解释队列假溢出原因以及循环队列的取模下标公式'],
  },
  11: {
    accent: 'blue',
    goals: ['能写清楚 dp 状态含义', '能根据依赖关系确定递推顺序', '能完成基础路径计数 DP'],
    deliverables: ['为爬楼梯写出状态、初值、转移和答案', '完成无障碍网格路径计数程序', '整理一张 DP 四件套检查表'],
    checks: ['能先定义 dp 数组含义再写公式', '能确保转移只引用已经算好的状态', '能正确设置初值和最终输出位置'],
  },
  12: {
    accent: 'amber',
    goals: ['能定义前 i 件物品容量 j 的状态', '能写出选与不选的转移方程', '能解释一维优化为什么要倒序'],
    deliverables: ['写出 0/1 背包二维 DP 模板', '把二维模板改成一维倒序优化', '用小样例说明正序枚举为什么会重复选物品'],
    checks: ['能区分不选当前物品和选择当前物品两种来源', '能在容量不足时只继承上一行答案', '能坚持 0/1 背包一维容量倒序枚举'],
  },
  13: {
    accent: 'emerald',
    goals: ['能区分 0/1 背包和完全背包', '能写出完全背包一维正序模板', '能把 DP 四件套迁移到简单计数题'],
    deliverables: ['写出完全背包最大价值程序', '实现硬币凑金额方案数 DP', '整理 0/1 背包和完全背包循环方向对比表'],
    checks: ['能说明完全背包物品可以重复选择', '能坚持完全背包一维容量正序枚举', '能根据目标选择 max、min、加法或逻辑或转移'],
  },
  14: {
    accent: 'blue',
    goals: ['能定义矩阵路径状态 dp[i][j]', '能处理边界和障碍格', '能写出路径计数与最小路径和模板'],
    deliverables: ['完成带障碍的网格路径计数', '完成矩阵最小路径和程序', '写出两类矩阵 DP 的状态、初值、转移和答案位置'],
    checks: ['能避免第一行第一列访问越界', '能让障碍格不可达且不贡献给后续状态', '能区分路径计数用加法、最小代价用 min'],
  },
  15: {
    accent: 'rose',
    goals: ['能快速定位 BFS/DFS 常见错误', '能检查 OOP 访问控制和多态问题', '能用 DP 四件套排查状态和循环顺序'],
    deliverables: ['整理 5 道六级错题的错因分类表', '把搜索、OOP、DP 和背包错误转成提交前检查动作', '制作 BFS 标记时机和背包循环方向速查卡'],
    checks: ['能把错误归因到审题、模型、初始化、循环方向或输出格式', '能为每道错题写出可执行的下次检查动作', '能隔天重做错题验证是否真正修复'],
  },
  16: {
    accent: 'amber',
    goals: ['能制定六级模拟考试时间分配', '能根据题型选择搜索/OOP/DP 策略', '能完成赛后错题分类和二轮订正'],
    deliverables: ['完成一套六级限时模拟并记录每题用时', '输出一份题型分布、错因分类和二轮订正表', '整理一页六级提交前检查清单'],
    checks: ['能先扫全卷并标记题型再动手', '能为搜索、OOP、DP 和背包题写专用草稿', '能用二轮订正确认错题已经进入能力库'],
  },
};

const nextReasonByLesson = {
  1: '树的存储方式明确后，下一课进入树上最基础的访问顺序：前序、中序和后序遍历。',
  2: '遍历能手推和编码后，下一课用二叉树结构解决最优合并问题：哈夫曼树。',
  3: '哈夫曼练熟小根堆和合并代价后，下一课进入图与网格搜索的核心模板：BFS。',
  4: 'BFS 掌握按层扩展和最短步数后，下一课切换到一条路走到底再回退的 DFS。',
  5: 'DFS 能处理搜索和回溯后，下一课切到 C++ 面向对象，把数据和操作封装在类里。',
  6: '封装让单个对象更稳定；下一课用继承处理多个类之间的共同特征和差异行为。',
  7: '继承建立父子类关系后，下一课进入多态：同一个父类接口调用不同子类实现。',
  8: '多态完成 OOP 主线后，下一课回到算法编码规律，用格雷码连接递归、位运算和构造。',
  9: '格雷码把递归构造和位运算练了一遍；下一课进入栈与队列容器，用 LIFO/FIFO 处理表达式与排队问题。',
  10: '栈与队列的入出顺序和状态维护稳定后，下一课进入 DP：同样要先建模，只是对象换成状态。',
  11: 'DP 四件套稳定后，下一课进入最经典的容量限制模型：0/1 背包。',
  12: '0/1 背包理解“选或不选”后，下一课对比完全背包，重点观察容量枚举方向为什么改变。',
  13: '完全背包打通“可重复选择”后，下一课把 DP 状态放进二维矩阵和路径问题。',
  14: '矩阵路径题完成后，下一课进入易错题诊疗，把搜索、OOP 和 DP 的高频错误变成检查动作。',
  15: '易错清单整理好后，下一课用全真模拟检验整场节奏、题型选择和复盘闭环。',
  16: '六级课程完成后，回到六级总览按专题复盘，再进入真题库做 2-3 轮稳定性训练。',
};

const previousReasonByLesson = {
  1: '五级已经打通链表、二分、分治和贪心；进入六级前先从总览确认树、图、动态规划的主线。',
  2: '遍历建立在树的节点、边和邻接表存储上，先确认第 1 课能画出父子关系并完成建树。',
  3: '哈夫曼属于二叉树上的最优结构，先确认第 2 课能稳定区分根、左子树和右子树。',
  4: 'BFS 从树扩展到图和网格，先确认第 3 课的小根堆与结构化过程追踪已经稳定。',
  5: 'DFS 和 BFS 都是搜索，只是扩展顺序不同；先确认第 4 课能写出 visited 和方向数组。',
  6: '进入类之前，先确认第 5 课的函数参数、状态恢复和结构化拆分已经稳定。',
  7: '继承建立在类和对象之上，先确认第 6 课能把数据放 private、行为放 public。',
  8: '多态建立在继承之上，先确认第 7 课能写出父类、派生类和 protected 成员访问。',
  9: '格雷码需要递归构造和位运算直觉，先确认第 8 课已经完成 OOP 主线并能回到算法表达。',
  10: '栈与队列是容器主线的新起点，先确认第 9 课已经能熟练用位运算和递推构造编码。',
  11: 'DP 入门需要从容器操作切回状态建模，先确认第 10 课能说清栈/队列的入出顺序与边界。',
  12: '背包建立在 DP 状态和转移之上，先确认第 11 课能写出状态、初值、转移和答案。',
  13: '完全背包建立在 0/1 背包之上，先确认第 12 课能解释倒序枚举为什么防止重复使用物品。',
  14: '矩阵路径 DP 需要二维状态意识，先确认第 13 课能根据目标选择正确的 DP 转移运算。',
  15: '易错诊疗要覆盖六级主线，先确认第 14 课已经把搜索、OOP、DP 和矩阵路径都串起来。',
  16: '全真模拟依赖错题清单和提交前检查动作，先确认第 15 课能把错误转成可执行复盘。',
};

const practiceByLesson = {
  1: [{ label: 'GESP 六级真题：树的性质与存储', path: '/question-bank/6/2023-09-l6' }],
  2: [{ label: 'GESP 六级真题：树遍历与递归', path: '/question-bank/6/2023-12-l6' }],
  3: [{ label: 'GESP 六级真题：哈夫曼与优先队列', path: '/question-bank/6/2024-03-l6' }],
  4: [{ label: 'GESP 六级真题：BFS 与最短步数', path: '/question-bank/6/2024-06-l6' }],
  5: [{ label: 'GESP 六级真题：DFS 与回溯搜索', path: '/question-bank/6/2024-09-l6' }],
  6: [{ label: 'GESP 六级真题：类与封装基础', path: '/question-bank/6/2024-12-l6' }],
  7: [{ label: 'GESP 六级真题：继承与访问控制', path: '/question-bank/6/2025-03-l6' }],
  8: [{ label: 'GESP 六级真题：多态与虚函数', path: '/question-bank/6/2025-06-l6' }],
  9: [{ label: 'GESP 六级真题：格雷码与编码规律', path: '/question-bank/6/2025-09-l6' }],
  10: [{ label: 'GESP 六级真题：栈队列与表达式求值', path: '/question-bank/6/2025-12-l6' }],
  11: [{ label: 'GESP 六级真题：DP 状态与转移', path: '/question-bank/6/2026-03-l6' }],
  12: [{ label: 'GESP 真题库：筛选六级背包与 DP 题', path: '/question-bank' }],
  13: [{ label: 'GESP 真题库：筛选完全背包与计数 DP', path: '/question-bank' }],
  14: [{ label: 'GESP 真题库：筛选矩阵路径与二维 DP', path: '/question-bank' }],
  15: [{ label: 'GESP 真题库：按错因复盘六级错题', path: '/question-bank' }],
  16: [{ label: 'GESP 真题库：六级全真模拟与复测', path: '/question-bank' }],
};

const reviewTasksByLesson = {
  1: ['给一组边画出树，并标出根、叶子、每个节点的父节点。', '用邻接表保存一棵树，统计每个节点的度数和叶子数量。'],
  2: ['手推同一棵树的三种遍历序列，再用程序输出验证。', '写一个递归遍历函数，并在访问根节点的位置旁写下注释。'],
  3: ['手推 5 个权值的哈夫曼合并过程，记录每轮堆中元素。', '用小根堆写哈夫曼总代价程序，并用 long long 存答案。'],
  4: ['画出一个迷宫从起点扩展的前两层 BFS 队列变化。', '写网格 BFS 最短路模板，单独测试起点等于终点和无路可达。'],
  5: ['输出 1..n 的全排列，并在代码中标注选择、递归、撤销。', '用 DFS 统计一个网格中的连通块数量，并解释 visited 的标记时机。'],
  6: ['写一个 Counter 类，支持 add、reset、getValue。', '把一个所有成员都是 public 的类改造成 private 数据加 public 接口。'],
  7: ['写 Person 和 Student 两个类，并用初始化列表调用父类构造函数。', '判断 5 组关系该用继承还是组合，并写出理由。'],
  8: ['写 Shape、Circle、Rectangle，并通过 Shape* 调用 area。', '去掉 virtual 观察输出变化，再补上 override 和虚析构。'],
  9: ['分别用镜像法和公式法输出 4 位格雷码。', '解释为什么镜像构造的中间两个编码也只差一位。'],
  10: ['手写数组版栈和队列，并与 STL stack/queue 的接口逐项对照。', '完成后缀表达式求值，并手推一组含多层括号的匹配过程。'],
  11: ['完成爬楼梯和网格路径计数，并写出 DP 四件套。', '把一道递归计数题改写成表格递推。'],
  12: ['先写二维 0/1 背包，再改成一维倒序优化。', '用一个容量小样例说明正序枚举会重复使用同一物品。'],
  13: ['实现完全背包最大价值，并解释容量为什么正序。', '完成硬币凑金额方案数，并标出转移运算为什么是加法。'],
  14: ['实现带障碍的路径计数和矩阵最小路径和。', '为同一个网格分别写出“求方案数”和“求最小值”的转移差异。'],
  15: ['整理 5 道六级错题，标注错因和下次检查动作。', '把 BFS 标记时机、OOP virtual、背包循环方向写成一页速查卡。'],
  16: ['完成一套六级限时模拟并记录每题用时和题型。', '隔天重做 2 道错题，确认是否能独立写出关键草稿和代码。'],
};

export const cppL6Course = defineCourse({
  id: 'cpp-l6', title: 'GESP C++ 六级', language: 'cpp', kind: 'level',
  items: cppL6Lessons, detailsById: qualityByLesson, pathFor: id => `/lesson/6/${id}`,
});

const buildCppL6LessonSupport = createSequentialCourseSupport(cppL6Course, {
  previousReasons: previousReasonByLesson,
  nextReasons: nextReasonByLesson,
  practiceLinksById: practiceByLesson,
  reviewTasksById: reviewTasksByLesson,
  entry: ({ current }) => ({ title: '六级课程总览', path: '/level6', reason: previousReasonByLesson[current.id] }),
  exit: ({ current }) => ({ title: '六级课程总览', path: '/level6', reason: nextReasonByLesson[current.id] }),
});

export function getCppL6LessonSupport(lessonId) {
  return buildCppL6LessonSupport(lessonId);
}
