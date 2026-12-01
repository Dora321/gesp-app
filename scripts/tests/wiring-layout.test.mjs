import assert from 'node:assert/strict';
import test from 'node:test';
import { describeConnections, layoutWiring, splitEndpoint, wiringForVariant } from '../../src/components/hardware/wiringLayout.js';
import { esp32LessonHardware } from '../../src/data/esp32LessonHardware.js';

// 固定样例（与课程数据解耦，课程数据改动不影响这些断言）
const sample = {
  parts: [
    { id: 'esp32', kind: 'board', label: 'ESP32 开发板', pins: ['3V3', 'GND', 'GPIO2', 'GPIO34'] },
    { id: 'light', kind: 'module', label: '光敏模块', pins: ['VCC', 'GND', 'AO', 'DO'] },
    { id: 'led', kind: 'led', label: 'LED', pins: ['+', '-'] },
  ],
  connections: [
    { from: 'light.VCC', to: 'esp32.3V3', role: 'power' },
    { from: 'light.GND', to: 'esp32.GND', role: 'ground' },
    { from: 'light.AO', to: 'esp32.GPIO34', role: 'signal' },
  ],
};

// 3–6 个零件、约 12 条连线的压力样例（开发板 + LED + 电阻 + 按钮 + 蜂鸣器 + OLED）
const dense = {
  parts: [
    { id: 'esp32', kind: 'board', label: 'ESP32 开发板', pins: ['3V3', 'GND', 'GPIO2', 'GPIO4', 'GPIO5', 'GPIO21', 'GPIO22'] },
    { id: 'led', kind: 'led', label: 'LED', pins: ['+', '-'] },
    { id: 'res', kind: 'resistor', label: '220Ω 电阻', pins: ['A', 'B'] },
    { id: 'btn', kind: 'button', label: '按钮', pins: ['1', '2'] },
    { id: 'buz', kind: 'buzzer', label: '无源蜂鸣器模块（带三极管驱动）', pins: ['VCC', 'GND', 'SIG'] },
    { id: 'oled', kind: 'display', label: 'OLED 显示屏', pins: ['VCC', 'GND', 'SCL', 'SDA'] },
  ],
  connections: [
    { from: 'esp32.GPIO2', to: 'res.A', role: 'signal' },
    { from: 'res.B', to: 'led.+', role: 'signal' },
    { from: 'led.-', to: 'esp32.GND', role: 'ground' },
    { from: 'btn.1', to: 'esp32.GPIO4', role: 'signal' },
    { from: 'btn.2', to: 'esp32.GND', role: 'ground' },
    { from: 'buz.VCC', to: 'esp32.3V3', role: 'power' },
    { from: 'buz.GND', to: 'esp32.GND', role: 'ground' },
    { from: 'buz.SIG', to: 'esp32.GPIO5', role: 'signal' },
    { from: 'oled.VCC', to: 'esp32.3V3', role: 'power' },
    { from: 'oled.GND', to: 'esp32.GND', role: 'ground' },
    { from: 'oled.SCL', to: 'esp32.GPIO22', role: 'signal' },
    { from: 'oled.SDA', to: 'esp32.GPIO21', role: 'signal' },
  ],
};

const overlaps = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

function pinPosition(layout, endpoint) {
  const [partId, pinName] = splitEndpoint(endpoint);
  const part = layout.parts.find((item) => item.id === partId);
  return part.pinList.find((pin) => pin.name === pinName);
}

const lessonSamples = Object.entries(esp32LessonHardware)
  .filter(([, data]) => !data.noWiring && data.parts?.length)
  .flatMap(([id, data]) => data.variants
    ? data.variants.map((variant) => [`课程数据第 ${id} 课 ${variant.label}`, wiringForVariant(data, variant)])
    : [[`课程数据第 ${id} 课`, data]]);

for (const [name, data] of [['固定样例', sample], ['12 条连线压力样例', dense], ...lessonSamples]) {
  test(`${name}：零件盒子互不重叠且都在画布内`, () => {
    const layout = layoutWiring(data);
    for (const part of layout.parts) {
      assert.ok(part.x >= 0 && part.y >= 0 && part.x + part.w <= layout.width && part.y + part.h <= layout.height, `${part.id} 超出画布`);
    }
    for (let i = 0; i < layout.parts.length; i += 1) {
      for (let j = i + 1; j < layout.parts.length; j += 1) {
        assert.equal(overlaps(layout.parts[i], layout.parts[j]), false, `${layout.parts[i].id} 与 ${layout.parts[j].id} 重叠`);
      }
    }
  });

  test(`${name}：每条连线两端落在对应引脚上，折线只含水平/竖直段`, () => {
    const layout = layoutWiring(data);
    assert.equal(layout.wires.length, data.connections.length);
    for (const wire of layout.wires) {
      const start = pinPosition(layout, wire.from);
      const end = pinPosition(layout, wire.to);
      assert.deepEqual(wire.points[0], [start.x, start.y], `${wire.from} 起点不在引脚上`);
      assert.deepEqual(wire.points.at(-1), [end.x, end.y], `${wire.to} 终点不在引脚上`);
      for (let i = 0; i < wire.points.length - 1; i += 1) {
        const [a, b] = [wire.points[i], wire.points[i + 1]];
        assert.ok(a[0] === b[0] || a[1] === b[1], '出现斜线');
      }
    }
  });

  test(`${name}：竖直通道互不相同，且都在走线区内、不穿过任何零件`, () => {
    const layout = layoutWiring(data);
    const xs = layout.wires.map((wire) => wire.channelX);
    assert.equal(new Set(xs).size, xs.length, '通道 x 重复');
    for (const wire of layout.wires) {
      assert.ok(wire.channelX > layout.gap.left && wire.channelX < layout.gap.right, '通道跑出走线区');
      for (let i = 0; i < wire.points.length - 1; i += 1) {
        const [a, b] = [wire.points[i], wire.points[i + 1]];
        const segment = { x: Math.min(a[0], b[0]), y: Math.min(a[1], b[1]), w: Math.abs(a[0] - b[0]), h: Math.abs(a[1] - b[1]) };
        for (const part of layout.parts) {
          // 线段端点贴着盒子边缘（引脚）是允许的，只禁止穿进盒子内部
          const inside = segment.x < part.x + part.w && segment.x + segment.w > part.x && segment.y < part.y + part.h && segment.y + segment.h > part.y;
          assert.equal(inside && segment.w > 0 && (segment.x > part.x || segment.x + segment.w < part.x + part.w), false, `${wire.id} 穿过 ${part.id}`);
        }
      }
    }
  });

  test(`${name}：角色标签互不重叠`, () => {
    const layout = layoutWiring(data);
    const boxes = layout.wires.map((wire) => ({ x: wire.labelAt.x - 19, y: wire.labelAt.y - 9, w: 38, h: 18 }));
    let overlapping = 0;
    for (let i = 0; i < boxes.length; i += 1) for (let j = i + 1; j < boxes.length; j += 1) if (overlaps(boxes[i], boxes[j])) overlapping += 1;
    assert.equal(overlapping, 0);
  });
}

test('第 8 课样例：无交叉；12 条线压力样例的交叉数受控（共用引脚的连线交叉不可避免，只设上限）', () => {
  assert.equal(layoutWiring(sample).crossings, 0);
  assert.ok(layoutWiring(dense).crossings <= 22, `交叉过多：${layoutWiring(dense).crossings}`);
});

test('零件与连线的生成是确定性的', () => {
  assert.deepEqual(layoutWiring(dense), layoutWiring(structuredClone(dense)));
});

test('未知零件、未知引脚、坏格式与未知类型都会报错', () => {
  const withConnection = (connection) => ({ ...sample, connections: [connection] });
  assert.throws(() => layoutWiring(withConnection({ from: 'ghost.VCC', to: 'esp32.3V3', role: 'power' })), /未知零件：ghost\.VCC/);
  assert.throws(() => layoutWiring(withConnection({ from: 'light.XYZ', to: 'esp32.3V3', role: 'power' })), /未知引脚：light\.XYZ/);
  assert.throws(() => layoutWiring(withConnection({ from: 'light.VCC', to: 'esp32.GPIO99', role: 'signal' })), /未知引脚：esp32\.GPIO99/);
  assert.throws(() => layoutWiring(withConnection({ from: 'lightVCC', to: 'esp32.3V3', role: 'power' })), /零件\.引脚/);
  assert.throws(() => layoutWiring(withConnection({ from: 'light.VCC', to: 'esp32.3V3', role: 'wireless' })), /未知连线类型/);
  assert.throws(() => describeConnections(withConnection({ from: 'ghost.VCC', to: 'esp32.3V3', role: 'power' })), /未知零件/);
  assert.throws(() => layoutWiring({ parts: [{ id: 'a', pins: ['1'] }, { id: 'a', pins: ['1'] }], connections: [] }), /重复/);
});

test('文字接线表与连线一一对应', () => {
  const rows = describeConnections(sample);
  assert.deepEqual(rows.map((row) => row.text), [
    '光敏模块 VCC → ESP32 开发板 3V3',
    '光敏模块 GND → ESP32 开发板 GND',
    '光敏模块 AO → ESP32 开发板 GPIO34',
  ]);
  assert.deepEqual(rows.map((row) => row.roleLabel), ['电源', '地', '信号']);
});

test('第 23 课在布局和文字接线表中标明每条选做连线的档位', () => {
  const data = esp32LessonHardware[23];
  const layout = layoutWiring(data);
  const rows = describeConnections(data);
  const expected = { dht11: [], led: [], button: ['选做', '（选做）'], buzzer: ['挑战', '（挑战档）'], oled: ['再挑战', '（再挑战档）'] };
  for (const [index, wire] of layout.wires.entries()) {
    const [tier, note = ''] = expected[splitEndpoint(wire.from)[0]];
    assert.equal(wire.optional, tier);
    assert.equal(rows[index].note, note);
    assert.equal(rows[index].text, `${rows[index].from.text} → ${rows[index].to.text}${note}`);
  }
});
