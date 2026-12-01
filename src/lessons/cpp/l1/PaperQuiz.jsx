import { lazy, Suspense } from 'react';
import { getPaper } from '../../../data/gesp';
import { lessonExamQuestion } from './lessonExamQuestion';

// 只在进入含真题的小节时取卷；属性映射与第 10–16 课共用 lessonExamQuestion。
const paperIds = [
  '2023-03-l1', '2023-09-l1', '2023-12-l1', '2024-03-l1', '2024-06-l1',
  '2024-09-l1', '2025-12-l1', '2026-06-l1', '2026-09-l1',
];

const paperQuizzes = Object.fromEntries(paperIds.map((paperId) => [paperId, lazy(async () => {
  const paper = await getPaper(paperId);

  function PaperQuestion({ card: QuizCard, questionId, ...props }) {
    return <QuizCard {...props} {...lessonExamQuestion(paper, questionId)} />;
  }

  return { default: PaperQuestion };
})]));

export default function PaperQuiz({ paperId, ...props }) {
  const PaperQuestion = paperQuizzes[paperId];

  return (
    <Suspense fallback={<p role="status" className="text-sm text-slate-600">正在加载题目…</p>}>
      <PaperQuestion {...props} />
    </Suspense>
  );
}
