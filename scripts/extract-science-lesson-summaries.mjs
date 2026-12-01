// 确定性地从科创课件标题页提取副标题与标签，生成 src/data/scienceLessonSummaries.js。
// 用法：npm run generate:science-summaries
// 规则：只读每节课件的第一个 <section>（标题页），副标题取 cv-sub（innovation/arduino）
// 或 p.h3（innovation-foundation），标签取 cv-tags 内的 .tag 或 .row 内的 .chip。
// 文字一律原样摘录（仅解码 HTML 实体、合并空白），不改写、不编造；
// 某课提取不到的字段不会写进产物，并在控制台列出。
import { readFileSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { scienceCourses } from '../src/data/innovationCourseCatalog.js';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outputPath = path.join(repoRoot, 'src/data/scienceLessonSummaries.js');

// —— 文本工具（与 scripts/tests/science-lesson-summaries.test.mjs 共用同一套约定）——
const NAMED_ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

function decodeEntities(text) {
    return text
        .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(Number.parseInt(hex, 16)))
        .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number.parseInt(dec, 10)))
        .replace(/&(amp|lt|gt|quot|apos|nbsp);/g, (_, name) => NAMED_ENTITIES[name]);
}

function stripTags(html) {
    return decodeEntities(html.replace(/<[^>]+>/g, ''));
}

function normalize(text) {
    return text.replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
}

function firstSection(html) {
    const start = html.indexOf('<section');
    if (start === -1) return null;
    const end = html.indexOf('</section>', start);
    return end === -1 ? null : html.slice(start, end + '</section>'.length);
}

function firstMatch(html, pattern) {
    const match = html.match(pattern);
    return match ? normalize(stripTags(match[0])) : null;
}

function matchAll(html, pattern) {
    return [...html.matchAll(pattern)].map((match) => normalize(stripTags(match[0]))).filter(Boolean);
}

// 两种标题页版式：innovation/arduino 用 cv-sub + cv-tags；innovation-foundation 用 p.h3 + row 里的 chip。
const COVER_PATTERNS = {
    deck: {
        summary: /<p\s+class="cv-sub"[\s\S]*?<\/p>/,
        tagsBlock: /<div\s+class="cv-tags"[\s\S]*?<\/div>/,
        tag: /<span\s+class="tag[^"]*"[^>]*>[\s\S]*?<\/span>/g,
    },
    foundation: {
        summary: /<p\s+class="h3[\s\S]*?<\/p>/,
        tagsBlock: /<div\s+class="row[^"]*"[^>]*>[\s\S]*?<\/div>/,
        tag: /<span\s+class="chip[^"]*"[^>]*>[\s\S]*?<\/span>/g,
    },
};

export function extractLessonCover(html) {
    const section = firstSection(html);
    if (!section) return { summary: null, tags: [] };
    const patterns = section.includes('class="cv-sub"') ? COVER_PATTERNS.deck : COVER_PATTERNS.foundation;
    const summary = firstMatch(section, patterns.summary);
    const tagsBlock = section.match(patterns.tagsBlock);
    const tags = tagsBlock ? matchAll(tagsBlock[0], patterns.tag) : [];
    return { summary: summary || null, tags };
}

export function extractScienceLessonSummaries() {
    const summaries = {};
    const missing = [];
    for (const course of Object.values(scienceCourses)) {
        for (const lesson of course.lessons) {
            const html = readFileSync(path.join(repoRoot, 'public/courseware', course.assetDirectory, lesson.file), 'utf8');
            const { summary, tags } = extractLessonCover(html);
            const info = {};
            if (summary) info.summary = summary;
            if (tags.length > 0) info.tags = tags;
            if (Object.keys(info).length === 0) {
                missing.push({ course: course.path, path: lesson.path, fields: ['summary', 'tags'] });
                continue;
            }
            if (!summary) missing.push({ course: course.path, path: lesson.path, fields: ['summary'] });
            if (tags.length === 0) missing.push({ course: course.path, path: lesson.path, fields: ['tags'] });
            summaries[lesson.path] = info;
        }
    }
    return { summaries, missing };
}

function serializeString(value) {
    return `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n')}'`;
}

function serializeSummaries(summaries) {
    const lines = [];
    for (const [lessonPath, info] of Object.entries(summaries)) {
        lines.push(`    ${serializeString(lessonPath)}: {`);
        if (info.summary !== undefined) lines.push(`        summary: ${serializeString(info.summary)},`);
        if (info.tags !== undefined) {
            lines.push(`        tags: [${info.tags.map(serializeString).join(', ')}],`);
        }
        lines.push('    },');
    }
    return `export const scienceLessonSummaries = {\n${lines.join('\n')}\n};\n`;
}

async function main() {
    const { summaries, missing } = extractScienceLessonSummaries();
    const total = Object.values(scienceCourses).reduce((sum, course) => sum + course.lessons.length, 0);
    const banner = [
        '// 由 scripts/extract-science-lesson-summaries.mjs 自动生成（npm run generate:science-summaries），请勿手改。',
        '// 副标题与标签均原样摘自 public/courseware 各课件标题页（第一个 <section>）。',
    ];
    await writeFile(outputPath, `${banner.join('\n')}\n${serializeSummaries(summaries)}`, 'utf8');
    console.log(`scienceLessonSummaries: ${Object.keys(summaries).length}/${total} 课已生成 → ${path.relative(repoRoot, outputPath)}`);
    if (missing.length === 0) {
        console.log('所有课的副标题与标签都提取成功。');
        return;
    }
    console.log(`以下课缺字段（未写入对应字段）：`);
    for (const item of missing) {
        console.log(`- ${item.path}（${item.course}）：缺 ${item.fields.join('、')}`);
    }
}

const isDirectRun = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isDirectRun) {
    await main();
}
