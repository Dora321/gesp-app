import { Link } from 'react-router-dom';
import MarkdownRenderer from '../../../components/MarkdownRenderer';
import { buildQuestionContent, formatOptionDisplay } from '../../../utils/questionTextFormatting';

// 把题库原文转换成一级课 QuizCard 使用的属性：题面、选项、答案和解析都直接取自题库，
// 不在课件里另抄一份。公开回忆卷（source.type = public-recovery）标注“来源待核”。
export function lessonExamQuestion(paper, questionId) {
  const question = paper.questions.find(({ id }) => id === questionId);
  const number = question.type === 'judge' ? `判断题第 ${question.id - 15} 题` : `第 ${question.id} 题`;
  const citation = `${paper.year} 年 ${paper.month} 月 GESP C++ 一级${number}`;
  const isRecovery = paper.source?.type === 'public-recovery';

  return {
    ...(isRecovery ? { badge: '课堂练习' } : {}),
    source: (
      <Link to={`/question-bank/${paper.level}/${paper.id}`} className="underline underline-offset-2 hover:text-blue-950">
        {isRecovery ? `站内题库 · 来源待核（${citation}）` : citation}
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
