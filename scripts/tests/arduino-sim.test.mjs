import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { extractCoursewareBlocks } from '../extract-courseware-code.mjs';
import { extractArduinoDefaults } from '../lib/arduino-sim-code.mjs';
import { compileArduino } from '../../src/components/arduino-sim/compileArduino.js';
import { ArduinoError, IDE_NOTE } from '../../src/components/arduino-sim/diagnostics.js';
import { runArduino } from '../../src/components/arduino-sim/runArduino.js';
import { arduinoLessons, connections, initialInputs } from '../../src/components/arduino-sim/simConfig.js';
import { hasArduinoSim } from '../../src/components/arduino-sim/simLessons.js';
import { createUno, createUnoClock } from '../../src/components/arduino-sim/unoHardware.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const blocks = extractCoursewareBlocks(root).filter((block) => block.course === 'arduino' && block.language === 'arduino');
const { entries } = JSON.parse(readFileSync(new URL('../courseware-code-allowlist.json', import.meta.url), 'utf8'));
const defaults = extractArduinoDefaults(root);
const teachingErrors = new Map([
  ['2/6', [7, /末尾少了分号/]],
  ['2/22', [6, /末尾少了分号/]],
  ['13/12', [10, /找不到函数 readDistance/]],
  ['14/4', [15, /缺少右花括号/]],
  ['14/12', [9, /区分大小写.*Serial/]],
  ['14/13', [9, /中文标点/]],
]);

function diagnostic(line, pattern) {
  return (error) => {
    assert.ok(error instanceof ArduinoError);
    assert.equal(error.line, line, error.message);
    assert.match(error.message, pattern);
    assert.match(error.message, new RegExp(`^第 ${line} 行`));
    assert.ok(error.message.endsWith(IDE_NOTE));
    return true;
  };
}

function board(lesson, inputs = {}, startUs = 0) {
  const events = [];
  const clock = createUnoClock({ virtual: true, startUs });
  const uno = createUno({
    clock, modules: arduinoLessons[lesson]?.modules,
    inputs: { ...initialInputs, ...inputs },
    onEvent: (event) => events.push(event),
  });
  return {
    uno, clock, events,
    serial: () => events.filter(({ kind }) => kind === 'serial').map(({ value }) => value).join(''),
    pins: (p) => events.filter(({ kind, pin }) => kind === 'pins' && (p === undefined || p === pin)),
  };
}

function sketch(body, setup = '', globals = '') {
  return `${globals}\nvoid setup() {\n${setup}\n}\nvoid loop() {\n${body}\n}\n`;
}

test('抽取的 Arduino 课件程序至少运行一轮，教学错误行号与原因明确', async (t) => {
  for (const block of blocks) {
    const lesson = Number(/第(\d+)课/.exec(block.file)[1]);
    const entry = entries.find((item) => item.file === block.file && item.slide === block.slide && item.sha256 === block.sha256);
    await t.test(`第 ${lesson} 课第 ${block.slide} 页`, async () => {
      if (entry?.reason.startsWith('教学故意')) {
        const expected = teachingErrors.get(`${lesson}/${block.slide}`);
        assert.ok(expected, entry.reason);
        await assert.rejects(runArduino(block.code, { uno: board(lesson).uno, loops: 1 }), diagnostic(...expected));
      } else if (!entry) {
        await runArduino(block.code, { uno: board(lesson).uno, loops: 1 });
      } else {
        assert.match(entry.reason, /^节选/);
      }
    });
  }
  assert.equal(entries.filter((entry) => entry.language === 'arduino' && entry.reason.startsWith('教学故意')).length, teachingErrors.size);
});

test('入口、可运行的默认程序及接线来源一致', async () => {
  assert.deepEqual(Array.from({ length: 16 }, (_, i) => i + 1).filter(hasArduinoSim), Object.keys(defaults).map(Number));
  for (const [id, code] of Object.entries(defaults)) {
    assert.match(arduinoLessons[id].source, /第 .*页/);
    if (Number(id) === 14) {
      assert.throws(() => compileArduino(code), diagnostic(9, /想写 Serial/));
      await runArduino(code.replace('serial.println', 'Serial.println'), { uno: board(id).uno, loops: 1 });
    } else {
      await runArduino(code, { uno: board(id).uno, loops: 1 });
    }
  }
  const sonar = arduinoLessons[13].modules.find((module) => module.kind === 'sonar');
  assert.deepEqual(connections(sonar).map(({ pin, role }) => `${pin}${role}`), ['3V', '3S', '2S', '2G']);
});

test('Blink 在 13 号口每隔 1000 ms 翻转', async () => {
  const fixture = board(1);
  await runArduino(defaults[1], { uno: fixture.uno, loops: 2 });
  assert.deepEqual(fixture.pins(13).slice(1).map(({ at, value }) => [at / 1000, value.duty]), [
    [0, 255], [1000, 0], [2000, 255], [3000, 0],
  ]);
});

test('第 3 课按红 3 秒、绿 3 秒、黄 1 秒点亮交通灯', async () => {
  const fixture = board(3);
  await runArduino(defaults[3], { uno: fixture.uno, loops: 1 });
  assert.deepEqual(fixture.pins().slice(3).map(({ at, pin, value }) => [at / 1000, pin, value.duty]), [
    [0, 10, 255], [3000, 10, 0], [3000, 8, 255], [6000, 8, 0], [6000, 9, 255], [7000, 9, 0],
  ]);
});

test('第 5 课上拉输入松开读 HIGH，按下读 LOW，红灯同步', async () => {
  for (const pressed of [false, true]) {
    const { uno } = board(5, { button: pressed });
    await runArduino(defaults[5], { uno, loops: 1 });
    assert.equal(uno.state.digital[2], pressed ? 0 : 1);
    assert.equal(uno.state.pins[10].duty, pressed ? 255 : 0);
  }
});

test('全局计数器跨 loop 保留，串口支持多种输出类型', async () => {
  const fixture = board(4);
  await runArduino(defaults[4], { uno: fixture.uno, loops: 3 });
  assert.equal(fixture.uno.state.baud, 9600);
  assert.equal(fixture.serial(), '1\n2\n3\n');
  const output = board();
  await runArduino(sketch(`
    Serial.print("温度");
    Serial.print(':');
    Serial.print(22.5);
    Serial.print('C');
    Serial.println();
    Serial.println(true);
    Serial.println(-7 / 3);
    Serial.println(-7 % 3);
  `, 'Serial.begin(9600);'), { uno: output.uno, loops: 1 });
  assert.equal(output.serial(), '温度:22.50C\n1\n-2\n-1\n');
});

test('UNO 的整数宽度、回绕、提升和 32 位无符号计时', async () => {
  const fixture = board(undefined, {}, 4294967295000);
  await runArduino(sketch(`
    int x = 32767;
    unsigned int u = 65535U;
    long big = 2147483647L;
    unsigned long at = millis();
    byte small = 255;
    Serial.println(++x);
    Serial.println(32767 + 1);
    Serial.println(++u);
    Serial.println(++big);
    Serial.println(++small);
    Serial.println(-1 < 1U);
    Serial.println(1UL * 4294967295UL * 4294967295UL);
    delay(3);
    Serial.println(millis() - at);
  `, 'Serial.begin(9600);'), { uno: fixture.uno, loops: 1 });
  assert.equal(fixture.serial(), '-32768\n-32768\n0\n-2147483648\n0\n0\n1\n3\n');
});

test('数组、sizeof、自定义函数、宏、循环和分支可组合', async () => {
  const fixture = board();
  await runArduino(sketch(`
    int a[] = {2, 5, 7};
    int sum = 0;
    for (int i = 0; i < sizeof(a) / sizeof(a[0]); ++i) {
      sum += twice(a[i]);
    }
    int counter = 0;
    sizeof(counter++);
    while (counter != 3) {
      if (++counter < 2) continue;
      if (!(counter == 3) && false && ++sum) break;
    }
    Serial.println(sum == (2 + 5 + 7) * MULT ? counter : 0);
  `, 'Serial.begin(9600);', `
    #define MULT 2
    int twice(int n) { return n * MULT; }
  `), { uno: fixture.uno, loops: 1 });
  assert.equal(fixture.serial(), '3\n');
});

test('analogWrite 非 PWM 口提示，map 用整数截断且不裁剪范围', async () => {
  const bad = sketch('analogWrite(8, 100);');
  await assert.rejects(runArduino(bad, { uno: board(10).uno, loops: 1 }), diagnostic(6, /8 没有 PWM/));
  const fixture = board(10, { knob: 512 });
  await runArduino(defaults[10], { uno: fixture.uno, loops: 1 });
  assert.equal(fixture.uno.state.pins[10].duty, 127);
  const output = board();
  await runArduino(sketch('Serial.println(map(1, 0, 3, 0, -5));\nSerial.println(map(7, 0, 3, 0, 30));', 'Serial.begin(9600);'), { uno: output.uno, loops: 1 });
  assert.equal(output.serial(), '-1\n70\n');
});

test('测距的脉宽随厘米数变化，较短的 pulseIn 超时读到 0', async () => {
  for (const cm of [2, 19, 20, 400]) {
    const fixture = board(13, { distance: cm });
    await runArduino(defaults[13], { uno: fixture.uno, loops: 1 });
    assert.equal(fixture.clock.now(), 12 + cm * 58 + 100000);
    assert.equal(fixture.serial(), `${cm}\n`);
    assert.equal(fixture.uno.state.pins[10].duty, cm < 20 ? 255 : 0);
  }
  const fixture = board(13, { distance: 400 });
  await runArduino(defaults[13].replace('30000', '1000'), { uno: fixture.uno, loops: 1 });
  assert.equal(fixture.serial(), '999\n');
  assert.equal(fixture.clock.now(), 101012);
});

test('计时、数学函数和可复现的随机数可用于学生改写', async () => {
  const fixture = board();
  await runArduino(sketch(`
    delayMicroseconds(19);
    Serial.println(micros());
    delay(3);
    Serial.println(millis());
    Serial.println(constrain(42, -5, 10));
    Serial.println(abs(-5));
    Serial.println(min(-1, 1U));
    Serial.println(max(0.5, 2));
    randomSeed(23);
    long value = random(2, 9);
    randomSeed(23);
    Serial.println(value >= 2 && value < 9 && value == random(2, 9));
  `, 'Serial.begin(9600);'), { uno: fixture.uno, loops: 1 });
  assert.equal(fixture.serial(), '16\n3\n10\n5\n1\n2.00\n1\n');
});

test('蜂鸣器异步停音和舵机转角按事件时间更新', async () => {
  const music = board(9);
  await runArduino(defaults[9], { uno: music.uno, loops: 1 });
  assert.deepEqual(music.events.filter(({ kind }) => kind === 'buzzers').slice(0, 4).map(({ at, value }) => [at, value]), [
    [0, 262], [300000, 0], [390000, 262], [690000, 0],
  ]);
  const door = board(12);
  await runArduino(defaults[12], { uno: door.uno, loops: 1 });
  assert.deepEqual(door.events.filter(({ kind }) => kind === 'servos').map(({ at, value }) => [at, value]), [
    [0, 90], [0, 0], [1000000, 90],
  ]);
});

test('未打开串口、拼写错误、大小写和超出子集的语法均能定位', async () => {
  await assert.rejects(runArduino(sketch('Serial.print("hi");'), { uno: board().uno, loops: 1 }), diagnostic(6, /串口还没打开/));
  for (const [source, pattern] of [
    ['digitalwrite(13, HIGH);', /区分大小写.*digitalWrite/],
    ['digitalWrit(13, HIGH);', /找不到函数.*是不是想写 digitalWrite/],
    ['if (false) { println(counter); }', /找不到函数 println/],
    ['if (false) { int x = counter; }', /找不到变量 counter/],
    ['class Door {};', /暂不支持 class/],
    ['struct Door {};', /暂不支持 struct/],
    ['int *ptr;', /暂不支持 指针/],
    ['int nested[2][2];', /暂不支持 多维数组/],
    ['String text;', /暂不支持 String 类/],
    ['digitalWrite(13, HIGH)', /末尾少了分号/],
  ]) assert.throws(() => compileArduino(sketch(source)), diagnostic(6, pattern));
  const nested = 'void setup() {}\nvoid loop() {\n  while (true) { }\n';
  assert.throws(() => compileArduino(nested), diagnostic(3, /缺少右花括号/));
});
