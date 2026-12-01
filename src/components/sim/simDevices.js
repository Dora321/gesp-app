/**
 * 接在板子上的“外设模块”的硬件模型：DHT11 温湿度、I2C 上的 OLED、WS2812 灯带、蜂鸣器。
 * 纯逻辑：simCore 创建板子时把它混进去，Worker 里的 Python 垫片经 simBridge 调用，node --test 直接覆盖。
 *
 * 接线由 config 决定（页面从课件的接线数据里读出来）：DHT11 的 S 接哪个 GPIO、OLED 的 SCL / SDA 接哪两个脚……
 * 代码里写的引脚和接线对不上，就像真板子一样“没有回应”，不会被偷偷纠正。
 */
import { SimError } from './simError.js';
import { OLED_ADDR, createOled } from './simOled.js';

export const DHT_TEMP_RANGE = [0, 50]; // DHT11 的量程：0~50 ℃、20~90 %RH
export const DHT_HUMIDITY_RANGE = [20, 90];
// 课堂上的蜂鸣器是无源的：自己不会振荡，只有 PWM 一直在振它才持续出声；Pin.value(1) 只会让它“咔”一下。
export const PASSIVE_BUZZER_CLICK_HINT = '无源蜂鸣器只咔了一下：要用 PWM 才会持续响';
export const MAX_STRIP_LEDS = 300;

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

export function createDevices({ config, getInputs, changed, pwmState }) {
  const oled = config.oled ? createOled() : null;
  const strips = new Map(); // pin -> { n, rgb: number[] }（rgb 长度 3n）
  const clicks = new Map(); // pin -> 蜂鸣器脚被直接拉高（没有 PWM）的次数
  let dhtLatched = { temp: 0, humidity: 0, measures: 0 }; // 真驱动里 measure() 之前读 temperature() 得到 0

  const i2cWired = (scl, sda) => Boolean(oled) && scl === config.oled.scl && sda === config.oled.sda;

  return {
    // ---- DHT11
    dhtMeasure(pin) {
      if (!config.dht || config.dht.pin !== pin) {
        throw new SimError('OSError', 'ETIMEDOUT'); // 真板子上 DHT 没接对就是这个报错
      }
      const inputs = getInputs();
      dhtLatched = {
        temp: Math.round(clamp(inputs.temp, ...DHT_TEMP_RANGE)),
        humidity: Math.round(clamp(inputs.humidity, ...DHT_HUMIDITY_RANGE)),
        measures: dhtLatched.measures + 1,
      };
      changed();
      return [dhtLatched.temp, dhtLatched.humidity];
    },
    dhtLatest: () => ({ ...dhtLatched }),

    // ---- I2C + OLED
    i2cScan(scl, sda) {
      return i2cWired(scl, sda) ? [OLED_ADDR] : [];
    },
    i2cWrite(scl, sda, addr, hex) {
      if (!i2cWired(scl, sda) || addr !== OLED_ADDR) throw new SimError('OSError', 'ENODEV'); // 没有设备应答
      const bytes = new Uint8Array(hex.length / 2);
      for (let i = 0; i < bytes.length; i += 1) bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
      const before = oled.snapshot().sig;
      oled.write(bytes);
      if (oled.snapshot().sig !== before || bytes.length < 8) changed();
    },
    oledSnapshot: () => (oled ? oled.snapshot() : null),

    // ---- NeoPixel
    neopixelInit(pin, n) {
      if (!(n >= 1 && n <= MAX_STRIP_LEDS)) throw new SimError('ValueError', `灯带的灯珠数 n 要在 1~${MAX_STRIP_LEDS} 之间`);
      const current = strips.get(pin);
      if (!current || current.n !== n) { strips.set(pin, { n, rgb: new Array(n * 3).fill(0) }); changed(); }
    },
    /** write()：把整条灯带的颜色（RGB 三个一组的十六进制串）送出去。没调用 write() 之前灯带不会变。 */
    neopixelWrite(pin, hex) {
      const strip = strips.get(pin);
      if (!strip) throw new SimError('RuntimeError', '灯带还没有创建');
      const rgb = new Array(strip.n * 3);
      for (let i = 0; i < rgb.length; i += 1) rgb[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16) || 0;
      strip.rgb = rgb;
      changed();
    },

    // ---- 无源蜂鸣器：PWM 占空比 > 0 才响，音高 = PWM 频率；没有 PWM 时 Pin.value(1) 只“咔”一下（clicks 记次数），不会持续响
    buzzerClick(pin) { clicks.set(pin, (clicks.get(pin) || 0) + 1); },
    buzzerState(pin) {
      const wave = pwmState(pin);
      if (wave) return { on: wave.duty16 > 0, freq: wave.freq, kind: 'pwm' };
      return { on: false, freq: 0, kind: 'pin', clicks: clicks.get(pin) || 0 };
    },

    deviceSnapshot() {
      const out = { oled: oled ? oled.snapshot() : null, strips: {}, dht: dhtLatched };
      for (const [pin, strip] of strips) out.strips[pin] = { n: strip.n, rgb: strip.rgb.slice() };
      return out;
    },
  };
}
