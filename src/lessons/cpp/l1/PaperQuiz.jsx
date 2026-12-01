import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import MarkdownRenderer from '../../../components/MarkdownRenderer';
import { getPaper } from '../../../data/gesp';

// 只在进入含真题的小节时取卷，题面、选项和解析与题库共用数据。
const paperIds = [
  '2023-03-l1', '2023-09-l1', '2023-12-l1', '2024-03-l1', '2024-06-l1',
  '2024-09-l1', '2025-12-l1', '2026-06-l1', '2026-09-l1',
];

const paperQuizzes = Object.fromEntries(paperIds.map((paperId) => [paperId, lazy(async () => {
  const paper = await getPaper(paperId);

  function PaperQuestion({ card: QuizCard, questionId, badge, ...props }) {
    const question = paper.questions.find((item) => item.id === questionId);
    const number = question.type === 'judge' ? `判断题第 ${question.id - 15} 题` : `第 ${question.id} 题`;
    const citation = `${paper.year} 年 ${paper.month} 月 GESP C++ 一级${number}`;
    const isRecovery = paper.source.type === 'public-recovery';

    return (
      <QuizCard
        {...props}
        badge={isRecovery ? '课堂练习' : badge}
        source={(
          <Link className="underline hover:text-blue-950" to={`/question-bank/1/${paperId}`}>
            {isRecovery ? `站内题库 · 来源待核（${citation}）` : citation}
          </Link>
        )}
        question={<MarkdownRenderer content={question.question} />}
        options={question.options.map((option, index) => ({
          id: String.fromCharCode(65 + index),
          text: <MarkdownRenderer content={option} inline className="whitespace-pre-wrap" />,
          isCorrect: index === question.answer,
        }))}
        explanation={<MarkdownRenderer content={question.explanation} />}
      />
    );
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
