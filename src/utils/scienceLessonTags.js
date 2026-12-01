// 课程卡片标签去噪：同一门课里大多数课都带的标签（如「90 分钟连堂」「ESP32」）对区分课次没有帮助，
// 只保留本课独有或少见的标签，每张卡最多显示 limit 个。
export function distinctiveLessonTags(summaries, lessons, { maxShare = 0.25, limit = 3 } = {}) {
    const result = {};
    if (!summaries || !Array.isArray(lessons) || lessons.length === 0) return result;
    const counts = new Map();
    for (const lesson of lessons) {
        for (const tag of new Set(summaries[lesson.path]?.tags || [])) counts.set(tag, (counts.get(tag) || 0) + 1);
    }
    const ceiling = lessons.length * maxShare;
    for (const lesson of lessons) {
        const tags = (summaries[lesson.path]?.tags || []).filter((tag) => counts.get(tag) <= ceiling);
        result[lesson.path] = tags.slice(0, limit);
    }
    return result;
}
