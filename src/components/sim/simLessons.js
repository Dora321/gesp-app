// 有仿真配置的课号。很小的一份常量，让课件页不必加载整个仿真器就能判断“这一课要不要显示入口”。
export const SIM_LESSON_IDS = [1, 3, 8];
export const hasSim = (lessonId) => SIM_LESSON_IDS.includes(Number(lessonId));
