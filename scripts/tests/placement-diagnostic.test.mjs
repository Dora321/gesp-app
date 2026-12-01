import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { placementQuestions, scorePlacement } from '../../src/data/placementDiagnostic.js';
import { getCppLesson } from '../../src/data/cppLessonIndex.js';
import { paperMeta } from '../../src/data/gesp/index.js';

const correctAnswers = Object.fromEntries(placementQuestions.map(question => [question.id, question.answer]));

test('each of the eight placement levels has at least two questions with valid answers and lesson links', () => {
  assert.equal(Object.keys(correctAnswers).length, placementQuestions.length);
  const levels = placementQuestions.map(question => question.level);
  assert.deepEqual([...new Set(levels)], [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.deepEqual(levels, [...levels].sort((a, b) => a - b));
  for (let level = 1; level <= 8; ++level) {
    assert.ok(levels.filter(value => value === level).length >= 2, `level ${level}`);
  }
  for (const question of placementQuestions) {
    assert.equal(question.options.length, 4, question.id);
    assert.ok(Number.isInteger(question.answer) && question.answer >= 0 && question.answer < question.options.length, question.id);
    assert.ok(question.options[question.answer] && question.explanation, question.id);
    assert.equal(new Set(question.options).size, question.options.length, question.id);
    assert.ok(question.prerequisites.length > 0, question.id);
    assert.equal(question.lessons.length, question.prerequisites.length, question.id);
    for (const [index, id] of question.prerequisites.entries()) {
      const lesson = getCppLesson(question.level, id);
      const module = new URL(`../../src/lessons/cpp/l${question.level}/Lesson${id}.jsx`, import.meta.url);
      assert.ok(lesson && existsSync(module), `${question.id}: level ${question.level}, lesson ${id}`);
      assert.equal(question.lessons[index], lesson);
      assert.equal(lesson.path, `/lesson/${question.level}/${id}`);
    }
  }
});

test('earliest missed or uncertain stage sets the recommendation with real lessons and a formal paper', () => {
  for (const question of placementQuestions) {
    const score = scorePlacement({ ...correctAnswers, [question.id]: -1 });
    assert.equal(score.level, question.level);
    assert.equal(score.firstGap, question.topic);
    assert.equal(score.correctCount, placementQuestions.length - 1);
    assert.ok(score.lessons.length >= 2 && score.lessons.length <= 3);
    assert.deepEqual(score.lessons.slice(0, question.lessons.length), question.lessons);
    const paper = paperMeta[score.paperPath.split('/').at(-1)];
    assert.equal(paper.level, score.level);
    assert.equal(paper.unofficial, false);
  }
  assert.equal(scorePlacement({}).level, 1);
});

test('passing the first six levels can recommend seven or eight, and a lower gap takes priority', () => {
  const firstAt = level => placementQuestions.find(question => question.level === level).id;
  const seventh = { ...correctAnswers, [firstAt(7)]: -1, [firstAt(8)]: -1 };
  assert.equal(scorePlacement(seventh).level, 7);
  assert.equal(scorePlacement({ ...seventh, [firstAt(6)]: -1 }).level, 6);
  assert.equal(scorePlacement({ ...correctAnswers, [firstAt(8)]: -1 }).level, 8);
  const complete = scorePlacement(correctAnswers);
  assert.equal(complete.level, 8);
  assert.equal(complete.firstGap, null);
  assert.equal(complete.correctCount, placementQuestions.length);
});
