// ESP32 仿真器的外设：OLED 帧缓冲、DHT11、灯带、蜂鸣器、Timer 调度、模块识别与场景布局、课件代码提取。
// 纯逻辑部分直接测；需要 MicroPython wasm 的 case 在独立 worker 里跑（lib/wasm-case.mjs）。
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { createBoard, DEFAULT_BOARD, SimError } from '../../src/components/sim/simCore.js';
import { createOled, decodePixels, litCount, oledSignature, pixelsToPath } from '../../src/components/sim/simOled.js';
import { TIMER_ONE_SHOT, TIMER_PERIODIC, createTimers } from '../../src/components/sim/simTimer.js';
import { createBridge } from '../../src/components/sim/simBridge.js';
import { transformForSim } from '../../src/components/sim/pyTransform.js';
import { describeError } from '../../src/components/sim/pyErrors.js';
import { COMPACT_GEOMETRY, layoutWiring } from '../../src/components/hardware/wiringLayout.js';
import { boardConfigFor, buildScene, classifyPart, missingRoles, moduleBindings, pickWiring } from '../../src/components/sim/sceneLayout.js';
import { SIM_LESSONS, minimalWiring } from '../../src/components/sim/simConfig.js';
import { SIM_LESSON_IDS } from '../../src/components/sim/simLessons.js';
import { stepTemperature, WARM_LIMIT } from '../../src/components/sim/useClimate.js';
import { SIM_DEFAULT_PAGES, SIM_LESSON_FILES, defaultPagesOf, extractSimDefaultCode, extractSimPages } from '../lib/esp32-sim-code.mjs';
import { runWasmCase } from './lib/wasm-case.mjs';

const repoRoot = fileURLToPath(new URL('../../', import.meta.url));
const wasm = (name) => () => runWasmCase('esp32-sim-cases-devices.mjs', name, 90000);
const hex = (bytes) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');

// ---------------------------------------------------------------- OLED 控制器
test('OLED：显存按页排，一个字节 = 同一列竖着的 8 个像素（最低位在上）', () => {
  const oled = createOled();
  oled.write([0x00, 0xaf, 0x21, 0, 127, 0x22, 0, 7, 0x20, 0x00]); // 开显示、列 / 页范围、水平寻址
  oled.write([0x40, 0x01, 0x80, 0x03]); // 控制字节 0x40：后面全是数据。第 0 列 0x01、第 1 列 0x80、第 2 列 0x03
  oled.write([0xc0, 0x04]); // 控制字节 0xC0：只跟 1 个数据字节。第 3 列 0x04
  const pixels = decodePixels(oled.snapshot());
  const lit = [];
  pixels.forEach((value, index) => { if (value) lit.push([index % 128, Math.floor(index / 128)]); });
  assert.deepEqual(lit, [[0, 0], [2, 0], [2, 1], [3, 2], [1, 7]].sort((a, b) => (a[1] - b[1]) || (a[0] - b[0])));
});

test('OLED：连续数据写满一页后换到下一页；命令也可以拆成“控制字节 0x80 + 1 字节”', () => {
  const oled = createOled();
  const commands = [0xae, 0x20, 0x00, 0xa4, 0xa6, 0xaf, 0x21, 0, 127, 0x22, 0, 7];
  for (const byte of commands) oled.write([0x80, byte]);
  assert.equal(oled.state.on, true);
  assert.equal(oled.state.mode, 0);
  assert.equal(oled.state.colEnd, 127);
  const data = new Uint8Array(130).fill(0xff);
  oled.write([0x40, ...data]);
  const pixels = decodePixels(oled.snapshot());
  assert.equal(pixels[7 * 128 + 127], 1, '第 0 页最后一列');
  assert.equal(pixels[8 * 128 + 0], 1, '第 129 个字节换到了第 1 页第 0 列');
  assert.equal(pixels[8 * 128 + 1], 1);
  assert.equal(pixels[16 * 128 + 0], 0, '第 2 页没写');
});

test('OLED：熄屏全黑，0xA7 反色，0xA5 全亮；像素合并成横条，指纹随内容变', () => {
  const oled = createOled();
  oled.write([0x00, 0xaf, 0x21, 0, 127, 0x22, 0, 7, 0x20, 0x00]);
  oled.write([0x40, ...new Uint8Array(1024).fill(0)]);
  const blank = oled.snapshot();
  assert.equal(litCount(decodePixels(blank)), 0);
  oled.write([0x00, 0x21, 0, 127, 0x22, 0, 7]);
  oled.write([0x40, 0xff, 0xff, 0xff]);
  const lit = oled.snapshot();
  assert.equal(litCount(decodePixels(lit)), 24);
  assert.notEqual(lit.sig, blank.sig);
  assert.equal(pixelsToPath(decodePixels(lit)).split('M').length - 1, 8, '8 行，每行一条 3 像素宽的横条');
  assert.equal(litCount(decodePixels({ ...lit, inverted: true })), 128 * 64 - 24);
  assert.equal(litCount(decodePixels({ ...lit, entireOn: true })), 128 * 64);
  assert.equal(litCount(decodePixels({ ...lit, on: false })), 0);
  assert.equal(oledSignature(new Uint8Array(4)), oledSignature(new Uint8Array(4)));
});

// ---------------------------------------------------------------- DHT11 / 灯带 / 蜂鸣器 / I2C
test('DHT11：measure 之前读到 0；之后是整数温湿度（量程 0~50℃ / 20~90%）；引脚接错 = ETIMEDOUT', () => {
  const board = createBoard({ ...DEFAULT_BOARD, dht: { pin: 14 } }, { temp: 29.6, humidity: 55.2 });
  assert.deepEqual(board.dhtLatest(), { temp: 0, humidity: 0, measures: 0 });
  assert.deepEqual(board.dhtMeasure(14), [30, 55]);
  board.setInput('temp', 80);
  board.setInput('humidity', 5);
  assert.deepEqual(board.dhtMeasure(14), [50, 20], '超出量程时削顶');
  assert.throws(() => board.dhtMeasure(13), (error) => error instanceof SimError && error.pyType === 'OSError' && error.message === 'ETIMEDOUT');
  assert.throws(() => createBoard().dhtMeasure(14), SimError);
});

test('灯带：write() 之前颜色不变；灯珠数由代码里的 n 决定；n 越界给中文提示', () => {
  const board = createBoard();
  board.neopixelInit(5, 10);
  assert.equal(board.deviceSnapshot().strips[5].n, 10);
  assert.ok(board.deviceSnapshot().strips[5].rgb.every((value) => value === 0));
  board.neopixelWrite(5, `${hex([80, 0, 0])}${'000000'.repeat(9)}`);
  assert.deepEqual(board.deviceSnapshot().strips[5].rgb.slice(0, 6), [80, 0, 0, 0, 0, 0]);
  board.neopixelInit(5, 10); // 重复创建同样大小：保持颜色
  assert.equal(board.deviceSnapshot().strips[5].rgb[0], 80);
  board.neopixelInit(5, 16);
  assert.equal(board.deviceSnapshot().strips[5].n, 16);
  assert.throws(() => board.neopixelInit(5, 0), /灯珠数/);
  assert.throws(() => board.neopixelWrite(4, '000000'), /还没有创建/);
});

test('无源蜂鸣器：PWM 占空比 > 0 才响，音高 = PWM 频率；占空比 0 = 安静；Pin.value(1) 只“咔”一下，不会持续响', () => {
  const board = createBoard({ ...DEFAULT_BOARD, buzzers: [13] });
  board.pinInit(13, 3);
  assert.deepEqual(board.buzzerState(13), { on: false, freq: 0, kind: 'pin', clicks: 0 });
  board.pinWrite(13, 1); // 有源蜂鸣器的写法：无源的只咔一下
  assert.deepEqual(board.buzzerState(13), { on: false, freq: 0, kind: 'pin', clicks: 1 });
  board.pinWrite(13, 1); // 电平没变，不算新的一下
  board.pinWrite(13, 0);
  board.pinWrite(13, 1);
  assert.deepEqual(board.snapshot().buzzers[13], { on: false, freq: 0, kind: 'pin', clicks: 2 });
  board.pwmInit(13, 440, 512);
  assert.deepEqual(board.buzzerState(13), { on: true, freq: 440, kind: 'pwm' });
  board.pwmInit(13, 880, 0);
  assert.deepEqual(board.buzzerState(13), { on: false, freq: 880, kind: 'pwm' });
});

test('I2C：只有 SCL / SDA 接对的那一组才找得到 OLED，其余是 ENODEV', () => {
  const board = createBoard({ ...DEFAULT_BOARD, oled: { scl: 22, sda: 21 } });
  assert.deepEqual(board.i2cScan(22, 21), [0x3c]);
  assert.deepEqual(board.i2cScan(21, 22), []);
  assert.throws(() => board.i2cWrite(21, 22, 0x3c, '00ae'), (error) => error.pyType === 'OSError' && error.message === 'ENODEV');
  assert.throws(() => board.i2cWrite(22, 21, 0x3d, '00ae'), /ENODEV/);
  board.i2cWrite(22, 21, 0x3c, hex([0x00, 0xaf]));
  assert.equal(board.oledSnapshot().on, true);
  assert.equal(createBoard().oledSnapshot(), null);
});

test('温度：按住升温（封顶），松手回落到环境温度，不会低于环境温度', () => {
  assert.equal(stepTemperature({ temp: 26, ambient: 26, holding: true, dt: 1 }), 28.5);
  assert.equal(stepTemperature({ temp: 44, ambient: 26, holding: true, dt: 1 }), WARM_LIMIT);
  assert.equal(stepTemperature({ temp: 30, ambient: 26, holding: false, dt: 1 }), 28.5);
  assert.equal(stepTemperature({ temp: 26.5, ambient: 26, holding: false, dt: 1 }), 26);
  assert.equal(stepTemperature({ temp: 20, ambient: 26, holding: false, dt: 1 }), 20, '低于环境时不动（拖滑块才会改）');
});

// ---------------------------------------------------------------- Timer 调度器（假时钟）
function fakeRuntime() {
  let now = 0;
  let next = 1;
  const queue = new Map();
  return {
    now: () => now,
    setTimeout: (fn, ms) => { const id = next; next += 1; queue.set(id, { fn, at: now + ms }); return id; },
    clearTimeout: (id) => { queue.delete(id); },
    advance(ms) {
      const target = now + ms;
      for (;;) {
        const due = [...queue.entries()].filter(([, entry]) => entry.at <= target).sort((a, b) => a[1].at - b[1].at)[0];
        if (!due) break;
        queue.delete(due[0]);
        now = Math.max(now, due[1].at);
        due[1].fn();
      }
      now = target;
    },
    pending: () => queue.size,
  };
}

test('Timer：周期定时器按 period 触发，ticks 累加；deinit 后不再触发', () => {
  const runtime = fakeRuntime();
  const timers = createTimers(runtime);
  let calls = 0;
  timers.init(0, { mode: TIMER_PERIODIC, period: 100, callback: () => { calls += 1; } });
  runtime.advance(99);
  assert.equal(calls, 0);
  runtime.advance(1);
  assert.equal(calls, 1);
  runtime.advance(500);
  assert.equal(calls, 6);
  assert.deepEqual(timers.info()[0], { mode: 1, period: 100, ticks: 6, active: true });
  timers.deinit(0);
  runtime.advance(1000);
  assert.equal(calls, 6);
  assert.deepEqual(timers.info()[0], { mode: 1, period: 100, ticks: 6, active: false });
  assert.equal(timers.pending(), 0);
});

test('Timer：一次性定时器只触发一次；whenIdle 在它触发后 resolve，周期定时器 deinit 后才 resolve', async () => {
  const runtime = fakeRuntime();
  const timers = createTimers(runtime);
  let fired = 0;
  timers.init(1, { mode: TIMER_ONE_SHOT, period: 50, callback: () => { fired += 1; } });
  let idle = false;
  timers.whenIdle().then(() => { idle = true; });
  runtime.advance(49);
  await Promise.resolve();
  assert.equal(idle, false);
  runtime.advance(1);
  await Promise.resolve();
  assert.equal(fired, 1);
  assert.equal(idle, true);
  runtime.advance(500);
  assert.equal(fired, 1);
  assert.equal(timers.info()[1].active, false);

  timers.init(2, { mode: TIMER_PERIODIC, period: 10, callback: () => {} });
  let idle2 = false;
  timers.whenIdle().then(() => { idle2 = true; });
  runtime.advance(100);
  await Promise.resolve();
  assert.equal(idle2, false, '周期定时器一直在转');
  timers.deinit(2);
  await Promise.resolve();
  assert.equal(idle2, true);
});

test('Timer：主程序占着不放时不补发一大串；重新 init 同一个 Timer 会替换旧的', () => {
  const runtime = fakeRuntime();
  const timers = createTimers(runtime);
  let calls = 0;
  timers.init(0, { mode: TIMER_PERIODIC, period: 100, callback: () => { calls += 1; } });
  // 时钟一下子跳到 1000ms（主程序忙了很久）：只触发一次，之后恢复正常节拍
  runtime.advance(1000);
  assert.ok(calls >= 1 && calls <= 11);
  const before = calls;
  timers.init(0, { mode: TIMER_PERIODIC, period: 500, callback: () => { calls += 100; } });
  runtime.advance(499);
  assert.equal(calls, before);
  runtime.advance(1);
  assert.equal(calls, before + 100);
});

test('Timer：回调里抛异常 → 全部停掉并报给页面', () => {
  const runtime = fakeRuntime();
  const errors = [];
  const timers = createTimers(runtime, { onError: (error) => errors.push(error.message) });
  timers.init(0, { mode: TIMER_PERIODIC, period: 10, callback: () => { throw new Error('boom'); } });
  timers.init(1, { mode: TIMER_PERIODIC, period: 10, callback: () => {} });
  runtime.advance(50);
  assert.deepEqual(errors, ['boom']);
  assert.equal(timers.pending(), 0);
  assert.equal(runtime.pending(), 0);
});

test('桥函数：Timer / I2C / DHT / 灯带的桥函数不抛异常，出错返回 "异常类名:说明"', () => {
  const board = createBoard({ ...DEFAULT_BOARD, dht: { pin: 14 }, oled: { scl: 22, sda: 21 } }, { temp: 31 });
  const runtime = fakeRuntime();
  const bridge = createBridge(board, runtime);
  assert.equal(bridge.dht_measure(14), 31 * 1000 + 60);
  assert.equal(bridge.dht_measure(4), 'OSError:ETIMEDOUT');
  assert.equal(bridge.i2c_scan(22, 21), 0x3c);
  assert.equal(bridge.i2c_scan(21, 22), 0);
  assert.equal(bridge.i2c_write(21, 22, 0x3c, '00'), 'OSError:ENODEV');
  assert.equal(bridge.np_init(5, 0).startsWith('ValueError:'), true);
  assert.equal(bridge.np_init(5, 4), null);
  let ticks = 0;
  assert.equal(bridge.timer_init(0, 1, 20, () => { ticks += 1; }), null);
  runtime.advance(65);
  assert.equal(ticks, 3);
  assert.equal(bridge.timer_deinit(0), null);
  assert.deepEqual(board.snapshot().timers[0], { mode: 1, period: 20, ticks: 3, active: false });
});

// ---------------------------------------------------------------- 改写：time / 库名 / Timer 回调
test('改写：没有 import time 就不改写 time.sleep（运行时才报 NameError，行号不变）', () => {
  const source = 'from machine import Pin\n# 这里漏了一行 import time\nled = Pin(2, Pin.OUT)\nwhile True:\n    led.value(1)\n    time.sleep(0.5)\n';
  const { code, errors } = transformForSim(source);
  assert.deepEqual(errors, []);
  assert.match(code, /\n {4}time\.sleep\(0\.5\)\n/, 'time.sleep 原样保留');
  assert.match(code, /while await _sim_yield\(\) or \( True\):/);
  assert.equal(code.split('\n').length, source.split('\n').length);
  assert.match(transformForSim('import ssd1306, time\nwhile True:\n    time.sleep(1)\n').code, /\(await _sim_sleep\(1\)\)/, 'import a, time 也认');
});

test('改写：课件里的外设库放行；瞎猜的库名放行给运行时的 ImportError；真有但没做的库提示暂不支持', () => {
  for (const name of ['ssd1306', 'dht', 'neopixel', 'framebuf']) assert.deepEqual(transformForSim(`import ${name}\n`).errors, [], name);
  assert.deepEqual(transformForSim('from ssd1306 import SSD1306_I2C\nimport oled_display\nfrom machine import Pin, SoftI2C, I2C, Timer\n').errors, []);
  for (const name of ['network', 'urequests', 'socket', 'bluetooth', 'espnow', 'uasyncio']) {
    assert.match(transformForSim(`import ${name}\n`).errors[0].message, new RegExp(`仿真器暂不支持 ${name}（第 1 行）`));
  }
  assert.match(transformForSim('from machine import SPI\n').errors[0].message, /仿真器暂不支持 machine\.SPI（第 1 行）.*Pin \/ ADC \/ PWM \/ I2C \/ SoftI2C \/ Timer/);
});

test('改写：Timer 回调里 sleep 给中文提示（带 callback= 那一行）；回调里的 while 不改成 await', () => {
  const sleeping = 'from machine import Pin, Timer\nimport time\nled = Pin(2, Pin.OUT)\ndef tick(t):\n    led.value(1)\n    time.sleep(1)\n\ntim = Timer(0)\ntim.init(period=500, callback=tick)\n';
  const result = transformForSim(sleeping);
  assert.equal(result.errors.length, 1);
  assert.equal(result.errors[0].line, 9);
  assert.match(result.errors[0].message, /Timer 的回调函数 tick 里 sleep（第 9 行）：回调要又快又短/);
  assert.equal(result.code, sleeping);

  const looping = 'from machine import Timer\nn = 0\ndef tick(t):\n    global n\n    while n < 3:\n        n += 1\n\nTimer(0).init(period=100, callback=tick)\nwhile True:\n    pass\n';
  const ok = transformForSim(looping);
  assert.deepEqual(ok.errors, []);
  assert.match(ok.code, /^def tick\(t\):/m, '回调保持普通函数');
  assert.doesNotMatch(ok.code, /while await _sim_yield\(\) or \( n < 3\)/, '回调里的 while 不加让出点');
  assert.match(ok.code, /while await _sim_yield\(\) or \( True\):/, '主循环照常加');
});

test('报错翻译：ENODEV / ETIMEDOUT / 没 import time / 瞎猜的库名', () => {
  assert.match(describeError('Traceback (most recent call last):\n  File "<stdin>", line 4, in <module>\nOSError: [Errno 19] ENODEV\n').title, /I2C 设备没有回应/);
  assert.match(describeError('Traceback (most recent call last):\n  File "<stdin>", line 4, in <module>\nOSError: [Errno 110] ETIMEDOUT\n').title, /传感器没有回应/);
  const time = describeError('Traceback (most recent call last):\n  File "<stdin>", line 6, in <module>\nNameError: name \'time\' isn\'t defined\n');
  assert.equal(time.line, 6);
  assert.match(time.hint, /没有写 import time/);
  const lib = describeError('Traceback (most recent call last):\n  File "<stdin>", line 1, in <module>\nImportError: no module named \'oled_display\'\n');
  assert.equal(lib.line, 1);
  assert.match(lib.title, /找不到模块 “oled_display”/);
  assert.match(lib.hint, /随口编一个库名/);
});

// ---------------------------------------------------------------- 模块识别 / 接线 / 场景
const HELLO = (id, kind, label, pins = ['G', 'V', 'S']) => ({ id, kind, label, pins });

test('模块识别：按 kind / 丝印 / 名字认出角色；认不出的当 generic（照样画）', () => {
  const roles = (part) => classifyPart({ pins: ['G', 'V', 'S'], ...part });
  assert.equal(roles({ id: 'o', kind: 'display', label: 'OLED 显示屏', pins: ['VCC', 'GND', 'SCL', 'SDA'] }), 'oled');
  assert.equal(roles({ id: 'x', kind: 'x', label: '随便叫什么', pins: ['VCC', 'GND', 'SCL', 'SDA'] }), 'oled', '丝印有 SCL + SDA 就是 I2C 屏');
  assert.equal(roles({ id: 'dht', kind: 'sensor', label: 'DHT11 温湿度模块' }), 'dht');
  assert.equal(roles({ id: 'a', kind: 'sensor', label: '光敏模块' }), 'light');
  assert.equal(roles({ id: 'b', kind: 'input', label: '按钮模块' }), 'button');
  assert.equal(roles({ id: 'c', kind: 'output', label: '蜂鸣器' }), 'buzzer');
  assert.equal(roles({ id: 'd', kind: 'output', label: 'WS2812 灯带' }), 'strip');
  assert.equal(roles({ id: 'e', kind: 'led', label: 'LED 灯模块' }), 'led');
  assert.equal(roles({ id: 'f', kind: 'thing', label: '舵机' }), 'generic');
  assert.equal(classifyPart({ id: 'esp32', kind: 'board', label: 'ESP32', pins: ['3V3'] }), 'board');
});

test('接线 → 虚拟板子配置：按钮 / DHT11 / 光敏 / 蜂鸣器 / OLED 各接在哪个脚', () => {
  const wiring = minimalWiring([['button', 14], ['buzzer', 13], ['dht', 4], ['light', 35], ['oled', { scl: 18, sda: 19 }]]);
  const config = boardConfigFor(wiring);
  assert.deepEqual(config.buttons, { boot: { pin: 0 }, button: { pin: 14 } });
  assert.equal(config.dht.pin, 4);
  assert.deepEqual(config.analog.light, { pin: 35 });
  assert.deepEqual(config.buzzers, [13]);
  assert.deepEqual(config.oled, { scl: 18, sda: 19, addr: 0x3c });
  assert.deepEqual(boardConfigFor(null).buzzers, []);
  assert.equal(boardConfigFor(null).oled, null);
  const bindings = moduleBindings(wiring);
  assert.deepEqual(bindings.oled, { role: 'oled', scl: 18, sda: 19 });
  assert.deepEqual(bindings.button, { role: 'button', signalPin: 14 });
});

test('有课件接线数据就用它；数据缺这一课必需的模块（或 noWiring）就退回最小场景', () => {
  const fallback = SIM_LESSONS[7].fallbackWiring;
  assert.equal(pickWiring(null, fallback, ['dht', 'oled']), fallback);
  assert.equal(pickWiring({ noWiring: true, parts: [], connections: [] }, fallback, ['dht']), fallback);
  const onlyDht = { noWiring: false, parts: [{ id: 'esp32', kind: 'board', label: 'ESP32 开发板', pins: ['3V3', 'GND', 'GPIO14'] }, HELLO('dht', 'sensor', 'DHT11 温湿度传感器')], connections: [{ from: 'dht.S', to: 'esp32.GPIO14', role: 'signal' }] };
  assert.deepEqual(missingRoles(onlyDht, ['dht', 'oled']), ['oled']);
  assert.equal(pickWiring(onlyDht, fallback, ['dht', 'oled']), fallback);
  assert.equal(pickWiring(onlyDht, fallback, ['dht']), onlyDht, '必需的模块齐了就用课件数据');
  // 课件数据可以换引脚：画面和板子配置跟着变
  const moved = { ...onlyDht, parts: [onlyDht.parts[0], onlyDht.parts[1]], connections: [{ from: 'dht.S', to: 'esp32.GPIO4', role: 'signal' }] };
  moved.parts[0] = { ...moved.parts[0], pins: ['3V3', 'GND', 'GPIO4'] };
  assert.equal(boardConfigFor(moved).dht.pin, 4);
});

test('每个可仿真的课：场景能排版，模块角色和引脚绑定齐全，连线多时自动收紧', () => {
  for (const id of SIM_LESSON_IDS) {
    const lesson = SIM_LESSONS[id];
    assert.ok(lesson, `第 ${id} 课缺配置`);
    const scene = buildScene(lesson);
    assert.ok(scene.width > 0 && scene.height > 0, `第 ${id} 课`);
    for (const module of scene.modules) {
      assert.notEqual(module.role, 'generic', `第 ${id} 课的 ${module.id} 没认出来`);
      if (module.role === 'oled') assert.ok(module.scl && module.sda, `第 ${id} 课 OLED 引脚`);
      else assert.ok(module.signalPin !== null, `第 ${id} 课 ${module.id} 的信号脚`);
    }
    assert.equal(missingRoles(lesson.wiring, lesson.requires || []).length, 0, `第 ${id} 课缺必需模块`);
  }
  const heavy = buildScene(SIM_LESSONS[14]);
  assert.equal(heavy.crowded, true);
  assert.equal(heavy.hasOled, true);
  assert.ok(heavy.wires.every((wire) => wire.role === 'signal'), '拥挤时只画信号线');
  assert.ok(heavy.width <= 420, `第 14 课画面宽 ${heavy.width} 应收得够窄`);
  assert.equal(buildScene(SIM_LESSONS[8]).crowded, false);
  assert.equal(buildScene(SIM_LESSONS[8]).wires.length, 6, '第 8 课 6 条线都画');
  assert.equal(buildScene(SIM_LESSONS[2]).wired, false);
});

test('第 9 课灯带从课件接线数据取用 VCC/GND/DIN，后备场景也使用 5V', () => {
  const lesson = SIM_LESSONS[9];
  assert.equal(lesson.wiring.source.file, SIM_LESSON_FILES[9]);
  for (const wiring of [lesson.wiring, lesson.fallbackWiring]) {
    const scene = buildScene({ ...lesson, wiring });
    assert.deepEqual(scene.modules[0].pins.map(({ name }) => name), ['VCC', 'GND', 'DIN']);
    assert.deepEqual(scene.board.pins.map(({ name }) => name), ['5V', 'GND', 'GPIO5']);
    assert.equal(scene.modules[0].signalPin, 5);
    assert.ok(wiring.connections.some(({ from, to, role }) => from === 'strip.VCC' && to === 'esp32.5V' && role === 'power'));
  }
});

test('紧凑版式：几何参数覆盖后更窄更矮，默认行为不变', () => {
  const data = SIM_LESSONS[13].wiring;
  const normal = layoutWiring(data);
  const compact = layoutWiring(data, { geometry: COMPACT_GEOMETRY });
  assert.ok(compact.width < normal.width);
  assert.ok(compact.height < normal.height);
  assert.equal(layoutWiring(data).width, normal.width, '不传 options 时结果一样');
});

// ---------------------------------------------------------------- 课件代码
test('每个可仿真的课：默认代码取自课件、能改写、行数不变；没有代码的课不在表里', () => {
  const defaults = extractSimDefaultCode(repoRoot);
  assert.deepEqual(Object.keys(defaults).map(Number), SIM_LESSON_IDS);
  assert.deepEqual(Object.keys(SIM_LESSON_FILES).map(Number), SIM_LESSON_IDS);
  for (const [lesson, code] of Object.entries(defaults)) {
    const result = transformForSim(code);
    assert.deepEqual(result.errors, [], `第 ${lesson} 课`);
    assert.equal(result.code.split('\n').length, code.split('\n').length, `第 ${lesson} 课行数`);
  }
  for (const noCode of [11, 12, 15, 16, 16.5]) assert.ok(!SIM_LESSON_IDS.includes(noCode));
  // 第 5 课默认就是出错的版本（课件第 6 页，漏冒号），不替学生修好
  assert.match(defaults[5], /^while True {7}# 这里漏了冒号 :$/m);
  // 第 7 课默认代码 = 课件第 8 页（接线 + 初始化）+ 第 9 页（主循环）
  assert.deepEqual(SIM_DEFAULT_PAGES[7], [8, 9]);
  assert.match(defaults[7], /THRESHOLD = 30[^\n]*\n\nwhile True:\n {4}try:/);
  assert.match(defaults[4], /oled\.text\('Hello', 0, 0\)/);
  assert.match(defaults[9], /neopixel\.NeoPixel\(Pin\(5\), 10\)/);
  assert.match(defaults[13], /light = ADC\(Pin\(34\)\)/);
  assert.match(defaults[14], /THRESHOLD = 1000/);
  assert.deepEqual(defaultPagesOf(repoRoot)[5], [6]);
});

test('可载入的课件页：第 5 课四个出错版本，第 4 课含“AI 猜的库名”，每页都能被改写', () => {
  const pages = extractSimPages(repoRoot);
  assert.deepEqual(Object.keys(pages[5]).map(Number), [6, 9, 10, 11]);
  assert.deepEqual(Object.keys(pages[4]).map(Number), [3, 6]);
  assert.match(pages[4][3], /^import oled_display/);
  assert.deepEqual(Object.keys(pages[10]).map(Number), [10, 11, 12]);
  assert.deepEqual(Object.keys(pages[7]), [], '第 7 课的两页已经拼成默认代码');
  for (const [lesson, byPage] of Object.entries(pages)) {
    for (const [page, code] of Object.entries(byPage)) assert.deepEqual(transformForSim(code).errors, [], `第 ${lesson} 课第 ${page} 页`);
  }
  for (const id of SIM_LESSON_IDS) {
    for (const page of Object.keys(SIM_LESSONS[id].pageLabels)) {
      assert.ok(pages[id][page] !== undefined || Number(page) === defaultPagesOf(repoRoot)[id][0], `第 ${id} 课的页标签 ${page} 没有对应代码页`);
    }
  }
});

test('源文件大小：仿真相关的每个文件都不超过 1000 行', () => {
  const dirs = [join(repoRoot, 'src/components/sim'), join(repoRoot, 'scripts/tests'), join(repoRoot, 'scripts/tests/lib')];
  for (const dir of dirs) {
    for (const file of readdirSync(dir).filter((name) => /\.(jsx?|mjs)$/.test(name))) {
      const lines = readFileSync(join(dir, file), 'utf8').split('\n').length;
      assert.ok(lines <= 1000, `${file} 有 ${lines} 行`);
    }
  }
});

// ---------------------------------------------------------------- 真 MicroPython wasm
test('wasm：第 4 课课件代码——OLED 上画出 Hello，显存和 MicroPython framebuf 完全一致；两种 import 写法都行', wasm('oledHello'));
test('wasm：OLED 的画图 API（text / pixel / rect / fill_rect / hline / vline / line / invert / poweroff）', wasm('oledDrawing'));
test('wasm：I2C 引脚接反 / 地址不对 = ENODEV，scan() 只在接对时找到 0x3C', wasm('i2cWiring'));
test('wasm：第 5 课四个出错版本——报错行号和课件说的一致，学生改对后能跑通', wasm('lesson5Bugs'));
test('wasm：第 4 课 AI 猜的库名 → 第 1 行 ImportError', wasm('lesson4GuessedLibrary'));
test('wasm：第 7 课——升温后 OLED 出现 ALARM、LED 亮，measure 之前读到 0，接错脚走 except OSError', wasm('lesson7Temperature'));
test('wasm：第 9 课灯带——write() 之前不变、for 循环点亮整排、跑马灯颜色逐颗移动、越界给中文提示', wasm('lesson9Strip'));
test('wasm：第 6 课 Timer——按周期触发、跟主程序 sleep 并行、脚本结束后继续跑、一次性只触发一次', wasm('timerScheduling'));
test('wasm：Timer 回调里出错 → 报给页面，行号是回调函数里的那一行', wasm('timerCallbackError'));
test('wasm：Timer 回调是 async（会等待）→ 报给页面', wasm('timerAsyncCallback'));
test('wasm：第 10 课蜂鸣器——课件的无源蜂鸣器用 PWM 按按钮响、PWM 频率就是音调', wasm('lesson10Buzzer'));
test('wasm：第 10 课教学点——无源蜂鸣器只用 Pin.value(1) 驱动只会咔一下，不会持续响', wasm('lesson10BuzzerClick'));
for (const id of SIM_LESSON_IDS) {
  test(`wasm：第 ${id} 课的课件默认代码能在仿真器里跑起来${id === 5 ? '（故意出错：第 4 行 SyntaxError）' : ''}`, () => runWasmCase('esp32-sim-cases-devices.mjs', 'lessonRuns', 90000, id));
}
