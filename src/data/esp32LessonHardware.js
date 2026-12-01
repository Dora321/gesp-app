export const esp32LessonHardware = {
  8: {
    noWiring: false,
    materials: [ { name: 'ESP32 开发板', qty: 1 }, { name: '光敏模块（AO/DO 两个输出脚）', qty: 1 }, { name: 'LED', qty: 1, note: '长脚为正极' }, { name: '杜邦线', qty: 5 } ],
    parts: [
      { id: 'esp32', kind: 'board', label: 'ESP32 开发板', pins: ['3V3', 'GND', 'GPIO2', 'GPIO34'] },
      { id: 'light', kind: 'module', label: '光敏模块', pins: ['VCC', 'GND', 'AO', 'DO'] },
      { id: 'led', kind: 'led', label: 'LED', pins: ['+', '-'] },
    ],
    connections: [
      { from: 'light.VCC', to: 'esp32.3V3', role: 'power' },
      { from: 'light.GND', to: 'esp32.GND', role: 'ground' },
      { from: 'light.AO', to: 'esp32.GPIO34', role: 'signal' },
    ],
    warnings: ['DO 脚不要接：它只输出 0/1'],
    source: { file: '第08课_光感小夜灯.html', note: '“接线速查卡”页' },
  },
};
