import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { esp32LessonHardware } from '../../src/data/esp32LessonHardware.js';
import { innovationLessons } from '../../src/data/innovationCourseCatalog.js';
import { layoutWiring, splitEndpoint, wiringForVariant } from '../../src/components/hardware/wiringLayout.js';
import { classifyPart } from '../../src/components/sim/sceneLayout.js';
import { extractFromHtml, stripComments } from '../extract-courseware-code.mjs';

const PART_KINDS = new Set(['board', 'module', 'led', 'resistor', 'button', 'buzzer', 'servo', 'display', 'sensor', 'other']);
const CONNECTION_ROLES = new Set(['power', 'ground', 'signal']);
const GPIO_PIN = /^GPIO\d+$/;
const BOARD_PIN = /^(?:GPIO\d+|3V3|5V|GND)$/;
const OPTIONAL_TIERS = new Set(['进阶', '挑战', '再挑战', '选做']);

// 只放行课件文字明确指定或明确沿用、但本课代码没有重新声明的信号。
const PIN_CODE_EXCEPTIONS = new Map([
  ['5:oled.SDA->esp32.GPIO21', '“Bug 4”教师讲稿要求改回 GPIO21，代码块特意写成 Pin(99)。'],
  ['6:button.S->esp32.GPIO14', '“挑战 追问三连改”指定 GPIO14，按键代码由学生生成。'],
  ['17:oled.SCL->esp32.GPIO22', '联网小钟表挑战的 OLED 接法沿用第 4 课。'],
  ['17:oled.SDA->esp32.GPIO21', '联网小钟表挑战的 OLED 接法沿用第 4 课。'],
  ['18:light.S->esp32.GPIO34', '“分层任务”指定光敏 GPIO34，课件只给了温度上传代码。'],
  ['20:buzzer.S->esp32.GPIO13', '“分层任务”指定远程门铃用 GPIO13，课件只给了灯的回调。'],
  ['23:button.S->esp32.GPIO27', '“自选用途”的引脚备忘给出同用按键与 DHT11 的 GPIO27 写法。'],
  ['23:buzzer.S->esp32.GPIO13', '沿用第 21 课 buzzer = Pin(13)'],
  ['23:oled.SCL->esp32.GPIO22', '再挑战的 OLED 接法沿用第 4 课。'],
  ['23:oled.SDA->esp32.GPIO21', '再挑战的 OLED 接法沿用第 4 课。'],
  ['25:oled.SCL->esp32.GPIO22', 'OLED 状态提示挑战的接法沿用第 4 课。'],
  ['25:oled.SDA->esp32.GPIO21', 'OLED 状态提示挑战的接法沿用第 4 课。'],
  ['28:oled.SCL->esp32.GPIO22', '再挑战的 OLED 接法沿用第 4 课。'],
  ['28:oled.SDA->esp32.GPIO21', '再挑战的 OLED 接法沿用第 4 课。'],
  ['32:oled.SCL->esp32.GPIO22', '“判断段升级 ①”明确沿用第 31 课代码，当前课件只给出判断段。'],
  ['32:oled.SDA->esp32.GPIO21', '“判断段升级 ①”明确沿用第 31 课代码，当前课件只给出判断段。'],
  ['32:strip.DIN->esp32.GPIO5', '“判断段升级 ①”明确沿用第 31 课代码，当前课件只给出判断段。'],
]);

const CODE_PIN_EXCEPTIONS = new Map([
  ['5:oled.SDA->GPIO99', '“Bug 4”故意写错 SDA，教师讲稿要求实物按 GPIO21 接线。'],
]);
const ONBOARD_SIGNALS = new Set(['led.S->GPIO2', 'button.S->GPIO0']);

function assertFields(object, required, optional = []) {
  assert.ok(object && typeof object === 'object' && !Array.isArray(object));
  for (const field of required) assert.ok(Object.hasOwn(object, field), `缺少字段 ${field}`);
  for (const field of Object.keys(object)) {
    assert.ok(required.includes(field) || optional.includes(field), `未定义字段 ${field}`);
  }
}

function assertText(value) {
  assert.equal(typeof value, 'string');
  assert.ok(value.trim().length > 0);
}

function addCoursewareSignals(code, signals) {
  for (const [, ctor, pin] of code.matchAll(/\b(DHT11|NeoPixel|ADC)\s*\(\s*(?:machine\.)?Pin\s*\(\s*(?:id\s*=\s*)?(\d+)\s*\)/g)) {
    const role = { DHT11: 'dht', NeoPixel: 'strip', ADC: 'light' }[ctor];
    signals.add(`${role}.${role === 'strip' ? 'DIN' : 'S'}->GPIO${pin}`);
  }
  for (const [, args] of code.matchAll(/\b(?:SoftI2C|I2C)\s*\(((?:[^()]|\([^()]*\))*)\)/g)) {
    for (const [, pinName, pin] of args.matchAll(/\b(scl|sda)\s*=\s*(?:(?:machine\.)?Pin\s*\(\s*(?:id\s*=\s*)?)?(\d+)\s*(?=[,)]|$)/g)) {
      signals.add(`oled.${pinName.toUpperCase()}->GPIO${pin}`);
    }
  }
  for (const [, name, pin, mode] of code.matchAll(/(?:\b(\w+)\s*=\s*)?\b(?:machine\.)?Pin\s*\(\s*(?:id\s*=\s*)?(\d+)\s*,\s*(?:mode\s*=\s*)?(?:machine\.)?Pin\.(IN|OUT)\b/g)) {
    const role = mode === 'IN' ? 'button' : outputRole(name);
    signals.add(`${role}.S->GPIO${pin}`);
  }
  for (const [, name, pin] of code.matchAll(/(?:\b(\w+)\s*=\s*)?\b(?:machine\.)?PWM\s*\(\s*(?:machine\.)?Pin\s*\(\s*(?:id\s*=\s*)?(\d+)\s*\)/g)) {
    signals.add(`${outputRole(name)}.S->GPIO${pin}`);
  }
}

function outputRole(name = '') {
  if (/buzzer|beep|alarm|蜂鸣/i.test(name)) return 'buzzer';
  if (/led|lamp|灯/i.test(name)) return 'led';
  return 'output';
}

function readCoursewareSignals(file) {
  const html = readFileSync(new URL(`../../public/courseware/innovation/${file}`, import.meta.url), 'utf8');
  const blocks = extractFromHtml(html, `innovation/${file}`);
  const signals = new Set();
  for (const { code, source, language } of blocks) {
    if (source !== 'pre' || language !== 'micropython') continue;
    addCoursewareSignals(stripComments(code), signals);
  }
  return signals;
}

function assertException(exceptions, used, key, message) {
  assert.ok(exceptions.has(key), message);
  assertText(exceptions.get(key));
  used.add(key);
}

test('接线数据覆盖 ESP32 目录中的全部 36 课，包括 16.5', () => {
  const expectedIds = innovationLessons.map(({ id }) => id).sort((a, b) => a - b);
  const actualIds = Object.keys(esp32LessonHardware).sort((a, b) => Number(a) - Number(b));
  assert.equal(expectedIds.length, 36);
  assert.ok(expectedIds.includes(16.5));
  assert.deepEqual(actualIds, expectedIds.map(String));
});

test('ESP32 接线数据单文件最多 1000 行', () => {
  const entry = new URL('../../src/data/esp32LessonHardware.js', import.meta.url);
  const stages = new URL('../../src/data/esp32-hardware/', import.meta.url);
  const files = [entry];
  if (existsSync(stages)) {
    for (const file of readdirSync(stages)) {
      if (file.endsWith('.js')) files.push(new URL(file, stages));
    }
  }
  for (const file of files) {
    const lineCount = readFileSync(file, 'utf8').replace(/\r?\n$/, '').split(/\r?\n/).length;
    assert.ok(lineCount <= 1000, `${file.pathname} 有 ${lineCount} 行`);
  }
});

for (const { id, file } of innovationLessons) {
  test(`第 ${id} 课的器材、零件和接线结构合法`, () => {
    const data = esp32LessonHardware[id];
    assertFields(data, ['noWiring', 'materials', 'parts', 'connections', 'warnings', 'source'], ['noWiringReason', 'variants']);
    assert.equal(typeof data.noWiring, 'boolean');
    for (const field of ['materials', 'parts', 'connections', 'warnings']) {
      assert.ok(Array.isArray(data[field]), `${field} 必须是数组`);
    }
    assert.equal(data.noWiring, data.connections.length === 0);
    if (data.noWiring) assertText(data.noWiringReason);
    else assert.ok(!Object.hasOwn(data, 'noWiringReason'));

    assertFields(data.source, ['file', 'note']);
    assert.equal(data.source.file, file);
    assertText(data.source.note);
    data.warnings.forEach(assertText);
    const variantIds = new Set();
    if (Object.hasOwn(data, 'variants')) {
      assert.ok(Array.isArray(data.variants) && data.variants.length > 1);
      assert.ok(!data.noWiring);
      for (const variant of data.variants) {
        assertFields(variant, ['id', 'label', 'partIds']);
        assertText(variant.id);
        assertText(variant.label);
        assert.ok(!variantIds.has(variant.id), `重复分组 ${variant.id}`);
        variantIds.add(variant.id);
        assert.ok(Array.isArray(variant.partIds) && variant.partIds.length > 0);
        assert.equal(new Set(variant.partIds).size, variant.partIds.length, `${variant.label} 有重复器件`);
      }
    }
    for (const material of data.materials) {
      assertFields(material, ['name'], ['qty', 'note', 'variant']);
      assertText(material.name);
      if (Object.hasOwn(material, 'qty')) assert.ok(Number.isInteger(material.qty) && material.qty > 0);
      if (Object.hasOwn(material, 'note')) assertText(material.note);
      if (Object.hasOwn(material, 'variant')) assert.ok(variantIds.has(material.variant), `未知分组 ${material.variant}`);
    }

    const partIds = new Set();
    const endpoints = new Map();
    for (const part of data.parts) {
      assertFields(part, ['id', 'kind', 'label', 'pins'], ['optional']);
      assertText(part.id);
      assert.match(part.id, /^[a-zA-Z][\w-]*$/);
      assert.ok(!partIds.has(part.id), `重复零件 ${part.id}`);
      partIds.add(part.id);
      assert.ok(PART_KINDS.has(part.kind), `未知零件类型 ${part.kind}`);
      assertText(part.label);
      if (Object.hasOwn(part, 'optional')) {
        assert.notEqual(part.kind, 'board');
        assert.ok(OPTIONAL_TIERS.has(part.optional), `无效选做档位 ${part.optional}`);
      }
      assert.ok(Array.isArray(part.pins) && part.pins.length > 0);
      for (const pin of part.pins) {
        assertText(pin);
        assert.match(pin, /^[^.\s]+$/);
        if (part.kind === 'board') assert.match(pin, BOARD_PIN);
        const endpoint = `${part.id}.${pin}`;
        assert.ok(!endpoints.has(endpoint), `重复引脚 ${endpoint}`);
        endpoints.set(endpoint, { part, pin });
      }
    }

    const connections = new Set();
    for (const connection of data.connections) {
      assertFields(connection, ['from', 'to', 'role']);
      const { from, to, role } = connection;
      assert.ok(CONNECTION_ROLES.has(role), `未知接线类型 ${role}`);
      for (const endpoint of [from, to]) {
        assert.ok(endpoints.has(endpoint), `未声明的连线端点 ${endpoint}`);
      }
      assert.notEqual(from, to);
      const key = [from, to].sort().join('->');
      assert.ok(!connections.has(key), `重复连线 ${key}`);
      connections.add(key);
      const ends = [endpoints.get(from), endpoints.get(to)];
      const board = ends.find(({ part }) => part.kind === 'board');
      const module = ends.find(({ part }) => part.kind !== 'board');
      assert.ok(board && module, `${from} → ${to} 必须连接开发板与模块`);
      if (role === 'signal') assert.match(board.pin, GPIO_PIN, `信号线 ${from} → ${to} 缺少开发板 GPIO`);
      if (role === 'power') {
        assert.match(module.pin, /^(V|VCC)$/);
        assert.equal(board.pin, classifyPart(module.part) === 'strip' ? '5V' : '3V3', `${module.part.label} 的供电`);
      }
      if (role === 'ground') {
        assert.match(module.pin, /^(G|GND)$/);
        assert.equal(board.pin, 'GND', `${module.part.label} 的地线`);
      }
    }
    for (const part of data.parts.filter(({ kind }) => kind !== 'board')) {
      for (const pin of part.pins) {
        const endpoint = `${part.id}.${pin}`;
        const wires = data.connections.filter(({ from, to }) => from === endpoint || to === endpoint);
        const role = /^(G|GND)$/.test(pin) ? 'ground' : /^(V|VCC)$/.test(pin) ? 'power' : 'signal';
        assert.deepEqual(wires.map((wire) => wire.role), [role], `${endpoint} 应有且只有一条 ${role} 连线`);
      }
    }
    for (const variant of data.variants || []) {
      for (const partId of variant.partIds) assert.ok(partIds.has(partId), `${variant.label} 引用了未知零件 ${partId}`);
      const wiring = wiringForVariant(data, variant);
      const { parts, wires } = layoutWiring(wiring);
      const expected = data.parts.filter((part) => part.kind === 'board' || variant.partIds.includes(part.id));
      assert.deepEqual(parts.map(({ id }) => id), expected.map(({ id }) => id));
      assert.ok(wires.length > 0);
      assert.deepEqual(wiring.materials, data.materials.filter((item) => !item.variant || item.variant === variant.id));
    }
  });
}

test('课件代码与接线数据的器件和信号引脚双向匹配，例外逐项说明', () => {
  const usedWiringExceptions = new Set();
  const usedCodeExceptions = new Set();
  for (const { id, file } of innovationLessons) {
    const { parts, connections } = esp32LessonHardware[id];
    const partById = new Map(parts.map((part) => [part.id, part]));
    const codeSignals = readCoursewareSignals(file);
    const wiringSignals = new Set();
    for (const { from, to, role } of connections) {
      if (role !== 'signal') continue;
      const ends = [from, to].map(splitEndpoint);
      const [partId, modulePin] = ends.find(([partId]) => partById.get(partId).kind !== 'board');
      const [, boardPin] = ends.find(([partId]) => partById.get(partId).kind === 'board');
      const signal = `${classifyPart(partById.get(partId))}.${modulePin}->${boardPin}`;
      wiringSignals.add(signal);
      if (!codeSignals.has(signal)) {
        assertException(PIN_CODE_EXCEPTIONS, usedWiringExceptions, `${id}:${from}->${to}`, `第 ${id} 课代码缺少 ${signal}`);
      }
    }
    for (const signal of codeSignals) {
      if (!ONBOARD_SIGNALS.has(signal) && !wiringSignals.has(signal)) {
        assertException(CODE_PIN_EXCEPTIONS, usedCodeExceptions, `${id}:${signal}`, `第 ${id} 课接线缺少 ${signal}`);
      }
    }
  }
  assert.deepEqual(usedWiringExceptions, new Set(PIN_CODE_EXCEPTIONS.keys()), '删除已可用课件代码验证的接线例外');
  assert.deepEqual(usedCodeExceptions, new Set(CODE_PIN_EXCEPTIONS.keys()), '删除已可用接线数据验证的代码例外');
});

test('老师确认：第 6/20/22/23/24/28 课 GPIO2 的灯是外接 LED 模块，蜂鸣器一律是无源的', () => {
  for (const id of [6, 20, 22, 23, 24, 28]) {
    const { parts, connections, materials, source } = esp32LessonHardware[id];
    const led = parts.find((part) => part.id === 'led');
    assert.ok(led, `第 ${id} 课缺少 LED 模块`);
    assert.equal(led.kind, 'led');
    assert.equal(led.label, 'LED 模块');
    assert.deepEqual(led.pins, ['G', 'V', 'S']);
    assert.ok(!Object.hasOwn(led, 'optional'), `第 ${id} 课的 LED 模块是基础档`);
    const wires = connections.filter(({ from, to }) => from.startsWith('led.') || to.startsWith('led.'));
    assert.deepEqual(wires.map(({ from, to }) => `${from}->${to}`).sort(), [
      `led.G->${wires[0].to.split('.')[0]}.GND`,
      `led.S->${wires[0].to.split('.')[0]}.GPIO2`,
      `led.V->${wires[0].to.split('.')[0]}.3V3`,
    ]);
    assert.ok(materials.some(({ name }) => name === 'LED 灯模块'), `第 ${id} 课器材缺少 LED 灯模块`);
    assert.match(source.note, /老师确认：.*GPIO2.*LED 模块/, `第 ${id} 课 source.note 要注明老师确认`);
  }
});

test('蜂鸣器一律是无源蜂鸣器模块，灯带是 10 颗 + 5V', () => {
  for (const [id, data] of Object.entries(esp32LessonHardware)) {
    const text = JSON.stringify(data);
    assert.ok(!text.includes('有源'), `第 ${id} 课仍有“有源”`);
    for (const part of data.parts.filter(({ kind }) => kind === 'buzzer')) assert.match(part.label, /^无源蜂鸣器模块$/, `第 ${id} 课蜂鸣器标签`);
    if (data.parts.some(({ kind }) => kind === 'buzzer')) {
      assert.ok(data.warnings.some((line) => line.includes('PWM')), `第 ${id} 课缺少无源蜂鸣器需 PWM 的提示`);
    }
    assert.ok(!/需老师确认|待老师确认/.test(text), `第 ${id} 课还有待确认提示`);
  }
  for (const id of [31, 32, 34]) {
    const { materials, source } = esp32LessonHardware[id];
    assert.ok(materials.some(({ name, note }) => name === 'WS2812 灯带' && /10 颗/.test(note)), `第 ${id} 课灯带应为 10 颗`);
    assert.match(source.note, /老师确认：灯带 10 颗、5V/);
    assert.ok(!JSON.stringify(esp32LessonHardware[id]).includes('8 颗'), `第 ${id} 课仍有 8 颗`);
  }
});

test('课件代码里的蜂鸣器一律是无源写法：PWM + duty，不再用 Pin.value 驱动', () => {
  const dir = new URL('../../public/courseware/innovation/', import.meta.url);
  let checked = 0;
  for (const file of readdirSync(dir).filter((name) => name.endsWith('.html'))) {
    const html = readFileSync(new URL(file, dir), 'utf8');
    for (const { code, source, language } of extractFromHtml(html, `innovation/${file}`)) {
      if (source !== 'pre' || language !== 'micropython' || !/buzzer/i.test(code)) continue;
      const plain = stripComments(code);
      assert.doesNotMatch(plain, /buzzer\s*=\s*Pin\s*\(/, `${file} 的蜂鸣器仍用 Pin 声明`);
      assert.doesNotMatch(plain, /buzzer\.value\s*\(/, `${file} 的蜂鸣器仍用 value() 驱动`);
      if (/buzzer\s*=/.test(plain)) {
        assert.match(plain, /buzzer\s*=\s*PWM\s*\(\s*Pin\s*\(\s*13\s*\)\s*,\s*freq\s*=\s*2000\s*,\s*duty\s*=\s*0\s*\)/, `${file} 的蜂鸣器声明`);
        assert.match(plain, /from machine import [^\n]*\bPWM\b/, `${file} 缺少 PWM 导入`);
        checked += 1;
      }
    }
  }
  assert.ok(checked >= 7, `只检查到 ${checked} 段蜂鸣器声明`);
});
