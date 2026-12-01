/**
 * SSD1306 OLED（128×64 单色）的“显示控制器”模型：纯逻辑，没有 DOM / Worker 依赖。
 *
 * MicroPython 里的 ssd1306.py（见 pyModules.js）和真正的驱动一样，把命令和显存通过 I2C 写给 0x3C：
 *   - 控制字节：bit7 = Co（后面还跟控制字节吗）、bit6 = D/C#（1 = 显存数据，0 = 命令）。
 *   - 显存按“页”排：128 列 × 8 页，一个字节 = 同一列里竖着的 8 个像素（最低位在上，MONO_VLSB）。
 * 这里把这些字节还原成显存，页面再把显存画成像素。
 */

export const OLED_WIDTH = 128;
export const OLED_HEIGHT = 64;
export const OLED_ADDR = 0x3c;

// 带参数的命令 → 参数个数（其余命令都是单字节）
const COMMAND_ARGS = {
  0x20: 1, 0x21: 2, 0x22: 2, 0x81: 1, 0x8d: 1, 0xa8: 1, 0xd3: 1, 0xd5: 1, 0xd9: 1, 0xda: 1, 0xdb: 1,
  0xa3: 2, 0x26: 6, 0x27: 6, 0x29: 5, 0x2a: 5,
};

export function createOled({ width = OLED_WIDTH, height = OLED_HEIGHT } = {}) {
  const pages = height / 8;
  const gddram = new Uint8Array(width * pages);
  const state = {
    on: false, inverted: false, entireOn: false, contrast: 0x7f,
    mode: 2, // 上电默认“页寻址”；驱动初始化时会改成 0（水平寻址）
    colStart: 0, colEnd: width - 1, pageStart: 0, pageEnd: pages - 1,
    col: 0, page: 0,
    pendingCommand: null, // 命令被拆成几次 I2C 写入时，记住还缺几个参数
    writes: 0,
  };

  const advance = () => {
    if (state.mode === 1) { // 垂直寻址：先往下一页，满了换列
      state.page += 1;
      if (state.page > state.pageEnd) {
        state.page = state.pageStart;
        state.col = state.col >= state.colEnd ? state.colStart : state.col + 1;
      }
    } else { // 水平 / 页寻址：先往右一列，满了换页（页寻址不换页）
      state.col += 1;
      if (state.col > state.colEnd) {
        state.col = state.colStart;
        if (state.mode === 0) state.page = state.page >= state.pageEnd ? state.pageStart : state.page + 1;
      }
    }
  };

  const data = (byte) => {
    if (state.col < width && state.page < pages) gddram[state.page * width + state.col] = byte;
    advance();
  };

  const runCommand = (command, args) => {
    switch (command) {
      case 0x20: state.mode = args[0] & 3; break;
      case 0x21: state.colStart = Math.min(args[0] & 127, width - 1); state.colEnd = Math.min(args[1] & 127, width - 1); state.col = state.colStart; break;
      case 0x22: state.pageStart = args[0] & 7; state.pageEnd = args[1] & 7; state.page = state.pageStart; break;
      case 0x81: state.contrast = args[0]; break;
      default: break;
    }
  };

  const commandByte = (byte) => {
    const pending = state.pendingCommand;
    if (pending) {
      pending.args.push(byte);
      if (pending.args.length >= pending.need) { runCommand(pending.command, pending.args); state.pendingCommand = null; }
      return;
    }
    if (COMMAND_ARGS[byte]) { state.pendingCommand = { command: byte, need: COMMAND_ARGS[byte], args: [] }; return; }
    if (byte === 0xae) state.on = false;
    else if (byte === 0xaf) state.on = true;
    else if (byte === 0xa6) state.inverted = false;
    else if (byte === 0xa7) state.inverted = true;
    else if (byte === 0xa4) state.entireOn = false;
    else if (byte === 0xa5) state.entireOn = true;
    else if (byte >= 0xb0 && byte <= 0xb7) state.page = byte & 7;
    else if (byte <= 0x0f) state.col = (state.col & 0xf0) | byte;
    else if (byte >= 0x10 && byte <= 0x1f) state.col = (state.col & 0x0f) | ((byte & 0x0f) << 4);
  };

  return {
    width,
    height,
    /** 一次 I2C 写入（不含 7 位地址）：第 1 个字节是控制字节。 */
    write(bytes) {
      state.writes += 1;
      let i = 0;
      while (i < bytes.length) {
        const control = bytes[i];
        i += 1;
        const isData = (control & 0x40) !== 0;
        const emit = (byte) => (isData ? data(byte) : commandByte(byte));
        if (control & 0x80) { // Co = 1：接着只有 1 个字节
          if (i < bytes.length) { emit(bytes[i]); i += 1; }
        } else { // Co = 0：剩下的全是同一种
          for (; i < bytes.length; i += 1) emit(bytes[i]);
        }
      }
    },
    state,
    /** 页面用的快照：显存是 128×8 个字节。 */
    snapshot() {
      return {
        gddram: Array.from(gddram), on: state.on, inverted: state.inverted, entireOn: state.entireOn,
        contrast: state.contrast, writes: state.writes, sig: oledSignature(gddram),
      };
    },
    gddram,
  };
}

/** 显存 → 像素表（长度 width*height，1 = 亮）。熄屏全黑；0xA5 全亮；0xA7 反色。 */
export function decodePixels(snapshot, width = OLED_WIDTH, height = OLED_HEIGHT) {
  const pixels = new Uint8Array(width * height);
  if (!snapshot || !snapshot.on) return pixels;
  const { gddram } = snapshot;
  for (let y = 0; y < height; y += 1) {
    const rowBase = (y >> 3) * width;
    const bit = y & 7;
    for (let x = 0; x < width; x += 1) {
      const lit = snapshot.entireOn ? 1 : (gddram[rowBase + x] >> bit) & 1;
      pixels[y * width + x] = snapshot.inverted ? 1 - lit : lit;
    }
  }
  return pixels;
}

/** 把相邻的亮像素合并成横条，生成一条 SVG path（`M x y h n v1 h -n z` 一段）；一屏文字大约几百段。 */
export function pixelsToPath(pixels, width = OLED_WIDTH, height = OLED_HEIGHT) {
  const parts = [];
  for (let y = 0; y < height; y += 1) {
    let x = 0;
    while (x < width) {
      if (!pixels[y * width + x]) { x += 1; continue; }
      let end = x;
      while (end < width && pixels[y * width + end]) end += 1;
      parts.push(`M${x} ${y}h${end - x}v1h${x - end}z`);
      x = end;
    }
  }
  return parts.join('');
}

/** 显存的指纹（FNV-1a），自动检查用它比较“屏幕上到底画了什么”。 */
export function oledSignature(gddram) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < gddram.length; i += 1) {
    hash ^= gddram[i];
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}

export const litCount = (pixels) => pixels.reduce((sum, value) => sum + value, 0);
