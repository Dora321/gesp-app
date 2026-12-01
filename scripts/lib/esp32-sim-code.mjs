// 仿真器的默认代码：直接从课件 HTML 的代码页提取（按课件原样，含注释），不在源码里另存一份。
// vite.config.js 把它暴露成虚拟模块 virtual:esp32-sim-code；scripts/tests/esp32-sim.test.mjs 也直接调用。
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { extractFromHtml } from '../extract-courseware-code.mjs';

// 课号 → 课件文件。新增仿真课时在这里加一行，并在 src/components/sim/simConfig.js 里加配置。
export const SIM_LESSON_FILES = {
  1: '第01课_LED亮了.html',
  3: '第03课_谁按了按钮.html',
  8: '第08课_光感小夜灯.html',
};

/** 代码页 = 该课件里第一个带 `from machine import` 的完整 MicroPython 代码块（跳过只截了几行的“反常现象”片段）。 */
export function extractSimDefaultCode(repoRoot, files = SIM_LESSON_FILES) {
  const result = {};
  for (const [lesson, file] of Object.entries(files)) {
    const relative = `innovation/${file}`;
    const html = readFileSync(join(repoRoot, 'public/courseware', relative), 'utf8');
    const block = extractFromHtml(html, relative)
      .find((item) => item.source === 'pre' && item.language === 'micropython' && /^\s*from\s+machine\s+import\b/m.test(item.code));
    if (!block) throw new Error(`第 ${lesson} 课课件 ${file} 里找不到带 from machine import 的完整代码页`);
    result[lesson] = `${block.code}\n`;
  }
  return result;
}
