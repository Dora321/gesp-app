import { useEffect } from 'react';

export const WARM_RATE = 2.5; // 按住“用手捂”：每秒升温（℃）
export const COOL_RATE = 1.5; // 松手以后：每秒回落（℃），回到环境温度为止
export const WARM_LIMIT = 45;
const TICK_MS = 100;

/** 温度怎么变（纯函数，方便测试）：捂着往上升（封顶），松手往环境温度回落。 */
export function stepTemperature({ temp, ambient, holding, dt }) {
  if (holding) return Math.min(WARM_LIMIT, temp + WARM_RATE * dt);
  if (temp > ambient) return Math.max(ambient, temp - COOL_RATE * dt);
  return temp;
}

/**
 * DHT11 的“用手捂”：按住时温度一点点升高，松手后慢慢降回环境温度（滑块就是环境温度）。
 * 只在需要变化时才开定时器，停在原地时不占 CPU。
 * moving：现在需要变化吗；advance(dt)：把温度往前推 dt 秒。
 */
export default function useClimate(moving, advance) {
  useEffect(() => {
    if (!moving) return undefined;
    const id = setInterval(() => advance(TICK_MS / 1000), TICK_MS);
    return () => clearInterval(id);
  }, [moving, advance]);
}
