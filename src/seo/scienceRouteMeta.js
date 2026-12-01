import { scienceCourses, scienceLessonLabel } from '../data/innovationCourseCatalog.js';
import { normalizePathname } from './routeMeta.js';

const lessonKinds = {
  advanced: '网页课',
  arduino: '网页课',
  contest: '选修课',
  foundation: '探究课',
};

export function scienceRouteMeta(rawPathname) {
  const pathname = normalizePathname(rawPathname);
  for (const [courseId, course] of Object.entries(scienceCourses)) {
    const lessonKind = lessonKinds[courseId];
    if (pathname === course.path || (courseId === 'advanced' && pathname === '/hardware')) {
      return {
        title: `${course.title} · ${course.lessons.length} 节${lessonKind}`,
        description: course.description,
      };
    }

    const lesson = course.lessons.find((item) => item.path === pathname);
    if (lesson) {
      const label = scienceLessonLabel(lesson);
      return {
        title: `${course.shortTitle} · ${label} · ${lesson.title}`,
        description: `${course.title} ${label}「${lesson.title}」的网页课件${lesson.stage ? `，属于${lesson.stage}` : ''}。支持逐页浏览与查看讲解备注。`,
      };
    }
  }
  return null;
}
