import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { esp32LessonHardware } from '../../src/data/esp32LessonHardware.js';
import { innovationLessons } from '../../src/data/innovationCourseCatalog.js';
import { extractFromHtml, stripComments } from '../extract-courseware-code.mjs';

const PART_KINDS = new Set(['board', 'module', 'led', 'resistor', 'button', 'buzzer', 'servo', 'display', 'sensor', 'other']);
const CONNECTION_ROLES = new Set(['power', 'ground', 'signal']);
const GPIO_PIN = /^GPIO\d+$/;
const BOARD_PIN = /^(?:GPIO\d+|3V3|5V|GND)$/;

// 只放行课件文字明确指定或明确沿用、但本课代码没有重新声明的信号。
const PIN_CODE_EXCEPTIONS = new Map([
  ['5:oled.SDA->esp32.GPIO21', '“Bug 4”教师讲稿要求改回 GPIO21，代码块特意写成 Pin(99)。'],
  ['6:button.S->esp32.GPIO14', '“挑战 追问三连改”指定 GPIO14，按键代码由学生生成。'],
  ['18:light.S->esp32.GPIO34', '“分层任务”指定光敏 GPIO34，课件只给了温度上传代码。'],
  ['20:buzzer.S->esp32.GPIO13', '“分层任务”指定远程门铃用 GPIO13，课件只给了灯的回调。'],
  ['23:button.S->esp32.GPIO27', '“自选用途”的引脚备忘给出同用按键与 DHT11 的 GPIO27 写法。'],
  ['23:buzzer.S->esp32.GPIO13', '“分层任务”的挑战档移植第 21 课报警逻辑，蜂鸣器沿用其 GPIO13。'],
  ['32:oled.SCL->esp32.GPIO22', '“判断段升级 ①”明确沿用第 31 课代码，当前课件只给出判断段。'],
  ['32:oled.SDA->esp32.GPIO21', '“判断段升级 ①”明确沿用第 31 课代码，当前课件只给出判断段。'],
  ['32:strip.DIN->esp32.GPIO5', '“判断段升级 ①”明确沿用第 31 课代码，当前课件只给出判断段。'],
]);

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

function readCoursewarePins(file) {
  const html = readFileSync(new URL(`../../public/courseware/innovation/${file}`, import.meta.url), 'utf8');
  const blocks = extractFromHtml(html, `innovation/${file}`);
  const pins = new Set();
  for (const { code, source, language } of blocks) {
    if (source !== 'pre' || language !== 'micropython') continue;
    const codeWithoutComments = stripComments(code);
    // 支持 Pin(14)、machine.Pin(14)、Pin(id=14) 与 scl=22/sda=21 等数值写法。
    const declarations = /\b(?:Pin\s*\(\s*(?:id\s*=\s*)?|(?:scl|sda|trig|echo)\s*=\s*)(\d+)\s*(?=[,)])/g;
    for (const [, number] of codeWithoutComments.matchAll(declarations)) pins.add(`GPIO${number}`);
  }
  return pins;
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
    assertFields(data, ['noWiring', 'materials', 'parts', 'connections', 'warnings', 'source'], ['noWiringReason']);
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
    for (const material of data.materials) {
      assertFields(material, ['name'], ['qty', 'note']);
      assertText(material.name);
      if (Object.hasOwn(material, 'qty')) assert.ok(Number.isInteger(material.qty) && material.qty > 0);
      if (Object.hasOwn(material, 'note')) assertText(material.note);
    }

    const partIds = new Set();
    const endpoints = new Map();
    for (const part of data.parts) {
      assertFields(part, ['id', 'kind', 'label', 'pins']);
      assertText(part.id);
      assert.match(part.id, /^[a-zA-Z][\w-]*$/);
      assert.ok(!partIds.has(part.id), `重复零件 ${part.id}`);
      partIds.add(part.id);
      assert.ok(PART_KINDS.has(part.kind), `未知零件类型 ${part.kind}`);
      assertText(part.label);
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
      if (role === 'signal') {
        assert.ok([from, to].some((endpoint) => {
          const { part, pin } = endpoints.get(endpoint);
          return part.kind === 'board' && GPIO_PIN.test(pin);
        }), `信号线 ${from} → ${to} 缺少开发板 GPIO`);
      }
    }
  });
}

test('外接信号 GPIO 能在本课参考代码中找到，或者有逐线注明原因的例外', () => {
  const usedExceptions = new Set();
  for (const { id, file } of innovationLessons) {
    const { parts, connections } = esp32LessonHardware[id];
    const boardIds = new Set(parts.filter(({ kind }) => kind === 'board').map((part) => part.id));
    const codePins = readCoursewarePins(file);
    for (const { from, to, role } of connections) {
      if (role !== 'signal') continue;
      for (const endpoint of [from, to]) {
        const [partId, pin] = endpoint.split('.');
        if (!boardIds.has(partId) || codePins.has(pin)) continue;
        const key = `${id}:${from}->${to}`;
        assert.ok(PIN_CODE_EXCEPTIONS.has(key), `第 ${id} 课代码缺少 ${pin}（${from} → ${to}）`);
        assertText(PIN_CODE_EXCEPTIONS.get(key));
        usedExceptions.add(key);
      }
    }
  }
  assert.deepEqual(usedExceptions, new Set(PIN_CODE_EXCEPTIONS.keys()), '删除已可用课件代码验证的例外');
});
