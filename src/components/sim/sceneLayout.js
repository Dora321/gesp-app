/**
 * 仿真画面的几何布局 + 模块识别（纯函数）。
 *   - 有接线数据的课：直接复用 wiringLayout 的排版，开发板 / 模块 / 连线坐标都来自它；
 *   - 没有接线的课（第 1~3 课）：只画一块开发板，居中放大。
 * 每个模块是什么（OLED / DHT11 / 按钮 / 蜂鸣器 / 灯带 / 光敏 / LED）、绑在哪个 GPIO，
 * 都从接线数据里读（“LED 模块 S → GPIO2”），不另写一份：课件接线数据补全后，画面自动跟着变。
 */
import { COMPACT_GEOMETRY, GEOMETRY, layoutWiring, splitEndpoint } from '../hardware/wiringLayout.js';
import { DEFAULT_BOARD } from './simCore.js';
import { OLED_ADDR } from './simOled.js';

export const BOARD_MIN_HEIGHT = 262;
export const BOARD_ART_ZONE = 104; // 开发板盒子底部留给板载 LED / BOOT 键的高度
export const STANDALONE_BOARD = { w: 190, h: 292 };
// 连线多到这个数，就只画信号线（电源 / 地线在模块丝印上标明“已接好”），否则走线区会把画面撑得很宽。
export const MAX_WIRES_FULL = 9;

/** 引脚名 GPIO34 → 34；不是 GPIO 引脚（3V3 / GND）返回 null。 */
export function gpioNumber(pinName) {
  const match = /^GPIO(\d+)$/.exec(String(pinName));
  return match ? Number(match[1]) : null;
}

const SIGNAL_PINS = ['S', 'SIG', 'DIN', 'DI', 'OUT', 'DATA'];

/** 模块是什么：先看课件数据里的 kind，再看引脚丝印和名字。认不出来就是 generic（照样画、照样连线）。 */
export function classifyPart(part) {
  if (part.kind === 'board') return 'board';
  const text = `${part.id} ${part.kind} ${part.label}`.toLowerCase();
  if (part.pins.includes('SCL') && part.pins.includes('SDA')) return 'oled';
  if (/oled|ssd1306|显示屏|屏幕|display/.test(text)) return 'oled';
  if (/dht|温湿度|温度/.test(text)) return 'dht';
  if (/neopixel|ws2812|灯带|strip/.test(text)) return 'strip';
  if (/buzzer|蜂鸣/.test(text)) return 'buzzer';
  if (/button|按钮|按键|btn/.test(text)) return 'button';
  if (/light|光敏|ldr|光线/.test(text)) return 'light';
  if (/\bled\b|led|灯/.test(text)) return 'led';
  return 'generic';
}

/**
 * 每个模块接到哪个 GPIO：{ partId: { role, signalPin?, scl?, sda? } }。
 * 只统计“模块 ↔ 开发板”的信号线；V / G 不管。
 */
export function moduleBindings(wiring) {
  const bindings = {};
  const parts = new Map(wiring.parts.map((part) => [part.id, part]));
  for (const connection of wiring.connections || []) {
    if (connection.role !== 'signal') continue;
    for (const [mine, other] of [[connection.from, connection.to], [connection.to, connection.from]]) {
      const [partId, pin] = splitEndpoint(mine);
      const [otherId, otherPin] = splitEndpoint(other);
      const part = parts.get(partId);
      const target = parts.get(otherId);
      if (!part || !target || part.kind === 'board' || target.kind !== 'board') continue;
      const entry = bindings[partId] || (bindings[partId] = { role: classifyPart(part) });
      if (SIGNAL_PINS.includes(pin)) entry.signalPin = gpioNumber(otherPin);
      else if (pin === 'SCL') entry.scl = gpioNumber(otherPin);
      else if (pin === 'SDA') entry.sda = gpioNumber(otherPin);
    }
  }
  return bindings;
}

/** 接线 → 虚拟板子的配置（BOOT 键、按钮、光敏、DHT11、OLED、蜂鸣器各接在哪个脚）。 */
export function boardConfigFor(wiring) {
  const config = { ...DEFAULT_BOARD, buttons: { ...DEFAULT_BOARD.buttons }, analog: { ...DEFAULT_BOARD.analog }, buzzers: [] };
  if (!wiring) return config;
  for (const entry of Object.values(moduleBindings(wiring))) {
    if (entry.role === 'button' && entry.signalPin != null) config.buttons.button = { pin: entry.signalPin };
    else if (entry.role === 'light' && entry.signalPin != null) config.analog.light = { pin: entry.signalPin };
    else if (entry.role === 'dht' && entry.signalPin != null) config.dht = { pin: entry.signalPin };
    else if (entry.role === 'buzzer' && entry.signalPin != null) config.buzzers.push(entry.signalPin);
    else if (entry.role === 'oled' && entry.scl != null && entry.sda != null) config.oled = { scl: entry.scl, sda: entry.sda, addr: OLED_ADDR };
  }
  return config;
}

/** 接线里没有哪些必需的模块？（课件的接线数据缺了仿真要用的模块时，退回仿真自带的最小场景。） */
export function missingRoles(wiring, required = []) {
  if (!wiring) return required.slice();
  const roles = new Set(wiring.parts.map(classifyPart));
  return required.filter((role) => !roles.has(role));
}

/** 课件接线数据可用吗？没有 / noWiring / 缺必需模块 → 用最小场景。 */
export function pickWiring(courseware, fallback, required = []) {
  const usable = courseware && !courseware.noWiring && Array.isArray(courseware.parts) && courseware.parts.length > 1;
  if (usable && missingRoles(courseware, required).length === 0) return courseware;
  return fallback || null;
}

export function buildScene(lesson) {
  if (!lesson.wiring) {
    const { w, h } = STANDALONE_BOARD;
    const margin = 16;
    return {
      wired: false,
      width: w + margin * 2,
      height: h + margin * 2,
      board: { x: margin, y: margin, w, h, pins: [] },
      modules: [],
      wires: [],
      hasOled: false,
    };
  }
  const full = lesson.wiring;
  const crowded = (full.connections || []).length > MAX_WIRES_FULL;
  const connections = crowded ? (full.connections || []).filter((connection) => connection.role === 'signal') : full.connections;
  // 开发板盒子下半截要画板载 LED 和 BOOT 键：盒子至少要比引脚表再高 ART_ZONE，别让引脚名压到它们。
  const rowHeight = crowded ? COMPACT_GEOMETRY.rowHeight : GEOMETRY.rowHeight;
  const boardMinHeight = (part) => Math.max(BOARD_MIN_HEIGHT, 44 + part.pins.length * rowHeight + 16 + BOARD_ART_ZONE);
  const data = {
    ...full,
    connections,
    parts: full.parts.map((part) => (part.kind === 'board' ? { ...part, minHeight: boardMinHeight(part) } : part)),
  };
  const layout = layoutWiring(data, crowded ? { geometry: COMPACT_GEOMETRY } : {});
  const bindings = moduleBindings(full);
  const pinsOf = (part) => part.pinList.map(({ name, x, y }) => ({ name, x, y, gpio: gpioNumber(name) }));
  const board = layout.parts.find((part) => part.isBoard);
  const modules = layout.parts.filter((part) => !part.isBoard).map((part) => {
    const binding = bindings[part.id] || {};
    return {
      id: part.id,
      kind: part.kind,
      role: classifyPart(part),
      label: part.label,
      lines: part.lines,
      x: part.x,
      y: part.y,
      w: part.w,
      h: part.h,
      headerHeight: part.headerHeight,
      pins: pinsOf(part),
      signalPin: binding.signalPin ?? null,
      scl: binding.scl ?? null,
      sda: binding.sda ?? null,
    };
  });
  return {
    wired: true,
    crowded,
    width: layout.width,
    height: layout.height,
    board: { id: board.id, x: board.x, y: board.y, w: board.w, h: board.h, headerHeight: board.headerHeight, pins: pinsOf(board) },
    modules,
    wires: layout.wires.map((wire) => ({ id: wire.id, role: wire.role, points: wire.points })),
    hasOled: modules.some((module) => module.role === 'oled'),
  };
}
