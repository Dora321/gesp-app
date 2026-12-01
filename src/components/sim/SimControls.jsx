import React from 'react';

const holdKeys = (set) => ({
  onKeyDown: (event) => { if ((event.key === ' ' || event.key === 'Enter') && !event.repeat) { event.preventDefault(); set(true); } },
  onKeyUp: (event) => { if (event.key === ' ' || event.key === 'Enter') set(false); },
  onBlur: () => set(false),
});

/** 按住才算按下的大按钮（BOOT 键 / 按钮模块 / 用手捂）：触屏用指针事件，键盘用空格 / 回车。 */
export function HoldButton({ testId, className = '', pressed, handlers, set, idleText, activeText }) {
  return (
    <button
      type="button"
      className={`sim-boot${pressed ? ' is-down' : ''} ${className}`}
      data-testid={testId}
      aria-pressed={pressed}
      {...handlers}
      {...holdKeys(set)}
    >{pressed ? activeText : idleText}</button>
  );
}

export function Slider({ testId, label, min, max, value, onChange, unit }) {
  return (
    <label className="sim-light">
      <span>{label}：{Math.round(value)}{unit}</span>
      <input type="range" min={min} max={max} value={Math.round(value)} data-testid={testId} onChange={(event) => onChange(Number(event.target.value))} />
    </label>
  );
}

/** 页面给学生的“手”：由这一课的 controls 决定显示哪些。 */
export default function SimControls({ controls, inputs, setInput, handlers, setters, warm, sound }) {
  return (
    <div className="sim-controls">
      {controls.boot && (
        <HoldButton testId="sim-boot" pressed={inputs.boot} handlers={handlers.boot} set={setters.boot} idleText="按住这里 = 按下 BOOT 键" activeText="按住中…（引脚读到 0）" />
      )}
      {controls.button && (
        <HoldButton testId="sim-button" pressed={inputs.button} handlers={handlers.button} set={setters.button} idleText="按住这里 = 按下按钮模块" activeText="按住中…（引脚读到 0）" />
      )}
      {controls.light && (
        <Slider testId="sim-light" label="光线强弱" min={0} max={100} value={inputs.light} unit="%（左暗 → 右亮）" onChange={(value) => setInput('light', value)} />
      )}
      {controls.climate && (
        <>
          <Slider
            testId="sim-temp"
            label="环境温度"
            min={0}
            max={50}
            value={warm.ambient}
            unit={Math.round(inputs.temp) === Math.round(warm.ambient) ? ' ℃' : ` ℃（传感器现在 ${Math.round(inputs.temp)} ℃）`}
            onChange={warm.setAmbient}
          />
          <Slider testId="sim-humidity" label="环境湿度" min={20} max={90} value={inputs.humidity} unit=" %" onChange={(value) => setInput('humidity', value)} />
          <HoldButton testId="sim-warm" className="sim-warm" pressed={warm.holding} handlers={warm.handlers} set={warm.setHolding} idleText="按住这里 = 用手捂住传感器（升温）" activeText="捂着呢…温度在升" />
        </>
      )}
      {controls.sound && (
        <label className="sim-sound">
          <input type="checkbox" data-testid="sim-sound" checked={sound.enabled} onChange={(event) => sound.setEnabled(event.target.checked)} />
          <span>蜂鸣器声音：{sound.enabled ? '开（很小声）' : '关（默认静音）'}</span>
        </label>
      )}
    </div>
  );
}
