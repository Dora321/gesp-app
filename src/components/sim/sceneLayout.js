/**
 * 仿真画面的几何布局（纯函数）。
 *   - 有接线数据的课（第 8 课）：直接复用 wiringLayout 的排版，开发板 / 模块 / 连线坐标都来自它；
 *   - 没有接线的课（第 1、3 课）：只画一块开发板，居中放大。
 * 模块绑定到哪个 GPIO，也从接线数据里读（“LED 模块 S → GPIO2”），不另写一份。
 */
import { layoutWiring, splitEndpoint } from '../hardware/wiringLayout.js';
import { gpioNumber } from './simConfig.js';

export const BOARD_MIN_HEIGHT = 262;
export const STANDALONE_BOARD = { w: 190, h: 292 };

/** 只返回模块的接线绑定：{ partId: { signalPin: 34 } }，S 脚接到哪个 GPIO。 */
export function moduleBindings(wiring) {
  const bindings = {};
  for (const connection of wiring.connections || []) {
    for (const [mine, other] of [[connection.from, connection.to], [connection.to, connection.from]]) {
      const [partId, pin] = splitEndpoint(mine);
      const [otherPart, otherPin] = splitEndpoint(other);
      const part = wiring.parts.find((item) => item.id === partId);
      const target = wiring.parts.find((item) => item.id === otherPart);
      if (part && target && part.kind !== 'board' && target.kind === 'board' && connection.role === 'signal' && pin === 'S') {
        bindings[partId] = { signalPin: gpioNumber(otherPin) };
      }
    }
  }
  return bindings;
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
    };
  }
  const data = {
    ...lesson.wiring,
    parts: lesson.wiring.parts.map((part) => (part.kind === 'board' ? { ...part, minHeight: BOARD_MIN_HEIGHT } : part)),
  };
  const layout = layoutWiring(data);
  const bindings = moduleBindings(lesson.wiring);
  const pinsOf = (part) => part.pinList.map(({ name, x, y }) => ({ name, x, y, gpio: gpioNumber(name) }));
  const board = layout.parts.find((part) => part.isBoard);
  return {
    wired: true,
    width: layout.width,
    height: layout.height,
    board: { id: board.id, x: board.x, y: board.y, w: board.w, h: board.h, headerHeight: board.headerHeight, pins: pinsOf(board) },
    modules: layout.parts.filter((part) => !part.isBoard).map((part) => ({
      id: part.id,
      kind: part.kind,
      label: part.label,
      lines: part.lines,
      x: part.x,
      y: part.y,
      w: part.w,
      h: part.h,
      headerHeight: part.headerHeight,
      pins: pinsOf(part),
      signalPin: bindings[part.id] ? bindings[part.id].signalPin : null,
    })),
    wires: layout.wires.map((wire) => ({ id: wire.id, role: wire.role, points: wire.points })),
  };
}
