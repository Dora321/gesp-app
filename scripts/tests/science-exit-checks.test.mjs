import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { arduinoLessons, innovationLessons } from '../../src/data/innovationCourseCatalog.js';
import { scienceExitChecks } from '../../src/data/science-exit-checks/index.js';
import { hasScienceExitCheck } from '../../src/data/science-exit-checks/scope.js';
import { decodeHtmlEntities } from '../extract-courseware-code.mjs';

const nonEmptyText = (value) => typeof value === 'string' && value.trim().length > 0;
const normalize = (value) => value.replace(/\s+/g, ' ').trim();
const stripTags = (html) => decodeHtmlEntities(
    html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '').replace(/<!--[^]*?-->|<[^>]+>/g, ''),
);

test('science exit checks cover exactly Arduino 1–16 and ESP32 1–16', () => {
    const expected = ['arduino', 'esp32'].flatMap((course) =>
        Array.from({ length: 16 }, (_, offset) => `/hardware/${course}/${offset + 1}`));
    assert.deepEqual(Object.keys(scienceExitChecks).sort(), expected.sort());
    for (const path of expected) assert.ok(hasScienceExitCheck(path), path);

    for (const path of ['/hardware/esp32/16.5', '/hardware/esp32/17', '/hardware/esp32/0', '/hardware/esp32-contest/C1', '/innovation-foundation/1']) {
        assert.equal(hasScienceExitCheck(path), false, path);
    }
});

test('science exit questions have four distinct options and evidence from their own courseware', () => {
    const decks = new Map([
        ...arduinoLessons.map((lesson) => [lesson.path, `public/courseware/arduino/${lesson.file}`]),
        ...innovationLessons.map((lesson) => [lesson.path, `public/courseware/innovation/${lesson.file}`]),
    ]);
    const ids = new Set();

    for (const [lessonPath, questions] of Object.entries(scienceExitChecks)) {
        assert.ok(Array.isArray(questions) && questions.length >= 2 && questions.length <= 3, lessonPath);
        const file = decks.get(lessonPath);
        const courseware = normalize(stripTags(readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8')));
        for (const { id, prompt, code, options, answer, explanation, source } of questions) {
            assert.ok(nonEmptyText(id) && !ids.has(id), `${lessonPath}: missing or duplicate id ${id}`);
            ids.add(id);
            assert.ok(nonEmptyText(prompt), id);
            assert.ok(code === undefined || nonEmptyText(code), id);
            assert.ok(Array.isArray(options) && options.length === 4 && options.every(nonEmptyText), id);
            assert.equal(new Set(options.map(normalize)).size, 4, id);
            assert.ok(Number.isInteger(answer) && answer >= 0 && answer < options.length, id);
            assert.ok(nonEmptyText(explanation), id);
            assert.equal(source?.file, file, id);
            assert.ok(nonEmptyText(source.hint) && courseware.includes(normalize(source.hint)), `${id}: ${source.hint}`);
        }
    }
});
