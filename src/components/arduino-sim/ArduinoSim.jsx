import React, { useEffect, useRef, useState } from 'react';
import defaultCodes from 'virtual:arduino-sim-code';
import CodeEditor from '../sim/CodeEditor';
import { HoldButton, Slider } from '../sim/SimControls';
import useBuzzerAudio from '../sim/useBuzzerAudio';
import ArduinoScene from './ArduinoScene';
import { arduinoLessons, connections, initialInputs, pinBrightness, pinLabel } from './simConfig';
import useArduinoRunner from './useArduinoRunner';
import '../sim/Esp32Sim.css';
import './ArduinoSim.css';

const STATUS = { ready: '等待运行', running: '运行中', stopped: '已停止', error: '程序出错' };
const sliders = {
  knob: { label: '旋钮', min: 0, max: 1023, unit: '' },
  light: { label: '光照', min: 0, max: 1023, unit: '（左暗 → 右亮）' },
  sonar: { label: '距离', min: 2, max: 400, unit: ' cm' },
};

function Controls({ modules, inputs, setInput, sound, setSound }) {
  const setPressed = (pressed) => setInput('button', pressed);
  return (
    <div className="sim-controls">
      {modules.map(({ kind, pin }) => {
        if (kind === 'button') return (
          <HoldButton
            key={kind} testId="arduino-button" pressed={inputs.button} set={setPressed}
            idleText="按住按键模块" activeText="按键已按下"
            handlers={{
              onPointerDown(event) {
                if (event.button !== 0) return;
                event.currentTarget.setPointerCapture(event.pointerId);
                setPressed(true);
              },
              onPointerUp: () => setPressed(false),
              onPointerCancel: () => setPressed(false),
              onLostPointerCapture: () => setPressed(false),
            }}
          />
        );
        if (kind === 'buzzer') return (
          <label key={kind} className="sim-sound">
            <input type="checkbox" checked={sound} onChange={(event) => setSound(event.target.checked)} />
            <span>蜂鸣器声音（默认静音）</span>
          </label>
        );
        const config = sliders[kind];
        if (!config) return null;
        const name = kind === 'sonar' ? 'distance' : kind;
        return (
          <Slider key={kind} testId={`arduino-${name}`}
            {...config} label={`${config.label}${pin === undefined ? '' : `（${pinLabel(pin)}）`}`}
            value={inputs[name]} onChange={(value) => setInput(name, value)}
          />
        );
      })}
    </div>
  );
}

function LedReadout({ pin, label, snapshot }) {
  const brightness = pinBrightness(snapshot, pin);
  return (
    <div>
      <dt>{label}（{pinLabel(pin)}）</dt>
      <dd data-testid={`arduino-pin-${pin}`} data-duty={brightness}>
        {brightness === 0 ? '灭' : brightness === 255 ? '亮' : `亮度 ${Math.round(brightness / 255 * 100)}%`}
      </dd>
    </div>
  );
}

function Readouts({ snapshot, modules }) {
  return (
    <dl className="sim-readouts" aria-label="当前状态">
      <LedReadout pin={13} label="板载 L 灯" snapshot={snapshot} />
      {modules.flatMap(({ kind, pin, pins, label }) => {
        if (kind === 'traffic') return pins.map((output, index) => (
          <LedReadout key={output} pin={output} label={`${label} ${['红', '黄', '绿'][index]}`} snapshot={snapshot} />
        ));
        const analog = snapshot.adc[pin];
        const digital = snapshot.digital[pin];
        const angle = snapshot.servos[pin];
        const frequency = snapshot.buzzers[pin];
        const value = {
          button: digital === undefined ? '待读取' : digital === 0 ? 'LOW（0）' : 'HIGH（1）',
          knob: analog ?? '待读取',
          light: analog ?? '待读取',
          servo: angle == null ? '待连接' : `${angle}°`,
          buzzer: frequency ? `${frequency} Hz` : '安静',
        }[kind];
        return value === undefined ? [] : (
          <div key={kind}><dt>{label}（{pinLabel(pin)}）</dt><dd data-testid={`arduino-read-${kind}`}>{value}</dd></div>
        );
      })}
    </dl>
  );
}

function WiringNotes({ lesson }) {
  return (
    <details className="arduino-wiring">
      <summary>模块接线与课件来源</summary>
      {lesson.modules.length > 0 && (
        <ul>
          {lesson.modules.map((module) => (
            <li key={module.label}>
              <strong>{module.label}</strong>{' '}
              {connections(module).map(({ label, pin, role }) => (
                `${label} → ${label === 'GND' && module.anyGround ? '任意 G' : `${pinLabel(pin)} ${role}`}`
              )).join('，')}
            </li>
          ))}
        </ul>
      )}
      <p className="wd-source">{lesson.file.replace('.html', '')} · {lesson.source}</p>
    </details>
  );
}

export default function ArduinoSim({ lessonId, active }) {
  const lesson = arduinoLessons[lessonId];
  const defaultCode = defaultCodes[lessonId];
  const [code, setCode] = useState(defaultCode);
  const [inputs, setInputs] = useState(initialInputs);
  const [sound, setSound] = useState(false);
  const runner = useArduinoRunner(active);
  const serialRef = useRef(null);
  const { snapshot, serial, error, status } = runner;

  useEffect(() => {
    if (serialRef.current) serialRef.current.scrollTop = serialRef.current.scrollHeight;
  }, [serial]);

  const buzzer = lesson.modules.find((module) => module.kind === 'buzzer');
  const frequency = snapshot.buzzers[buzzer?.pin] ?? 0;
  useBuzzerAudio({ on: Boolean(frequency), freq: frequency }, sound && active && status === 'running');

  function setInput(name, value) {
    setInputs((previous) => ({ ...previous, [name]: value }));
    runner.setInput(name, value);
  }

  function run() {
    runner.run(code, lesson.modules, inputs);
  }

  function restore() {
    runner.reset();
    setCode(defaultCode);
  }

  const running = status === 'running';
  const display = running ? snapshot : { ...snapshot, buzzers: {} };
  return (
    <div className="sim arduino-sim" data-testid="arduino-sim" data-status={status}>
      {lesson.exercise && <p className="sim-intro">{lesson.exercise}</p>}
      <div className="sim-grid">
        <div className="sim-col">
          <h3>UNO 与模块</h3>
          <ArduinoScene lesson={lesson} snapshot={display} inputs={inputs} />
          <Controls modules={lesson.modules} inputs={inputs} setInput={setInput} sound={sound} setSound={setSound} />
          <Readouts snapshot={display} modules={lesson.modules} />
          <WiringNotes lesson={lesson} />
        </div>
        <div className="sim-col">
          <h3>Arduino 程序</h3>
          <div className="sim-actions">
            <button type="button" className="sim-btn sim-btn--primary" onClick={run}>{running ? '重新运行' : '运行'}</button>
            <button type="button" className="sim-btn" onClick={runner.stop} disabled={!running}>停止</button>
            <button type="button" className="sim-btn" onClick={restore} disabled={code === defaultCode}>恢复课件代码</button>
          </div>
          <p className="sim-status" role="status">{STATUS[status]}</p>
          <CodeEditor value={code} label="Arduino 代码（可以直接修改）" errorLine={error?.line} onChange={setCode} onRun={run} />
          {error && (
            <div className="sim-error arduino-error" role="alert" data-testid="arduino-error" data-line={error.line ?? ''}>
              {error.message}
            </div>
          )}
        </div>
      </div>
      <div className="sim-serial-wrap">
        <div className="sim-serial-head">
          <h3>串口监视器{snapshot.baud ? ` · ${snapshot.baud} baud` : ''}</h3>
          <button type="button" className="sim-btn sim-btn--small" onClick={runner.clearSerial} disabled={!serial}>清空</button>
        </div>
        <pre ref={serialRef} className="sim-serial" role="log" aria-label="串口输出" tabIndex={0}>{serial || '等待程序向串口输出…'}</pre>
      </div>
    </div>
  );
}
