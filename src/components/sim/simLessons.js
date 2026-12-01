// 有仿真配置的课号。很小的一份常量，让课件页不必加载整个仿真器就能判断“这一课要不要显示入口”。
// 11 / 12（规划）、15 / 16（展示发布）、16.5（联网预备）没有代码，17 课起要联网，都不提供仿真。
export const SIM_LESSON_IDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 13, 14];
export const hasSim = (lessonId) => SIM_LESSON_IDS.includes(Number(lessonId));
