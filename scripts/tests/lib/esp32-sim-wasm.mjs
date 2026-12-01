import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { loadMicroPython } from '@micropython/micropython-webassembly-pyscript';
import { createSession } from '../../../src/components/sim/simRuntime.js';
import { transformForSim } from '../../../src/components/sim/pyTransform.js';
import { describeError } from '../../../src/components/sim/pyErrors.js';
import { extractSimDefaultCode } from '../../lib/esp32-sim-code.mjs';

// 这里的每个 case 都在自己的 worker 线程里跑（见 wasm-case.mjs）：MicroPython wasm 的 JS 胶水用 globalThis
// 存代理表，同一个 JS 环境里创建多个实例会互相踩（浏览器里每次运行都是新 Worker，没有这个问题）。
const repoRoot = fileURLToPath(new URL('../../../', import.meta.url));
export const defaultCode = extractSimDefaultCode(repoRoot);
export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function newSession({ inputs, serial = [], config, onTimerError } = {}) {
  return createSession({ loadMicroPython, config, inputs, onSerial: (text) => serial.push(text), onTimerError });
}
export const runSource = (session, source) => {
  const result = transformForSim(source);
  assert.deepEqual(result.errors, []);
  return session.run(result.code);
};
export { assert, describeError, transformForSim };
