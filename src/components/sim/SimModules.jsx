import React from 'react';
import { rgbCss } from './simColors';

// 我们自己画的 HelloSTEM 风格模块：小 PCB、G/V/S（OLED 是 VCC/GND/SCL/SDA）丝印、模块名，不使用任何第三方素材。
const MODULE_LED = '#ffd23f';

export function Glow({ cx, cy, r, color, level, fid }) {
  // 亮度 0 时完全看不见；亮度越大，光晕越大越实。
  if (level <= 0.001) return null;
  return (
    <>
      <circle cx={cx} cy={cy} r={r + 10 * level} fill={color} opacity={0.5 * level} filter={`url(#${fid})`} />
      <circle cx={cx} cy={cy} r={r} fill={color} opacity={0.15 + 0.85 * level} />
    </>
  );
}

function LedArt({ cx, cy, level, fid }) {
  return (
    <g data-testid="sim-led-module" data-brightness={level.toFixed(2)}>
      <circle cx={cx} cy={cy} r="21" fill="#2a2f2e" stroke="#e6ece9" strokeWidth="2" />
      <Glow cx={cx} cy={cy} r={17} color={MODULE_LED} level={level} fid={fid} />
    </g>
  );
}

function LightArt({ cx, cy, light }) {
  return (
    <g data-testid="sim-light-module" data-light={light}>
      <rect x={cx - 24} y={cy - 14} width="48" height="32" rx="16" fill="#e8d7a8" stroke="#8a6d1d" strokeWidth="1.5" />
      <polyline points={`${cx - 16},${cy - 6} ${cx + 16},${cy - 6} ${cx - 16},${cy + 2} ${cx + 16},${cy + 2} ${cx - 16},${cy + 10} ${cx + 16},${cy + 10}`} fill="none" stroke="#8a6d1d" strokeWidth="2" />
      <g opacity={0.2 + 0.8 * (light / 100)} stroke="#ffd23f" strokeWidth="2" strokeLinecap="round">
        <circle cx={cx + 20} cy={cy - 26} r="5" fill="#ffd23f" />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((index) => {
          const angle = (index * Math.PI) / 4;
          return <line key={index} x1={cx + 20 + Math.cos(angle) * 8} y1={cy - 26 + Math.sin(angle) * 8} x2={cx + 20 + Math.cos(angle) * 11} y2={cy - 26 + Math.sin(angle) * 11} />;
        })}
      </g>
    </g>
  );
}

function DhtArt({ cx, cy, inputs, latched }) {
  const rows = [0, 1, 2, 3];
  return (
    <g data-testid="sim-dht-module" data-temp={inputs.temp} data-humidity={inputs.humidity} data-read-temp={latched.measures ? latched.temp : ''}>
      <rect x={cx - 20} y={cy - 28} width="40" height="56" rx="4" fill="#35a7d6" stroke="#1d6f94" strokeWidth="1.5" />
      {rows.map((row) => [0, 1, 2, 3].map((col) => (
        <circle key={`${row}-${col}`} cx={cx - 12 + col * 8} cy={cy - 20 + row * 7} r="1.7" fill="#14577a" />
      )))}
      <text x={cx} y={cy + 20} textAnchor="middle" className="sim-svg-dark" style={{ fill: '#fff', fontSize: 11 }}>DHT11</text>
    </g>
  );
}

function ButtonArt({ cx, cy, pressed, handlers }) {
  return (
    <g data-testid="sim-button-module" data-pressed={pressed ? '1' : '0'} {...handlers} style={{ cursor: 'pointer', touchAction: 'none' }}>
      <rect x={cx - 22} y={cy - 22} width="44" height="44" rx="6" fill="#2b2f3a" stroke="#0f1218" strokeWidth="1.5" />
      <circle cx={cx} cy={cy + (pressed ? 1.5 : 0)} r="14" fill={pressed ? '#c0392b' : '#e74c3c'} stroke="#7b241c" strokeWidth="1.5" />
      <circle cx={cx - 4} cy={cy - 4 + (pressed ? 1.5 : 0)} r="4" fill="#fff" opacity={pressed ? 0.15 : 0.35} />
    </g>
  );
}

function BuzzerArt({ cx, cy, buzzer }) {
  const on = Boolean(buzzer && buzzer.on);
  return (
    <g data-testid="sim-buzzer-module" data-on={on ? '1' : '0'} data-freq={on ? buzzer.freq : 0} data-click={!on && buzzer && buzzer.clicks > 0 ? '1' : '0'}>
      <circle cx={cx} cy={cy} r="22" fill="#1b1d22" stroke="#e6ece9" strokeWidth="2" />
      <circle cx={cx} cy={cy} r="5" fill="#3a3d46" />
      <text x={cx - 14} y={cy - 8} className="sim-svg-small" style={{ fill: '#fff' }}>+</text>
      {!on && buzzer && buzzer.clicks > 0 && <text x={cx + 26} y={cy + 4} className="sim-svg-small" style={{ fill: '#ffd23f' }}>咔</text>}
      {on && [0, 1, 2].map((ring) => (
        <path key={ring} d={`M ${cx + 26 + ring * 7} ${cy - 8 - ring * 3} q 6 8 0 ${16 + ring * 6}`} fill="none" stroke="#ffd23f" strokeWidth="2.5" strokeLinecap="round" opacity={1 - ring * 0.25} />
      ))}
    </g>
  );
}

function StripMiniArt({ cx, cy, strip }) {
  const count = 5;
  return (
    <g data-testid="sim-strip-module">
      <rect x={cx - 26} y={cy - 8} width="52" height="16" rx="8" fill="#e9edf2" stroke="#8b93a3" strokeWidth="1.5" />
      {Array.from({ length: count }, (_, index) => {
        const lit = strip && strip.rgb ? rgbCss(strip.rgb, index) : '#2b2f3a';
        return <circle key={index} cx={cx - 18 + index * 9} cy={cy} r="3.4" fill={lit} stroke="#555" strokeWidth="0.6" />;
      })}
    </g>
  );
}

function OledArt({ w, cx, cy, oledView }) {
  const width = Math.min(w - 72, 84);
  const height = width / 2;
  return (
    <g data-testid="sim-oled-module">
      <rect x={cx - width / 2 - 4} y={cy - height / 2 - 4} width={width + 8} height={height + 8} rx="3" fill="#10151c" stroke="#8b93a3" strokeWidth="1.5" />
      <svg x={cx - width / 2} y={cy - height / 2} width={width} height={height} viewBox="0 0 128 64" shapeRendering="crispEdges">
        <rect width="128" height="64" fill="#05080c" />
        {oledView.path && <path d={oledView.path} fill="#9fe3ff" />}
      </svg>
    </g>
  );
}

/** 一个模块：PCB 底板 + 标题 + 引脚丝印 + 按角色画的“器件”。 */
export default function ModuleArt({ module, snapshot, inputs, fid, oledView, handlers }) {
  const { x, y, w, h, pins, headerHeight } = module;
  const bodyTop = y + headerHeight;
  const cx = x + w - 40;
  const cy = bodyTop + (h - headerHeight) / 2;
  const level = module.signalPin !== null && snapshot.pins[module.signalPin] ? snapshot.pins[module.signalPin].brightness : 0;
  const buzzer = module.signalPin !== null ? snapshot.buzzers[module.signalPin] : null;
  const strip = module.signalPin !== null ? snapshot.strips[module.signalPin] : null;
  return (
    <g data-part={module.id} data-role={module.role}>
      <rect x={x} y={y} width={w} height={h} rx="8" fill="#0f766e" stroke="#064e48" strokeWidth="2" />
      {module.lines.map((line, index) => (
        <text key={line} x={x + w / 2} y={y + 17 + index * 16} textAnchor="middle" className="sim-svg-title">{line}</text>
      ))}
      {pins.map((pin) => (
        <g key={pin.name}>
          <circle cx={pin.x} cy={pin.y} r="6" fill="#d9b44a" stroke="#7a5f12" strokeWidth="1.5" />
          <text x={pin.x + 12} y={pin.y} dominantBaseline="central" className="sim-svg-silk">{pin.name}</text>
        </g>
      ))}
      {module.role === 'led' && <LedArt cx={cx} cy={cy} level={level} fid={fid} />}
      {module.role === 'light' && <LightArt cx={cx} cy={cy} light={inputs.light} />}
      {module.role === 'dht' && <DhtArt cx={cx} cy={cy} inputs={inputs} latched={snapshot.dht} />}
      {module.role === 'button' && <ButtonArt cx={cx} cy={cy} pressed={Boolean(inputs.button)} handlers={handlers.button} />}
      {module.role === 'buzzer' && <BuzzerArt cx={cx} cy={cy} buzzer={buzzer} />}
      {module.role === 'strip' && <StripMiniArt cx={cx} cy={cy} strip={strip} />}
      {module.role === 'oled' && <OledArt w={w} cx={cx - 4} cy={cy} oledView={oledView} />}
    </g>
  );
}
