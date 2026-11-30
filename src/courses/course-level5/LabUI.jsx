import { useEffect, useState } from 'react';

export const buttonClass = 'min-h-10 rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50';
export const activeButtonClass = 'border-blue-700 bg-blue-700 text-white hover:bg-blue-800';
export const fieldClass = 'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-800';

export function LabPage({ experiments, showCode = false, label = '选择实验' }) {
  const [selected, setSelected] = useState(0);
  const Experiment = experiments[selected][1];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
        {experiments.map(([name], index) => (
          <button key={name} type="button" aria-pressed={index === selected}
            onClick={() => setSelected(index)}
            className={`${buttonClass} ${index === selected ? activeButtonClass : 'bg-white'}`}>
            {name}
          </button>
        ))}
      </div>
      <Experiment key={selected} showCode={showCode} />
    </div>
  );
}

export function LabPanel({ title, description, children }) {
  return (
    <section className="min-w-0 space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:p-6">
      <div>
        <h3 className="text-lg font-bold text-slate-900">{title}</h3>
        <p className="mt-1 text-sm leading-relaxed text-slate-600">{description}</p>
      </div>
      {children}
    </section>
  );
}

export function InputField({ label, integer = false, ...props }) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      <span className="mb-1 block">{label}</span>
      <input className={fieldClass} type={integer ? 'number' : 'text'} {...props} />
    </label>
  );
}

export function SelectField({ label, value, onChange, options }) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      <span className="mb-1 block">{label}</span>
      <select className={fieldClass} value={value} onChange={onChange}>
        {options.map(([id, text]) => <option key={id} value={id}>{text}</option>)}
      </select>
    </label>
  );
}

export function InputHint({ children }) {
  return <p role="status" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{children}</p>;
}

export function TracePlayer({ steps, showCode, resetKey, children }) {
  const [cursor, setCursor] = useState({ resetKey, index: 0, playing: false });
  const current = cursor.resetKey === resetKey ? cursor : { resetKey, index: 0, playing: false };
  if (current !== cursor) setCursor(current);

  const { index, playing } = current;
  const finalIndex = steps.length - 1;
  const atEnd = index === finalIndex;
  const step = steps[index];

  useEffect(() => {
    if (!playing || atEnd) return undefined;
    const timer = setTimeout(() => {
      setCursor({ resetKey, index: index + 1, playing: index + 1 < finalIndex });
    }, 650);
    return () => clearTimeout(timer);
  }, [index, playing, atEnd, resetKey, finalIndex]);

  function goTo(next) {
    setCursor({ resetKey, index: next, playing: false });
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2 print:hidden">
        <button type="button" className={buttonClass} disabled={index === 0} onClick={() => goTo(index - 1)}>上一步</button>
        <button type="button" className={buttonClass} disabled={atEnd} onClick={() => goTo(index + 1)}>下一步</button>
        <button type="button" className={buttonClass} disabled={atEnd} onClick={() => setCursor({ ...current, playing: !playing })}>
          {playing && !atEnd ? '暂停' : '自动播放'}
        </button>
        <button type="button" className={buttonClass} onClick={() => goTo(0)}>重置</button>
        <span className="text-sm tabular-nums text-slate-600">步骤 {index} / {finalIndex}</span>
      </div>
      <div className="space-y-3" aria-live={playing && !atEnd ? 'off' : 'polite'}>
        {showCode && step.line && (
          <div className="rounded-lg bg-slate-900 p-3 text-white">
            <div className="mb-1 text-xs text-slate-300">当前 C++ 语句</div>
            <pre className="overflow-x-auto text-sm text-emerald-200"><code>{step.line}</code></pre>
          </div>
        )}
        <p className="rounded-lg bg-blue-50 p-3 text-sm leading-relaxed text-blue-950">{step.message}</p>
        {children(step)}
      </div>
    </div>
  );
}

export function ValueCells({ label, values, active = [], source = [], muted = [] }) {
  return (
    <div className="space-y-1">
      <p className="text-sm font-medium text-slate-700">{label}</p>
      <div className="flex flex-wrap gap-1.5">
        {values.map((value, index) => (
          <span key={index} className={`min-w-9 rounded border px-2 py-1 text-center font-mono text-sm ${
            active.includes(index) ? 'border-blue-700 bg-blue-700 text-white' :
              source.includes(index) ? 'border-amber-400 bg-amber-100 text-amber-950' :
                muted.includes(index) ? 'border-slate-200 bg-slate-100 text-slate-500' : 'border-slate-200 bg-white text-slate-800'
          }`}>{value}</span>
        ))}
        {values.length === 0 && <span className="text-sm text-slate-500">空</span>}
      </div>
    </div>
  );
}
