// 科创三门主线加竞赛旁支。课数和入口从 innovationCourseCatalog 派生。
// 文案只转述各课 home.html 与目录里已经写明的事实。
// 已过关含「建议复习」：存储状态仍是 mastered，只是超过了复习期限。

import { scienceCourses } from './innovationCourseCatalog.js';
import { getLessonStatus } from '../utils/lessonProgress.js';

export const SCIENCE_MAIN_PATH_IDS = ['foundation', 'arduino', 'advanced'];
export const SCIENCE_BRANCH_ID = 'contest';

const SCIENCE_STATION_FACTS = {
    foundation: {
        title: '初阶科创',
        summary: '动手弄清电路怎样工作：闭合回路、串联与并联、导电和电阻、电容，以及电和磁。',
        outcome: '小手电、延时小夜灯、电磁铁，以及自己的小型发电站。',
        prerequisite: '主线第一站。课件从点亮一盏小灯讲起。',
    },
    arduino: {
        title: 'Arduino UNO',
        summary: '从读懂 Blink 开始，掌握灯光、按键、串口、传感器与舵机。',
        outcome: '交通灯、自动小夜灯、舵机门，以及智能垃圾桶。',
        prerequisite: '目录面向零基础，从读懂 Blink 开始。建议先走完初阶科创，熟悉回路和控灯。',
    },
    advanced: {
        title: 'ESP32 × AI',
        summary: '用 MicroPython 与 AI 完成 ESP32 项目，从硬件控制走到物联网和边缘 AI。',
        outcome: '光感小夜灯、自己的科创作品、物联网作品，以及一件会看会听的作品。',
        prerequisite: '建议先完成 Arduino。课件从 MicroPython 点亮一盏 LED 重新讲起。',
    },
    contest: {
        title: '竞赛延伸',
        summary: '与主线并行的选修课：从选题、实验和数据分析，到展板、演示与答辩。',
        outcome: '一套能上赛场的参赛包：问题、实验、数据图、展板、一分钟讲解和答辩。',
        prerequisite: '建议先完成一个可演示的 ESP32 作品，再进入这条学习线。',
    },
};

function isProgressRecord(progress) {
    return Boolean(progress) && typeof progress === 'object' && !Array.isArray(progress);
}

export function countPassedLessons(lessons, progress) {
    if (!Array.isArray(lessons) || !isProgressRecord(progress)) return 0;
    let passed = 0;
    for (const lesson of lessons) {
        if (!lesson?.path) continue;
        const status = getLessonStatus(lesson.path, progress);
        if (status === 'mastered' || status === 'review') passed += 1;
    }
    return passed;
}

export function recommendNextStationId(progress, courses = scienceCourses) {
    if (!isProgressRecord(progress)) return null;
    for (const id of [...SCIENCE_MAIN_PATH_IDS, SCIENCE_BRANCH_ID]) {
        const course = courses?.[id];
        if (!course?.lessons) continue;
        if (countPassedLessons(course.lessons, progress) < course.lessons.length) return id;
    }
    return null;
}

function describeStation(id, progress, readable, recommendedId) {
    const course = scienceCourses[id];
    const facts = SCIENCE_STATION_FACTS[id];
    if (!course?.lessons || !facts) {
        throw new Error(`Science learning path is missing catalog data for ${id}`);
    }
    const lessonCount = course.lessons.length;
    return {
        id,
        title: facts.title,
        subtitle: course.title === facts.title ? '' : course.title,
        path: course.path,
        lessonCount,
        passed: readable ? countPassedLessons(course.lessons, progress) : null,
        summary: facts.summary,
        outcome: facts.outcome,
        prerequisite: facts.prerequisite,
        branch: id === SCIENCE_BRANCH_ID,
        recommended: recommendedId === id,
    };
}

export function buildScienceLearningPath(progress) {
    const readable = isProgressRecord(progress);
    const recommendedId = readable ? recommendNextStationId(progress) : null;
    return {
        main: SCIENCE_MAIN_PATH_IDS.map((id) => describeStation(id, progress, readable, recommendedId)),
        branch: describeStation(SCIENCE_BRANCH_ID, progress, readable, recommendedId),
        recommendedId,
        progressReadable: readable,
    };
}
