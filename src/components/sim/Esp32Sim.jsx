import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { simDefaultCode } from 'virtual:esp32-sim-code';
import CodeEditor from './CodeEditor';
import SimScene from './SimScene';
import useSimRunner from './useSimRunner';
import { buildScene } from './sceneLayout';
import { getSimLesson } from './simConfig';
import '../hardware/WiringDiagram.css';
import './Esp32Sim.css';

const STATUS_TEXT = {
  idle: '还没运行',
  loading: '正在加载仿真器…（第一次会稍慢一点）',
  running: '运行中',
  finished: '程序已运行结束（引脚保持最后的状态）',
  stopped: '已停止',
  error: '出错了',
};

function describeBrightness(level) {
  if (level <= 0.005) return '灭';
  if (level >= 0.995) return '亮';
  return `亮度 ${Math.round(level * 100)}%`;
}

function Readouts({ lesson, snapshot, inputs }) {
  const led = snapshot.pins[2] ? snapshot.pins[2].brightness : 0;
  const wave = snapshot.pwm[2];
  const adc = snapshot.adc[34];
  return (
    <dl className="sim-readouts" aria-label="当前状态">
      <div><dt>板载 LED（GPIO2）</dt><dd data-testid="sim-read-led">{describeBrightness(led)}{wave ? `（PWM ${wave.freq} Hz，duty ${wave.duty}/1023）` : ''}</dd></div>
      {lesson.controls.boot && <div><dt>BOOT 键（GPIO0）</dt><dd data-testid="sim-read-boot">{inputs.boot ? '按下，引脚读到 0' : '松开，引脚读到 1'}</dd></div>}
      {lesson.controls.light && <div><dt>光敏模块（GPIO34）</dt><dd data-testid="sim-read-adc">光线 {inputs.light}%，代码最近读到 {adc === undefined ? '—' : adc}</dd></div>}
    </dl>
  );
}

function ErrorBox({ error }) {
  if (!error) return null;
  if (error.kind === 'unsupported') {
    return (
      <div className="sim-error" role="alert" data-testid="sim-error">
        <strong>这段代码里有仿真器暂时不支持的写法</strong>
        <ul>{error.messages.map((item) => <li key={`${item.line}-${item.message}`}>{item.message}</li>)}</ul>
      </div>
    );
  }
  if (error.kind === 'load') {
    return (
      <div className="sim-error" role="alert" data-testid="sim-error">
        <strong>仿真器没能启动</strong>
        <p>可能是网络不稳，或浏览器版本太旧（需要支持 Web Worker 和 WebAssembly）。刷新页面再试一次。</p>
        {error.message && <details><summary>技术细节</summary><pre>{error.message}</pre></details>}
      </div>
    );
  }
  return (
    <div className="sim-error" role="alert" data-testid="sim-error" data-line={error.line ?? ''}>
      <strong>{error.title}{error.line ? `（第 ${error.line} 行）` : ''}</strong>
      {error.hint && <p>{error.hint}</p>}
      <details><summary>查看原始报错（traceback）</summary><pre>{error.traceback}</pre></details>
    </div>
  );
}

/** “仿真试一试”：代码框 + 运行 / 停止 + 虚拟开发板 + 串口。active=false（面板收起）时自动停止仿真。 */
export default function Esp32Sim({ lessonId, active = true }) {
  const lesson = getSimLesson(lessonId);
  const defaultCode = simDefaultCode[lessonId] || '';
  const scene = useMemo(() => buildScene(lesson), [lesson]);
  const [code, setCode] = useState(defaultCode);
  const [inputs, setInputs] = useState({ boot: false, light: 70 });
  const { status, snapshot, error, serial, run, stop, clearSerial } = useSimRunner(inputs);
  const busy = status === 'loading' || status === 'running';

  useEffect(() => { if (!active) stop(); }, [active, stop]);

  const setBoot = useCallback((pressed) => setInputs((current) => (current.boot === pressed ? current : { ...current, boot: pressed })), []);
  const bootHandlers = useMemo(() => ({
    onPointerDown: (event) => {
      event.preventDefault();
      try { event.currentTarget.setPointerCapture(event.pointerId); } catch { /* 不支持 capture 的环境靠 leave / cancel 兜底 */ }
      setBoot(true);
    },
    onPointerUp: () => setBoot(false),
    onPointerCancel: () => setBoot(false),
    onLostPointerCapture: () => setBoot(false),
    onContextMenu: (event) => event.preventDefault(),
  }), [setBoot]);
  const keyHandlers = {
    onKeyDown: (event) => { if ((event.key === ' ' || event.key === 'Enter') && !event.repeat) { event.preventDefault(); setBoot(true); } },
    onKeyUp: (event) => { if (event.key === ' ' || event.key === 'Enter') setBoot(false); },
    onBlur: () => setBoot(false),
  };

  const display = { ...snapshot, inputs };
  const errorLine = error && error.line ? error.line : (error && error.kind === 'unsupported' ? error.messages[0].line : null);
  const startRun = () => run(code);

  return (
    <div className="sim" data-testid="esp32-sim" data-status={status}>
      <p className="sim-intro">{lesson.intro}</p>
      <div className="sim-grid">
        <div className="sim-col">
          <h2 className="sim-h">代码（可以直接改）</h2>
          <CodeEditor value={code} onChange={setCode} errorLine={errorLine} onRun={startRun} />
          <div className="sim-actions">
            <button type="button" className="sim-btn sim-btn--primary" data-testid="sim-run" onClick={startRun}>{busy ? '↻ 重新运行' : '▶ 启动仿真'}</button>
            <button type="button" className="sim-btn" data-testid="sim-stop" onClick={stop} disabled={!busy}>■ 停止</button>
            <button type="button" className="sim-btn" data-testid="sim-reset" onClick={() => setCode(defaultCode)} disabled={code === defaultCode}>↺ 重置为课件代码</button>
            {lesson.examples.map((example) => (
              <button key={example.label} type="button" className="sim-btn" onClick={() => setCode(example.code)}>{example.label}</button>
            ))}
          </div>
          <p className="sim-status" role="status" data-testid="sim-status">{STATUS_TEXT[status]}</p>
          <ErrorBox error={error} />
        </div>
        <div className="sim-col">
          <h2 className="sim-h">虚拟开发板</h2>
          <div className="sim-scene wd">
            <SimScene scene={scene} snapshot={display} bootHandlers={bootHandlers} />
          </div>
          <div className="sim-controls">
            {lesson.controls.boot && (
              <button
                type="button"
                className={`sim-boot${inputs.boot ? ' is-down' : ''}`}
                data-testid="sim-boot"
                aria-pressed={inputs.boot}
                {...bootHandlers}
                {...keyHandlers}
              >{inputs.boot ? '按住中…（引脚读到 0）' : '按住这里 = 按下 BOOT 键'}</button>
            )}
            {lesson.controls.light && (
              <label className="sim-light">
                <span>光线强弱：{inputs.light}%（左暗 → 右亮）</span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={inputs.light}
                  data-testid="sim-light"
                  onChange={(event) => setInputs((current) => ({ ...current, light: Number(event.target.value) }))}
                />
              </label>
            )}
          </div>
          <Readouts lesson={lesson} snapshot={snapshot} inputs={inputs} />
        </div>
      </div>
      <div className="sim-serial-wrap">
        <div className="sim-serial-head">
          <h2 className="sim-h">串口（print 的输出）</h2>
          <button type="button" className="sim-btn sim-btn--small" onClick={clearSerial} disabled={!serial}>清空</button>
        </div>
        <pre className="sim-serial" role="log" aria-label="串口输出" data-testid="sim-serial" tabIndex={0}>{serial || '（程序里 print() 的内容会显示在这里）'}</pre>
      </div>
      <p className="sim-note">这是浏览器里的简化仿真：假定接线都正确，只模拟本课用到的 Pin / ADC / PWM；真板子上的结果以实物为准。</p>
    </div>
  );
}
