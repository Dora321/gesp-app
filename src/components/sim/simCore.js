/**
 * ESP32 仿真器的“硬件模型”：引脚、ADC、PWM 和连在板子上的虚拟模块（BOOT 键、光敏模块、LED）。
 * 纯逻辑，没有 DOM / Worker 依赖：Worker 里的 MicroPython `machine` 垫片通过它读写硬件，
 * node --test 也能直接覆盖。
 *
 * 常量取值与真实 ESP32 的 MicroPython 保持一致（Pin.IN=1、Pin.OUT=3、Pin.PULL_UP=2、
 * ADC.ATTN_11DB=3、ADC.WIDTH_12BIT=3 ……），学生以后换真板子，代码不用改。
 */

import { SimError } from './simError.js';
import { createDevices } from './simDevices.js';

export const PIN = { IN: 1, OUT: 3, PULL_DOWN: 1, PULL_UP: 2, NONE: -1 };

// ESP32 能引出的 GPIO；6~11 连着板载闪存，20/24/28~31 芯片上没有。
export const FLASH_PINS = [6, 7, 8, 9, 10, 11];
export const INPUT_ONLY_PINS = [34, 35, 36, 37, 38, 39];
export const VALID_PINS = Array.from({ length: 40 }, (_, n) => n)
  .filter((n) => ![20, 24, 28, 29, 30, 31].includes(n));
export const ADC_PINS = [32, 33, 34, 35, 36, 37, 38, 39, 0, 2, 4, 12, 13, 14, 15, 25, 26, 27];

// 衰减 → 满量程电压（V）。课件把 ATTN_11DB 讲成“量程 0~3.3V”，这里照课件取 3.3。
export const ADC_ATTEN = { ATTN_0DB: 0, ATTN_2_5DB: 1, ATTN_6DB: 2, ATTN_11DB: 3 };
export const ADC_FULL_SCALE_V = [1.1, 1.5, 2.2, 3.3];
// ADC.WIDTH_9BIT..12BIT = 0..3，对应 9..12 位。
export const ADC_WIDTH = { WIDTH_9BIT: 0, WIDTH_10BIT: 1, WIDTH_11BIT: 2, WIDTH_12BIT: 3 };
export const VCC_VOLTS = 3.3;

export const PWM_MAX_DUTY = 1023;
export const PWM_MIN_FREQ = 1;
export const PWM_MAX_FREQ = 40000000;

export { SimError };

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

/**
 * 默认的 ESP32 开发板：GPIO0 上有 BOOT 键（板上外接上拉），GPIO34 接光敏模块的 S。
 * 课件里用到的其它模块（按钮、DHT11、OLED、灯带、蜂鸣器）由页面按接线图补进 config：
 *   buttons: { button: { pin: 14 } }   dht: { pin: 14 }   oled: { scl: 22, sda: 21 }   buzzers: [13]
 */
export const DEFAULT_BOARD = {
  externalPullUps: [0],
  buttons: { boot: { pin: 0 } },
  // 光线滑块 0~100 → 光敏模块 S 脚电压 0~3.3V。
  analog: { light: { pin: 34 } },
  dht: null,
  oled: null,
  buzzers: [],
};

// temp / humidity 是 DHT11 看到的环境（℃ / %）。
export const DEFAULT_INPUTS = { boot: false, button: false, light: 50, temp: 26, humidity: 60 };
const NUMERIC_INPUTS = { light: [0, 100], temp: [0, 50], humidity: [20, 90] };

/** 模拟读数：光线强弱(0~100) → 引脚电压(V)。越亮电压越高，课件里“光线越暗 value 越小”。 */
export function lightToVolts(light) {
  return (clamp(Number(light) || 0, 0, 100) / 100) * VCC_VOLTS;
}

/** 电压 → ADC 原始读数：超过当前衰减的满量程就削顶（和真实 ESP32 一样）。 */
export function voltsToAdc(volts, atten = ADC_ATTEN.ATTN_0DB, width = ADC_WIDTH.WIDTH_12BIT) {
  const full = ADC_FULL_SCALE_V[atten];
  if (full === undefined) throw new SimError('ValueError', 'atten 要用 ADC.ATTN_0DB / ATTN_2_5DB / ATTN_6DB / ATTN_11DB');
  if (![0, 1, 2, 3].includes(width)) throw new SimError('ValueError', 'width 要用 ADC.WIDTH_9BIT ~ ADC.WIDTH_12BIT');
  const maxRaw = 2 ** (9 + width) - 1;
  return Math.round(clamp(volts / full, 0, 1) * maxRaw);
}

/** PWM 占空比 → LED 亮度(0~1)。duty 是 0~1023（PWM.duty），duty16 是 0~65535（PWM.duty_u16）。 */
export function dutyToBrightness(duty) {
  return clamp(duty / PWM_MAX_DUTY, 0, 1);
}

export const PWM_MAX_DUTY16 = 65535;
// 内部以 0~65535 保存；两种读写口径互转后，0 和满格都能原样往返。
export const duty16To10 = (duty16) => Math.round(clamp(duty16, 0, PWM_MAX_DUTY16) * PWM_MAX_DUTY / PWM_MAX_DUTY16);
export const duty10To16 = (duty) => Math.round(clamp(duty, 0, PWM_MAX_DUTY) * PWM_MAX_DUTY16 / PWM_MAX_DUTY);

function checkPin(n) {
  if (!Number.isInteger(n) || !VALID_PINS.includes(n)) throw new SimError('ValueError', `GPIO${n} 不存在（ESP32 的引脚号是 0~39 里的部分号码）`);
  if (FLASH_PINS.includes(n)) throw new SimError('ValueError', `GPIO${n} 连着板载闪存，不能当普通引脚用`);
}

/**
 * 创建一块虚拟 ESP32。`config` 描述板上外设，`inputs` 是学生在页面上拨弄的输入。
 * 所有引脚状态按 GPIO 号存放，所以代码里多次 `Pin(2)` 看到的是同一个引脚。
 */
export function createBoard(config = DEFAULT_BOARD, initialInputs = DEFAULT_INPUTS) {
  const board = { ...DEFAULT_BOARD, ...config };
  const pins = new Map(); // n -> { mode, pull, latch }
  const pwm = new Map(); // n -> { freq, duty16 }
  const lastAdc = new Map(); // n -> 最近一次 read() 的结果（给页面展示）
  const adcSettings = new Map(); // n -> { atten, width }
  const inputs = { ...DEFAULT_INPUTS, ...initialInputs };
  const listeners = new Set();

  const pinState = (n) => {
    if (!pins.has(n)) pins.set(n, { mode: PIN.IN, pull: PIN.NONE, latch: 0 });
    return pins.get(n);
  };
  const changed = () => { for (const listener of listeners) listener(); };
  let timers = null; // simBridge 创建的 Timer 调度器，快照里要带上它的状态

  /** 引脚上外部世界正在拉着的电平：按下的按钮把 BOOT 脚拉到 0。 */
  const externalLevel = (n) => {
    for (const [name, button] of Object.entries(board.buttons)) {
      if (button.pin === n && inputs[name]) return 0;
    }
    return null;
  };

  const level = (n) => {
    const state = pinState(n);
    if (state.mode === PIN.OUT) return state.latch;
    const driven = externalLevel(n);
    if (driven !== null) return driven;
    if (board.externalPullUps.includes(n) || state.pull === PIN.PULL_UP) return 1;
    return 0; // 下拉或悬空：读到 0
  };

  const adcVolts = (n) => {
    for (const [name, analog] of Object.entries(board.analog)) {
      if (analog.pin === n) return lightToVolts(inputs[name]);
    }
    return 0;
  };

  const devices = createDevices({
    config: board,
    getInputs: () => inputs,
    changed,
    pwmState: (n) => api.pwmState(n),
  });
  // 蜂鸣器脚没有 PWM、被直接拉高：无源蜂鸣器只会“咔”一下（页面据此提示要用 PWM）。
  const noteBuzzerClick = (n, before, after) => {
    if (after && !before && !pwm.has(n) && board.buzzers.includes(n)) devices.buzzerClick(n);
  };

  const api = {
    config: board,
    ...devices,
    attachTimers(scheduler) { timers = scheduler; api.timers = scheduler; },
    touch: changed,

    setInput(name, value) {
      if (!(name in inputs)) return;
      const range = NUMERIC_INPUTS[name];
      const next = range ? clamp(Number(value) || 0, range[0], range[1]) : Boolean(value);
      if (inputs[name] === next) return;
      inputs[name] = next;
      changed();
    },
    setInputs(values = {}) { for (const [name, value] of Object.entries(values)) api.setInput(name, value); },
    getInputs: () => ({ ...inputs }),

    pinInit(n, mode = PIN.NONE, pull = PIN.NONE, value = null) {
      checkPin(n);
      const state = pinState(n);
      if (mode !== PIN.NONE) {
        if (mode === PIN.OUT && INPUT_ONLY_PINS.includes(n)) {
          throw new SimError('ValueError', `GPIO${n} 只能做输入（input-only），不能设成 Pin.OUT`);
        }
        if (mode !== PIN.IN && mode !== PIN.OUT) throw new SimError('ValueError', '仿真器只支持 Pin.IN 和 Pin.OUT 两种模式');
        state.mode = mode;
      }
      if (pull !== PIN.NONE) {
        if (pull !== PIN.PULL_UP && pull !== PIN.PULL_DOWN) throw new SimError('ValueError', 'pull 只能是 Pin.PULL_UP 或 Pin.PULL_DOWN');
        state.pull = pull;
      }
      if (value !== null && value !== undefined) {
        const before = state.latch;
        state.latch = value ? 1 : 0;
        if (state.mode === PIN.OUT) noteBuzzerClick(n, before, state.latch);
      }
      changed();
    },
    pinMode: (n) => pinState(n).mode,
    pinRead(n) { checkPin(n); return level(n); },
    pinWrite(n, value) {
      checkPin(n);
      const state = pinState(n);
      const next = value ? 1 : 0;
      if (state.latch === next) return;
      const before = state.latch;
      state.latch = next;
      if (state.mode === PIN.OUT) { noteBuzzerClick(n, before, next); changed(); }
    },

    adcConfigure(n, { atten, width } = {}) {
      checkPin(n);
      if (!ADC_PINS.includes(n)) throw new SimError('ValueError', `GPIO${n} 没有模拟输入（ADC）功能，可以试试 GPIO32~39`);
      const current = adcSettings.get(n) || { atten: ADC_ATTEN.ATTN_0DB, width: ADC_WIDTH.WIDTH_12BIT };
      const next = { ...current };
      if (atten !== undefined && atten !== null) { voltsToAdc(0, atten, current.width); next.atten = atten; }
      if (width !== undefined && width !== null) { voltsToAdc(0, next.atten, width); next.width = width; }
      adcSettings.set(n, next);
      return next;
    },
    adcRead(n) {
      const setting = api.adcConfigure(n);
      const raw = voltsToAdc(adcVolts(n), setting.atten, setting.width);
      if (lastAdc.get(n) !== raw) { lastAdc.set(n, raw); changed(); }
      return raw;
    },
    adcReadU16(n) {
      const setting = api.adcConfigure(n);
      const raw = api.adcRead(n);
      return Math.round(raw / (2 ** (9 + setting.width) - 1) * 65535);
    },
    adcReadUv(n) {
      const setting = api.adcConfigure(n);
      return Math.round(clamp(adcVolts(n), 0, ADC_FULL_SCALE_V[setting.atten]) * 1e6);
    },

    pwmInit(n, freq, duty = null, duty16 = null) {
      checkPin(n);
      if (INPUT_ONLY_PINS.includes(n)) throw new SimError('ValueError', `GPIO${n} 只能做输入，不能输出 PWM`);
      const current = pwm.get(n) || { freq: 5000, duty16: 0 };
      const next = { freq: current.freq, duty16: current.duty16 };
      if (freq !== null && freq !== undefined) {
        if (!(freq >= PWM_MIN_FREQ && freq <= PWM_MAX_FREQ)) throw new SimError('ValueError', `PWM 频率要在 ${PWM_MIN_FREQ}~${PWM_MAX_FREQ} Hz 之间`);
        next.freq = Math.round(freq);
      }
      if (duty16 !== null && duty16 !== undefined) {
        if (!(duty16 >= 0 && duty16 <= PWM_MAX_DUTY16)) throw new SimError('ValueError', `duty_u16 要在 0~${PWM_MAX_DUTY16} 之间`);
        next.duty16 = Math.round(duty16);
      } else if (duty !== null && duty !== undefined) {
        if (!(duty >= 0 && duty <= PWM_MAX_DUTY)) throw new SimError('ValueError', `duty 要在 0~${PWM_MAX_DUTY} 之间（0 全灭，${PWM_MAX_DUTY} 最亮）`);
        next.duty16 = duty10To16(duty);
      }
      pinState(n).mode = PIN.OUT;
      const before = pwm.get(n);
      pwm.set(n, next);
      if (!before || before.freq !== next.freq || before.duty16 !== next.duty16) changed();
      return next;
    },
    pwmState(n) {
      const wave = pwm.get(n);
      return wave ? { freq: wave.freq, duty: duty16To10(wave.duty16), duty16: wave.duty16 } : null;
    },
    pwmDeinit(n) { if (pwm.delete(n)) changed(); },

    /** 引脚上 LED 的亮度 0~1：有 PWM 就按占空比，否则按高低电平。 */
    brightness(n) {
      const wave = pwm.get(n);
      if (wave) return clamp(wave.duty16 / PWM_MAX_DUTY16, 0, 1);
      const state = pins.get(n);
      return state && state.mode === PIN.OUT ? state.latch : 0;
    },

    /** 给页面画图用的快照：只含可序列化的数字 / 布尔。 */
    snapshot(watchPins = [0, 2, 34]) {
      const out = { pins: {}, adc: {}, pwm: {}, buzzers: {}, timers: timers ? timers.info() : {} };
      const watched = new Set([...watchPins, ...pins.keys(), ...board.buzzers]);
      for (const n of watched) {
        const state = pins.get(n);
        out.pins[n] = {
          mode: state ? state.mode : PIN.IN,
          level: VALID_PINS.includes(n) ? level(n) : 0,
          brightness: api.brightness(n),
        };
      }
      for (const pin of board.buzzers) out.buzzers[pin] = api.buzzerState(pin);
      Object.assign(out, api.deviceSnapshot());
      for (const [n, raw] of lastAdc) out.adc[n] = raw;
      for (const n of pwm.keys()) out.pwm[n] = api.pwmState(n);
      out.inputs = { ...inputs };
      return out;
    },

    onChange(listener) { listeners.add(listener); return () => listeners.delete(listener); },
  };
  return api;
}
