// 原创课堂练习；等级表示当前课程位置，不作为官方考纲的逐项认定。
// 每条样例同时用于学生本机验收和 C++ 参考程序回归验证。
import { cppExercisesL1To2 } from './cpp-practice/levels1To2.js';
import { cppExercisesL3To4 } from './cpp-practice/levels3To4.js';
import { cppExercisesL5To6 } from './cpp-practice/levels5To6.js';
import { cppExercisesL7To8 } from './cpp-practice/levels7To8.js';

export const cppProgrammingExercises = [
  ...cppExercisesL1To2,
  ...cppExercisesL3To4,
  ...cppExercisesL5To6,
  ...cppExercisesL7To8,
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
