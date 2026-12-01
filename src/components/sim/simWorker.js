/**
 * 仿真 Worker：MicroPython wasm 跑在这里，页面主线程永远不会被 Python 代码卡住；
 * “停止”就是主线程 worker.terminate()，不管 Python 在忙等还是在 sleep 都立刻消失。
 *
 * 消息（主线程 → Worker）
 *   { type: 'run', code, config, inputs }   运行已改写的代码（config 是这一课的接线：按钮 / DHT11 / OLED 在哪个脚）
 *   { type: 'input', inputs }               按键 / 滑块变化
 * 消息（Worker → 主线程）
 *   { type: 'ready' } | { type: 'started' } | { type: 'serial', text }
 *   { type: 'snapshot', snapshot } | { type: 'finished' } | { type: 'error', message }
 */
import { loadMicroPython } from '@micropython/micropython-webassembly-pyscript';
import wasmUrl from '@micropython/micropython-webassembly-pyscript/micropython.wasm?url';
import { createSession } from './simRuntime.js';

const SNAPSHOT_INTERVAL_MS = 16;
const SERIAL_INTERVAL_MS = 30;

let session = null;
let started = false;
let pendingInputs = null;
let snapshotTimer = null;
let serialBuffer = '';
let serialTimer = null;

const post = (message) => self.postMessage(message);

const flushSerial = () => {
  serialTimer = null;
  if (serialBuffer) post({ type: 'serial', text: serialBuffer });
  serialBuffer = '';
};
const onSerial = (text) => {
  serialBuffer += text;
  if (!serialTimer) serialTimer = setTimeout(flushSerial, SERIAL_INTERVAL_MS);
};

const sendSnapshot = () => {
  snapshotTimer = null;
  if (session) post({ type: 'snapshot', snapshot: session.board.snapshot() });
};
const scheduleSnapshot = () => {
  if (!snapshotTimer) snapshotTimer = setTimeout(sendSnapshot, SNAPSHOT_INTERVAL_MS);
};

// Timer 的回调里出错：和主程序出错一样报给页面（带学生代码的行号）。
const onTimerError = (error) => {
  flushSerial();
  if (session) sendSnapshot();
  post({ type: 'error', phase: 'run', message: String(error && error.message ? error.message : error) });
};

async function run({ code, config, inputs }) {
  try {
    session = await createSession({
      loadMicroPython,
      loadOptions: { url: wasmUrl },
      config,
      inputs: { ...inputs, ...(pendingInputs || {}) },
      onSerial,
      onTimerError,
    });
    session.board.onChange(scheduleSnapshot);
    started = true;
    post({ type: 'started' });
    sendSnapshot();
    await session.run(code);
    flushSerial();
    sendSnapshot();
    // 脚本写完了但 Timer 还在转：和真板子一样继续跑，直到学生点停止（一次性 Timer 触发完就算结束）。
    await session.idle();
    flushSerial();
    sendSnapshot();
    post({ type: 'finished' });
  } catch (error) {
    flushSerial();
    if (session) sendSnapshot();
    post({ type: 'error', phase: started ? 'run' : 'load', message: String(error && error.message ? error.message : error) });
  }
}

self.onmessage = (event) => {
  const message = event.data || {};
  if (message.type === 'input') {
    if (session) session.board.setInputs(message.inputs);
    else pendingInputs = message.inputs;
  } else if (message.type === 'run' && !session) {
    run(message);
  }
};
post({ type: 'ready' });
