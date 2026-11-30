import { useEffect, useState } from 'react';
import { Code2, Download } from 'lucide-react';
import { getPythonProgrammingExercise } from '../data/pythonProgrammingPractice';
import { hasLearningStorageError, LEARNING_DATA_EVENT, readLearningData, updateLearningData } from '../utils/learningData';
import HighlightedCode from './HighlightedCode';

const checks = ['已在本机运行 Python 3 程序', '已逐组核对题目样例', '已补测边界，并能解释解题思路'];
const submission = '提交 .py 源代码、样例运行结果、自选边界数据及结果，再写一句你发现的问题和修改方法。程序只输出题目指定的内容。';

const palettes = {
  light: {
    card: 'border-teal-200 bg-white text-slate-800',
    accent: 'text-teal-700',
    muted: 'text-slate-600',
    button: 'border-teal-200 text-teal-800 hover:bg-teal-50',
    border: 'border-slate-200',
    surface: 'bg-slate-50',
    hint: 'border-amber-200',
    hintTitle: 'text-amber-900',
    checkbox: 'accent-teal-700',
  },
  dark: {
    card: 'border-teal-800 bg-slate-900 text-slate-100',
    accent: 'text-teal-300',
    muted: 'text-slate-300',
    button: 'border-teal-700 text-teal-200 hover:bg-teal-950',
    border: 'border-slate-700',
    surface: 'bg-slate-950',
    hint: 'border-amber-800',
    hintTitle: 'text-amber-300',
    checkbox: 'accent-teal-400',
  },
};

function downloadExercise(exercise) {
  const markdown = [
    `# ${exercise.title}`,
    `训练重点：${exercise.focus}`,
    exercise.statement,
    `## 输入格式与范围\n\n${exercise.input}`,
    `## 输出格式\n\n${exercise.output}`,
    ...exercise.samples.map((sample, index) => [
      `## 样例 ${index + 1}`,
      '输入\n\n```text\n' + sample.input + '\n```',
      '输出\n\n```text\n' + sample.output + '\n```',
    ].join('\n\n')),
    `## 边界自测\n\n${exercise.boundary}`,
    `## 提交要求\n\n${submission}`,
  ].join('\n\n');
  const url = URL.createObjectURL(new Blob([`${markdown}\n`], { type: 'text/markdown;charset=utf-8' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${exercise.id}-task.md`;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function readChecks(exerciseId, data = readLearningData()) {
  const saved = data.practice[exerciseId];
  return checks.map((_, index) => saved?.[index] === true);
}

function SampleBlock({ label, value, palette }) {
  return (
    <div className="min-w-0">
      <p className={`mb-1 text-xs ${palette.muted}`}>{label}</p>
      <pre tabIndex={0} aria-label={label} className={`overflow-x-auto rounded p-3 text-sm ${palette.surface}`}><code>{value}</code></pre>
    </div>
  );
}

function PracticeCard({ exercise, palette }) {
  const [completed, setCompleted] = useState(() => readChecks(exercise.id));
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    const refresh = () => setCompleted(readChecks(exercise.id));
    window.addEventListener(LEARNING_DATA_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(LEARNING_DATA_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, [exercise.id]);

  const toggleCheck = (index, checked) => {
    updateLearningData(data => {
      const next = readChecks(exercise.id, data);
      next[index] = checked;
      return { ...data, practice: { ...data.practice, [exercise.id]: next } };
    }, 'practice');
    const failed = hasLearningStorageError();
    setStorageError(failed);
    if (!failed) setCompleted(readChecks(exercise.id));
  };

  return (
    <section id="programming-practice" aria-label="本课上机练习" className={`mt-8 min-w-0 scroll-mt-24 rounded-xl border p-5 shadow-sm sm:p-6 ${palette.card}`}>
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className={`flex items-center gap-2 text-sm font-bold ${palette.accent}`}><Code2 size={18} aria-hidden="true" /> 本课上机练习</p>
          <h2 className="mt-2 text-2xl font-black">{exercise.title}</h2>
          <p className={`mt-2 text-sm ${palette.muted}`}>{exercise.focus}</p>
        </div>
        <button type="button" onClick={() => downloadExercise(exercise)} className={`flex min-h-11 items-center gap-2 rounded-lg border px-3 py-2 text-sm font-bold ${palette.button}`}>
          <Download size={16} aria-hidden="true" /> 下载题目单（.md）
        </button>
      </header>

      <p className="mt-5 leading-relaxed">{exercise.statement}</p>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div>
          <h3 className="font-bold">输入格式与范围</h3>
          <p className="mt-1 text-sm leading-relaxed">{exercise.input}</p>
        </div>
        <div>
          <h3 className="font-bold">输出格式</h3>
          <p className="mt-1 text-sm leading-relaxed">{exercise.output}</p>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {exercise.samples.map((sample, index) => (
          <div key={index} className={`min-w-0 rounded-lg border p-3 ${palette.border}`}>
            <h3 className="mb-2 text-sm font-bold">样例 {index + 1}</h3>
            <div className="grid min-w-0 gap-3 sm:grid-cols-2">
              <SampleBlock label="输入" value={sample.input} palette={palette} />
              <SampleBlock label="输出" value={sample.output} palette={palette} />
            </div>
          </div>
        ))}
      </div>

      <details className={`mt-4 rounded-lg border p-3 ${palette.hint}`}>
        <summary className={`cursor-pointer py-1 font-bold ${palette.hintTitle}`}>思路提示</summary>
        <p className="mt-2 text-sm leading-relaxed">{exercise.hint}</p>
      </details>

      <div className={`mt-4 rounded-lg p-4 ${palette.surface}`}>
        <h3 className="font-bold">验收与边界自测</h3>
        <p className="mt-2 text-sm leading-relaxed">{exercise.boundary}</p>
        <p className="mt-2 text-sm leading-relaxed">{submission}</p>
        <div className="mt-3 space-y-2">
          {checks.map((label, index) => (
            <label key={label} className="flex min-h-10 cursor-pointer items-center gap-3 text-sm">
              <input type="checkbox" checked={completed[index]} onChange={event => toggleCheck(index, event.target.checked)} className={`h-4 w-4 shrink-0 ${palette.checkbox}`} />
              {label}
            </label>
          ))}
        </div>
        <p className={`mt-2 text-xs ${palette.muted}`} aria-live="polite">
          自查 {completed.filter(Boolean).length}/{checks.length} · {storageError ? '当前浏览器无法保存记录。' : '自查记录保存在当前浏览器。'}
        </p>
      </div>

      <details className={`mt-4 min-w-0 rounded-lg border p-3 ${palette.border}`}>
        <summary className="cursor-pointer py-1 font-bold">Python 3 参考代码</summary>
        <div className="mt-2">
          <HighlightedCode code={exercise.referenceCode} language="python" />
        </div>
      </details>
    </section>
  );
}

export default function PythonProgrammingPractice({ lessonId, theme = 'light' }) {
  const exercise = getPythonProgrammingExercise(lessonId);
  const palette = theme === 'dark' ? palettes.dark : palettes.light;
  return exercise ? <PracticeCard key={exercise.id} exercise={exercise} palette={palette} /> : null;
}
