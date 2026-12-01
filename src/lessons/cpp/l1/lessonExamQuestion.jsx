import { Link } from 'react-router-dom';
import MarkdownRenderer from '../../../components/MarkdownRenderer';
import { buildQuestionContent, formatOptionDisplay } from '../../../utils/questionTextFormatting';

// 把题库原文转换成第 1 课 QuizCard 使用的属性。
export function lessonExamQuestion(paper, questionId) {
  const question = paper.questions.find(({ id }) => id === questionId);
  const number = question.type === 'judge' ? `判断题第 ${question.id - 15} 题` : `第 ${question.id} 题`;

  return {
    source: (
      <Link to={`/question-bank/${paper.level}/${paper.id}`} className="underline underline-offset-2 hover:text-blue-950">
        {`${paper.year} 年 ${paper.month} 月 GESP C++ 一级${number}`}
      </Link>
    ),
    question: <MarkdownRenderer content={buildQuestionContent(question)} />,
    options: question.options.map((option, index) => ({
      id: 'ABCD'[index],
      text: <MarkdownRenderer content={formatOptionDisplay(option)} inline />,
      isCorrect: index === question.answer,
    })),
    explanation: <MarkdownRenderer content={question.explanation} />,
  };
}
