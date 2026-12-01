import React, { useId } from 'react';
import { isLit, rgbCss } from './simColors';

const MAX_BEADS_DRAWN = 60;

/** 放大的 OLED 屏幕：128×64 单色像素，亮的像素是淡蓝色方块，叠一层细网格有“点阵”的感觉。 */
export function OledScreen({ view }) {
  const gid = `sim-grid-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const label = view.on
    ? `OLED 屏幕，128×64 像素，点亮了 ${view.lit} 个像素`
    : 'OLED 屏幕，现在是黑的';
  return (
    <figure className="sim-oled" data-testid="sim-oled" data-sig={view.sig} data-lit={view.lit} data-on={view.on ? '1' : '0'}>
      <svg viewBox="-4 -4 136 72" role="img" aria-label={label} shapeRendering="crispEdges">
        <defs>
          <pattern id={gid} width="1" height="1" patternUnits="userSpaceOnUse">
            <path d="M1 0V1M0 1H1" stroke="#000" strokeWidth="0.16" opacity="0.55" fill="none" />
          </pattern>
        </defs>
        <rect x="-4" y="-4" width="136" height="72" rx="4" fill="#0f766e" />
        <rect x="-1" y="-1" width="130" height="66" rx="1.5" fill="#05080c" />
        {view.path && <path d={view.path} fill="#9fe3ff" />}
        <rect width="128" height="64" fill={`url(#${gid})`} />
      </svg>
      <figcaption>OLED 显示屏模块（128×64）</figcaption>
    </figure>
  );
}

/** 放大的 WS2812 灯带：灯珠数 = 代码里 NeoPixel(pin, n) 的 n。没调用 write() 之前灯带不会变。 */
export function StripView({ strip, pin }) {
  const count = strip ? strip.n : 0;
  if (!count) {
    return (
      <figure className="sim-strip" data-testid="sim-strip" data-count="0">
        <div className="sim-strip-empty">灯带（GPIO{pin}）：程序里还没有创建 NeoPixel</div>
      </figure>
    );
  }
  const shown = Math.min(count, MAX_BEADS_DRAWN);
  const step = 28;
  const width = shown * step + 8;
  return (
    <figure className="sim-strip" data-testid="sim-strip" data-count={count}>
      <svg viewBox={`0 0 ${width} 34`} role="img" aria-label={`WS2812 灯带，${count} 颗灯珠`}>
        <rect x="1" y="9" width={width - 2} height="16" rx="8" fill="#e9edf2" stroke="#8b93a3" strokeWidth="1.5" />
        {Array.from({ length: shown }, (_, index) => {
          const color = rgbCss(strip.rgb, index);
          const lit = isLit(strip.rgb, index);
          return (
            <g key={index} data-led={index} data-rgb={color}>
              {lit && <circle cx={4 + index * step + 14} cy="17" r="12" fill={color} opacity="0.35" />}
              <circle cx={4 + index * step + 14} cy="17" r="8" fill={color} stroke="#3b4350" strokeWidth="1" />
            </g>
          );
        })}
      </svg>
      <figcaption>WS2812 灯带：{count} 颗灯珠{count > shown ? `（画面只画前 ${shown} 颗）` : ''}</figcaption>
    </figure>
  );
}
