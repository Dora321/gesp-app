import React, { useId } from 'react';

// 我们自己画的 ESP32 开发板 / HelloSTEM 风格三针模块（小 PCB、G/V/S 丝印、模块名），不使用任何第三方素材。
const ONBOARD_LED = '#4db3ff';
const MODULE_LED = '#ffd23f';

function Glow({ cx, cy, r, color, level, fid }) {
  // 亮度 0 时完全看不见；亮度越大，光晕越大越实。
  if (level <= 0.001) return null;
  return (
    <>
      <circle cx={cx} cy={cy} r={r + 10 * level} fill={color} opacity={0.5 * level} filter={`url(#${fid})`} />
      <circle cx={cx} cy={cy} r={r} fill={color} opacity={0.15 + 0.85 * level} />
    </>
  );
}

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

function ModuleArt({ module, snapshot, light, fid }) {
  const { x, y, w, h, pins, headerHeight } = module;
  const bodyTop = y + headerHeight;
  const cx = x + w - 42;
  const cy = bodyTop + (h - headerHeight) / 2;
  const pinLevel = module.signalPin !== null && snapshot.pins[module.signalPin] ? snapshot.pins[module.signalPin].brightness : 0;
  return (
    <g data-part={module.id}>
      <rect x={x} y={y} width={w} height={h} rx="8" fill="#0f766e" stroke="#064e48" strokeWidth="2" />
      {module.lines.map((line, index) => (
        <text key={line} x={x + w / 2} y={y + 20 + index * 18} textAnchor="middle" className="sim-svg-title">{line}</text>
      ))}
      {pins.map((pin) => (
        <g key={pin.name}>
          <circle cx={pin.x} cy={pin.y} r="6" fill="#d9b44a" stroke="#7a5f12" strokeWidth="1.5" />
          <text x={pin.x + 14} y={pin.y} dominantBaseline="central" className="sim-svg-silk">{pin.name}</text>
        </g>
      ))}
      {module.kind === 'led' && (
        <g data-testid="sim-led-module" data-brightness={pinLevel.toFixed(2)}>
          <circle cx={cx} cy={cy} r="21" fill="#2a2f2e" stroke="#e6ece9" strokeWidth="2" />
          <Glow cx={cx} cy={cy} r={17} color={MODULE_LED} level={pinLevel} fid={fid} />
        </g>
      )}
      {module.kind === 'sensor' && (
        <g data-testid="sim-light-module" data-light={light}>
          <rect x={cx - 24} y={cy - 16} width="48" height="32" rx="16" fill="#e8d7a8" stroke="#8a6d1d" strokeWidth="1.5" />
          <polyline points={`${cx - 16},${cy - 8} ${cx + 16},${cy - 8} ${cx - 16},${cy} ${cx + 16},${cy} ${cx - 16},${cy + 8} ${cx + 16},${cy + 8}`} fill="none" stroke="#8a6d1d" strokeWidth="2" />
          <g opacity={0.2 + 0.8 * (light / 100)} stroke="#ffd23f" strokeWidth="2.5" strokeLinecap="round">
            <circle cx={cx + 30} cy={cy - 30} r="6" fill="#ffd23f" />
            {[0, 1, 2, 3, 4, 5, 6, 7].map((index) => {
              const angle = (index * Math.PI) / 4;
              return <line key={index} x1={cx + 30 + Math.cos(angle) * 9} y1={cy - 30 + Math.sin(angle) * 9} x2={cx + 30 + Math.cos(angle) * 13} y2={cy - 30 + Math.sin(angle) * 13} />;
            })}
          </g>
        </g>
      )}
    </g>
  );
}

/** 仿真画面：开发板 + 模块 + 连线。snapshot 来自 simCore 的快照，亮度 / 按键状态都从它画出来。 */
export default function SimScene({ scene, snapshot, bootHandlers }) {
  const fid = `sim-blur-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const light = snapshot.inputs.light;
  const summary = scene.wired
    ? `ESP32 开发板接了光敏模块和 LED 模块的仿真画面。板载 LED 亮度 ${Math.round((snapshot.pins[2] ? snapshot.pins[2].brightness : 0) * 100)}%。`
    : `ESP32 开发板仿真画面。板载 LED 亮度 ${Math.round((snapshot.pins[2] ? snapshot.pins[2].brightness : 0) * 100)}%。`;
  return (
    <svg className="sim-svg" viewBox={`0 0 ${scene.width} ${scene.height}`} role="img" aria-label={summary} style={{ maxWidth: scene.width * 1.4 }}>
      <defs>
        <filter id={fid} x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>
      <g>
        {scene.wires.map((wire) => (
          <polyline key={wire.id} className={`wd-wire wd-wire--${wire.role}`} points={wire.points.map((point) => point.join(',')).join(' ')} />
        ))}
        <BoardArt board={scene.board} snapshot={snapshot} bootHandlers={bootHandlers} wired={scene.wired} fid={fid} />
        {scene.board.pins.map((pin) => (
          <g key={pin.name}>
            <circle cx={pin.x} cy={pin.y} r="6" fill="#d9b44a" stroke="#7a5f12" strokeWidth="1.5" />
            <text x={pin.x - 13} y={pin.y} textAnchor="end" dominantBaseline="central" className="sim-svg-pin">{pin.name}</text>
          </g>
        ))}
        {scene.modules.map((module) => <ModuleArt key={module.id} module={module} snapshot={snapshot} light={light} fid={fid} />)}
      </g>
    </svg>
  );
}
