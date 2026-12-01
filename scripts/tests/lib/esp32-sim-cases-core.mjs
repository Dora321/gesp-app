// 用真正的 MicroPython wasm 跑的 case（每个 case 一个 worker 线程）。
import { assert, defaultCode, describeError, newSession, runSource, transformForSim } from './esp32-sim-wasm.mjs';

export async function legacyCase1() {
  const session = await newSession();
  await runSource(session, defaultCode[1]);
  assert.equal(session.board.snapshot().pins[2].brightness, 1);
}

export async function legacyCase2() {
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
}

export async function legacyCase3() {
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
}

export async function legacyCase4() {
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
}

export async function legacyCase5() {
  const session = await newSession();
  await assert.rejects(
    runSource(session, 'from machine import Pin\n\nled = Pin(34, Pin.OUT)\n'),
    (error) => { const info = describeError(error.message); return info.line === 3 && /GPIO34/.test(error.message); },
  );
  await assert.rejects(
    runSource(session, 'import machine\nx = 1\nmachine.SPI(0)\n'),
    (error) => { const info = describeError(error.message); return info.line === 3 && info.title === '仿真器暂不支持 machine.SPI'; },
  );
  await assert.rejects(runSource(session, 'led.value(1)\n'), (error) => describeError(error.message).title.includes('还没定义的名字'));
}

export async function legacyCase6() {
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
}
