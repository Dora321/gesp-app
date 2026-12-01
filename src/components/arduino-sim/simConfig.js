// 引脚一律按课件。交通灯模块的 G 是绿灯信号，GND 才是地。
const trafficA = { kind: 'traffic', label: '交通灯', pins: [10, 9, 8], ground: 11, anyGround: true };
const trafficB = { kind: 'traffic', label: 'B 交通灯', pins: [7, 6, 5], ground: 7 };
const button = { kind: 'button', label: '按键', pin: 2 };
const buzzer = { kind: 'buzzer', label: '无源蜂鸣器', pin: 4 };
const knob = { kind: 'knob', label: '旋钮', pin: 14 };
const light = { kind: 'light', label: '光敏', pin: 15 };
const servo = { kind: 'servo', label: '舵机', pin: 6 };
const sonar = { kind: 'sonar', label: 'HC-SR04', trig: 3, echo: 2 };

export const arduinoLessons = {
  1: { file: '第01课_看懂Blink.html', codePages: [5], source: '第 6 页，UNO 自带 L 灯在 D13。', modules: [] },
  2: { file: '第02课_SOS灯语.html', codePages: [15, 5], source: '第 5、15 页，沿用 UNO 板载 L 灯 D13。', modules: [] },
  3: { file: '第03课_交通灯.html', codePages: [6], source: '第 6、12 页，交通灯 R→D10、Y→D9、G→D8、GND→任意 G。', modules: [trafficA] },
  4: { file: '第04课_串口计数器.html', codePages: [4], source: '第 4、12 页，UNO 通过 USB 使用串口监视器。', modules: [] },
  5: { file: '第05课_按键开灯.html', codePages: [13], source: '第 11、13 页，按键接 D2，交通灯沿用第 3 课。', modules: [button, trafficA] },
  6: { file: '第06课_按键计数.html', codePages: [8], source: '第 8、10 页，按键接 D2，交通灯供进阶任务使用。', modules: [button, trafficA] },
  7: { file: '第07课_流水灯.html', codePages: [12], source: '第 10、12 页，A 模块 R/Y/G 接 D10/D9/D8，GND 接 D11 的 G。B 模块接 D7/D6/D5，GND 接 D7 的 G。', modules: [{ ...trafficA, label: 'A 交通灯', anyGround: false }, trafficB] },
  9: { file: '第09课_音乐盒.html', codePages: [4, 13], source: '第 4、11、13 页，无源蜂鸣器接 D4。', modules: [buzzer] },
  10: { file: '第10课_旋钮调亮度.html', codePages: [13], source: '第 11、13 页，旋钮接 A0，交通灯用 D10 上的红灯。', modules: [knob, trafficA] },
  11: { file: '第11课_自动小夜灯.html', codePages: [4, 10, 13], source: '第 4、10、13 页，光敏接 A1，旋钮留在 A0，D9 上的黄灯作夜灯。', modules: [light, knob, trafficA] },
  12: { file: '第12课_舵机门.html', codePages: [4], source: '第 4、11 页，舵机接 D6，棕 G、红 V、橙 S。', modules: [servo] },
  13: {
    file: '第13课_测距报警.html', codePages: [7, 12],
    source: '第 7、10、12、20 页，超声波 Vcc/Trig 接 D3 的 V/S，Echo/Gnd 接 D2 的 S/G。继续使用交通灯，进阶蜂鸣器接 D4。',
    modules: [sonar, trafficA, buzzer],
  },
  14: {
    file: '第14课_找茬课.html', codePages: [12],
    source: '第 12 页「找茬 2」，通过 USB 看串口输出。',
    modules: [],
    exercise: '运行课件里的找茬题，按行号修改代码，再运行一次。',
  },
};

export const pinLabel = (pin) => pin < 14 ? `D${pin}` : `A${pin - 14}`;
export const pinBrightness = (snapshot, pin) => snapshot.pins[pin]?.mode === 1 ? snapshot.pins[pin].duty : 0;
export const initialInputs = { button: false, knob: 512, light: 650, distance: 60 };

const gvs = (pin, labels = ['G', 'V', 'S']) =>
  ['G', 'V', 'S'].map((role, index) => ({ label: labels[index], pin, role }));

export function connections(module) {
  if (module.kind === 'traffic') {
    return [
      ...module.pins.map((pin, index) => ({ label: ['R', 'Y', 'G'][index], pin, role: 'S' })),
      { label: 'GND', pin: module.ground, role: 'G' },
    ];
  }
  if (module.kind === 'sonar') {
    return [
      { label: 'Vcc', pin: module.trig, role: 'V' },
      { label: 'Trig', pin: module.trig, role: 'S' },
      { label: 'Echo', pin: module.echo, role: 'S' },
      { label: 'Gnd', pin: module.echo, role: 'G' },
    ];
  }
  return gvs(module.pin);
}
