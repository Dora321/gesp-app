import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { simCoursewarePages, simDefaultCode } from 'virtual:esp32-sim-code';
import CodeEditor from './CodeEditor';
import SimScene from './SimScene';
import SimControls from './SimControls';
import SimReadouts from './SimReadouts';
import { OledScreen, StripView } from './SimDisplays';
import useSimRunner from './useSimRunner';
import useBuzzerAudio from './useBuzzerAudio';
import { PASSIVE_BUZZER_CLICK_HINT } from './simDevices';
import useClimate, { stepTemperature } from './useClimate';
import { boardConfigFor, buildScene } from './sceneLayout';
import { decodePixels, litCount, pixelsToPath } from './simOled';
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
        <p>可能是浏览器版本太旧（需要支持 Web Worker 和 WebAssembly），或者页面没加载完整。刷新页面再试一次。</p>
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

/** 按住才算按下的指针事件：鼠标 / 触屏 / 笔都行，手指滑出去也算松开。 */
const holdHandlers = (set) => ({
  onPointerDown: (event) => {
    event.preventDefault();
    try { event.currentTarget.setPointerCapture(event.pointerId); } catch { /* 不支持 capture 的环境靠 cancel 兜底 */ }
    set(true);
  },
  onPointerUp: () => set(false),
  onPointerCancel: () => set(false),
  onLostPointerCapture: () => set(false),
  onContextMenu: (event) => event.preventDefault(),
});

const INITIAL_INPUTS = { boot: false, button: false, light: 70, temp: 26, humidity: 60 };

/** “仿真试一试”：代码框 + 运行 / 停止 + 虚拟开发板 + 串口。active=false（面板收起）时自动停止仿真。 */
export default function Esp32Sim({ lessonId, active = true }) {
  const lesson = getSimLesson(lessonId);
  const defaultCode = simDefaultCode[lessonId] || '';
  const pages = simCoursewarePages[lessonId] || {};
  const scene = useMemo(() => buildScene(lesson), [lesson]);
  const boardConfig = useMemo(() => boardConfigFor(lesson.wiring), [lesson]);
  const [code, setCode] = useState(defaultCode);
  const [inputs, setInputs] = useState(INITIAL_INPUTS);
  const [ambient, setAmbient] = useState(INITIAL_INPUTS.temp);
  const [warming, setWarming] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const { status, snapshot, error, serial, run, stop, clearSerial } = useSimRunner(inputs, boardConfig);
  const busy = status === 'loading' || status === 'running';

  useEffect(() => { if (!active) stop(); }, [active, stop]);

  const setInput = useCallback((name, value) => setInputs((current) => (current[name] === value ? current : { ...current, [name]: value })), []);
  const setters = useMemo(() => ({
    boot: (pressed) => setInput('boot', pressed),
    button: (pressed) => setInput('button', pressed),
  }), [setInput]);
  const handlers = useMemo(() => ({ boot: holdHandlers(setters.boot), button: holdHandlers(setters.button) }), [setters]);

  const setTemp = useCallback((value) => setInput('temp', value), [setInput]);
  const warm = {
    ambient,
    holding: warming,
    setHolding: setWarming,
    handlers: useMemo(() => holdHandlers(setWarming), []),
    setAmbient: (value) => { setAmbient(value); setTemp(value); },
  };
  const advanceTemp = useCallback((dt) => setInputs((current) => {
    const next = stepTemperature({ temp: current.temp, ambient, holding: warming, dt });
    return next === current.temp ? current : { ...current, temp: next };
  }), [ambient, warming]);
  useClimate(Boolean(lesson.controls.climate) && (warming || inputs.temp > ambient), advanceTemp);

  const display = { ...snapshot, inputs };
  const oledView = useMemo(() => {
    const raw = snapshot.oled;
    const pixels = decodePixels(raw);
    return { sig: raw ? raw.sig : '', on: Boolean(raw && raw.on), lit: litCount(pixels), path: pixelsToPath(pixels) };
  }, [snapshot.oled && snapshot.oled.sig, snapshot.oled && snapshot.oled.on, snapshot.oled && snapshot.oled.inverted, snapshot.oled && snapshot.oled.entireOn]); // eslint-disable-line react-hooks/exhaustive-deps
  const buzzer = Object.values(snapshot.buzzers).find((entry) => entry.on) || null;
  useBuzzerAudio(status === 'running' ? buzzer : null, soundOn);
  const buzzerClicked = !buzzer && Object.values(snapshot.buzzers).some((entry) => entry.clicks > 0);

  const errorLine = error && error.line ? error.line : (error && error.kind === 'unsupported' ? error.messages[0].line : null);
  const startRun = () => run(code);
  const stripModule = scene.modules.find((module) => module.role === 'strip');
  const pageButtons = Object.keys(pages).map(Number).filter((page) => pages[page] !== defaultCode);

  return (
    <div className={`sim${scene.hasOled ? ' sim--oled' : ''}`} data-testid="esp32-sim" data-status={status}>
      <p className="sim-intro">{lesson.intro}</p>
      <div className="sim-grid">
        <div className="sim-col">
          <h2 className="sim-h">代码（可以直接改）</h2>
          <CodeEditor value={code} onChange={setCode} errorLine={errorLine} onRun={startRun} />
          <div className="sim-actions">
            <button type="button" className="sim-btn sim-btn--primary" data-testid="sim-run" onClick={startRun}>{busy ? '↻ 重新运行' : '▶ 启动仿真'}</button>
            <button type="button" className="sim-btn" data-testid="sim-stop" onClick={stop} disabled={!busy}>■ 停止</button>
            <button type="button" className="sim-btn" data-testid="sim-reset" onClick={() => setCode(defaultCode)} disabled={code === defaultCode}>↺ 重置为课件代码</button>
          </div>
          {(pageButtons.length > 0 || lesson.examples.length > 0) && (
            <div className="sim-actions sim-actions--pages" role="group" aria-label="换一段代码">
              {pageButtons.map((page) => (
                <button key={page} type="button" className="sim-btn sim-btn--small" data-testid={`sim-page-${page}`} onClick={() => setCode(pages[page])}>{lesson.pageLabels[page] || `载入课件第 ${page} 页代码`}</button>
              ))}
              {lesson.examples.map((example) => (
                <button key={example.label} type="button" className="sim-btn sim-btn--small" onClick={() => setCode(example.code)}>{example.label}</button>
              ))}
            </div>
          )}
          <p className="sim-status" role="status" data-testid="sim-status">{STATUS_TEXT[status]}</p>
          <ErrorBox error={error} />
          {buzzerClicked && <p className="sim-hint" role="status" data-testid="sim-buzzer-hint">{PASSIVE_BUZZER_CLICK_HINT}</p>}
        </div>
        <div className="sim-col">
          <h2 className="sim-h">虚拟开发板</h2>
          <div className="sim-scene wd">
            <SimScene scene={scene} snapshot={display} handlers={handlers} oledView={oledView} />
          </div>
          {scene.hasOled && <OledScreen view={oledView} />}
          {stripModule && <StripView strip={snapshot.strips[stripModule.signalPin]} pin={stripModule.signalPin} />}
          <SimControls controls={lesson.controls} inputs={inputs} setInput={setInput} handlers={handlers} setters={setters} warm={warm} sound={{ enabled: soundOn, setEnabled: setSoundOn }} />
          <SimReadouts lesson={lesson} scene={scene} snapshot={snapshot} inputs={inputs} oledView={oledView} />
        </div>
      </div>
      <div className="sim-serial-wrap">
        <div className="sim-serial-head">
          <h2 className="sim-h">串口（print 的输出）</h2>
          <button type="button" className="sim-btn sim-btn--small" onClick={clearSerial} disabled={!serial}>清空</button>
        </div>
        <pre className="sim-serial" role="log" aria-label="串口输出" data-testid="sim-serial" tabIndex={0}>{serial || '（程序里 print() 的内容会显示在这里）'}</pre>
      </div>
      <p className="sim-note">这是浏览器里的简化仿真：假定接线都正确，只模拟课件用到的 Pin / ADC / PWM / I2C（OLED）/ DHT11 / NeoPixel / Timer；真板子上的结果以实物为准。</p>
    </div>
  );
}
