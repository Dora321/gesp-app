import { useState } from 'react';
import { CodeBlock } from '../../components/CodeBlock';
import { activeButtonClass, buttonClass } from './LabUI';

export function TemplateLibrary({ templates }) {
  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      {templates.map(({ title, description, code }) => (
        <section key={title} className="min-w-0 space-y-2 rounded-xl border border-slate-200 bg-white p-4">
          <CodeBlock title={title} code={code} />
          <p className="text-sm leading-relaxed text-slate-600">{description}</p>
        </section>
      ))}
    </div>
  );
}

export function ExamTips({ groups }) {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {groups.map(([title, items]) => (
        <section key={title} className="rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="mb-3 font-bold text-slate-900">{title}</h3>
          <ul className="list-disc space-y-3 pl-5 text-sm leading-relaxed text-slate-700">
            {items.map(tip => <li key={tip}>{tip}</li>)}
          </ul>
        </section>
      ))}
    </div>
  );
}

export function Quiz({ questions }) {
  const [answers, setAnswers] = useState([]);
  const [index, setIndex] = useState(0);
  const finished = index === questions.length;
  const score = answers.filter((answer, i) => answer === questions[i].correct).length;

  if (finished) {
    return (
      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
        <h3 className="text-xl font-bold">自测完成</h3>
        <p className="text-slate-700">答对 {score} / {questions.length} 题</p>
        <button className={`${buttonClass} ${activeButtonClass}`} type="button" onClick={() => { setAnswers([]); setIndex(0); }}>再做一遍</button>
      </section>
    );
  }

  const { prompt, options, correct, explanation } = questions[index];
  const selected = answers[index];

  return (
    <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5" aria-label="考点自测">
      <p className="text-sm text-slate-600">第 {index + 1} / {questions.length} 题</p>
      <h3 className="text-lg font-bold">{prompt}</h3>
      <div className="grid gap-2">
        {options.map((option, i) => {
          const tone = selected === undefined ? '' : i === correct ? 'border-emerald-700 bg-emerald-50 text-emerald-900'
            : selected === i ? 'border-red-700 bg-red-50 text-red-900' : '';
          return (
            <button key={option} className={`${buttonClass} text-left disabled:opacity-100 ${tone}`} type="button"
              disabled={selected !== undefined} onClick={() => setAnswers(current => current.length === index ? [...current, i] : current)}>
              {String.fromCharCode(65 + i)}. {option}
            </button>
          );
        })}
      </div>
      {selected !== undefined && (
        <div className="space-y-3">
          <p role="status" className="rounded-lg bg-slate-50 p-3 text-sm leading-relaxed text-slate-700">
            <strong>{selected === correct ? '回答正确。' : `正确答案是 ${String.fromCharCode(65 + correct)}。`}</strong>{explanation}
          </p>
          <button type="button" className={`${buttonClass} ${activeButtonClass}`} onClick={() => setIndex(index + 1)}>
            {index + 1 === questions.length ? '查看得分' : '下一题'}
          </button>
        </div>
      )}
    </section>
  );
}

export function Checklist({ items }) {
  const [done, setDone] = useState([]);
  return (
    <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-5" aria-label="考前清单">
      <p className="text-sm text-slate-600" aria-live="polite">已核对 {done.length} / {items.length} 项</p>
      <div className="divide-y divide-slate-100">
        {items.map(item => (
          <label key={item} className="flex cursor-pointer items-start gap-3 py-3 text-sm leading-relaxed text-slate-800">
            <input type="checkbox" className="mt-1 size-4 shrink-0 accent-blue-700" checked={done.includes(item)}
              onChange={event => {
                const { checked } = event.target;
                setDone(current => checked ? [...current, item] : current.filter(entry => entry !== item));
              }} />
            {item}
          </label>
        ))}
      </div>
    </section>
  );
}
