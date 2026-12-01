import React, { useRef } from 'react';

const MIN_ROWS = 8;
const MAX_ROWS = 18;

/** 带行号的 textarea：行号列与文本同字号 / 行高，跟着文本一起滚动；出错的行号标红。 */
export default function CodeEditor({ value, onChange, errorLine = null, onRun, label = "MicroPython 代码（可以直接修改）" }) {
  const gutterRef = useRef(null);
  const count = value.split('\n').length;
  const rows = Math.min(MAX_ROWS, Math.max(MIN_ROWS, count + 1));
  return (
    <div className="sim-editor" style={{ '--sim-rows': rows }}>
      <div className="sim-gutter" ref={gutterRef} aria-hidden="true">
        {Array.from({ length: count }, (_, index) => (
          <span key={index} className={index + 1 === errorLine ? 'is-error' : undefined}>{index + 1}</span>
        ))}
      </div>
      <textarea
        className="sim-code"
        data-testid="sim-code"
        aria-label={label}
        value={value}
        wrap="off"
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        autoComplete="off"
        onChange={(event) => onChange(event.target.value)}
        onScroll={(event) => { if (gutterRef.current) gutterRef.current.scrollTop = event.currentTarget.scrollTop; }}
        onKeyDown={(event) => {
          if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') { event.preventDefault(); onRun(); }
        }}
      />
    </div>
  );
}
