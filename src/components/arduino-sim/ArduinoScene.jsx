import React from 'react';
import { connections, pinBrightness, pinLabel } from './simConfig';

const DIGITAL = Array.from({ length: 14 }, (_, index) => 13 - index);
const ANALOG = [14, 15, 16, 17, 18, 19];
const labels = ['G', 'V', 'S'];
const colors = ['#fa4449', '#ffd04b', '#31e396'];
const layouts = { 1: [230], 2: [127, 333], 3: [83, 230, 377] };
const terminalY = { G: 120, V: 139, S: 158 };

const pinX = (pin) => 58 + (pin < 14 ? 13 - pin : pin + 0.35) * 18.75;

function Bulb({ x, y, radius = 9, color, duty }) {
  return (
    <>
      <circle cx={x} cy={y} r={radius + 3} fill={color} opacity={duty / 255 * 0.28} />
      <circle cx={x} cy={y} r={radius} fill="#121d25" stroke="#718791" strokeWidth="1.5" />
      <circle cx={x} cy={y} r={radius - 1} fill={color} opacity={duty / 255} />
    </>
  );
}

function UnoBoard({ expansion, duty }) {
  return (
    <g>
      <rect x="21" y="11" width="418" height={expansion ? 174 : 148} rx="16" fill="#116575" stroke="#103d4a" strokeWidth="3" />
      <rect x="16" y="37" width="62" height="42" rx="5" fill="#bac8d0" stroke="#384654" strokeWidth="2" />
      <rect x="19" y="45" width="22" height="25" rx="3" fill="#394d59" />
      <rect x="91" y="39" width="27" height="26" rx="4" fill="#2a4557" stroke="#9ac0c9" />
      <rect x="157" y="39" width="77" height="28" rx="3" fill="#182a37" />
      {[0, 1, 2, 3, 4, 5, 6].map((index) => <path key={index} d={`M${163 + index * 10} 34v5m0 28v5`} stroke="#c9d7da" strokeWidth="3" />)}
      <text x="251" y="59" fill="#fff" className="arduino-board-name">Arduino UNO</text>
      <Bulb x={376} y={51} radius={7} color="#ffdf61" duty={duty} />
      <text x="388" y="55" fill="#fff" className="arduino-small">L</text>
      {expansion && <>
        <rect x="31" y="84" width="398" height="93" rx="7" fill="#173637" stroke="#80afa8" />
        {labels.map((role) => <text key={role} x="42" y={terminalY[role] + 4} className="arduino-small" fill="#fff" textAnchor="middle">{role}</text>)}
        {[...DIGITAL, ...ANALOG].map((pin) => (
          <g key={pin} transform={`translate(${pinX(pin)},0)`}>
            <text y="103" textAnchor="middle" fill="#fff" className="arduino-small">{pin < 14 ? pin : pinLabel(pin)}</text>
            <rect x="-6" y="112" width="12" height="54" rx="3" fill="#101e23" />
            {labels.map((role) => <circle key={role} cy={terminalY[role]} r="2.6" fill="#c6a872" />)}
          </g>
        ))}
      </>}
      {!expansion && <>
        <rect x="101" y="108" width="282" height="20" rx="4" fill="#183541" />
        {DIGITAL.map((pin, index) => <g key={pin}><circle cx={110 + index * 20} cy="118" r="3" fill="#d2b57f" /><text x={110 + index * 20} y="145" textAnchor="middle" className="arduino-small" fill="#fff">{pin}</text></g>)}
      </>}
    </g>
  );
}

function DeviceGraphic({ module, snapshot, inputs }) {
  const { kind, pin } = module;
  const value = (key) => snapshot[key][pin];
  switch (kind) {
    case 'traffic': return module.pins.map((output, index) => (
      <Bulb key={output} x={index * 36 - 36} y={0} color={colors[index]} duty={pinBrightness(snapshot, output)} />
    ));
    case 'knob': return <>
      <circle r="22" fill="#1d2935" stroke="#8fa9b4" strokeWidth="3" />
      <path d="M0 -5V-16" transform={`rotate(${inputs.knob / 1023 * 270 - 135})`} stroke="#fff" strokeWidth="3" strokeLinecap="round" />
    </>;
    case 'light': return <>
      <circle r="19" fill="#dfac58" stroke="#354358" strokeWidth="2" />
      <path d="M-13 -7h23v7h-20v7h23" stroke="#492d13" strokeWidth="3" fill="none" />
    </>;
    case 'button': return <>
      <rect x="-23" y="-18" width="46" height="36" rx="6" fill="#60717e" />
      <circle r="13" fill={inputs.button ? '#ffa654' : '#273440'} stroke="#0b1720" strokeWidth="2" />
    </>;
    case 'buzzer': return <>
      <circle r="20" fill="#222c35" stroke="#99a5a9" strokeWidth="2" />
      <circle r="5" fill="#e1d7c1" />
      {Boolean(value('buzzers')) && <path d="M25 -11q10 11 0 22m9 -27q14 16 0 32" fill="none" stroke="#5ff3d7" strokeWidth="3" />}
    </>;
    case 'servo': return <>
      <rect x="-24" y="-22" width="48" height="44" rx="6" fill="#2a5c99" stroke="#82c8ed" />
      <path d="M0 0h28" transform={`rotate(${-(value('servos') ?? 0)})`} stroke="#f2e6d2" strokeWidth="8" strokeLinecap="round" />
      <circle r="5" fill="#415369" stroke="#dfebef" />
    </>;
    case 'sonar': return [-25, 25].map((x) => (
      <g key={x}><circle cx={x} r="19" fill="#b9c8ce" stroke="#465763" strokeWidth="2" /><circle cx={x} r="12" fill="#475a66" stroke="#7b929c" strokeWidth="3" /></g>
    ));
    default: return null;
  }
}

function moduleLayout(modules) {
  let lane = 0;
  return modules.map((module, index) => {
    const x = layouts[modules.length][index];
    const wires = connections(module).map((wire, position, all) => ({
      ...wire, x: x + (position - (all.length - 1) / 2) * 29, laneY: 191 + (++lane * 4.7),
    }));
    return { module, x, wires };
  });
}

export default function ArduinoScene({ lesson, snapshot, inputs }) {
  const modules = moduleLayout(lesson.modules);
  const duty = pinBrightness(snapshot, 13);
  return (
    <div className="sim-scene">
      <svg className="sim-svg arduino-svg" viewBox={`0 0 460 ${modules.length ? 372 : 176}`} role="img" aria-label={modules.length ? 'Arduino UNO、G V S 传感器扩展板与模块接线图' : 'Arduino UNO 板载 L 灯'}>
        <UnoBoard expansion={Boolean(modules.length)} duty={duty} />
        {modules.map(({ module, x, wires }) => (
          <g key={x}>
            {wires.map((wire) => {
              const start = pinX(wire.pin);
              const jog = start + (wire.role === 'G' ? -6.5 : wire.role === 'V' ? 6.5 : 0);
              return <path key={wire.label} className={`arduino-wire arduino-wire--${wire.role}`} d={`M${start} ${terminalY[wire.role]}L${jog} ${terminalY[wire.role] + 5}V${wire.laneY}H${wire.x}V268`} />;
            })}
            <rect x={x - 66} y="263" width="132" height="99" rx="9" fill="#214f4c" stroke="#133b37" strokeWidth="2" />
            {wires.map((wire) => (
              <g key={wire.label}>
                <circle cx={wire.x} cy="267" r="3" fill="#dbc490" />
                <text x={wire.x} y="282" textAnchor="middle" className="arduino-small" fill="#fff">{wire.label}</text>
              </g>
            ))}
            <g transform={`translate(${x},313)`}><DeviceGraphic module={module} snapshot={snapshot} inputs={inputs} /></g>
            <text x={x} y="352" textAnchor="middle" fill="#fff" className="arduino-small">{module.label}</text>
          </g>
        ))}
      </svg>
    </div>
  );
}
