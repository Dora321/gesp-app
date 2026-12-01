/**
 * `_simhw`：MicroPython 里的 machine / _sim 模块通过它读写 simCore 的虚拟硬件。
 *
 * 约定：桥函数不抛异常，出错时返回 "异常类名:中文说明"（见 pyShim.js 的 machine._c）。
 * 等待类函数（sleep_ms / yield_now）返回 Promise，由改写后的 `await` 接住。
 */
import { SimError } from './simCore.js';
import { createTimers } from './simTimer.js';

// 忙等循环（while 里不 sleep）每跑这么久就真正让出一次，Worker 才收得到页面发来的按键 / 滑块状态。
export const YIELD_SLICE_MS = 5;

const defaultRuntime = {
  now: () => performance.now(),
  setTimeout: (fn, ms) => setTimeout(fn, ms),
  clearTimeout: (handle) => clearTimeout(handle),
};

export function guard(fn) {
  return (...args) => {
    try {
      const result = fn(...args);
      return result === undefined ? null : result;
    } catch (error) {
      const kind = error instanceof SimError ? error.pyType : 'RuntimeError';
      return `${kind}:${error.message}`;
    }
  };
}

/** hooks.onTimerError(error)：Timer 的回调里出了错（真板子上也是“回调出错、主程序继续”，这里更严格地把它报给学生）。 */
export function createBridge(board, runtime = defaultRuntime, hooks = {}) {
  let lastYield = runtime.now();
  const timers = createTimers(runtime, {
    onError: (error) => (hooks.onTimerError || (() => {}))(error),
    onChange: () => board.touch(),
  });
  board.attachTimers(timers);
  const pause = (ms) => new Promise((resolve) => {
    runtime.setTimeout(() => {
      lastYield = runtime.now();
      resolve();
    }, Math.max(0, Number(ms) || 0));
  });

  return {
    pin_init: guard((n, mode, pull, value) => board.pinInit(n, mode, pull, value ?? null)),
    pin_read: guard((n) => board.pinRead(n)),
    pin_write: guard((n, value) => board.pinWrite(n, value)),

    // adc_config 的 atten / width 传 None 表示不改。
    adc_config: guard((n, atten, width) => { board.adcConfigure(n, { atten: atten ?? undefined, width: width ?? undefined }); }),
    // kind：0 = read()，1 = read_u16()，2 = read_uv()
    adc_read: guard((n, kind) => {
      if (kind === 1) return board.adcReadU16(n);
      if (kind === 2) return board.adcReadUv(n);
      return board.adcRead(n);
    }),

    pwm_init: guard((n, freq, duty, duty16) => { board.pwmInit(n, freq ?? null, duty ?? null, duty16 ?? null); }),
    pwm_deinit: guard((n) => { board.pwmDeinit(n); }),
    // field：0 = freq，1 = duty，2 = duty_u16
    pwm_get: guard((n, field) => {
      const wave = board.pwmState(n);
      if (!wave) return field === 0 ? 5000 : 0;
      return [wave.freq, wave.duty, wave.duty16][field];
    }),

    // DHT11：返回 温度 * 1000 + 湿度（桥函数不能返回数组，字符串又是“出错”的约定）
    dht_measure: guard((pin) => { const [temp, humidity] = board.dhtMeasure(pin); return temp * 1000 + humidity; }),

    // I2C：扫描只会找到 OLED（0x3C），没有就返回 0；写入的数据是十六进制串
    i2c_scan: guard((scl, sda) => board.i2cScan(scl, sda)[0] || 0),
    i2c_write: guard((scl, sda, addr, hex) => { board.i2cWrite(scl, sda, addr, hex); }),

    np_init: guard((pin, n) => { board.neopixelInit(pin, n); }),
    np_write: guard((pin, hex) => { board.neopixelWrite(pin, hex); }),

    // Timer：callback 是 Python 一侧包好的无参函数
    timer_init: guard((id, mode, period, callback) => { timers.init(id, { mode, period, callback }); }),
    timer_deinit: guard((id) => { timers.deinit(id); }),

    sleep_ms: pause,
    yield_now: () => pause(0),
    need_yield: () => runtime.now() - lastYield >= YIELD_SLICE_MS,
  };
}
