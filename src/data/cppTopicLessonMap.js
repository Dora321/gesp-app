import { getCppLesson } from './cppLessonIndex.js';
import { getRelatedTagsForLesson, topicLessonMap } from './gesp/topicLessonMap.js';
import { normalizeTopicTags } from './gesp/topicTaxonomy.js';

export { getRelatedTagsForLesson };

// 考点 → 课次的权威数据源是 src/data/gesp/topicLessonMap.js（与课号目录一起维护），
// 这里不再重复一份「课号 → 考点」表，避免双份课号表各自漂移。
// 本文件只补充权威表未覆盖到的细粒度子考点 / 同义别名，格式：考点 → [[级别, 课号], ...]。
const EXTRA_TOPIC_LESSONS = {
    // 一级
    '操作系统': [[1, 1]],
    'sizeof': [[1, 4]],
    '数学逻辑': [[1, 7]],
    '因数': [[1, 15], [2, 11]],
    '约数': [[1, 15], [2, 11]],
    // 二级
    '表达式': [[2, 3]],
    '浮点运算': [[2, 3]],
    '等价变换': [[2, 7]],
    '浮点数': [[2, 8]],
    // 三级
    '前缀和': [[3, 6]],
    // 五级
    '最大公约数': [[5, 2], [8, 10]],
    '最小公倍数': [[5, 2]],
    'GCD': [[5, 2], [8, 10]],
    'LCM': [[5, 2]],
    '高精度加法': [[5, 3]],
    '高精度减法': [[5, 3]],
    '高精度乘法': [[5, 4]],
    '高精度除法': [[5, 4]],
    '质因数分解': [[5, 5], [8, 10]],
    '唯一分解定理': [[5, 5], [8, 10]],
    '循环链表': [[5, 8]],
    '约瑟夫环': [[5, 9]],
    '二分答案': [[5, 10]],
    '双指针': [[5, 11]],
    '记忆化搜索': [[5, 13]],
    // 六级
    '二叉树遍历': [[6, 2], [7, 2]],
    '哈夫曼树': [[6, 3]],
    'BFS': [[6, 4], [7, 7]],
    'DFS': [[6, 5], [7, 6]],
    '回溯': [[6, 5]],
    '构造函数': [[6, 6]],
    '封装': [[6, 6]],
    '继承': [[6, 7]],
    '访问控制': [[6, 7]],
    '虚函数': [[6, 8]],
    '多态': [[6, 8]],
    '格雷码': [[6, 9]],
    '线性DP': [[6, 11], [7, 9]],
    '背包': [[6, 12], [7, 10]],
    '0/1 背包': [[6, 12]],
    '滚动数组': [[6, 12]],
    '完全背包': [[6, 13]],
    '网格路径 DP': [[6, 14]],
    // 七级
    '二叉排序树': [[7, 3]],
    '最短路': [[7, 7]],
    '最长公共子序列': [[7, 9]],
    '多重背包': [[7, 10]],
    '分组背包': [[7, 10]],
    '析构函数': [[7, 11]],
    // 七、八级
    '内存管理': [[7, 11]],
    '快速排序': [[7, 14], [8, 13]],
    '归并排序': [[8, 13]],
    '逆序对': [[8, 13]],
    'C++综合': [[8, 14]],
    // 八级
    '区间DP': [[8, 9]],
    '树形DP': [[8, 9]],
    '筛法': [[8, 10]],
    '线性筛': [[8, 10]],
};

const lessonsByTopic = new Map();

const register = (tag, lesson) => {
    if (!lessonsByTopic.has(tag)) lessonsByTopic.set(tag, new Map());
    const matches = lessonsByTopic.get(tag);
    if (!matches.has(lesson.level)) matches.set(lesson.level, lesson);
};

// 权威表：src/data/gesp/topicLessonMap.js 里与课号目录一起维护的规范考点。
for (const [tag, lessons] of topicLessonMap) {
    for (const lesson of lessons) register(tag, lesson);
}

// 细粒度别名：权威表没有的子考点，按旧目录登记；同级别冲突时以权威表为准。
for (const [tag, targets] of Object.entries(EXTRA_TOPIC_LESSONS)) {
    for (const [level, lessonId] of targets) {
        const found = getCppLesson(level, lessonId);
        if (found) register(tag, { level: found.level, lessonId: found.id, title: found.title, path: found.path });
    }
}

// 兜底：先把标签归一化成规范考点，再查一次（包含权威表与别名表）。
const findMatches = (tag) => {
    const exact = lessonsByTopic.get(tag);
    if (exact) return exact;
    for (const normalized of normalizeTopicTags([tag])) {
        const matches = lessonsByTopic.get(normalized);
        if (matches) return matches;
    }
    return null;
};

export function resolveLessonForTopic(level, tag) {
    if (typeof tag !== 'string') return null;
    const matches = findMatches(tag.trim());
    // 各级按顺序登记，首项就是该考点最早开设的课次。
    return matches?.get(Number(level)) ?? matches?.values().next().value ?? null;
}
