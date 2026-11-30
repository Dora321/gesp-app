export const pythonFoundationLessons = [
  { id: 'f1', title: 'F1：Python 入门', catalogTitle: 'Python 入门', path: '/python/f1', trackRole: 'core', roleLabel: '核心主干' },
  { id: 'f2', title: 'F2：控制流程', catalogTitle: '控制流程', path: '/python/f2', trackRole: 'core', roleLabel: '核心主干' },
  { id: 'f3', title: 'F3：列表与字典', catalogTitle: '列表与字典', path: '/python/f3', trackRole: 'core', roleLabel: '核心主干' },
  { id: 'f4', title: 'F4：函数与模块', catalogTitle: '函数与模块', path: '/python/f4', trackRole: 'core', roleLabel: '核心主干' },
  { id: 'f5', title: 'F5：绘图魔法', catalogTitle: '绘图魔法', path: '/python/f5', trackRole: 'elective', roleLabel: '选修拓展' },
  { id: 'f6', title: 'F6：随机世界', catalogTitle: '随机世界', path: '/python/f6', trackRole: 'elective', roleLabel: '选修拓展' },
  { id: 'f7', title: 'F7：集合宝藏', catalogTitle: '集合宝藏', path: '/python/f7', trackRole: 'core', roleLabel: '核心主干' },
  { id: 'bridge', title: '桥梁：猜数字大冒险', catalogTitle: '综合小程序', path: '/python/bridge', trackRole: 'core', roleLabel: '核心主干' },
];

// 按"四轨道"重排：算法线 → 字符串·工具线 → 综合·拓展线（难度单调上升）
export const pythonProjects = [
  // 算法线
  { id: 'a1', title: 'A1：算法思维入门', catalogTitle: '算法思维', path: '/python/a1', track: '算法主干线', trackRole: 'core', roleLabel: '核心主干' },
  { id: 'binary-search', title: 'A2：二分搜索项目', catalogTitle: '二分查找', path: '/python/binary-search', track: '算法主干线', trackRole: 'core', roleLabel: '核心主干' },
  { id: 'sorting', title: 'A3：排序算法项目', catalogTitle: '排序可视化', path: '/python/sorting', track: '算法主干线', trackRole: 'core', roleLabel: '核心主干' },
  // 字符串·工具线
  { id: 'encryption', title: 'A4：加密解密项目', catalogTitle: '加密解密', path: '/python/encryption', track: '字符串与工具线', trackRole: 'core', roleLabel: '核心主干' },
  { id: 'morse', title: 'A5：摩斯电码项目', catalogTitle: '摩斯密码', path: '/python/morse', track: '字符串与工具线', trackRole: 'core', roleLabel: '核心主干' },
  { id: 'file-ops', title: 'A6：文件操作项目', catalogTitle: '文件操作', path: '/python/file-ops', track: '字符串与工具线', trackRole: 'core', roleLabel: '核心主干' },
  // 综合·拓展线
  { id: 'a2', title: 'A7：2048 游戏项目', catalogTitle: '游戏工坊', path: '/python/a2', track: '综合拓展线', trackRole: 'elective', roleLabel: '选修拓展' },
  { id: 'ai', title: 'A8：AI 初探', catalogTitle: 'AI 入门', path: '/python/ai', track: '综合拓展线', trackRole: 'elective', roleLabel: '选修拓展' },
  { id: 'crawler', title: 'A9：网络爬虫项目', catalogTitle: '网络爬虫', path: '/python/crawler', track: '综合拓展线', trackRole: 'elective', roleLabel: '选修拓展' },
];
