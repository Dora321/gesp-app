// 外设相关的 wasm case：每个 case 在自己的 worker 里跑，只创建一个 MicroPython 会话（见 wasm-case.mjs）。
import { fileURLToPath } from 'node:url';
import { assert, describeError, newSession, runSource, sleep, transformForSim } from './esp32-sim-wasm.mjs';
import { extractSimDefaultCode, extractSimPages } from '../../lib/esp32-sim-code.mjs';
import { boardConfigFor } from '../../../src/components/sim/sceneLayout.js';
import { SIM_LESSONS } from '../../../src/components/sim/simConfig.js';
import { decodePixels, litCount } from '../../../src/components/sim/simOled.js';

const repoRoot = fileURLToPath(new URL('../../../', import.meta.url));
const defaults = extractSimDefaultCode(repoRoot);
const pages = extractSimPages(repoRoot);
const configOf = (id) => boardConfigFor(SIM_LESSONS[id].wiring);
const hex = (bytes) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
const pixelsOf = (session) => decodePixels(session.board.snapshot().oled);
const lit = (pixels, x, y) => pixels[y * 128 + x];

// 课件里的 while True 本该永远跑；测试把它改成有限的几圈，并把 sleep 缩短，其余原样。
const finite = (code, rounds = 3, pause = 0.02) => code
  .replace(/^(\s*)while True\b\s*:?/gm, `$1for _round in range(${rounds}):`)
  .replace(/time\.sleep\([^)]*\)/g, `time.sleep(${pause})`);

const rejectionOf = async (promise) => { try { await promise; } catch (error) { return error; } return null; };
const expectError = async (session, source) => {
  const error = await rejectionOf(runSource(session, source));
  assert.ok(error, '应当报错');
  return describeError(error.message);
};

// 用 MicroPython 自带的 framebuf 现画一份“应该长这样”的显存，和仿真器 OLED 上的显存比。
const referenceBuffer = (draw) => `
import framebuf
_refbuf = bytearray(1024)
_ref = framebuf.FrameBuffer(_refbuf, 128, 64, framebuf.MONO_VLSB)
${draw}
print("REF:" + _refbuf.hex())
`;
const refOf = (serial) => /REF:([0-9a-f]+)/.exec(serial.join(''))[1];

export async function oledHello() {
  const serial = [];
  const session = await newSession({ serial, config: configOf(4) });
  await runSource(session, `${defaults[4]}\nprint("BUF:" + oled.buffer.hex())\n${referenceBuffer("_ref.text('Hello', 0, 0, 1)")}`);
  const snapshot = session.board.snapshot().oled;
  const text = serial.join('');
  const buffer = /BUF:([0-9a-f]+)/.exec(text)[1];
  assert.equal(hex(snapshot.gddram), buffer, '屏幕显存 = Python 里 oled.buffer');
  assert.equal(buffer, refOf(serial), '屏幕显存 = MicroPython framebuf 画出的 Hello');
  assert.equal(snapshot.on, true);
  const pixels = decodePixels(snapshot);
  assert.ok(litCount(pixels) > 20);
  assert.equal(lit(pixels, 1, 0), 1, 'H 的左竖');
  assert.equal(lit(pixels, 3, 0), 0);
  assert.equal(lit(pixels, 3, 3), 1, 'H 的横杠');
  assert.equal(lit(pixels, 100, 40), 0);
  // from ssd1306 import SSD1306_I2C 的写法（第 13 / 14 课）
  await runSource(session, 'from machine import Pin, SoftI2C\nfrom ssd1306 import SSD1306_I2C\ni2c = SoftI2C(scl=Pin(22), sda=Pin(21))\no = SSD1306_I2C(128, 64, i2c)\no.fill(0)\no.text("OK", 0, 0)\no.show()\n');
  assert.notEqual(session.board.snapshot().oled.sig, snapshot.sig);
}

export async function oledDrawing() {
  const session = await newSession({ config: configOf(4) });
  await runSource(session, `
from machine import Pin, SoftI2C
import ssd1306
i2c = SoftI2C(scl=Pin(22), sda=Pin(21))
oled = ssd1306.SSD1306_I2C(128, 64, i2c)
oled.fill(0)
oled.pixel(10, 10, 1)
oled.rect(20, 20, 10, 6, 1)
oled.fill_rect(40, 30, 4, 3, 1)
oled.hline(50, 40, 8, 1)
oled.vline(70, 40, 8, 1)
oled.line(0, 63, 10, 63, 1)
oled.text('Hi', 0, 50)
oled.show()
`);
  let pixels = pixelsOf(session);
  assert.equal(lit(pixels, 10, 10), 1, 'pixel');
  assert.deepEqual([[20, 20], [29, 20], [20, 25], [29, 25]].map(([x, y]) => lit(pixels, x, y)), [1, 1, 1, 1], 'rect 四个角');
  assert.equal(lit(pixels, 25, 22), 0, 'rect 里面是空的');
  for (let x = 40; x < 44; x += 1) for (let y = 30; y < 33; y += 1) assert.equal(lit(pixels, x, y), 1, `fill_rect ${x},${y}`);
  assert.equal(lit(pixels, 44, 30), 0);
  assert.equal(pixels.slice(40 * 128 + 50, 40 * 128 + 58).every(Boolean), true, 'hline');
  assert.equal(lit(pixels, 58, 40), 0);
  for (let y = 40; y < 48; y += 1) assert.equal(lit(pixels, 70, y), 1, `vline ${y}`);
  for (let x = 0; x <= 10; x += 1) assert.equal(lit(pixels, x, 63), 1, `line ${x}`);
  const before = session.board.snapshot().oled.sig;
  await runSource(session, 'oled.fill(0)\n'); // 忘了 show()：屏幕不变
  assert.equal(session.board.snapshot().oled.sig, before, '没 show() 屏幕不会变');
  await runSource(session, 'oled.invert(1)\n');
  assert.equal(session.board.snapshot().oled.inverted, true);
  assert.equal(litCount(pixelsOf(session)), 128 * 64 - litCount(pixels), '反色：亮的变暗、暗的变亮');
  await runSource(session, 'oled.invert(0)\noled.contrast(10)\noled.poweroff()\n');
  assert.equal(session.board.snapshot().oled.on, false);
  assert.equal(litCount(pixelsOf(session)), 0, '熄屏全黑');
  assert.equal(session.board.snapshot().oled.contrast, 10);
  await runSource(session, 'oled.poweron()\noled.fill(1)\noled.show()\n');
  pixels = pixelsOf(session);
  assert.equal(litCount(pixels), 128 * 64, '整屏点亮');
}

export async function i2cWiring() {
  const serial = [];
  const session = await newSession({ serial, config: configOf(4) });
  await runSource(session, 'from machine import Pin, SoftI2C, I2C\nprint(SoftI2C(scl=Pin(22), sda=Pin(21)).scan())\nprint(SoftI2C(scl=Pin(21), sda=Pin(22)).scan())\nprint(I2C(0, scl=Pin(22), sda=Pin(21)).scan())\n');
  assert.equal(serial.join(''), '[60]\n[]\n[60]\n');
  const swapped = await expectError(session, 'from machine import Pin, SoftI2C\nimport ssd1306\ni2c = SoftI2C(scl=Pin(21), sda=Pin(22))\noled = ssd1306.SSD1306_I2C(128, 64, i2c)\n');
  assert.match(swapped.title, /I2C 设备没有回应/);
  assert.equal(swapped.line, 4, '行号指向 SSD1306_I2C(...) 那一行');
  const addr = await expectError(session, 'from machine import Pin, SoftI2C\nimport ssd1306\ni2c = SoftI2C(scl=Pin(22), sda=Pin(21))\noled = ssd1306.SSD1306_I2C(128, 64, i2c, addr=0x3d)\n');
  assert.match(addr.title, /ENODEV/);
  const read = await expectError(session, 'from machine import Pin, SoftI2C\ni2c = SoftI2C(scl=Pin(22), sda=Pin(21))\ni2c.readfrom(0x3c, 1)\n');
  assert.match(read.title, /仿真器暂不支持 I2C\.readfrom/);
  assert.equal(read.line, 3);
  const id = await expectError(session, 'from machine import I2C\nI2C(5)\n');
  assert.match(id.detail, /I2C 的编号要是 0 或 1/);
}

export async function lesson5Bugs() {
  const page = pages[5];
  const serial = [];
  const session = await newSession({ serial, config: configOf(5) });
  // 第 6 页：漏冒号 → SyntaxError，行号就是课件里 while True 那一行（第 4 行）
  assert.deepEqual(transformForSim(page[6]).errors, []);
  const colon = await expectError(session, page[6]);
  assert.equal(colon.type, 'SyntaxError');
  assert.equal(colon.line, 4);
  assert.match(page[6].split('\n')[3], /^while True {7}#/);
  assert.equal(session.board.brightness(2), 0, '语法错误：一行都没跑');
  // 第 9 页：漏了 import time → 第一次 sleep 那一行（第 6 行）NameError（注意：这一步要在任何程序 import time 之前跑，会话里的变量是会留下的）
  const noTime = await expectError(session, page[9]);
  assert.equal(noTime.type, 'NameError');
  assert.equal(noTime.line, 6);
  assert.match(noTime.hint, /没有写 import time/);
  // 学生改对：加上冒号（为了测试再缩成几圈），能跑通
  await runSource(session, finite(page[6].replace('while True       #', 'while True:       #')));
  assert.equal(session.board.brightness(2), 0, '最后一圈灯灭');
  await runSource(session, finite(page[9].replace('# 这里漏了一行 import time', 'import time')));
  // 第 10 页：按键方向写反，没有报错，但松开按键时灯是亮的（BOOT 键接 GPIO0）
  await runSource(session, finite(page[10], 2));
  assert.equal(session.board.brightness(2), 1, '没按键时读到 1，写反的程序让灯亮着');
  // 第 11 页：SDA 引脚号写成 99 → 第 3 行 ValueError
  const sda = await expectError(session, page[11]);
  assert.equal(sda.type, 'ValueError');
  assert.equal(sda.line, 3);
  assert.match(sda.detail, /GPIO99/);
  await runSource(session, page[11].replace('Pin(99)', 'Pin(21)'));
  assert.equal(litCount(pixelsOf(session)), 0, '坐标 (200, 100) 在屏幕外：没有报错，屏幕是黑的');
  await runSource(session, page[11].replace('Pin(99)', 'Pin(21)').replace("'Hi', 200, 100", "'Hi', 20, 20"));
  assert.ok(litCount(pixelsOf(session)) > 0, '改对坐标后屏幕上有字');
}

export async function lesson4GuessedLibrary() {
  const session = await newSession({ config: configOf(4) });
  assert.deepEqual(transformForSim(pages[4][3]).errors, []);
  const error = await expectError(session, pages[4][3]);
  assert.equal(error.type, 'ImportError');
  assert.equal(error.line, 1);
  assert.match(error.title, /找不到模块 “oled_display”/);
}

export async function lesson7Temperature() {
  const serial = [];
  const session = await newSession({ serial, config: configOf(7), inputs: { temp: 33, humidity: 60 } });
  const source = finite(defaults[7], 2, 0.03);
  await runSource(session, `${source}\n${referenceBuffer('_ref.text("Temp: 33 C", 0, 10, 1)\n_ref.text("Hum: 60 %", 0, 30, 1)\n_ref.text("! ALARM !", 0, 50, 1)')}`);
  assert.equal(hex(session.board.snapshot().oled.gddram), refOf(serial), '33 度：OLED 上是 Temp: 33 C / Hum: 60 % / ! ALARM !');
  assert.equal(session.board.brightness(2), 1, '超过阈值 30：LED 亮');
  // 同一块板子：降到 20 度再跑一遍
  session.board.setInput('temp', 20);
  serial.length = 0;
  await runSource(session, `${source}\n${referenceBuffer('_ref.text("Temp: 20 C", 0, 10, 1)\n_ref.text("Hum: 60 %", 0, 30, 1)\n_ref.text("Normal", 0, 50, 1)')}`);
  assert.equal(hex(session.board.snapshot().oled.gddram), refOf(serial));
  assert.equal(session.board.brightness(2), 0);
  // measure() 之前读到 0；DHT 接在别的脚上 → OSError（课件的 except OSError 会接住）
  serial.length = 0;
  await runSource(session, 'from machine import Pin\nimport dht\ns = dht.DHT11(Pin(14))\nprint(s.temperature(), s.humidity())\ns.measure()\nprint(s.temperature(), s.humidity())\ntry:\n    dht.DHT11(Pin(4)).measure()\nexcept OSError:\n    print("读取传感器失败")\n');
  assert.equal(serial.join(''), '0 0\n20 60\n读取传感器失败\n');
  // 程序运行到一半升温（“用手捂”）：下一次测量就读到新温度，报警
  session.board.setInput('temp', 26);
  setTimeout(() => session.board.setInput('temp', 36), 120);
  await runSource(session, finite(defaults[7], 8, 0.05));
  assert.equal(session.board.brightness(2), 1, '升温后报警');
  assert.equal(session.board.dhtLatest().temp, 36);
}

export async function lesson9Strip() {
  const session = await newSession({ config: configOf(9) });
  const strip = () => session.board.deviceSnapshot().strips[5];
  const litIndexes = () => { const { rgb } = strip(); return Array.from({ length: rgb.length / 3 }, (_, i) => i).filter((i) => rgb[i * 3] + rgb[i * 3 + 1] + rgb[i * 3 + 2] > 0); };
  // 改了 np[i] 却忘了 write()：灯带一片漆黑
  await runSource(session, 'from machine import Pin\nimport neopixel\nnp = neopixel.NeoPixel(Pin(5), 10)\nfor i in range(10):\n    np[i] = (80, 0, 0)\n');
  assert.equal(strip().n, 10);
  assert.deepEqual(litIndexes(), []);
  await runSource(session, defaults[9]);
  assert.deepEqual(strip().rgb.slice(0, 6), [80, 0, 0, 0, 0, 0], '第 7 页：第 1 颗红色');
  assert.deepEqual(litIndexes(), [0]);
  await runSource(session, pages[9][9]);
  assert.deepEqual(litIndexes(), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  assert.deepEqual(strip().rgb.slice(0, 3), [0, 80, 0], '第 9 页：整排绿色');
  // 跑马灯：每次 write() 后只有一颗灯亮，依次 0..9，最后全灭
  const seen = [];
  session.board.onChange(() => { const now = litIndexes(); if (now.length === 1 && seen[seen.length - 1] !== now[0]) seen.push(now[0]); });
  await runSource(session, finite(pages[9][11], 1, 0.01));
  assert.deepEqual(seen, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  assert.deepEqual(litIndexes(), []);
  // 灯珠数跟着代码里的 n 走
  await runSource(session, 'from machine import Pin\nimport neopixel\nnp = neopixel.NeoPixel(Pin(5), 16)\nnp.fill((0, 0, 30))\nnp.write()\nprint(len(np), np[15])\n');
  assert.equal(strip().n, 16);
  assert.equal(litIndexes().length, 16);
  // 越界 / RGBW：中文提示
  const range = await expectError(session, 'from machine import Pin\nimport neopixel\nnp = neopixel.NeoPixel(Pin(5), 10)\nnp[10] = (1, 1, 1)\n');
  assert.equal(range.type, 'IndexError');
  assert.equal(range.line, 4);
  assert.match(range.detail, /灯珠编号 10 超出范围.*0~9/);
  assert.match((await expectError(session, 'from machine import Pin\nimport neopixel\nneopixel.NeoPixel(Pin(5), 3, 4)\n')).title, /仿真器暂不支持/);
}

const TICK_PROGRAM = `
from machine import Pin, Timer
import time
led = Pin(2, Pin.OUT)
n = [0]
def tick(t):
    n[0] += 1
    led.value(n[0] % 2)
`;

export async function timerScheduling() {
  const serial = [];
  const session = await newSession({ serial });
  const levels = new Set();
  session.board.onChange(() => levels.add(session.board.brightness(2)));
  // 1) 主程序 sleep 的同时 Timer 按周期触发
  await runSource(session, `${TICK_PROGRAM}
tim = Timer(0)
tim.init(period=100, mode=Timer.PERIODIC, callback=tick)
time.sleep(0.65)
tim.deinit()
print(n[0])
`);
  const count = Number(serial.join('').trim());
  assert.ok(count >= 4 && count <= 7, `0.65 秒内 100ms 的 Timer 应触发约 6 次，实际 ${count}`);
  assert.ok(levels.has(0) && levels.has(1), '回调里 LED 亮灭交替');
  assert.equal(session.board.snapshot().timers[0].active, false);
  // 2) 主程序是没有 sleep 的忙等循环，Timer 照样触发
  serial.length = 0;
  await runSource(session, `${TICK_PROGRAM}
Timer(1, mode=Timer.PERIODIC, period=40, callback=tick)
start = time.ticks_ms()
while time.ticks_diff(time.ticks_ms(), start) < 300:
    pass
Timer(1).deinit()
print(n[0] >= 3)
`);
  assert.equal(serial.join('').trim(), 'True');
  // 3) 脚本写完了，Timer 还在转（和真板子一样）；停掉后 idle 才结束
  await runSource(session, `${TICK_PROGRAM}
Timer(2).init(period=30, callback=tick)
`);
  let idle = false;
  session.idle().then(() => { idle = true; });
  await sleep(250);
  assert.equal(idle, false, '周期 Timer 还在转');
  assert.ok(session.board.snapshot().timers[2].ticks >= 3);
  session.board.timers.deinit(2);
  await sleep(20);
  assert.equal(idle, true);
  // 4) 一次性 Timer：只触发一次，回调收到的是 Timer 对象；freq= 也行
  serial.length = 0;
  await runSource(session, `
from machine import Timer
def once(t):
    print("once", type(t).__name__)
Timer(3).init(mode=Timer.ONE_SHOT, period=40, callback=once)
`);
  await session.idle();
  assert.equal(serial.join(''), 'once Timer\n');
  assert.deepEqual(session.board.snapshot().timers[3], { mode: 0, period: 40, ticks: 1, active: false });
  await runSource(session, 'from machine import Timer\nTimer(0).init(freq=10, callback=lambda t: None)\n');
  assert.equal(session.board.snapshot().timers[0].period, 100);
  // 5) 写错了给中文提示
  assert.match((await expectError(session, 'from machine import Timer\nTimer(7)\n')).detail, /Timer 的编号要是 0~3/);
  assert.match((await expectError(session, 'from machine import Timer\nTimer(0).init(callback=print)\n')).detail, /需要 period/);
  assert.match((await expectError(session, 'from machine import Timer\nTimer(0).init(period=100)\n')).detail, /需要 callback/);
  session.dispose();
}

export async function timerCallbackError() {
  const errors = [];
  const session = await newSession({ onTimerError: (error) => errors.push(error.message) });
  await runSource(session, 'from machine import Timer\n\ndef tick(t):\n    x = 1 / 0\n\nTimer(0).init(period=30, callback=tick)\n');
  await Promise.race([session.idle(), sleep(600)]);
  assert.equal(errors.length, 1, '回调出错：报一次，Timer 全部停掉');
  const info = describeError(errors[0]);
  assert.equal(info.type, 'ZeroDivisionError');
  assert.equal(info.line, 4, '行号是回调函数里出错的那一行');
  assert.equal(session.board.snapshot().timers[0].active, false);
}

export async function timerAsyncCallback() {
  const errors = [];
  const session = await newSession({ onTimerError: (error) => errors.push(error.message) });
  // async def 的回调（会等待）：不能这样用
  await runSource(session, 'from machine import Timer\nasync def tick(t):\n    pass\nTimer(1).init(period=30, callback=tick)\n');
  await Promise.race([session.idle(), sleep(600)]);
  assert.equal(errors.length, 1);
  assert.match(describeError(errors[0]).detail, /回调函数里不能 time\.sleep/);
}

export async function lesson10Buzzer() {
  const serial = [];
  const session = await newSession({ serial, config: configOf(10), inputs: { button: true } });
  assert.deepEqual(session.board.config.buzzers, [13]);
  const states = [];
  session.board.onChange(() => states.push(session.board.buzzerState(13)));
  // 按钮模块接 GPIO14：按下读到 0，松开读到 1
  await runSource(session, 'from machine import Pin\nprint(Pin(14, Pin.IN, Pin.PULL_UP).value())\n');
  session.board.setInput('button', false);
  await runSource(session, 'print(Pin(14, Pin.IN, Pin.PULL_UP).value())\n');
  assert.equal(serial.join(''), '0\n1\n');
  session.board.setInput('button', true);
  await runSource(session, finite(pages[10][11], 2, 0.03));
  assert.ok(states.some((state) => state.on && state.freq === 2000 && state.kind === 'pwm'), '按下按钮：课件的无源蜂鸣器（PWM freq=2000）响');
  assert.deepEqual(session.board.buzzerState(13), { on: false, freq: 2000, kind: 'pwm' }, '响完 duty(0) 停响');
  assert.equal(session.board.brightness(2), 1, '页 11 的程序按下后灯一直亮');
  // 无源蜂鸣器：PWM 频率就是音调
  await runSource(session, 'from machine import Pin, PWM\nbz = PWM(Pin(13), freq=440, duty=512)\n');
  assert.deepEqual(session.board.snapshot().buzzers[13], { on: true, freq: 440, kind: 'pwm' });
  await runSource(session, 'bz.freq(880)\nbz.duty(0)\n');
  assert.deepEqual(session.board.snapshot().buzzers[13], { on: false, freq: 880, kind: 'pwm' });
}

/** 第 10 课的教学点：把无源蜂鸣器当有源的用（Pin.value(1)），只会“咔”一下，不会持续响。 */
export async function lesson10BuzzerClick() {
  const serial = [];
  const session = await newSession({ serial, config: configOf(10), inputs: { button: true } });
  const states = [];
  session.board.onChange(() => states.push(session.board.buzzerState(13)));
  await runSource(session, 'from machine import Pin\nimport time\nbuzzer = Pin(13, Pin.OUT)\nbuzzer.value(1)\ntime.sleep(0.05)\nbuzzer.value(0)\n');
  assert.ok(states.every((state) => !state.on), '没有 PWM，蜂鸣器从头到尾不会持续响');
  assert.deepEqual(session.board.buzzerState(13), { on: false, freq: 0, kind: 'pin', clicks: 1 }, '只咔了一下');
}

/** 每一课的课件默认代码在 wasm 里都能跑；第 5 课默认就是出错的版本。 */
export async function lessonRuns(id) {
  const serial = [];
  const session = await newSession({ serial, config: configOf(id), inputs: { button: false } });
  if (id === 5) {
    const error = await expectError(session, defaults[5]);
    assert.equal(error.type, 'SyntaxError');
    assert.equal(error.line, 4);
    return;
  }
  await runSource(session, finite(defaults[id], 3, 0.02));
  const snapshot = session.board.snapshot();
  if (defaults[id].includes('ssd1306')) assert.ok(litCount(decodePixels(snapshot.oled)) > 0, `第 ${id} 课 OLED 应该有内容`);
  if (id === 9) assert.equal(snapshot.strips[5].n, 10);
  if (id === 1) assert.equal(snapshot.pins[2].brightness, 1);
  if (id === 8 || id === 13 || id === 14) assert.ok(snapshot.adc[34] !== undefined, '读过光敏');
}
