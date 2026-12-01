export const PLACEMENT_PATH = '/placement';
export const SITE_NAME = '魔丸聚集地';
export const SITE_ORIGIN = 'https://Dora321.github.io/gesp-app';
export const DEFAULT_DESCRIPTION = 'GESP C++/Python 历年真题题库、互动课程讲解、ESP32 硬件项目与内置 AI 编程助教。';

const LEVEL_FOCUS = {
  1: '输入输出、变量类型、运算与分支循环等入门语法',
  2: '循环嵌套、数学判断与过程模拟',
  3: '数组、字符串与基础算法',
  4: '指针、结构体、函数与排序递推',
  5: '初等数论、素数筛法、高精度运算、链表与二分分治贪心',
  6: '树与二叉树、哈夫曼编码、BFS/DFS 搜索、面向对象与一维动态规划',
  7: '图论存储与遍历、搜索剪枝、二维动态规划、二叉搜索树与哈希表',
  8: '计数原理与杨辉三角、Dijkstra/Floyd 最短路、最小生成树、区间/树形 DP 与快速幂',
};

const EKART_META = {
  '/ekart': { title: 'E-Kart 智能车实验室', description: '通过电动卡丁车项目学习机械结构、电子电路与嵌入式编程，了解车辆如何供电、控制和运动。' },
  '/ekart/roadmap': { title: 'E-Kart 学习地图', description: '查看智能车项目各阶段的前置知识、实践任务和配套课程，从机械基础走到遥测数据与辅助驾驶探索。' },
  '/ekart/toolbox': { title: 'E-Kart 工具箱', description: '预览或下载项目记录单和作品整理清单，保留设计草图、调试记录与测试证据。' },
  '/ekart/gallery': { title: 'E-Kart 作品展厅', description: '了解智能车作品展示所需的设计过程、实测数据和改进记录，以及学生作品的发布条件。' },
  '/ekart/parent-portal': { title: 'E-Kart 学习记录', description: '查看本机保存的科创课程学习记录，并可导出备份或导入已有记录。' },
};

// GitHub Pages 的静态 shell 是「路由/index.html」，所以 /question-bank 会被 301 到
// /question-bank/（2026-11-16 线上实测），而带斜杠的地址直接 200。
// - 站内逻辑一律用不带斜杠的路径（App 在路由层把带斜杠的地址 replace 掉）；
// - 对外公布的地址（canonical、og:url、sitemap）用带斜杠的形式，爬虫和分享链接不再先吃一次 301。
export const normalizePathname = (pathname = '/') => {
  const trimmed = String(pathname || '/').replace(/\/+$/, '');
  return trimmed === '' ? '/' : trimmed;
};

export const publicPath = (pathname) => {
  const normalized = normalizePathname(pathname);
  return normalized === '/' ? '/' : `${normalized}/`;
};

export const absoluteUrl = (pathname) => `${SITE_ORIGIN}${publicPath(pathname)}`;

export const isSciencePath = (pathname) => /^\/(hardware|innovation-foundation)(\/|$)/.test(pathname);

export const routeMeta = (rawPathname) => {
  const pathname = normalizePathname(rawPathname);
  if (pathname === '/') return { title: 'GESP 编程备考与编程课堂', description: DEFAULT_DESCRIPTION };
  if (pathname === '/question-bank') return { title: 'GESP C++ 真题题库', description: '按等级和年份练习 GESP C++ 真题，支持考试模式、逐题解析和错题复盘。' };
  if (pathname === '/museum') return { title: '计算机博物馆', description: '通过互动展品认识计算机发展史、硬件组成和编程世界。' };
  if (pathname === PLACEMENT_PATH) return { title: 'GESP C++ 起点定级诊断', description: '用约 3 分钟自测，找到适合的 GESP C++ 起步等级、优先补练的互动课和首套练手真题。' };
  // 内容全部来自本机学习记录，不进 sitemap；这里只是给标签页一个准确的标题。
  if (pathname === '/question-bank/review') return { title: '错题本与成绩历史', description: '回看历次交卷成绩、仍未订正的错题，以及按考点汇总的薄弱环节。' };

  let match = pathname.match(/^\/question-bank\/topics\/(\d+)$/);
  if (match) return { title: `GESP C++ ${match[1]}级考点练习`, description: `按知识点练习 GESP C++ ${match[1]}级题目，集中巩固薄弱环节。` };

  match = pathname.match(/^\/question-bank\/(\d+)\/((\d{4})-(\d{2})-l\d+)$/);
  if (match) {
    const level = Number(match[1]);
    // 93 张卷子曾经共用同一句描述，逐字重复只差年月——典型的重复内容信号。
    // 补上该等级的考查重点，让每一页至少说清自己考什么。
    const focus = LEVEL_FOCUS[level] || 'GESP C++ 考级';
    return {
      title: `${match[3]}年${Number(match[4])}月 GESP C++ ${match[1]}级真题`,
      description: `${match[3]}年${Number(match[4])}月 GESP C++ ${match[1]}级真题在线练习，考查${focus}。支持计时考试模式、逐题解析与错题复盘。`,
    };
  }

  match = pathname.match(/^\/lesson\/(\d+)\/(\d+)$/);
  if (match) return { title: `GESP C++ ${match[1]}级第${match[2]}课`, description: `GESP C++ ${match[1]}级互动课程第${match[2]}课。` };

  match = pathname.match(/^\/level(\d+)$/);
  if (match) return { title: `GESP C++ ${match[1]}级知识体系`, description: `系统学习 GESP C++ ${match[1]}级知识点、代码模板和实战方法。` };

  if (pathname.startsWith('/python/')) return { title: 'Python 互动编程课程', description: '面向青少年的 Python 基础、进阶与项目式互动课程。' };
  if (isSciencePath(pathname)) return { title: '硬件与科创课程', description: '通过电路实验、Arduino UNO 和 ESP32 项目学习硬件与编程。' };
  if (Object.hasOwn(EKART_META, pathname)) return EKART_META[pathname];

  return { title: 'GESP 编程备考与编程课堂', description: DEFAULT_DESCRIPTION };
};

/**
 * 课名精修。96 节课如果共用同一套模板标题，对搜索引擎就是 96 个重复页面；
 * 但课名索引不该进首屏包，所以这里只接收已解析好的课程对象：
 * 运行时由 RouteSeo 动态 import 后调用，构建期由预渲染脚本静态调用。
 */
export const lessonRouteMeta = (level, lessonId, lesson) => (lesson ? {
  title: `${lesson.title} · GESP C++ ${level}级第${lessonId}课`,
  description: `GESP C++ ${level}级第 ${lessonId} 课「${lesson.title}」互动讲解：预测验证、动手练习与离开前的掌握自查。`,
} : null);

// Python 基础与项目实战课逐节给独立标题，避免几十条 /python/* 路由共用同一句元信息。
// 课程目录由调用方传入（构建期静态 import、浏览器里按需动态 import），
// 和 lessonRouteMeta 一样不把目录压进首屏入口包。
export const pythonRouteMeta = (pathname, { pythonFoundationLessons = [], pythonProjects = [] } = {}) => {
  const foundation = pythonFoundationLessons.find((item) => item.path === pathname);
  if (foundation) {
    return {
      title: `Python 基础 · ${foundation.title}`,
      description: `Python 基础互动课程「${foundation.title}」（${foundation.roleLabel || '基础篇'}）：可视化讲解、代码追踪与课内上机练习。`,
    };
  }
  const project = pythonProjects.find((item) => item.path === pathname);
  if (project) {
    return {
      title: `Python 项目实战 · ${project.title}`,
      description: `Python 进阶实战项目「${project.title}」（${project.track || '项目篇'}）：从需求拆解到完整可运行作品。`,
    };
  }
  return null;
};

export const withSiteMeta = (meta, pathname) => ({
  ...meta,
  fullTitle: `${meta.title} | ${SITE_NAME}`,
  canonicalUrl: absoluteUrl(pathname),
});

export const getRouteSeo = (pathname) => {
  return withSiteMeta(routeMeta(pathname), pathname);
};
