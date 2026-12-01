// “屏幕上应该画着什么”的参照：用 MicroPython 自带的 framebuf 现画一份 128×64 显存，算出指纹。
// 页面上 OLED 的 data-sig 必须和它一致，才说明屏幕上画的正是课件代码写的那几行字。
import { loadMicroPython } from '@micropython/micropython-webassembly-pyscript';
import { oledSignature } from '../../src/components/sim/simOled.js';

let instance = null;

/** draw：Python 代码，用 fb 这个 FrameBuffer 画（fb.text("Hello", 0, 0, 1) 之类）。 */
export async function referenceSignature(draw) {
  if (!instance) {
    const lines = [];
    instance = { mp: await loadMicroPython({ stdout: (text) => lines.push(typeof text === 'string' ? text : Buffer.from(text).toString()), stderr: () => {}, linebuffer: false }), lines };
  }
  instance.lines.length = 0;
  await instance.mp.runPythonAsync(`import framebuf\nbuf = bytearray(1024)\nfb = framebuf.FrameBuffer(buf, 128, 64, framebuf.MONO_VLSB)\n${draw}\nprint("SIG:" + buf.hex())\n`);
  const hex = /SIG:([0-9a-f]+)/.exec(instance.lines.join(''))[1];
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i += 1) bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return oledSignature(bytes);
}
