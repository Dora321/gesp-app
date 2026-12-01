/**
 * 接线图布局：把 esp32LessonHardware 一课的数据算成 SVG 坐标（纯函数，无 DOM / React 依赖）。
 *
 * 版式：
 *   - kind === 'board' 的零件叠放在左列，引脚排针在盒子右边缘；
 *   - 其他零件叠放在右列，引脚在盒子左边缘（面向中间走线区）；
 *   - 中间是走线区：每条连线独占一条竖直通道，折线 = 横出 → 竖直走通道 → 横入，
 *     只含水平/竖直线段，不会斜穿零件。
 *   - 右列零件按“所连开发板引脚的平均高度”排序，通道在小规模排列里做穷举/爬山，
 *     使交叉数尽量少。
 */

export const ROLE_LABELS = { power: '电源', ground: '地', signal: '信号' };
export const ROLES = Object.keys(ROLE_LABELS);

export const GEOMETRY = {
  margin: 16,
  boardWidth: 140,
  moduleWidth: 150,
  rowHeight: 28,
  headerLineHeight: 18,
  headerPadding: 12,
  pinsPadding: 8,
  partGap: 22,
  channelSpacing: 18,
  channelPadding: 26,
  minGap: 96,
};

/** 模块多（仿真器的第 13 / 14 课有 4 个模块）时用的紧凑版式：行距、走线间距、列宽都收一收。 */
export const COMPACT_GEOMETRY = {
  boardWidth: 124,
  moduleWidth: 136,
  rowHeight: 22,
  headerLineHeight: 16,
  headerPadding: 10,
  pinsPadding: 6,
  partGap: 12,
  channelSpacing: 14,
  channelPadding: 18,
  minGap: 76,
};

/** 估算文字宽度（SVG 单位，14px 字号）：CJK/全角 ≈ 1em，其余 ≈ 0.58em。 */
export function textWidth(text, fontSize = 14) {
  let width = 0;
  for (const char of String(text)) width += char.charCodeAt(0) > 0x2e7f ? fontSize : fontSize * 0.58;
  return width;
}

/** 按宽度折成至多 3 行（盒内标题）。 */
export function wrapLabel(label, maxWidth, fontSize = 14) {
  const lines = [];
  let current = '';
  for (const char of String(label)) {
    if (current && textWidth(current + char, fontSize) > maxWidth) {
      lines.push(current);
      current = char;
    } else {
      current += char;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 3);
}

export function splitEndpoint(endpoint) {
  const text = String(endpoint);
  const dot = text.indexOf('.');
  if (dot <= 0 || dot === text.length - 1) throw new Error(`接线端点格式应为 "零件.引脚"：${text}`);
  return [text.slice(0, dot), text.slice(dot + 1)];
}

/** 课堂按组选材，共用器材和开发板保留。 */
export function wiringForVariant(data, variant) {
  if (!variant) return data;
  const included = new Set(variant.partIds);
  const parts = data.parts.filter((part) => part.kind === 'board' || included.has(part.id));
  const visible = new Set(parts.map((part) => part.id));
  return {
    ...data,
    parts,
    connections: data.connections.filter(({ from, to }) => (
      visible.has(splitEndpoint(from)[0]) && visible.has(splitEndpoint(to)[0])
    )),
    materials: data.materials.filter((item) => !item.variant || item.variant === variant.id),
  };
}

export function optionalLabel(tier) {
  return tier === '选做' ? tier : `${tier}档`;
}

function connectionTier({ from, to }, parts) {
  return parts.get(splitEndpoint(from)[0]).optional ?? parts.get(splitEndpoint(to)[0]).optional;
}

function validate(data) {
  if (!data || !Array.isArray(data.parts)) throw new Error('接线数据缺少 parts');
  const byId = new Map();
  for (const part of data.parts) {
    if (!part || !part.id) throw new Error('零件缺少 id');
    if (byId.has(part.id)) throw new Error(`零件 id 重复：${part.id}`);
    if (!Array.isArray(part.pins) || part.pins.length === 0) throw new Error(`零件 ${part.id} 没有引脚`);
    if (new Set(part.pins).size !== part.pins.length) throw new Error(`零件 ${part.id} 的引脚名重复`);
    byId.set(part.id, part);
  }
  const connections = data.connections || [];
  for (const connection of connections) {
    for (const endpoint of [connection.from, connection.to]) {
      const [partId, pin] = splitEndpoint(endpoint);
      const part = byId.get(partId);
      if (!part) throw new Error(`连线引用了未知零件：${endpoint}`);
      if (!part.pins.includes(pin)) throw new Error(`连线引用了未知引脚：${endpoint}`);
    }
    if (!ROLE_LABELS[connection.role]) throw new Error(`未知连线类型：${connection.role}`);
  }
  return { byId, connections };
}

function measurePart(part, width, geo = GEOMETRY) {
  const lines = wrapLabel(part.label, width - 20);
  const headerHeight = geo.headerPadding + lines.length * geo.headerLineHeight + (part.optional ? 20 : 0);
  const height = headerHeight + geo.pinsPadding + part.pins.length * geo.rowHeight + geo.pinsPadding;
  // minHeight：仿真器要在开发板盒子里画板载 LED / BOOT 键，需要比引脚表更高的盒子（接线图不传，行为不变）。
  return { lines, headerHeight, h: Math.max(height, part.minHeight || 0) };
}

/** 把一列零件自上而下排好，返回该列总高度。 */
function stackColumn(parts, x, width, side, top, geo = GEOMETRY) {
  let y = top;
  for (const part of parts) {
    part.x = x;
    part.y = y;
    part.w = width;
    part.side = side;
    y += part.h + geo.partGap;
  }
  return parts.length ? y - geo.partGap - top : 0;
}

function placePins(part, geo = GEOMETRY) {
  const pinX = part.side === 'right' ? part.x + part.w : part.x;
  part.pinList = part.pins.map((name, index) => ({
    name,
    x: pinX,
    y: part.y + part.headerHeight + geo.pinsPadding + index * geo.rowHeight + geo.rowHeight / 2,
    side: part.side,
  }));
}

function segmentsOf(points) {
  const segments = [];
  for (let i = 0; i < points.length - 1; i += 1) segments.push([points[i], points[i + 1]]);
  return segments;
}

function crossesStrict(a, b) {
  // a、b 均为水平或竖直线段；只统计一水平一竖直的“真十字”交叉（端点相接不算）。
  const horizontal = (s) => s[0][1] === s[1][1];
  const vertical = (s) => s[0][0] === s[1][0];
  const test = (h, v) => {
    const y = h[0][1];
    const x = v[0][0];
    const [hx1, hx2] = [Math.min(h[0][0], h[1][0]), Math.max(h[0][0], h[1][0])];
    const [vy1, vy2] = [Math.min(v[0][1], v[1][1]), Math.max(v[0][1], v[1][1])];
    return x > hx1 && x < hx2 && y > vy1 && y < vy2;
  };
  if (horizontal(a) && vertical(b)) return test(a, b);
  if (vertical(a) && horizontal(b)) return test(b, a);
  return false;
}

function routePoints(wire, channelX) {
  const { start, end } = wire;
  const points = [[start.x, start.y], [channelX, start.y], [channelX, end.y], [end.x, end.y]];
  // 去掉共线冗余点（起止同高时折线退化成一条直线）。
  return points.filter((point, index) => {
    if (index === 0 || index === points.length - 1) return true;
    const prev = points[index - 1];
    const next = points[index + 1];
    return !((prev[0] === point[0] && point[0] === next[0]) || (prev[1] === point[1] && point[1] === next[1]));
  });
}

function countCrossings(wires, channels) {
  const routed = wires.map((wire, index) => segmentsOf(routePoints(wire, channels[index])));
  let total = 0;
  for (let i = 0; i < routed.length; i += 1) {
    for (let j = i + 1; j < routed.length; j += 1) {
      // 共用同一端点（同一网络）的连线不算交叉
      const shared = wires[i].start.key === wires[j].start.key || wires[i].end.key === wires[j].end.key
        || wires[i].start.key === wires[j].end.key || wires[i].end.key === wires[j].start.key;
      if (shared) continue;
      for (const sa of routed[i]) for (const sb of routed[j]) if (crossesStrict(sa, sb)) total += 1;
    }
  }
  return total;
}

/** 给每条连线分配通道序号（0..n-1，对应从左到右的竖线位置），使交叉数尽量少。 */
function assignChannels(wires, slotX) {
  const n = wires.length;
  if (n === 0) return [];
  // 初值：按“起点高度 - 终点高度”分组 + 起点高度排序，竖线向下走的靠近起点列。
  const order = wires.map((_, i) => i).sort((a, b) => {
    const wa = wires[a];
    const wb = wires[b];
    const da = wa.end.y - wa.start.y;
    const db = wb.end.y - wb.start.y;
    if (Math.sign(da) !== Math.sign(db)) return Math.sign(db) - Math.sign(da);
    return (da >= 0 ? wa.start.y - wb.start.y : wb.start.y - wa.start.y) || a - b;
  });
  const initial = new Array(n);
  order.forEach((wireIndex, slot) => { initial[wireIndex] = slot; });
  const cost = (assignment) => countCrossings(wires, assignment.map((slot) => slotX[slot]));
  const descend = (start) => {
    let current = start;
    let currentCost = cost(current);
    // 爬山：交换两条连线的通道，只要交叉更少就接受；n ≤ 12，代价可忽略。
    for (let round = 0; round < 12 && currentCost > 0; round += 1) {
      let improved = false;
      for (let i = 0; i < n; i += 1) {
        for (let j = i + 1; j < n; j += 1) {
          const trial = current.slice();
          [trial[i], trial[j]] = [trial[j], trial[i]];
          const value = cost(trial);
          if (value < currentCost) { currentCost = value; current = trial; improved = true; }
        }
      }
      if (!improved) break;
    }
    return { channels: current, value: currentCost };
  };
  let best = descend(initial);
  // 固定种子的随机重启，结果可复现。
  let seed = 20240601;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let restart = 0; restart < 40 && best.value > 0; restart += 1) {
    const shuffled = initial.slice();
    for (let i = n - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    const candidate = descend(shuffled);
    if (candidate.value < best.value) best = candidate;
  }
  return best.channels;
}


const LABEL_SIZE = { w: 38, h: 18 };

function rectsOverlap(a, b) {
  return Math.abs(a.x - b.x) < (a.w + b.w) / 2 && Math.abs(a.y - b.y) < (a.h + b.h) / 2;
}

/** 给每条线的“电源/地/信号”小标签找位置：优先在竖线上，避开已放置的标签。 */
function placeRoleLabels(wires) {
  const placed = [];
  const step = 6;
  for (const wire of wires) {
    const low = Math.min(wire.start.y, wire.end.y) + LABEL_SIZE.h / 2 + 2;
    const high = Math.max(wire.start.y, wire.end.y) - LABEL_SIZE.h / 2 - 2;
    const mid = (wire.start.y + wire.end.y) / 2;
    const candidates = [];
    if (high >= low) {
      for (let y = low; y <= high; y += step) candidates.push({ x: wire.channelX, y });
      candidates.sort((a, b) => Math.abs(a.y - mid) - Math.abs(b.y - mid));
    }
    // 竖线放不下（或被占满）时，落在两端的横线上，从靠近竖线的一侧开始找。
    for (const end of [wire.end, wire.start]) {
      const dir = Math.sign(end.x - wire.channelX) || 1;
      const reach = Math.abs(end.x - wire.channelX) - LABEL_SIZE.w / 2 - 8;
      for (let offset = LABEL_SIZE.w / 2 + 6; offset <= reach; offset += 8) {
        candidates.push({ x: wire.channelX + dir * offset, y: end.y });
      }
    }
    const pick = candidates.find((c) => !placed.some((other) => rectsOverlap({ ...c, ...LABEL_SIZE }, other)))
      || candidates[0];
    wire.labelAt = pick;
    placed.push({ ...pick, ...LABEL_SIZE });
  }
}

function permutations(items) {
  if (items.length <= 1) return [items.slice()];
  const result = [];
  items.forEach((item, index) => {
    const rest = items.slice(0, index).concat(items.slice(index + 1));
    for (const tail of permutations(rest)) result.push([item, ...tail]);
  });
  return result;
}

/**
 * 决定右列零件的上下顺序：先按“所连开发板引脚平均高度”排序（重心法），
 * 零件不多时再穷举排列，选“开发板→模块连线交叉最少、总竖向落差最小”的顺序。
 */
function orderColumn(others, connections, boardPinY, boardHeight, geo = GEOMETRY) {
  const owner = (endpoint) => splitEndpoint(endpoint)[0];
  const barycenter = (part) => {
    const ys = [];
    for (const connection of connections) {
      for (const [mine, other] of [[connection.from, connection.to], [connection.to, connection.from]]) {
        if (owner(mine) === part.id && boardPinY.has(other)) ys.push(boardPinY.get(other));
      }
    }
    return ys.length ? ys.reduce((sum, value) => sum + value, 0) / ys.length : Infinity;
  };
  const ranked = others.map((part, index) => ({ part, index, key: barycenter(part) }))
    .sort((a, b) => (a.key === b.key ? a.index - b.index : a.key - b.key))
    .map((item) => item.part);
  if (ranked.length < 2 || ranked.length > 6) return ranked;

  const columnHeight = (order) => order.reduce((sum, part) => sum + part.h, 0) + (order.length - 1) * geo.partGap;
  const score = (order) => {
    const bodyHeight = Math.max(boardHeight, columnHeight(order));
    const boardShift = (bodyHeight - boardHeight) / 2;
    let top = geo.margin + (bodyHeight - columnHeight(order)) / 2;
    const moduleY = new Map();
    for (const part of order) {
      part.pins.forEach((pin, index) => moduleY.set(`${part.id}.${pin}`, top + part.headerHeight + geo.pinsPadding + index * geo.rowHeight + geo.rowHeight / 2));
      top += part.h + geo.partGap;
    }
    const pairs = [];
    let length = 0;
    for (const connection of connections) {
      const [a, b] = [connection.from, connection.to];
      const ya = boardPinY.has(a) ? boardPinY.get(a) + boardShift : moduleY.get(a);
      const yb = boardPinY.has(b) ? boardPinY.get(b) + boardShift : moduleY.get(b);
      length += Math.abs(ya - yb);
      if (boardPinY.has(a) !== boardPinY.has(b)) {
        pairs.push(boardPinY.has(a) ? [ya, yb] : [yb, ya]); // [板侧 y, 模块侧 y]
      }
    }
    let inversions = 0;
    for (let i = 0; i < pairs.length; i += 1) {
      for (let j = i + 1; j < pairs.length; j += 1) {
        if ((pairs[i][0] - pairs[j][0]) * (pairs[i][1] - pairs[j][1]) < 0) inversions += 1;
      }
    }
    return inversions * 60 + length;
  };
  let best = ranked;
  let bestScore = score(ranked);
  for (const order of permutations(ranked)) {
    const value = score(order);
    if (value < bestScore) { best = order; bestScore = value; }
  }
  return best;
}

/** options.geometry：覆盖 GEOMETRY 里的部分尺寸（仿真器在模块很多时用更紧凑的版式）。 */
export function layoutWiring(data, options = {}) {
  const geo = { ...GEOMETRY, ...(options.geometry || {}) };
  const { byId, connections } = validate(data);

  const parts = data.parts.map((part) => {
    const isBoard = part.kind === 'board';
    const width = isBoard ? geo.boardWidth : geo.moduleWidth;
    return { ...part, ...measurePart(part, width, geo), isBoard, w: width, pins: part.pins.slice() };
  });
  const boards = parts.filter((part) => part.isBoard);
  const others = parts.filter((part) => !part.isBoard);

  const leftWidth = boards.length ? geo.boardWidth : 0;
  const rightWidth = others.length ? geo.moduleWidth : 0;
  const channelCount = connections.length;
  const gap = Math.max(geo.minGap, channelCount * geo.channelSpacing + geo.channelPadding * 2);
  const width = geo.margin * 2 + leftWidth + gap + rightWidth;
  const leftX = geo.margin;
  const rightX = geo.margin + leftWidth + gap;

  // 先放左列，得到开发板引脚高度，再据此给右列零件排序。
  const leftHeight = stackColumn(boards, leftX, geo.boardWidth, 'right', geo.margin, geo);
  boards.forEach((part) => placePins(part, geo));
  const pinY = new Map();
  for (const part of boards) for (const pin of part.pinList) pinY.set(`${part.id}.${pin.name}`, pin.y);
  const orderedOthers = orderColumn(others, connections, pinY, leftHeight, geo);
  const rightHeight = stackColumn(orderedOthers, rightX, geo.moduleWidth, 'left', geo.margin, geo);

  // 矮的一列整体下移居中，让两侧引脚大致对齐。
  const bodyHeight = Math.max(leftHeight, rightHeight);
  const shift = (column, height) => column.forEach((part) => { part.y += (bodyHeight - height) / 2; });
  shift(boards, leftHeight);
  shift(orderedOthers, rightHeight);
  parts.forEach((part) => placePins(part, geo));

  const pinIndex = new Map();
  for (const part of parts) for (const pin of part.pinList) pinIndex.set(`${part.id}.${pin.name}`, pin);

  const wires = connections.map((connection, index) => ({
    id: `w${index}`,
    from: connection.from,
    to: connection.to,
    role: connection.role,
    optional: connectionTier(connection, byId),
    start: { ...pinIndex.get(connection.from), key: connection.from },
    end: { ...pinIndex.get(connection.to), key: connection.to },
  }));

  // 通道竖线 x：落在走线区内部，等距分布。
  const gapLeft = leftWidth ? leftX + leftWidth : geo.margin;
  const gapRight = rightWidth ? rightX : width - geo.margin;
  const span = gapRight - gapLeft;
  const slotX = Array.from({ length: channelCount }, (_, slot) => (
    Math.round(gapLeft + span / 2 + (slot - (channelCount - 1) / 2) * geo.channelSpacing)
  ));
  const channels = assignChannels(wires, slotX);
  wires.forEach((wire, index) => {
    wire.channel = channels[index];
    wire.channelX = slotX[channels[index]];
    wire.points = routePoints(wire, wire.channelX);
  });
  placeRoleLabels(wires);

  return {
    width,
    height: bodyHeight + geo.margin * 2,
    parts,
    wires,
    crossings: countCrossings(wires, channels.map((slot) => slotX[slot])),
    gap: { left: gapLeft, right: gapRight },
  };
}

/** 等价的文字接线表（给读屏器和小屏用）：每行“光敏模块 VCC → ESP32 开发板 3V3”。 */
export function describeConnections(data) {
  const { byId, connections } = validate(data);
  const part = (endpoint) => {
    const [partId, pin] = splitEndpoint(endpoint);
    return { partLabel: byId.get(partId).label, pin, text: `${byId.get(partId).label} ${pin}` };
  };
  return connections.map((connection) => {
    const from = part(connection.from);
    const to = part(connection.to);
    const optional = connectionTier(connection, byId);
    const note = optional ? `（${optionalLabel(optional)}）` : '';
    return {
      from, to, note,
      role: connection.role,
      roleLabel: ROLE_LABELS[connection.role],
      text: `${from.text} → ${to.text}${note}`,
    };
  });
}
