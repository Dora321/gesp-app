/**
 * 每一课的仿真配置：板子上摆什么、页面上给学生哪些“手”（BOOT 键 / 光线滑块）、读数怎么显示。
 * 默认代码不在这里——它由 vite 插件直接从课件 HTML 的代码页提取（virtual:esp32-sim-code）。
 */
import { esp32LessonHardware } from '../../data/esp32LessonHardware.js';

const BLINK_CODE = `from machine import Pin
import time

led = Pin(2, Pin.OUT)

while True:
    led.value(1)   # 亮
    time.sleep(0.5)
    led.value(0)   # 灭
    time.sleep(0.5)
`;

export const SIM_LESSONS = {
  1: {
    id: 1,
    title: '板载 LED（GPIO2）',
    intro: '开发板上自带一颗 LED，接在 GPIO2。点「启动仿真」运行课件里的 3 行代码，看它亮起来；再试试下面的闪烁示例。',
    wiring: null,
    controls: { boot: false, light: false },
    examples: [{ label: '换成「闪烁」示例', code: BLINK_CODE }],
  },
  3: {
    id: 3,
    title: 'BOOT 键控制 LED',
    intro: '开发板上的 BOOT 键接在 GPIO0，平时被上拉成 1，按下去读到 0。运行代码后，按住下面的 BOOT 键，看 LED 有什么反应。',
    wiring: null,
    controls: { boot: true, light: false },
    examples: [],
  },
  8: {
    id: 8,
    title: '光感小夜灯',
    intro: '光敏模块的 S 接 GPIO34，LED 模块的 S 接 GPIO2。运行代码后，拖动「光线强弱」滑块：光越暗，LED 越亮。',
    wiring: esp32LessonHardware[8],
    controls: { boot: false, light: true },
    examples: [],
  },
};

export const getSimLesson = (lessonId) => SIM_LESSONS[Number(lessonId)] || null;

/** 引脚名 GPIO34 → 34；不是 GPIO 引脚（3V3 / GND）返回 null。 */
export function gpioNumber(pinName) {
  const match = /^GPIO(\d+)$/.exec(String(pinName));
  return match ? Number(match[1]) : null;
}
