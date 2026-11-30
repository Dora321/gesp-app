import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import test from 'node:test';
import { pythonFoundationLessons, pythonProjects } from '../../src/data/pythonCourseCatalog.js';
import { getPythonProgrammingExercise, pythonProgrammingExercises } from '../../src/data/pythonProgrammingPractice.js';

test('Python 上机练习唯一覆盖 8 节基础课和 9 节项目课', () => {
  assert.equal(pythonFoundationLessons.length, 8);
  assert.equal(pythonProjects.length, 9);
  assert.equal(pythonProgrammingExercises.length, 17);

  const expected = new Map([
    ...pythonFoundationLessons.map(({ id }) => [id, 'foundation']),
    ...pythonProjects.map(({ id }) => [id, 'project']),
  ]);
  const actual = new Map(pythonProgrammingExercises.map(({ lessonId, kind }) => [lessonId, kind]));
  assert.deepEqual(actual, expected);
  assert.equal(new Set(pythonProgrammingExercises.map(({ id }) => id)).size, 17);
});

test('每道题的字段、样例与课程查询完整', () => {
  const requiredText = ['id', 'lessonId', 'kind', 'title', 'focus', 'statement', 'input', 'output', 'hint', 'boundary', 'referenceCode'];
  for (const exercise of pythonProgrammingExercises) {
    for (const field of requiredText) {
      assert.equal(typeof exercise[field], 'string', `${exercise.lessonId}.${field}`);
      assert.notEqual(exercise[field].trim(), '', `${exercise.lessonId}.${field}`);
    }
    assert.equal(exercise.id, `py-${exercise.lessonId}`);
    assert.strictEqual(getPythonProgrammingExercise(exercise.lessonId), exercise);
    assert.ok(Array.isArray(exercise.samples) && exercise.samples.length >= 2, exercise.id);
    for (const sample of exercise.samples) {
      assert.equal(typeof sample.input, 'string', `${exercise.id} 的样例输入`);
      assert.equal(typeof sample.output, 'string', `${exercise.id} 的样例输出`);
    }
  }
  assert.equal(getPythonProgrammingExercise('unknown'), undefined);
});

for (const exercise of pythonProgrammingExercises) {
  test(`${exercise.id} 的 Python 3 参考程序逐字匹配全部样例`, () => {
    for (const [index, sample] of exercise.samples.entries()) {
      const label = `${exercise.id} 的样例 ${index + 1}`;
      // 样例文本省略最后的行终止符。保留其余空行与首尾空格。
      const result = spawnSync('python3', ['-X', 'utf8', '-c', exercise.referenceCode], {
        input: `${sample.input}\n`,
        encoding: 'utf8',
        timeout: 5000,
      });
      assert.ifError(result.error);
      assert.equal(result.status, 0, `${label}\n${result.stderr}`);
      assert.equal(result.stdout, `${sample.output}\n`, label);
    }
  });
}
