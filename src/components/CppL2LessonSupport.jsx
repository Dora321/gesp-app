import CppProgrammingPractice from './CppProgrammingPractice';
import { getCppL2LessonSupport } from '../data/cppL2CourseFlow';
import LessonNextSteps from './LessonNextSteps';
import LessonQualityBar, { LessonStartCard } from './LessonQualityBar';
import { getTopicPracticePathForLesson } from '../data/gesp/topicLessonMap';

export default function CppL2LessonSupport({ lessonId, placement = 'top' }) {
  const support = getCppL2LessonSupport(lessonId);

  if (!support) return null;

  if (placement === 'bottom') {
    const topicPracticePath = getTopicPracticePathForLesson(2, lessonId);
    const practiceLinks = topicPracticePath
      && !(support.practiceLinks || []).some((link) => link.path === topicPracticePath)
      ? [
        { label: '刷本课对应考点历年真题（专项练习）', path: topicPracticePath },
        ...(support.practiceLinks || []),
      ]
      : support.practiceLinks;

    return (<>
      <CppProgrammingPractice level={2} lessonId={lessonId} />
      <LessonQualityBar {...support.quality} phase="review" />
      <LessonNextSteps
        previous={support.previous}
        next={support.next}
        practiceLinks={practiceLinks}
        reviewTasks={support.reviewTasks}
      />
    </>);
  }

  return (
    <LessonStartCard
      goal={support.quality.goals[0]}
      task={support.quality.deliverables[0]}
      accent={support.quality.accent}
    />
  );
}
