import { cppLessonIndex } from '../data/cppLessonIndex.js';
import { arduinoLessons, contestLessons, foundationLessons, innovationLessons } from '../data/innovationCourseCatalog.js';
import { pythonFoundationLessons, pythonProjects } from '../data/pythonCourseCatalog.js';
import { getLessonStatus, toLessonProgressKey } from './lessonProgress.js';

const cppLevels = Array.from('一二三四五六七八', (name, index) => {
  const level = index + 1;
  return {
    title: `${name}级`,
    entryPath: `/level${level}`,
    lessons: cppLessonIndex.filter(lesson => lesson.level === level),
  };
});

const pythonGroups = [
  { title: '基础课', entryPath: pythonFoundationLessons[0].path, lessons: pythonFoundationLessons },
  { title: '项目课', entryPath: pythonProjects[0].path, lessons: pythonProjects },
];

const scienceLessons = [...arduinoLessons, ...innovationLessons, ...foundationLessons, ...contestLessons];

function summarizeLessons(lessons, progress) {
  const records = [];
  let mastered = 0;
  for (const { path, title, fullTitle } of lessons) {
    const status = getLessonStatus(path, progress);
    if (status === 'unseen') continue;
    const entry = progress[toLessonProgressKey(path)];
    if (entry.status === 'mastered') mastered += 1;
    records.push({ path, title: fullTitle ?? title, status, visitedAt: entry.visitedAt });
  }
  return { total: lessons.length, viewed: records.length, mastered, records };
}

export function getLearningRecordGroups(progress) {
  const summarizeGroup = ({ title, entryPath, lessons }) => ({
    title,
    entryPath,
    ...summarizeLessons(lessons, progress),
  });
  const science = summarizeLessons(scienceLessons, progress);
  science.records.sort((a, b) => (b.visitedAt ?? 0) - (a.visitedAt ?? 0));
  return {
    cpp: cppLevels.map(summarizeGroup),
    python: pythonGroups.map(summarizeGroup),
    science,
  };
}
