// ESP32 浏览器仿真器：machine 垫片的纯逻辑、课件默认代码提取、协作式改写、报错翻译，
// 以及用真正的 MicroPython wasm 跑一遍（node 里直接读 npm 包，和浏览器里是同一份产物）。
import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { loadMicroPython } from '@micropython/micropython-webassembly-pyscript';
import {
  ADC_ATTEN, ADC_WIDTH, PIN, SimError, createBoard, dutyToBrightness, duty10To16, duty16To10, lightToVolts, voltsToAdc,
} from '../../src/components/sim/simCore.js';
import { createBridge, guard } from '../../src/components/sim/simBridge.js';
import { createSession } from '../../src/components/sim/simRuntime.js';
import { transformForSim, lex } from '../../src/components/sim/pyTransform.js';
import { describeError, parseTraceback } from '../../src/components/sim/pyErrors.js';
import { buildScene, moduleBindings } from '../../src/components/sim/sceneLayout.js';
import { SIM_LESSONS } from '../../src/components/sim/simConfig.js';
import { SIM_LESSON_IDS } from '../../src/components/sim/simLessons.js';
import { SIM_LESSON_FILES, extractSimDefaultCode } from '../lib/esp32-sim-code.mjs';

const repoRoot = fileURLToPath(new URL('../../', import.meta.url));
const defaultCode = extractSimDefaultCode(repoRoot);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// ---------------------------------------------------------------- 引脚
test('输出引脚：value 写入后读回；多次 Pin(2) 看到的是同一个引脚', () => {
  const board = createBoard();
  board.pinInit(2, PIN.OUT);
  assert.equal(board.pinRead(2), 0);
  board.pinWrite(2, 1);
  assert.equal(board.pinRead(2), 1);
  assert.equal(board.brightness(2), 1);
  board.pinWrite(2, 0);
  assert.equal(board.brightness(2), 0);
});

test('输入引脚：悬空读 0，内部上拉读 1，下拉读 0', () => {
  const board = createBoard();
  board.pinInit(4, PIN.IN);
  assert.equal(board.pinRead(4), 0);
  board.pinInit(4, PIN.IN, PIN.PULL_UP);
  assert.equal(board.pinRead(4), 1);
  board.pinInit(4, PIN.IN, PIN.PULL_DOWN);
  assert.equal(board.pinRead(4), 0);
});

test('BOOT 键：GPIO0 板上外接上拉，平时读 1，按下读 0，松开回到 1', () => {
  const board = createBoard();
  board.pinInit(0, PIN.IN);
  assert.equal(board.pinRead(0), 1);
  board.setInput('boot', true);
  assert.equal(board.pinRead(0), 0);
  board.setInput('boot', false);
  assert.equal(board.pinRead(0), 1);
});

test('输入变化会通知监听者，重复设置同一个值不会', () => {
  const board = createBoard();
  let calls = 0;
  board.onChange(() => { calls += 1; });
  board.setInput('boot', true);
  board.setInput('boot', true);
  board.setInput('light', 30);
  board.setInput('light', 30);
  assert.equal(calls, 2);
});

test('用错引脚给出中文提示：input-only 不能输出、不存在的脚、闪存脚、没有 ADC 的脚', () => {
  const board = createBoard();
  assert.throws(() => board.pinInit(34, PIN.OUT), (error) => error instanceof SimError && error.pyType === 'ValueError' && /GPIO34.*输入/.test(error.message));
  assert.throws(() => board.pinRead(99), /GPIO99 不存在/);
  assert.throws(() => board.pinRead(7), /闪存/);
  assert.throws(() => board.adcConfigure(5), /GPIO5 没有模拟输入/);
  assert.throws(() => board.pwmInit(35, 1000, 0), /只能做输入/);
});

// ---------------------------------------------------------------- ADC
test('ADC 映射：光线 0~100% → 0~3.3V → 0~4095（11dB 量程 0~3.3V）', () => {
  assert.equal(lightToVolts(0), 0);
  assert.equal(lightToVolts(100), 3.3);
  assert.equal(voltsToAdc(lightToVolts(0), ADC_ATTEN.ATTN_11DB), 0);
  assert.equal(voltsToAdc(lightToVolts(100), ADC_ATTEN.ATTN_11DB), 4095);
  assert.equal(voltsToAdc(lightToVolts(50), ADC_ATTEN.ATTN_11DB), 2048);
  assert.equal(voltsToAdc(lightToVolts(200), ADC_ATTEN.ATTN_11DB), 4095, '超过 100% 也只会到满量程');
});

test('ADC：默认 0dB 量程只有 1.1V，光线一亮就削顶；位宽决定最大值', () => {
  assert.equal(voltsToAdc(3.3, ADC_ATTEN.ATTN_0DB), 4095);
  assert.equal(voltsToAdc(0.55, ADC_ATTEN.ATTN_0DB), 2048);
  assert.equal(voltsToAdc(3.3, ADC_ATTEN.ATTN_11DB, ADC_WIDTH.WIDTH_10BIT), 1023);
  assert.equal(voltsToAdc(3.3, ADC_ATTEN.ATTN_11DB, ADC_WIDTH.WIDTH_9BIT), 511);
  assert.throws(() => voltsToAdc(1, 9), /atten/);
});

test('ADC 读数跟着光线滑块走，read_u16 / read_uv 口径一致', () => {
  const board = createBoard(undefined, { light: 25 });
  board.adcConfigure(34, { atten: ADC_ATTEN.ATTN_11DB });
  assert.equal(board.adcRead(34), voltsToAdc(lightToVolts(25), ADC_ATTEN.ATTN_11DB));
  board.setInput('light', 100);
  assert.equal(board.adcRead(34), 4095);
  assert.equal(board.adcReadU16(34), 65535);
  assert.equal(board.adcReadUv(34), 3300000);
  assert.equal(board.snapshot().adc[34], 4095, '最近一次读数会进快照给页面显示');
});

// ---------------------------------------------------------------- PWM
test('PWM：占空比 → LED 亮度，duty 与 duty_u16 两种口径互转能原样往返', () => {
  assert.equal(dutyToBrightness(0), 0);
  assert.equal(dutyToBrightness(1023), 1);
  assert.ok(Math.abs(dutyToBrightness(512) - 0.5) < 0.001);
  assert.equal(duty10To16(1023), 65535);
  assert.equal(duty16To10(65535), 1023);
  for (const duty of [0, 1, 100, 512, 921, 1023]) assert.equal(duty16To10(duty10To16(duty)), duty);
});

test('PWM 接管引脚：有 PWM 按占空比，PWM 关掉后回到高低电平', () => {
  const board = createBoard();
  board.pinInit(2, PIN.OUT);
  board.pinWrite(2, 1);
  board.pwmInit(2, 1000, 256);
  assert.ok(Math.abs(board.brightness(2) - 256 / 1023) < 0.002);
  assert.deepEqual(board.pwmState(2), { freq: 1000, duty: 256, duty16: duty10To16(256) });
  board.pwmInit(2, null, null, 65535);
  assert.equal(board.brightness(2), 1);
  board.pwmDeinit(2);
  assert.equal(board.brightness(2), 1, '回到数字电平（之前写的是 1）');
});

test('PWM 默认 5000 Hz、占空比 0；数值越界给出中文提示', () => {
  const board = createBoard();
  board.pwmInit(2, null, null);
  assert.deepEqual(board.pwmState(2), { freq: 5000, duty: 0, duty16: 0 });
  assert.throws(() => board.pwmInit(2, 1000, 2000), /duty 要在 0~1023/);
  assert.throws(() => board.pwmInit(2, 0, 10), /频率/);
});

// ---------------------------------------------------------------- 桥
test('桥函数不抛异常：出错返回 "异常类名:中文说明"，正常返回值或 null', () => {
  const board = createBoard();
  const bridge = createBridge(board, { now: () => 0, setTimeout });
  assert.equal(bridge.pin_read(0), 1);
  assert.equal(bridge.pin_write(2, 1), null);
  assert.match(bridge.pin_init(34, PIN.OUT, -1, null), /^ValueError:GPIO34/);
  assert.match(bridge.adc_config(5, null, null), /^ValueError:GPIO5/);
  assert.equal(bridge.pwm_get(2, 0), 5000);
  assert.match(guard(() => { throw new Error('boom'); })(), /^RuntimeError:boom/);
});

// ---------------------------------------------------------------- 课件默认代码
test('默认代码来自课件代码页：三课都有、按课件原样含注释', () => {
  assert.deepEqual(Object.keys(defaultCode).map(Number), SIM_LESSON_IDS);
  assert.equal(defaultCode[1], 'from machine import Pin\n\nled = Pin(2, Pin.OUT)\nled.value(1)\n');
  assert.match(defaultCode[3], /btn = Pin\(0, Pin\.IN\)/);
  assert.match(defaultCode[3], /if btn\.value\(\) == 0:   # 0 代表按下/);
  assert.match(defaultCode[8], /light\.atten\(ADC\.ATTN_11DB\)   # 量程设到 0~3\.3V/);
  assert.match(defaultCode[8], /# 光线越暗\(value越小\)，灯越亮/);
  assert.match(defaultCode[8], /time\.sleep\(0\.1\)/);
  for (const file of Object.values(SIM_LESSON_FILES)) assert.match(file, /^第0[138]课_.+\.html$/);
});

test('三课的默认代码都能被改写、没有“暂不支持”的写法，且行数不变', () => {
  for (const [lesson, code] of Object.entries(defaultCode)) {
    const result = transformForSim(code);
    assert.deepEqual(result.errors, [], `第 ${lesson} 课`);
    assert.equal(result.code.split('\n').length, code.split('\n').length, `第 ${lesson} 课行数必须不变`);
  }
});

test('每一课的仿真配置都有默认代码，接线数据里的模块能绑到引脚', () => {
  for (const id of SIM_LESSON_IDS) assert.ok(SIM_LESSONS[id], `缺少第 ${id} 课配置`);
  assert.deepEqual(moduleBindings(SIM_LESSONS[8].wiring), { light: { signalPin: 34 }, led: { signalPin: 2 } });
  const scene = buildScene(SIM_LESSONS[8]);
  assert.equal(scene.wired, true);
  assert.deepEqual(scene.modules.map((module) => [module.id, module.signalPin]).sort(), [['led', 2], ['light', 34]]);
  assert.equal(scene.wires.length, 6);
  assert.equal(buildScene(SIM_LESSONS[3]).wired, false);
});

// ---------------------------------------------------------------- 改写
test('改写：sleep 和 while 开头变成 await，换行一个不增不减', () => {
  const source = 'import time\nwhile True:\n    time.sleep(0.5)\n';
  const { code, errors, changed } = transformForSim(source);
  assert.deepEqual(errors, []);
  assert.equal(changed, true);
  assert.equal(code, 'import time\nwhile await _sim_yield() or ( True):\n    (await _sim_sleep(0.5))\n');
});

test('改写：函数里有 sleep / while，函数变 async，调用处加 await（含方法）', () => {
  const source = [
    'import time',
    'def blink():',
    '    time.sleep_ms(100)',
    'def twice():',
    '    blink()',
    '    blink()',
    'class R:',
    '    def go(self):',
    '        self.step()',
    '    def step(self):',
    '        while self.n < 3: self.n += 1',
    'r = R()',
    'r.go()',
    'twice()',
  ].join('\n');
  const { code, errors } = transformForSim(source);
  assert.deepEqual(errors, []);
  assert.match(code, /async def blink\(\):\n {4}\(await _sim_sleep_ms\(100\)\)/);
  assert.match(code, /async def twice\(\):\n {4}\(await blink\(\)\)\n {4}\(await blink\(\)\)/);
  assert.match(code, /async def go\(self\):\n {8}\(await self\.step\(\)\)/);
  assert.match(code, /while await _sim_yield\(\) or \( self\.n < 3\): self\.n \+= 1/);
  assert.match(code, /\n\(await r\.go\(\)\)\n\(await twice\(\)\)$/);
  assert.equal(code.split('\n').length, source.split('\n').length);
});

test('改写：别名导入、字符串和注释里的 time.sleep 不动', () => {
  const source = 'import time as t\nfrom time import sleep_ms as nap\nprint("t.sleep(1)")  # t.sleep(2)\nt.sleep(1)\nnap(5)\n';
  const { code, errors } = transformForSim(source);
  assert.deepEqual(errors, []);
  assert.equal(code, 'import time as t\nfrom time import sleep_ms as nap\nprint("t.sleep(1)")  # t.sleep(2)\n(await _sim_sleep(1))\n(await _sim_sleep_ms(5))\n');
});

test('改写：不会因为 while 在没有等待点的函数里就把调用全部改坏（普通函数不变）', () => {
  const { code, errors, changed } = transformForSim('def add(a, b):\n    return a + b\nprint(add(1, 2))\n');
  assert.deepEqual(errors, []);
  assert.equal(changed, false);
  assert.equal(code, 'def add(a, b):\n    return a + b\nprint(add(1, 2))\n');
});

test('改写：不支持的写法给出带行号的中文错误，而不是悄悄跑歪', () => {
  const cases = [
    ['import network\n', /仿真器暂不支持 network（第 1 行）/],
    ['from machine import I2C\n', /仿真器暂不支持 machine\.I2C（第 1 行）/],
    ['import time\nx = [time.sleep(i) for i in range(3)]\n', /推导式.*第 2 行/],
    ['import time\ny = lambda: time.sleep(1)\n', /lambda.*第 2 行/],
    ['import time\nclass A:\n    def __init__(self):\n        time.sleep(1)\n', /特殊方法.*第 3 行/],
    ['import asyncio\n', /仿真器暂不支持 asyncio/],
  ];
  for (const [source, pattern] of cases) {
    const result = transformForSim(source);
    assert.ok(result.errors.length > 0, source);
    assert.match(result.errors.map((error) => error.message).join('\n'), pattern);
    assert.equal(result.code, source, '有错误时代码原样返回，不运行');
  }
});

test('词法：括号里的换行、三引号字符串、续行符都属于同一个逻辑行', () => {
  const lines = lex('x = (1,\n     2)\ns = """a\nb"""\ny = 1 + \\\n    2\nz = 3\n');
  assert.equal(lines.length, 4);
  assert.deepEqual(lines.map((line) => line.line), [1, 3, 5, 7]);
});

// ---------------------------------------------------------------- 报错
test('traceback 解析：取最深一层学生代码的行号，垫片里的行号不算', () => {
  const text = 'Traceback (most recent call last):\n  File "<stdin>", line 3, in <module>\n  File "/lib/machine.py", line 41, in __init__\n  File "/lib/machine.py", line 10, in _c\nValueError: GPIO34 只能做输入（input-only），不能设成 Pin.OUT\n';
  const parsed = parseTraceback(text);
  assert.equal(parsed.line, 3);
  assert.equal(parsed.type, 'ValueError');
  assert.equal(parsed.frames.length, 3);
  const described = describeError(text);
  assert.equal(described.line, 3);
  assert.match(described.hint, /GPIO34/);
  assert.match(described.traceback, /Traceback/);
});

test('常见 Python 报错有中文提示', () => {
  const name = describeError('Traceback (most recent call last):\n  File "<stdin>", line 7, in <module>\nNameError: name \'btn\' isn\'t defined\n');
  assert.equal(name.line, 7);
  assert.match(name.title, /还没定义的名字 “btn”/);
  assert.match(describeError('Traceback (most recent call last):\n  File "<stdin>", line 2\nSyntaxError: invalid syntax\n').title, /语法错误/);
  assert.match(describeError('Traceback (most recent call last):\n  File "<stdin>", line 4, in <module>\nZeroDivisionError: divide by zero\n').title, /除数不能是 0/);
  assert.match(describeError('Traceback (most recent call last):\n  File "<stdin>", line 1, in <module>\nImportError: no module named \'dht\'\n').title, /找不到模块 “dht”/);
  const unsupported = describeError('Traceback (most recent call last):\n  File "<stdin>", line 5, in <module>\nNotImplementedError: 仿真器暂不支持 machine.I2C\n');
  assert.equal(unsupported.title, '仿真器暂不支持 machine.I2C');
});

// ---------------------------------------------------------------- 真正的 MicroPython wasm
async function newSession({ inputs, serial = [] } = {}) {
  return createSession({ loadMicroPython, config: undefined, inputs, onSerial: (text) => serial.push(text) });
}
const runSource = (session, source) => {
  const result = transformForSim(source);
  assert.deepEqual(result.errors, []);
  return session.run(result.code);
};

test('wasm：第 1 课课件代码运行后板载 LED 亮', async () => {
  const session = await newSession();
  await runSource(session, defaultCode[1]);
  assert.equal(session.board.snapshot().pins[2].brightness, 1);
});

test('wasm：第 8 课课件代码——光线越暗灯越亮，print 到串口，sleep 不阻塞事件循环', async () => {
  const serial = [];
  const session = await newSession({ serial, inputs: { light: 100 } });
  const frames = [];
  session.board.onChange(() => frames.push(session.board.brightness(2)));
  // 课件的 while True 本该永远跑；这里把循环改成 6 圈，其余原样。
  const source = defaultCode[8].replace('while True:', 'for _ in range(6):');
  setTimeout(() => session.board.setInput('light', 0), 120);
  const ticks = [];
  const timer = setInterval(() => ticks.push(Date.now()), 10);
  await runSource(session, source);
  clearInterval(timer);
  assert.ok(ticks.length > 20, `sleep 期间事件循环应当继续转，实际只转了 ${ticks.length} 次`);
  const printed = serial.join('');
  assert.match(printed, /light: 4095/);
  assert.match(printed, /light: 0/);
  assert.equal(session.board.brightness(2), 1, '最后一圈光线为 0，灯全亮');
  assert.ok(frames.some((value) => value < 0.01), '光线最亮时灯是暗的');
});

test('wasm：第 3 课课件代码（没有 sleep 的忙等循环）——按住 BOOT 灯亮、松开灭，下一次读取就能读到', async () => {
  const session = await newSession();
  const events = [];
  session.board.onChange(() => events.push({ at: Date.now(), led: session.board.brightness(2) }));
  const source = defaultCode[3].replace('while True:', 'import time\nstart = time.ticks_ms()\nwhile time.ticks_diff(time.ticks_ms(), start) < 500:');
  const pressedAt = { value: 0 };
  setTimeout(() => { pressedAt.value = Date.now(); session.board.setInput('boot', true); }, 150);
  setTimeout(() => session.board.setInput('boot', false), 300);
  await session.run(transformForSim(source).code);
  const on = events.find((event) => event.led === 1);
  assert.ok(on, '按下后 LED 亮');
  assert.ok(on.at - pressedAt.value < 150, `按下后应当很快读到，实际 ${on.at - pressedAt.value}ms`);
  assert.equal(events.at(-1).led, 0, '松开后 LED 灭');
});

test('wasm：学生自己写的闪烁（函数里 sleep）能跑，函数被改成 async', async () => {
  const session = await newSession();
  const levels = [];
  session.board.onChange(() => levels.push(session.board.brightness(2)));
  await runSource(session, [
    'from machine import Pin',
    'import time',
    'led = Pin(2, Pin.OUT)',
    'def blink():',
    '    led.on()',
    '    time.sleep_ms(30)',
    '    led.off()',
    '    time.sleep_ms(30)',
    'for _ in range(3):',
    '    blink()',
  ].join('\n'));
  assert.deepEqual(levels, [0, 1, 0, 1, 0, 1, 0], '第一个 0 是 Pin(2, Pin.OUT) 初始化');
});

test('wasm：运行时报错带学生代码的行号；machine 里没有的功能给“仿真器暂不支持”', async () => {
  const session = await newSession();
  await assert.rejects(
    runSource(session, 'from machine import Pin\n\nled = Pin(34, Pin.OUT)\n'),
    (error) => { const info = describeError(error.message); return info.line === 3 && /GPIO34/.test(error.message); },
  );
  await assert.rejects(
    runSource(session, 'import machine\nx = 1\nmachine.I2C(0)\n'),
    (error) => { const info = describeError(error.message); return info.line === 3 && info.title === '仿真器暂不支持 machine.I2C'; },
  );
  await assert.rejects(runSource(session, 'led.value(1)\n'), (error) => describeError(error.message).title.includes('还没定义的名字'));
});

test('wasm：Pin 的细节——上拉、value()/on()/off()、ADC 默认 0dB 削顶、PWM 默认值', async () => {
  const serial = [];
  const session = await newSession({ serial, inputs: { light: 100 } });
  await runSource(session, [
    'from machine import Pin, ADC, PWM',
    'p = Pin(4, Pin.IN, Pin.PULL_UP)',
    'print(p.value(), Pin(0).value())',
    'o = Pin(2, Pin.OUT, value=1)',
    'print(o.value())',
    'o.off()',
    'print(o.value())',
    'a = ADC(Pin(34))',
    'print(a.read())',
    'a.atten(ADC.ATTN_11DB)',
    'print(a.read(), a.read_u16())',
    'w = PWM(Pin(5))',
    'print(w.freq(), w.duty())',
    'w.duty_u16(65535)',
    'print(w.duty())',
  ].join('\n'));
  assert.equal(serial.join(''), '1 1\n1\n0\n4095\n4095 65535\n5000 0\n1023\n');
});
