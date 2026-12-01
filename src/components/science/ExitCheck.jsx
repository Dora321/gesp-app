import { useEffect, useRef, useState } from 'react';
import { scienceExitChecks } from '../../data/science-exit-checks';
import { recordLessonMastered } from '../../utils/lessonProgress';

const actionClass = 'min-h-11 rounded-lg bg-teal-300 px-4 py-2 text-sm font-bold text-slate-950 hover:bg-teal-200 disabled:opacity-50';

export default function ExitCheck({ lessonPath, passed }) {
    const questions = scienceExitChecks[lessonPath];
    const [index, setIndex] = useState(0);
    const [selected, setSelected] = useState(null);
    const [results, setResults] = useState([]);
    const stepRef = useRef(null);
    const shouldFocusStep = useRef(false);
    const question = questions[index];
    const submitted = index < results.length;
    const correctCount = results.filter(Boolean).length;

    useEffect(() => {
        if (shouldFocusStep.current) {
            stepRef.current?.focus();
            shouldFocusStep.current = false;
        }
    }, [index]);

    function goToStep(nextIndex) {
        shouldFocusStep.current = true;
        setSelected(null);
        setIndex(nextIndex);
    }

    function handleSubmit(event) {
        event.preventDefault();
        if (submitted) {
            goToStep(index + 1);
            return;
        }
        if (selected === null) return;

        const nextResults = [...results, selected === question.answer];
        setResults(nextResults);
        if (nextResults.length === questions.length && nextResults.every(Boolean)) {
            recordLessonMastered(lessonPath);
        }
    }

    function retry() {
        setResults([]);
        goToStep(0);
    }

    return (
        <>
            <p className="mt-2 text-sm text-slate-200">
                {passed ? '本课已过关。你可以再答一遍复习。' : '每题选一项。全部答对才算过关。'}
            </p>
            {question ? (
                <form onSubmit={handleSubmit} className="mt-4">
                    <p className="mb-2 text-sm font-medium text-teal-200">第 {index + 1} 题，共 {questions.length} 题</p>
                    <fieldset disabled={submitted} className="min-w-0">
                        <legend ref={stepRef} tabIndex={-1} className="mb-3 font-semibold">{question.prompt}</legend>
                        {question.code && (
                            <pre className="mb-3 whitespace-pre-wrap break-words rounded-lg bg-slate-950 p-3 text-sm text-slate-100"><code>{question.code}</code></pre>
                        )}
                        <div className="grid gap-2">
                            {question.options.map((option, optionIndex) => (
                                <label key={option} className={`flex min-h-11 items-center gap-3 rounded-lg border px-3 py-2 text-sm ${selected === optionIndex
                                    ? 'border-teal-300 bg-slate-800'
                                    : 'border-slate-600 bg-slate-950'} ${submitted ? '' : 'cursor-pointer hover:bg-slate-800'}`}>
                                    <input
                                        type="radio"
                                        name="exit-check-answer"
                                        className="h-4 w-4 shrink-0"
                                        checked={selected === optionIndex}
                                        onChange={() => setSelected(optionIndex)}
                                    />
                                    <span>{option}</span>
                                </label>
                            ))}
                        </div>
                    </fieldset>
                    <div role="status" aria-atomic="true">
                        {submitted && (
                            <div className="mt-4 rounded-lg bg-slate-950 p-3 text-sm text-slate-200">
                                <p className={`font-bold ${results[index] ? 'text-emerald-200' : 'text-amber-200'}`}>
                                    {results[index] ? '答对了' : `答错了。正确答案是「${question.options[question.answer]}」。`}
                                </p>
                                <p className="mt-1 leading-relaxed">{question.explanation}</p>
                            </div>
                        )}
                    </div>
                    <button type="submit" disabled={selected === null} className={`mt-4 ${actionClass}`}>
                        {!submitted ? '提交答案' : index + 1 === questions.length ? '查看结果' : '下一题'}
                    </button>
                </form>
            ) : (
                <div className="mt-4">
                    <h3 ref={stepRef} tabIndex={-1} className="font-semibold">
                        {correctCount === questions.length
                            ? '全部答对，出门检查完成！'
                            : `答对了 ${correctCount} / ${questions.length} 题。可以重做，再试一次。`}
                    </h3>
                    <button type="button" onClick={retry} className={`mt-4 ${actionClass}`}>重做出门检查</button>
                </div>
            )}
        </>
    );
}
