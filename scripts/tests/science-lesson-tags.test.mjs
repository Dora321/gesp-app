import test from 'node:test';
import assert from 'node:assert/strict';
import { distinctiveLessonTags } from '../../src/utils/scienceLessonTags.js';

const lessons = [1, 2, 3, 4, 5, 6, 7, 8].map((id) => ({ path: `/c/${id}` }));
const summaries = Object.fromEntries(lessons.map((lesson, index) => [lesson.path, {
    tags: ['90 分钟', index < 2 ? 'OLED' : 'LED', `独有${index}`, 'x', 'y', 'z'].filter((tag) => tag !== 'LED' || index < 4),
}]));

test('drops tags shared by more than a quarter of the course', () => {
    const tags = distinctiveLessonTags(summaries, lessons);
    assert.ok(!tags['/c/1'].includes('90 分钟'));
    assert.ok(!tags['/c/1'].includes('x'));
    assert.deepEqual(tags['/c/1'], ['OLED', '独有0']);
    assert.deepEqual(tags['/c/3'], ['LED', '独有2']);
    assert.deepEqual(tags['/c/8'], ['独有7']);
});

test('caps tags per card and tolerates missing data', () => {
    const many = { '/c/1': { tags: ['a', 'b', 'c', 'd'] } };
    assert.deepEqual(distinctiveLessonTags(many, [{ path: '/c/1' }], { maxShare: 1 })['/c/1'], ['a', 'b', 'c']);
    assert.deepEqual(distinctiveLessonTags(null, lessons), {});
    assert.deepEqual(distinctiveLessonTags(summaries, [{ path: '/none' }], { maxShare: 1 })['/none'], []);
});
