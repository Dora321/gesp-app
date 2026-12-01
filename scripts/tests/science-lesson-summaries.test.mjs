import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { scienceCourses } from '../../src/data/innovationCourseCatalog.js';
import { scienceLessonSummaries } from '../../src/data/scienceLessonSummaries.js';

const root = fileURLToPath(new URL('../../', import.meta.url));

function courseOf(lessonPath) {
    return Object.values(scienceCourses).find((course) => course.lessons.some((lesson) => lesson.path === lessonPath));
}

function lessonOf(lessonPath) {
    return courseOf(lessonPath).lessons.find((lesson) => lesson.path === lessonPath);
}

// 与生成脚本同一套取原文约定：标题页（第一个 <section>）去掉标签后的文字必须原样包含摘要。
const NAMED_ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
function coverSectionHtml(assetDirectory, file) {
    const html = fs.readFileSync(path.join(root, 'public/courseware', assetDirectory, file), 'utf8');
    const start = html.indexOf('<section');
    const end = html.indexOf('</section>', start);
    return html.slice(start, end);
}

function plainCoverText(assetDirectory, file) {
    return coverSectionHtml(assetDirectory, file)
        .replace(/<[^>]+>/g, '')
        .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(Number.parseInt(hex, 16)))
        .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number.parseInt(dec, 10)))
        .replace(/&(amp|lt|gt|quot|apos|nbsp);/g, (_, name) => NAMED_ENTITIES[name])
        .replace(/\*\*/g, '') // 课件标题页里少量 markdown 加粗记号，提取时已去掉
        .replace(/\s+/g, ' ')
        .trim();
}

test('scienceLessonSummaries 的 key 都是真实存在的课程 path，且覆盖每一节课', () => {
    const allPaths = new Set();
    for (const course of Object.values(scienceCourses)) {
        for (const lesson of course.lessons) allPaths.add(lesson.path);
    }
    for (const [key, info] of Object.entries(scienceLessonSummaries)) {
        assert.ok(allPaths.has(key), `scienceLessonSummaries 含有目录里不存在的课: ${key}`);
        assert.ok(info.summary || info.tags, `${key} 的条目 summary 与 tags 至少要有其一`);
    }
    assert.equal(Object.keys(scienceLessonSummaries).length, allPaths.size, '每节课都应有摘要条目');
});

test('每条 summary 与 tag 都原样出现在对应课件的标题页里', () => {
    for (const [lessonPath, info] of Object.entries(scienceLessonSummaries)) {
        const course = courseOf(lessonPath);
        assert.ok(course, `${lessonPath} 找不到所属课程`);
        const plain = plainCoverText(course.assetDirectory, lessonOf(lessonPath).file);
        if (info.summary) {
            assert.ok(plain.includes(info.summary), `${lessonPath} 的 summary 不在课件标题页原文中: ${info.summary}`);
        }
        for (const tag of info.tags) {
            assert.ok(plain.includes(tag), `${lessonPath} 的 tag 不在课件标题页原文中: ${tag}`);
        }
    }
});

test('没写 summary 的课，其课件标题页确实没有副标题', () => {
    for (const [lessonPath, info] of Object.entries(scienceLessonSummaries)) {
        if (info.summary !== undefined) continue;
        const cover = coverSectionHtml(courseOf(lessonPath).assetDirectory, lessonOf(lessonPath).file);
        assert.doesNotMatch(cover, /class="cv-sub"/, `${lessonPath} 标题页有 cv-sub 却没写 summary`);
        assert.doesNotMatch(cover, /<p\s+class="h3/, `${lessonPath} 标题页有 p.h3 却没写 summary`);
    }
});
