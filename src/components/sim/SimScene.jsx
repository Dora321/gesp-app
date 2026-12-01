import React, { useId } from 'react';
import ModuleArt, { Glow } from './SimModules';

// 我们自己画的 ESP32 开发板（模块在 SimModules.jsx），不使用任何第三方素材。
const ONBOARD_LED = '#4db3ff';

function BootKey({ cx, cy, pressed, handlers }) {
  return (
    <g className="sim-boot-key" {...handlers} style={{ cursor: 'pointer', touchAction: 'none' }}>
      <rect x={cx - 17} y={cy - 17} width="34" height="34" rx="5" fill="#2b2f3a" stroke="#0f1218" strokeWidth="1.5" />
      <circle cx={cx} cy={cy + (pressed ? 1.5 : 0)} r="11" fill={pressed ? '#9aa1ad' : '#dfe3ea'} stroke="#6b7280" strokeWidth="1.5" />
      <circle cx={cx} cy={cy + (pressed ? 1.5 : 0)} r="4" fill={pressed ? '#6b7280' : '#aab0bb'} />
    </g>
  );
}

function BoardArt({ board, snapshot, bootHandlers, wired, fid }) {
  const { x, y, w, h } = board;
  const ledX = x + w * (wired ? 0.2 : 0.24);
  const bootX = x + w * (wired ? 0.2 : 0.24);
  const ledY = y + h - (wired ? 90 : 116);
  const bootY = y + h - (wired ? 46 : 54);
  const bootPressed = Boolean(snapshot.inputs.boot);
  const led = snapshot.pins[2] ? snapshot.pins[2].brightness : 0;
  return (
    <g data-part="esp32">
      <rect x={x} y={y} width={w} height={h} rx="10" fill="#1d3b5c" stroke="#0e2036" strokeWidth="2.5" />
      <text x={x + w / 2} y={y + 20} textAnchor="middle" className="sim-svg-title">ESP32 开发板</text>
      <rect x={x + w * 0.14} y={y + 34} width={w * 0.5} height="50" rx="3" fill="#c5cbd6" stroke="#8b93a3" strokeWidth="1.5" />
      <text x={x + w * 0.39} y={y + 63} textAnchor="middle" className="sim-svg-dark">ESP32</text>
      <polyline points={`${x + w * 0.14},${y + 92} ${x + w * 0.26},${y + 100} ${x + w * 0.38},${y + 92} ${x + w * 0.5},${y + 100} ${x + w * 0.64},${y + 92}`} fill="none" stroke="#9fb3c8" strokeWidth="2" />
      <g data-testid="sim-led-onboard" data-brightness={led.toFixed(2)}>
        <circle cx={ledX} cy={ledY} r="8" fill="#12263d" stroke="#8fb6e8" strokeWidth="1.5" />
        <Glow cx={ledX} cy={ledY} r={7} color={ONBOARD_LED} level={led} fid={fid} />
        <text x={ledX + 16} y={ledY - 1} className="sim-svg-label">板载 LED</text>
        <text x={ledX + 16} y={ledY + 13} className="sim-svg-small">GPIO2</text>
      </g>
      <g data-testid="sim-boot-key" data-pressed={bootPressed ? '1' : '0'}>
        <BootKey cx={bootX} cy={bootY} pressed={bootPressed} handlers={bootHandlers} />
        <text x={bootX + 26} y={bootY - 1} className="sim-svg-label">BOOT 键</text>
        <text x={bootX + 26} y={bootY + 13} className="sim-svg-small">GPIO0</text>
      </g>
      <rect x={x + w / 2 - 19} y={y + h - 11} width="38" height="14" rx="3" fill="#aeb6c4" stroke="#6b7280" strokeWidth="1.5" />
    </g>
  );
}

/** 仿真画面：开发板 + 模块 + 连线。snapshot 来自 simCore 的快照，亮度 / 按键状态都从它画出来。 */
export default function SimScene({ scene, snapshot, handlers, oledView }) {
  const fid = `sim-blur-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const inputs = snapshot.inputs;
  const ledPercent = Math.round((snapshot.pins[2] ? snapshot.pins[2].brightness : 0) * 100);
  const summary = scene.wired
    ? `ESP32 开发板接了${scene.modules.map((module) => module.label).join('、')}的仿真画面。板载 LED 亮度 ${ledPercent}%。`
    : `ESP32 开发板仿真画面。板载 LED 亮度 ${ledPercent}%。`;
  return (
    <svg className="sim-svg" viewBox={`0 0 ${scene.width} ${scene.height + (scene.crowded ? 18 : 0)}`} role="img" aria-label={summary} style={{ maxWidth: scene.width * 1.4 }}>
      <defs>
        <filter id={fid} x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>
      <g>
        {scene.wires.map((wire) => (
          <polyline key={wire.id} className={`wd-wire wd-wire--${wire.role}`} points={wire.points.map((point) => point.join(',')).join(' ')} />
        ))}
        <BoardArt board={scene.board} snapshot={snapshot} bootHandlers={handlers.boot} wired={scene.wired} fid={fid} />
        {scene.board.pins.map((pin) => (
          <g key={pin.name}>
            <circle cx={pin.x} cy={pin.y} r="6" fill="#d9b44a" stroke="#7a5f12" strokeWidth="1.5" />
            <text x={pin.x - 13} y={pin.y} textAnchor="end" dominantBaseline="central" className="sim-svg-pin">{pin.name}</text>
          </g>
        ))}
        {scene.crowded && <text x={scene.width / 2} y={scene.height + 8} textAnchor="middle" className="sim-svg-note">各模块的 G 接 GND、V 接 3V3（这两根线已接好，图里省略）</text>}
        {scene.modules.map((module) => <ModuleArt key={module.id} module={module} snapshot={snapshot} inputs={inputs} fid={fid} oledView={oledView} handlers={handlers} />)}
      </g>
    </svg>
  );
}
