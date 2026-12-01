/**
 * 每一课的仿真配置：板子上摆什么、页面上给学生哪些“手”（BOOT 键 / 按钮 / 光线 / 温湿度 / 声音开关）、读数怎么显示。
 * 默认代码不在这里——它由 vite 插件直接从课件 HTML 的代码页提取（virtual:esp32-sim-code）。
 *
 * 接线（画面里摆哪些模块）：有课件接线数据（src/data/esp32LessonHardware.js）就用它，
 * 没有、或者数据里缺这一课仿真必须有的模块，就用这里写的该课“最小场景”（minimalWiring）。
 * 单信号模块用 G/V/S，OLED 用 VCC/GND/SCL/SDA，WS2812 用 5V 和 VCC/GND/DIN。
 */
import { esp32Lessons01To14Hardware } from '../../data/esp32-hardware/lessons-01-14.js';
import { pickWiring } from './sceneLayout.js';

export { gpioNumber } from './sceneLayout.js';

// ---------------------------------------------------------------- 最小场景
const SINGLE = {
  light: { kind: 'sensor', label: '光敏模块' },
  led: { kind: 'led', label: 'LED 灯模块' },
  dht: { kind: 'dht', label: 'DHT11 温湿度模块' },
  button: { kind: 'button', label: '按钮模块' },
  buzzer: { kind: 'buzzer', label: '无源蜂鸣器模块' },
  strip: { kind: 'strip', label: 'WS2812 灯带模块' },
};

/** modules：[['light', 34], ['dht', 14], ['oled', { scl: 22, sda: 21 }]]；按这个顺序生成零件和连线。 */
export function minimalWiring(modules, source) {
  const pins = ['GND'];
  const parts = [];
  const connections = [];
  const gpio = (n) => { const name = `GPIO${n}`; if (!pins.includes(name)) pins.push(name); return `esp32.${name}`; };
  for (const [id, spec] of modules) {
    const supply = id === 'strip' ? '5V' : '3V3';
    if (!pins.includes(supply)) pins.unshift(supply);
    if (id === 'oled') {
      parts.push({ id, kind: 'oled', label: 'OLED 显示屏模块', pins: ['VCC', 'GND', 'SCL', 'SDA'] });
      connections.push(
        { from: 'oled.SCL', to: gpio(spec.scl), role: 'signal' },
        { from: 'oled.SDA', to: gpio(spec.sda), role: 'signal' },
        { from: 'oled.VCC', to: 'esp32.3V3', role: 'power' },
        { from: 'oled.GND', to: 'esp32.GND', role: 'ground' },
      );
    } else {
      const isStrip = id === 'strip';
      const [ground, power, signal] = isStrip ? ['GND', 'VCC', 'DIN'] : ['G', 'V', 'S'];
      parts.push({ id, ...SINGLE[id], pins: isStrip ? [power, ground, signal] : [ground, power, signal] });
      connections.push(
        { from: `${id}.${signal}`, to: gpio(spec), role: 'signal' },
        { from: `${id}.${power}`, to: `esp32.${supply}`, role: 'power' },
        { from: `${id}.${ground}`, to: 'esp32.GND', role: 'ground' },
      );
    }
  }
  return {
    noWiring: false,
    materials: [],
    parts: [{ id: 'esp32', kind: 'board', label: 'ESP32 开发板', pins }, ...parts],
    connections,
    warnings: [],
    source: { file: 'simConfig.js', note: source || '仿真器自带的最小场景' },
  };
}

const OLED_I2C = { scl: 22, sda: 21 };
const MINIMAL = {
  4: minimalWiring([['oled', OLED_I2C]]),
  5: minimalWiring([['oled', OLED_I2C]]),
  6: minimalWiring([['oled', OLED_I2C]]),
  7: minimalWiring([['dht', 14], ['oled', OLED_I2C]]),
  8: minimalWiring([['light', 34], ['led', 2]]),
  9: minimalWiring([['strip', 5]]),
  10: minimalWiring([['button', 14], ['buzzer', 13]]),
  13: minimalWiring([['light', 34], ['dht', 14], ['oled', OLED_I2C]]),
  14: minimalWiring([['light', 34], ['dht', 14], ['oled', OLED_I2C], ['buzzer', 13]]),
};

// ---------------------------------------------------------------- 示例代码（课件之外的小补充）
const BLINK_CODE = `from machine import Pin
import time

led = Pin(2, Pin.OUT)

while True:
    led.value(1)   # 亮
    time.sleep(0.5)
    led.value(0)   # 灭
    time.sleep(0.5)
`;

const TIMER_CODE = `from machine import Pin, Timer

led = Pin(2, Pin.OUT)
count = 0

def tick(t):               # 每次时间到，Timer 会自己调用一次 tick
    global count
    count += 1
    led.value(count % 2)   # 单数亮、双数灭
    print("第", count, "次")

tim = Timer(0)
tim.init(period=500, mode=Timer.PERIODIC, callback=tick)   # 每 500 毫秒调一次
# 程序写到这里就结束了，但 Timer 还会一直转——和真板子一样。
`;

// controls：页面给学生哪些“手”。boot / button 按住；light 滑块；climate = 温度 + 湿度滑块 + “用手捂”；sound = 蜂鸣器声音开关
const lesson = (id, config) => ({
  id,
  // 保留各组和选做模块，让同一仿真场景能运行不同课件页的代码。
  wiring: pickWiring(esp32Lessons01To14Hardware[id], MINIMAL[id] || null, config.requires || []),
  fallbackWiring: MINIMAL[id] || null,
  requires: [],
  controls: {},
  examples: [],
  pageLabels: {},
  ...config,
});

export const SIM_LESSONS = {
  1: lesson(1, {
    title: '板载 LED（GPIO2）',
    intro: '开发板上自带一颗 LED，接在 GPIO2。点「启动仿真」运行课件里的 3 行代码，看它亮起来；再试试下面的闪烁示例。',
    examples: [{ label: '换成「闪烁」示例', code: BLINK_CODE }],
  }),
  2: lesson(2, {
    title: '闪烁密码',
    intro: '板载 LED（GPIO2）按课件里的 S-O-S 密码闪：三短、三长、三短，然后停 2 秒再来一遍。改改 blink(亮多久, 闪几次) 里的数字，看节奏怎么变。',
    pageLabels: { 10: '简单版：亮 1 秒灭 1 秒' },
  }),
  3: lesson(3, {
    title: 'BOOT 键控制 LED',
    intro: '开发板上的 BOOT 键接在 GPIO0，平时被上拉成 1，按下去读到 0。运行代码后，按住下面的 BOOT 键，看 LED 有什么反应。',
    controls: { boot: true },
  }),
  4: lesson(4, {
    title: '小屏幕说话了',
    requires: ['oled'],
    intro: 'OLED 屏幕的 SCL 接 GPIO22、SDA 接 GPIO21（I2C）。运行课件代码，让屏幕显示 Hello；改改文字和坐标（x 最大 127，y 最大 63），记得最后要 oled.show()。',
    pageLabels: { 3: '第 3 页：AI 猜的库名（会报错）' },
  }),
  5: lesson(5, {
    title: 'AI 错了',
    requires: ['oled'],
    intro: '这一课是找 bug：默认载入的是课件第 6 页 AI 写错的代码，运行后看报错指出了哪一行，自己改对再运行。仿真器不会替你修；下面四个按钮是课件里的四个出错版本。',
    controls: { boot: true },
    pageLabels: { 6: '第 6 页：漏了冒号', 9: '第 9 页：漏了 import time', 10: '第 10 页：按键方向写反', 11: '第 11 页：OLED 引脚 / 坐标错' },
  }),
  6: lesson(6, {
    title: '好问题 vs 坏问题',
    requires: ['oled'],
    intro: '默认是课件第 7 页的闪灯程序；可以载入第 13 页，看 LED 和 OLED 一起亮灭。下面的「Timer 示例」是课件“坏问题”那一页里出现的 Timer：不写 while 循环，让时间到了自己调函数。',
    examples: [{ label: '试试 Timer 示例', code: TIMER_CODE }],
    pageLabels: { 7: '第 7 页：闪灯', 13: '第 13 页：LED + OLED' },
  }),
  7: lesson(7, {
    title: '温度播报员',
    requires: ['dht', 'oled'],
    intro: 'DHT11 的 S 接 GPIO14，OLED 接 GPIO22 / GPIO21。运行后拖温度滑块，或者按住「用手捂」让温度一点点升高：超过 30 度屏幕出现 ALARM，LED 模块亮。',
    controls: { climate: true },
  }),
  8: lesson(8, {
    title: '光感小夜灯',
    requires: ['light', 'led'],
    intro: '光敏模块的 S 接 GPIO34，LED 模块的 S 接 GPIO2。运行代码后，拖动「光线强弱」滑块：光越暗，LED 越亮。',
    controls: { light: true },
  }),
  9: lesson(9, {
    title: '彩虹灯带',
    requires: ['strip'],
    intro: 'WS2812 灯带的 DIN 接 GPIO5，VCC 接 5V，GND 接 GND。灯珠数跟着 NeoPixel(Pin(5), n) 走。颜色是 (红, 绿, 蓝)，每个 0~255；改了 np[i] 之后一定要 np.write() 灯才会变。',
    pageLabels: { 7: '第 7 页：第 1 颗亮红色', 9: '第 9 页：for 循环点亮整排', 11: '第 11 页：跑马灯' },
  }),
  10: lesson(10, {
    title: '需求文档大挑战',
    requires: ['button', 'buzzer'],
    intro: '按钮模块的 S 接 GPIO14（按下读到 0），LED 模块接 GPIO2，无源蜂鸣器模块接 GPIO13。按住「按钮」运行课件里的抢答器；蜂鸣器要用 PWM 才会持续响（只用 Pin.value(1) 只会“咔”一下）；想听声音就打开声音开关（默认静音）。',
    controls: { button: true, sound: true },
    pageLabels: { 10: '第 10 页：只打印按钮值', 11: '第 11 页：按下亮灯 + 响', 12: '第 12 页：完整抢答器' },
  }),
  13: lesson(13, {
    title: '搭积木（上）：感知与显示',
    requires: ['light', 'dht', 'oled'],
    intro: '默认是第 4 页：光敏读亮度、串口显示；第 5 页换成 DHT11 + OLED 显示温度。拖光线 / 温度滑块看读数怎么变。',
    controls: { light: true, climate: true },
    pageLabels: { 4: '第 4 页：光敏 + 串口', 5: '第 5 页：DHT11 + OLED' },
  }),
  14: lesson(14, {
    title: '搭积木（下）：决策与组装',
    requires: ['light', 'dht', 'oled', 'buzzer'],
    intro: '默认是第 3 页：光线暗于阈值就亮灯；第 4 页是温度超过 30 度时 OLED 显示 ALARM 并让无源蜂鸣器（PWM）响（想听声音打开声音开关，默认静音）。',
    controls: { light: true, climate: true, sound: true },
    pageLabels: { 3: '第 3 页：天黑亮灯', 4: '第 4 页：温度报警' },
  }),
};

export const getSimLesson = (lessonId) => SIM_LESSONS[Number(lessonId)] || null;
