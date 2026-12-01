import { ArduinoError, IDE_NOTE } from './diagnostics.js';
import { runArduino } from './runArduino.js';
import { createUno } from './unoHardware.js';

const serialLimit = 8000;
let uno;
let buffer = '';
let timer;

function flush() {
  clearTimeout(timer);
  timer = undefined;
  self.postMessage({ type: 'update', snapshot: uno.state, serial: buffer });
  buffer = '';
}

function onEvent(event) {
  if (event.kind === 'serial') buffer = (buffer + event.value).slice(-serialLimit);
  // 紧循环可能连续打印或切换引脚。每帧合并一次，避免消息塞满页面。
  timer ??= setTimeout(flush, 16);
}

self.onmessage = async ({ data }) => {
  if (data.type === 'input') {
    uno?.setInput(data.name, data.value);
    return;
  }
  if (data.type !== 'run' || uno) return;
  uno = createUno({ modules: data.modules, inputs: data.inputs, onEvent });
  try {
    await runArduino(data.code, { uno });
  } catch (error) {
    uno.dispose();
    flush();
    const message = error instanceof ArduinoError ? error.message
      : `第 1 行：仿真器无法继续执行，请检查程序是否嵌套过多。\n${IDE_NOTE}`;
    self.postMessage({ type: 'error', message, line: error.line ?? 1 });
  }
};
