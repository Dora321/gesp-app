/**
 * 一次仿真会话：虚拟板子 + MicroPython 虚拟机 + machine 垫片。
 * Worker 和 node 测试共用这一份，所以 loadMicroPython 由调用方传入
 * （浏览器里是打包进来的官方 wasm，node 里直接读 npm 包）。
 */
import { createBoard } from './simCore.js';
import { createBridge } from './simBridge.js';
import { MACHINE_PY, SIM_PY } from './pyShim.js';
import { DHT_PY, NEOPIXEL_PY, SSD1306_PY } from './pyModules.js';

export async function createSession({ loadMicroPython, loadOptions = {}, config, inputs, onSerial = () => {}, onTimerError = () => {}, runtime }) {
  const board = createBoard(config, inputs);
  // MicroPython 把输出按字节吐出来（中文会被拆开），用流式解码拼回完整字符。
  const decoder = new TextDecoder();
  const write = (bytes) => {
    const text = typeof bytes === 'string' ? bytes : decoder.decode(bytes, { stream: true });
    if (text) onSerial(text);
  };
  const mp = await loadMicroPython({ ...loadOptions, stdout: write, stderr: write, linebuffer: false });
  const bridge = createBridge(board, runtime, { onTimerError });
  mp.registerJsModule('_simhw', bridge);
  mp.FS.mkdirTree('/lib');
  mp.FS.writeFile('/lib/machine.py', MACHINE_PY);
  mp.FS.writeFile('/lib/_sim.py', SIM_PY);
  mp.FS.writeFile('/lib/ssd1306.py', SSD1306_PY);
  mp.FS.writeFile('/lib/dht.py', DHT_PY);
  mp.FS.writeFile('/lib/neopixel.py', NEOPIXEL_PY);
  mp.runPython('from _sim import _sim_sleep, _sim_sleep_ms, _sim_sleep_us, _sim_yield');
  return {
    board,
    /** 主程序结束后，Timer 还在跑就继续等（真板子上脚本跑完 Timer 也继续触发）；Timer 全停了才 resolve。 */
    idle: () => board.timers.whenIdle(),
    dispose: () => board.timers.dispose(),
    /** 运行（已改写的）代码；程序正常结束时 resolve，出错时 reject 一个带 traceback 的 PythonError。 */
    // runPythonAsync 遇到“第一个 await 之前”的错误会同步抛出；包成 async，调用方统一按 Promise 拒绝处理。
    run: async (code) => mp.runPythonAsync(code),
  };
}
