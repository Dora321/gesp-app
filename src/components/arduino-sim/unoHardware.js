import { fail } from './diagnostics.js';
import { commonType, convert } from './unoTypes.js';

export const unoConstants = new Map(Object.entries({
  LOW: 0, HIGH: 1, INPUT: 0, OUTPUT: 1, INPUT_PULLUP: 2, LED_BUILTIN: 13,
  A0: 14, A1: 15, A2: 16, A3: 17, A4: 18, A5: 19, true: 1, false: 0,
  DEC: 10, HEX: 16, OCT: 8, BIN: 2,
}));

// [最少参数, 最多参数, 返回类型]
export const apiSignatures = new Map(Object.entries({
  pinMode: [2, 2, 'void'], digitalWrite: [2, 2, 'void'], digitalRead: [1, 1, 'int'],
  analogRead: [1, 1, 'int'], analogWrite: [2, 2, 'void'],
  delay: [1, 1, 'void'], delayMicroseconds: [1, 1, 'void'],
  millis: [0, 0, 'unsigned long'], micros: [0, 0, 'unsigned long'],
  'Serial.begin': [1, 1, 'void'], 'Serial.print': [1, 2, 'int'], 'Serial.println': [0, 2, 'int'],
  tone: [2, 3, 'void'], noTone: [1, 1, 'void'], pulseIn: [2, 3, 'unsigned long'],
  map: [5, 5, 'long'], constrain: [3, 3, null], abs: [1, 1, null],
  min: [2, 2, null], max: [2, 2, null],
  random: [1, 2, 'long'], randomSeed: [1, 1, 'void'],
  'Servo.attach': [1, 1, 'byte'], 'Servo.write': [1, 1, 'void'],
}));

const PWM_PINS = new Set([3, 5, 6, 9, 10, 11]);
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const utf8 = new TextEncoder();

function lessThan(a, b) {
  const common = commonType(a.type, b.type);
  return convert(a.value, common) < convert(b.value, common);
}

export function createUnoClock({ virtual = false, startUs = 0 } = {}) {
  const origin = performance.now();
  let time = startUs;
  return {
    virtual,
    now: () => virtual ? time : startUs + (performance.now() - origin) * 1000,
    async wait(us) {
      if (virtual) time += us;
      else if (us > 0) {
        const end = performance.now() + us / 1000;
        // 浏览器单次计时器上限不到 25 天，UNO 的 unsigned long 延时可以更长。
        do { await sleep(Math.min(2147483647, Math.max(0, Math.ceil(end - performance.now())))); }
        while (performance.now() < end);
      }
    },
  };
}

export function createUno({ clock = createUnoClock(), modules = [], inputs = {}, onEvent = () => {} } = {}) {
  const state = { pins: {}, adc: {}, digital: {}, servos: {}, buzzers: {}, baud: 0 };
  const currentInputs = { ...inputs };
  const button = modules.find((module) => module.kind === 'button');
  const analog = new Map(modules.filter((module) => ['light', 'knob'].includes(module.kind)).map((module) => [module.pin, module.kind]));
  const sonar = modules.find((module) => module.kind === 'sonar');
  let trigStart = null;
  let echoReady = false;
  let tonePin = null;
  let toneEnd = Infinity;
  let toneTimer;
  let seed = 1;

  function emit(kind, pin, value) {
    const existing = state[kind][pin];
    if (Object.is(existing, value)) return;
    if (kind === 'pins' && existing?.mode === value.mode && existing.duty === value.duty) return;
    state[kind][pin] = value;
    onEvent({ kind, pin, value, at: clock.now() });
  }

  function pinNumber(at, input, analogOnly = false) {
    let pin = convert(input, 'byte');
    if (analogOnly && pin < 6) pin += 14;
    if ((!analogOnly && pin < 20) || (analogOnly && pin >= 14 && pin < 20)) return pin;
    fail(at, analogOnly ? 'analogRead 请用 A0～A5。' : 'UNO 的引脚请用 0～13 或 A0～A5。');
  }

  function readPin(pin) {
    return state.pins[pin] ?? { mode: 0, duty: 0 };
  }

  function writePin(pin, mode, duty) {
    emit('pins', pin, { mode, duty });
  }

  function endTone() {
    clearTimeout(toneTimer);
    if (tonePin !== null) {
      emit('buzzers', tonePin, 0);
      writePin(tonePin, 1, 0);
    }
    tonePin = null;
    toneEnd = Infinity;
  }

  function tick() {
    if (clock.now() >= toneEnd) endTone();
  }

  async function wait(us) {
    // 虚拟时钟先走到蜂鸣器停音的时刻，行为测试得到精确的事件时间。
    if (clock.virtual && clock.now() + us >= toneEnd) {
      const untilToneEnds = Math.max(0, toneEnd - clock.now());
      await clock.wait(untilToneEnds);
      endTone();
      us -= untilToneEnds;
    }
    await clock.wait(us);
    tick();
  }

  function formatSerial(at, arg, option) {
    if (arg.type === 'text') return arg.value.split('\0')[0];
    if (arg.type === 'char') return String.fromCharCode(arg.value & 255);
    if (arg.type === 'float') {
      if (!Number.isFinite(arg.value)) return Number.isNaN(arg.value) ? 'nan' : 'inf';
      if (Math.abs(arg.value) > 4294967040) return 'ovf';
      return arg.value.toFixed(clamp(Math.trunc(option ?? 2), 0, 20));
    }
    const base = Math.trunc(option ?? 10);
    if (base === 0) return String.fromCharCode(arg.value & 255);
    if (base < 2 || base > 36) fail(at, 'Serial.print 的进制请填 2～36。');
    return (base === 10 ? arg.value : arg.value >>> 0).toString(base).toUpperCase();
  }

  function nextRandom() {
    seed = (16807 * seed) % 2147483647;
    return seed;
  }

  const api = {
    pinMode(at, p, mode) {
      const pin = pinNumber(at, p);
      if (![0, 1, 2].includes(mode)) fail(at, 'pinMode 的模式请用 INPUT、OUTPUT 或 INPUT_PULLUP。');
      const duty = mode === 1 ? readPin(pin).duty : mode === 2 ? 255 : 0;
      writePin(pin, mode, duty);
    },
    digitalWrite(at, p, level) {
      const pin = pinNumber(at, p);
      const old = readPin(pin);
      const high = Boolean(level);
      if (sonar?.trig === pin && old.mode === 1) {
        if (high && !old.duty) trigStart = clock.now();
        if (!high && trigStart !== null) {
          echoReady = clock.now() - trigStart >= 10;
          trigStart = null;
        }
      }
      writePin(pin, old.mode === 1 ? 1 : high ? 2 : 0, high ? 255 : 0);
    },
    digitalRead(at, p) {
      const pin = pinNumber(at, p);
      const { mode, duty } = readPin(pin);
      const reading = mode === 1 ? Number(duty >= 128) : button?.pin === pin && currentInputs.button ? 0 : Number(mode === 2);
      emit('digital', pin, reading);
      return reading;
    },
    analogRead(at, p) {
      const pin = pinNumber(at, p, true);
      const reading = clamp(Math.trunc(currentInputs[analog.get(pin)] ?? 0), 0, 1023);
      emit('adc', pin, reading);
      return reading;
    },
    analogWrite(at, p, level) {
      const pin = pinNumber(at, p);
      if (!PWM_PINS.has(pin)) fail(at, `引脚 ${pin} 没有 PWM。analogWrite 请使用带 ~ 的引脚（3、5、6、9、10、11）。`);
      writePin(pin, 1, clamp(Math.trunc(level), 0, 255));
    },
    delay(_at, ms) { return wait(convert(ms, 'unsigned long') * 1000); },
    delayMicroseconds(_at, us) { return wait(convert(us, 'unsigned int')); },
    millis() { return Math.trunc(clock.now() / 1000) >>> 0; },
    micros() { return (Math.trunc(clock.now() / 4) * 4) >>> 0; },
    'Serial.begin'(_at, baud) {
      state.baud = convert(baud, 'unsigned long');
      onEvent({ kind: 'baud', value: state.baud, at: clock.now() });
    },
    tone(at, p, frequency, ms = 0) {
      const pin = pinNumber(at, p);
      if (tonePin !== null && tonePin !== pin) return;
      const freq = convert(frequency, 'unsigned int');
      if (!freq) { endTone(); return; }
      clearTimeout(toneTimer);
      tonePin = pin;
      const duration = convert(ms, 'unsigned long');
      toneEnd = duration ? clock.now() + duration * 1000 : Infinity;
      if (duration && !clock.virtual && duration <= 2147483647) toneTimer = setTimeout(endTone, duration);
      if (readPin(pin).mode !== 1) writePin(pin, 1, 0);
      emit('buzzers', pin, freq);
    },
    noTone(at, p) {
      if (pinNumber(at, p) === tonePin) endTone();
    },
    async pulseIn(at, p, level, timeout = 1000000) {
      const pin = pinNumber(at, p);
      const maximum = convert(timeout, 'unsigned long');
      const canHear = sonar?.echo === pin && echoReady && readPin(pin).mode !== 1;
      if (sonar?.echo === pin) echoReady = false;
      const duration = canHear && level ? Math.round(clamp(currentInputs.distance ?? 60, 2, 400) * 58) : 0;
      const result = duration <= maximum ? duration : 0;
      await wait(result || maximum);
      return result;
    },
    map(at, ...values) {
      const [x, inMin, inMax, outMin, outMax] = values.map((value) => convert(value, 'long'));
      const divisor = convert(inMax - inMin, 'long');
      if (divisor === 0) fail(at, 'map 的输入上限和下限不能相等。');
      return convert(Math.trunc(Math.imul(x - inMin, outMax - outMin) / divisor) + outMin, 'long');
    },
    abs(_at, x) { return Math.abs(x); },
    random(_at, low, high) {
      const start = convert(low, 'long');
      if (high === undefined) return start === 0 ? 0 : nextRandom() % start;
      const stop = convert(high, 'long');
      return start >= stop ? start : start + nextRandom() % convert(stop - start, 'long');
    },
    randomSeed(_at, value) {
      const next = convert(value, 'unsigned long');
      if (next) seed = next % 2147483647 || 1;
    },
    'Servo.attach'(at, servo, p) {
      if (servo.pin !== null) emit('servos', servo.pin, null);
      servo.pin = pinNumber(at, p);
      writePin(servo.pin, 1, 0);
      emit('servos', servo.pin, servo.angle);
      return 0;
    },
    'Servo.write'(_at, servo, degrees) {
      const value = convert(degrees, 'int');
      servo.angle = value < 544 ? clamp(value, 0, 180) : Math.trunc((clamp(value, 544, 2400) - 544) * 180 / 1856);
      if (servo.pin !== null) emit('servos', servo.pin, servo.angle);
    },
  };

  return {
    clock, state, tick,
    setInput(name, value) { currentInputs[name] = value; },
    dispose: endTone,
    call(at, name, args, receiver) {
      tick();
      if (name === 'Serial.print' || name === 'Serial.println') {
        if (!state.baud) fail(at, '串口还没打开。请先在 setup() 中写 Serial.begin(9600);。');
        const [arg, option] = args;
        const text = (arg ? formatSerial(at, arg, option?.value) : '') + (name.endsWith('println') ? '\n' : '');
        onEvent({ kind: 'serial', value: text, at: clock.now() });
        return utf8.encode(text).length + Number(name.endsWith('println'));
      }
      if (name === 'min' || name === 'max') {
        const [a, b] = args;
        return (name === 'min' ? lessThan(a, b) : lessThan(b, a)) ? a.value : b.value;
      }
      if (name === 'constrain') {
        const [value, low, high] = args;
        return lessThan(value, low) ? low.value : lessThan(high, value) ? high.value : value.value;
      }
      const values = args.map((arg) => arg.value);
      return receiver ? api[name](at, receiver, ...values) : api[name](at, ...values);
    },
  };
}
