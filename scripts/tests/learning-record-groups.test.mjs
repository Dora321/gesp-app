import assert from 'node:assert/strict';
import test from 'node:test';
import { cppL1Lessons, cppL8Lessons } from '../../src/data/cppLessonTitles.js';
import { getLearningRecordGroups } from '../../src/utils/learningRecordGroups.js';
import { REVIEW_AFTER_DAYS } from '../../src/utils/lessonProgress.js';

test('empty progress retains all C++ levels and both Python course groups with entry links', () => {
  const { cpp, python, science } = getLearningRecordGroups({});

  assert.deepEqual(cpp.map(group => group.title), ['一级', '二级', '三级', '四级', '五级', '六级', '七级', '八级']);
  for (const [index, group] of cpp.entries()) {
    assert.equal(group.total, 16);
    assert.equal(group.entryPath, `/level${index + 1}`);
  }
  assert.deepEqual(python.map(({ title, total, entryPath }) => [title, total, entryPath]), [
    ['基础课', 8, '/python/f1'],
    ['项目课', 9, '/python/a1'],
  ]);
  for (const { viewed, mastered, records } of [...cpp, ...python, science]) {
    assert.equal(viewed, 0);
    assert.equal(mastered, 0);
    assert.deepEqual(records, []);
  }
});

test('C++ uses the versioned level-one key and includes review-due lessons in both counts', () => {
  const now = Date.now();
  const old = now - (REVIEW_AFTER_DAYS + 1) * 24 * 60 * 60 * 1000;
  const { cpp } = getLearningRecordGroups({
    '/lesson/1/1': { status: 'mastered', masteredAt: now },
    '/lesson/1/9': { status: 'mastered', masteredAt: now },
    '/lesson/1/v2/9': { status: 'learning', visitedAt: now },
    '/lesson/1/v2/2': { status: 'mastered', masteredAt: old },
    '/lesson/8/16': { status: 'mastered', visitedAt: old, masteredAt: now },
    '/lesson/8/17': { status: 'learning', visitedAt: now },
  });

  assert.equal(cpp[0].viewed, 2);
  assert.equal(cpp[0].mastered, 1);
  assert.deepEqual(cpp[0].records, [
    { path: '/lesson/1/2', title: cppL1Lessons[1].title, status: 'review', visitedAt: undefined },
    { path: '/lesson/1/9', title: cppL1Lessons[8].title, status: 'learning', visitedAt: now },
  ]);
  assert.equal(cpp[7].viewed, 1);
  assert.equal(cpp[7].mastered, 1);
  assert.deepEqual(cpp[7].records, [
    { path: '/lesson/8/16', title: cppL8Lessons[15].title, status: 'mastered', visitedAt: old },
  ]);
});

test('Python uses catalog routes and science keeps records from all four courses in visit order', () => {
  const { cpp, python, science } = getLearningRecordGroups({
    '/python/f3': { status: 'learning', visitedAt: 5 },
    '/python/bridge': { status: 'mastered' },
    '/python/binary-search': { status: 'mastered' },
    '/python/a2': { status: 'learning', visitedAt: 6 },
    '/python/a7': { status: 'mastered' },
    '/hardware/arduino/1': { status: 'learning', visitedAt: 1 },
    '/hardware/esp32/16.5': { status: 'learning', visitedAt: 2 },
    '/innovation-foundation/1': { status: 'learning', visitedAt: 3 },
    '/hardware/esp32-contest/C1': { status: 'mastered', visitedAt: 4 },
  });

  assert.ok(cpp.every(group => group.viewed === 0));
  assert.deepEqual(python.map(group => [group.viewed, group.mastered]), [[2, 1], [2, 1]]);
  assert.deepEqual(python.map(group => group.records.map(record => record.path)), [
    ['/python/f3', '/python/bridge'],
    ['/python/binary-search', '/python/a2'],
  ]);
  assert.equal(science.viewed, 4);
  assert.deepEqual(science.records.map(record => record.path), [
    '/hardware/esp32-contest/C1', '/innovation-foundation/1', '/hardware/esp32/16.5', '/hardware/arduino/1',
  ]);
});
