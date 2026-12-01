import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { scienceCourses } from '../../src/data/innovationCourseCatalog.js';
import {
    SCIENCE_BRANCH_ID,
    SCIENCE_MAIN_PATH_IDS,
    buildScienceLearningPath,
    countPassedLessons,
    recommendNextStationId,
} from '../../src/data/scienceLearningPath.js';
import { REVIEW_AFTER_DAYS } from '../../src/utils/lessonProgress.js';

const now = Date.now();
const reviewDueAt = now - (REVIEW_AFTER_DAYS + 1) * 24 * 60 * 60 * 1000;

const mastered = (masteredAt = now) => ({ status: 'mastered', visitedAt: masteredAt, masteredAt });
const learning = { status: 'learning', visitedAt: now };

function progressFor(lessons, entry) {
    return Object.fromEntries(lessons.filter((lesson) => lesson?.path).map((lesson) => [lesson.path, entry]));
}

const tinyCourses = {
    foundation: { lessons: [{ path: '/f/1' }, { path: '/f/2' }] },
    arduino: { lessons: [{ path: '/a/1' }] },
    advanced: { lessons: [{ path: '/e/1' }] },
    contest: { lessons: [{ path: '/c/1' }] },
};

test('station lesson counts and links come from the science catalog', () => {
    const model = buildScienceLearningPath({});
    assert.deepEqual(model.main.map((station) => station.id), [...SCIENCE_MAIN_PATH_IDS]);
    assert.equal(model.branch.id, SCIENCE_BRANCH_ID);
    assert.equal(SCIENCE_BRANCH_ID, 'contest');

    const byId = Object.fromEntries([...model.main, model.branch].map((station) => [station.id, station]));
    for (const id of [...SCIENCE_MAIN_PATH_IDS, SCIENCE_BRANCH_ID]) {
        assert.equal(byId[id].lessonCount, scienceCourses[id].lessons.length);
        assert.equal(byId[id].path, scienceCourses[id].path);
        assert.equal(byId[id].passed, 0);
        assert.ok(byId[id].lessonCount > 0);
    }
    const catalogTotal = Object.values(scienceCourses).reduce((sum, course) => sum + course.lessons.length, 0);
    const pathTotal = model.main.reduce((sum, station) => sum + station.lessonCount, 0) + model.branch.lessonCount;
    assert.equal(pathTotal, catalogTotal);
    assert.equal(model.recommendedId, 'foundation');
    assert.equal(model.main[0].recommended, true);
    assert.equal(model.branch.recommended, false);
    assert.equal(model.progressReadable, true);
});

test('copy stays with the courseware and does not state ages or class hours', () => {
    const model = buildScienceLearningPath({});
    const byId = Object.fromEntries([...model.main, model.branch].map((station) => [station.id, station]));
    assert.match(byId.foundation.summary, /闭合回路/);
    assert.match(byId.foundation.outcome, /小手电/);
    assert.match(byId.foundation.outcome, /延时小夜灯/);
    assert.match(byId.foundation.outcome, /电磁铁/);
    assert.match(byId.foundation.outcome, /小型发电站/);
    assert.match(byId.arduino.summary, /Blink/);
    assert.match(byId.arduino.outcome, /智能垃圾桶/);
    assert.match(byId.arduino.prerequisite, /零基础/);
    assert.match(byId.advanced.title, /ESP32 × AI/);
    assert.match(byId.advanced.subtitle, /MicroPython/);
    assert.match(byId.advanced.outcome, /会看会听/);
    assert.match(byId.contest.prerequisite, /可演示的 ESP32 作品/);
    assert.equal(byId.contest.branch, true);

    const blob = [...model.main, model.branch].flatMap((station) => [
        station.title, station.subtitle, station.summary, station.outcome, station.prerequisite,
    ]).join('\n');
    assert.doesNotMatch(blob, /年级|课时|小学|初一|每节|每课|\d+\s*分钟/);
});

test('passed counts include mastered and review-due lessons, not visits', () => {
    const lessons = [{ path: '/f/1' }, { path: '/f/2' }, { path: '/f/3' }, { path: null }, {}];
    const passed = countPassedLessons(lessons, {
        '/f/1': mastered(),
        '/f/2': mastered(reviewDueAt),
        '/f/3': learning,
        '/other': mastered(),
    });
    assert.equal(passed, 2);
    assert.equal(countPassedLessons(lessons, null), 0);
    assert.equal(countPassedLessons(null, {}), 0);

    const foundation = scienceCourses.foundation.lessons;
    const counted = countPassedLessons(foundation, {
        ...progressFor(foundation.slice(0, 2), mastered()),
        [foundation[2].path]: mastered(reviewDueAt),
        [foundation[3].path]: learning,
        [scienceCourses.arduino.lessons[0].path]: mastered(),
    });
    assert.equal(counted, 3);
});

test('recommendation walks the main path, then the contest branch', () => {
    assert.equal(recommendNextStationId(null, tinyCourses), null);
    assert.equal(recommendNextStationId({}, tinyCourses), 'foundation');
    assert.equal(recommendNextStationId({
        '/f/1': mastered(),
        '/f/2': learning,
        '/a/1': mastered(),
        '/e/1': mastered(),
    }, tinyCourses), 'foundation');
    assert.equal(recommendNextStationId({
        '/f/1': mastered(reviewDueAt),
        '/f/2': mastered(reviewDueAt),
    }, tinyCourses), 'arduino');
    assert.equal(recommendNextStationId({
        '/f/1': mastered(),
        '/f/2': mastered(),
        '/a/1': learning,
    }, tinyCourses), 'arduino');
    assert.equal(recommendNextStationId({
        '/f/1': mastered(),
        '/f/2': mastered(),
        '/a/1': mastered(),
    }, tinyCourses), 'advanced');
    assert.equal(recommendNextStationId({
        '/f/1': mastered(),
        '/f/2': mastered(),
        '/a/1': mastered(),
        '/e/1': mastered(),
    }, tinyCourses), 'contest');
    assert.equal(recommendNextStationId({
        '/f/1': mastered(),
        '/f/2': mastered(),
        '/a/1': mastered(),
        '/e/1': mastered(),
        '/c/1': mastered(),
    }, tinyCourses), null);
});

test('an empty or missing station does not block the following one', () => {
    assert.equal(recommendNextStationId({}, {
        foundation: { lessons: [] },
        arduino: { lessons: [{ path: '/a/1' }] },
        advanced: { lessons: [{ path: '/e/1' }] },
        contest: { lessons: [] },
    }), 'arduino');
    assert.equal(recommendNextStationId({
        '/f/1': mastered(),
    }, {
        foundation: { lessons: [{ path: '/f/1' }] },
        advanced: { lessons: [{ path: '/e/1' }] },
        contest: { lessons: [{ path: '/c/1' }] },
    }), 'advanced');
});

test('a finished catalog path recommends the contest branch, then nothing', () => {
    const finishedMain = {
        ...progressFor(scienceCourses.foundation.lessons, mastered()),
        ...progressFor(scienceCourses.arduino.lessons, mastered()),
        ...progressFor(scienceCourses.advanced.lessons, mastered()),
    };
    const mainDone = buildScienceLearningPath(finishedMain);
    assert.equal(mainDone.recommendedId, 'contest');
    assert.equal(mainDone.branch.recommended, true);
    assert.equal(mainDone.main.every((station) => station.passed === station.lessonCount), true);

    const allDone = buildScienceLearningPath({
        ...finishedMain,
        ...progressFor(scienceCourses.contest.lessons, mastered()),
    });
    assert.equal(allDone.recommendedId, null);
    assert.equal([...allDone.main, allDone.branch].every((station) => station.recommended === false), true);
});

test('unreadable progress hides counts and the recommendation', () => {
    const model = buildScienceLearningPath(null);
    assert.equal(model.progressReadable, false);
    assert.equal(model.recommendedId, null);
    for (const station of [...model.main, model.branch]) {
        assert.equal(station.passed, null);
        assert.equal(station.recommended, false);
        assert.equal(station.lessonCount, scienceCourses[station.id].lessons.length);
    }
});

test('the path component stays on the lazy hardware page and does not hard-code lesson totals', () => {
    const app = fs.readFileSync(new URL('../../src/App.jsx', import.meta.url), 'utf8');
    const landing = fs.readFileSync(new URL('../../src/hardware/pages/HardwareLanding.jsx', import.meta.url), 'utf8');
    const component = fs.readFileSync(new URL('../../src/components/hardware/ScienceLearningPath.jsx', import.meta.url), 'utf8');
    assert.doesNotMatch(app, /ScienceLearningPath/);
    assert.match(landing, /import ScienceLearningPath from '\.\.\/\.\.\/components\/hardware\/ScienceLearningPath'/);
    assert.equal(landing.match(/<ScienceLearningPath\b/g).length, 1);
    assert.match(component, /<ol\b/);
    assert.match(component, /aria-current=\{recommended \? 'step' : undefined\}/);
    assert.doesNotMatch(component, /(?:15|16|36|43|7)\s*课/);
    assert.doesNotMatch(component, /年级|分钟|课时|小学|初一/);
});
