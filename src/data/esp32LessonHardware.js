// ESP32 课的器材与接线数据。课堂器材是 HelloSTEM 同款模块：单信号模块三针 G/V/S，PH2.0 端子线连接。
// 目前只有第 8 课样例；完整数据由 1a 任务从课件“接线速查卡”逐课整理。
export const esp32LessonHardware = {
  8: {
    noWiring: false,
    materials: [
      { name: 'ESP32 开发板', qty: 1 },
      { name: '光敏模块', qty: 1, note: '三针 G/V/S，S 输出 0~4095 的亮度值' },
      { name: 'LED 灯模块', qty: 1 },
      { name: 'PH2.0 3P 端子线', qty: 2 },
    ],
    parts: [
      { id: 'esp32', kind: 'board', label: 'ESP32 开发板', pins: ['3V3', 'GND', 'GPIO2', 'GPIO34'] },
      { id: 'light', kind: 'sensor', label: '光敏模块', pins: ['G', 'V', 'S'] },
      { id: 'led', kind: 'led', label: 'LED 模块', pins: ['G', 'V', 'S'] },
    ],
    connections: [
      { from: 'light.S', to: 'esp32.GPIO34', role: 'signal' },
      { from: 'light.V', to: 'esp32.3V3', role: 'power' },
      { from: 'light.G', to: 'esp32.GND', role: 'ground' },
      { from: 'led.S', to: 'esp32.GPIO2', role: 'signal' },
      { from: 'led.V', to: 'esp32.3V3', role: 'power' },
      { from: 'led.G', to: 'esp32.GND', role: 'ground' },
    ],
    warnings: ['光敏模块的 S 必须接能读模拟值的脚（今天用 GPIO34）；GPIO34 只能输入'],
    source: { file: '第08课_光感小夜灯.html', note: '“新硬件 光敏模块”页的接线速查卡' },
  },
};
