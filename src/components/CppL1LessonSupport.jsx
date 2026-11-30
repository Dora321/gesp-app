import CppProgrammingPractice from './CppProgrammingPractice';
import { getCppL1LessonSupport } from '../data/cppL1CourseFlow';
import LessonNextSteps from './LessonNextSteps';
import LessonQualityBar, { LessonStartCard } from './LessonQualityBar';
import { getTopicPracticePathForLesson } from '../data/gesp/topicLessonMap';

export default function CppL1LessonSupport({ lessonId, placement = 'top' }) {
  const support = getCppL1LessonSupport(lessonId);

  if (placement === 'bottom') {
    if (!support) return null;

    const topicPracticePath = getTopicPracticePathForLesson(1, lessonId);
    const practiceLinks = topicPracticePath
      && !(support.practiceLinks || []).some((link) => link.path === topicPracticePath)
      ? [
        { label: '刷本课对应考点历年真题（专项练习）', path: topicPracticePath },
        ...(support.practiceLinks || []),
      ]
      : support.practiceLinks;

    return (
      <>
        <CppProgrammingPractice level={1} lessonId={lessonId} />
        <LessonQualityBar {...support.quality} phase="review" />
        <LessonNextSteps
          previous={support.previous}
          next={support.next}
          practiceLinks={practiceLinks}
          reviewTasks={support.reviewTasks}
        />
      </>
    );
  }

  if (!support?.quality) return null;

  return (
    <LessonStartCard
      goal={support.quality.goals[0]}
      task={support.quality.deliverables[0]}
      accent={support.quality.accent}
    />
  );
}
