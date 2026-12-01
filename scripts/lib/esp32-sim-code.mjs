// 仿真器的默认代码：直接从课件 HTML 的代码页提取（按课件原样，含注释），不在源码里另存一份。
// vite.config.js 把它暴露成虚拟模块 virtual:esp32-sim-code；scripts/tests/esp32-sim.test.mjs 也直接调用。
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { extractFromHtml } from '../extract-courseware-code.mjs';

// 课号 → 课件文件。新增仿真课时在这里加一行，并在 src/components/sim/simConfig.js 里加配置。
// 没有代码的课（11 / 12 规划、15 / 16 展示发布、16.5 联网预备）不在表里，也就没有“仿真试一试”。
export const SIM_LESSON_FILES = {
  1: '第01课_LED亮了.html',
  2: '第02课_闪烁密码.html',
  3: '第03课_谁按了按钮.html',
  4: '第04课_小屏幕说话了.html',
  5: '第05课_AI错了.html',
  6: '第06课_好问题vs坏问题.html',
  7: '第07课_温度播报员.html',
  8: '第08课_光感小夜灯.html',
  9: '第09课_彩虹灯带.html',
  10: '第10课_需求文档大挑战.html',
  13: '第13课_搭积木上_感知与显示.html',
  14: '第14课_搭积木下_决策与组装.html',
};

// 默认代码由哪几页拼成。缺省 = 第一个带 `from machine import` 的完整 MicroPython 代码页。
// 第 7 课课件把“接线 + 初始化”和“主循环”分在相邻两页，合在一起才是一段能跑的程序。
export const SIM_DEFAULT_PAGES = { 7: [8, 9] };
// 除了带 `from machine import` 的完整页以外，也允许载入的页（第 4 课第 3 页是“AI 猜的库名”）。
export const SIM_EXTRA_PAGES = { 4: [3] };
// 拼进默认代码的页不再单独列出。
const isCompletePage = (block) => block.source === 'pre' && block.language === 'micropython' && /^\s*from\s+machine\s+import\b/m.test(block.code);

function loadBlocks(repoRoot, file) {
  const relative = `innovation/${file}`;
  const html = readFileSync(join(repoRoot, 'public/courseware', relative), 'utf8');
  return extractFromHtml(html, relative).filter((block) => block.source === 'pre' && block.language === 'micropython');
}

/** 每课可载入的课件代码页：{ 课号: { 页码: 代码 } }，页码按课件里的页序。 */
export function extractSimPages(repoRoot, files = SIM_LESSON_FILES) {
  const result = {};
  for (const [lesson, file] of Object.entries(files)) {
    const merged = new Set(SIM_DEFAULT_PAGES[lesson] || []);
    const extra = new Set(SIM_EXTRA_PAGES[lesson] || []);
    const pages = {};
    for (const block of loadBlocks(repoRoot, file)) {
      if (merged.has(block.slide)) continue;
      if (isCompletePage(block) || extra.has(block.slide)) pages[block.slide] = `${block.code}\n`;
    }
    result[lesson] = pages;
  }
  return result;
}

export function extractSimDefaultCode(repoRoot, files = SIM_LESSON_FILES) {
  const result = {};
  for (const [lesson, file] of Object.entries(files)) {
    const blocks = loadBlocks(repoRoot, file);
    const wanted = SIM_DEFAULT_PAGES[lesson];
    if (wanted) {
      const parts = wanted.map((page) => blocks.find((block) => block.slide === page));
      if (parts.some((part) => !part)) throw new Error(`第 ${lesson} 课课件 ${file} 里找不到第 ${wanted.join('、')} 页的代码`);
      result[lesson] = `${parts.map((part) => part.code).join('\n\n')}\n`;
      continue;
    }
    const block = blocks.find(isCompletePage);
    if (!block) throw new Error(`第 ${lesson} 课课件 ${file} 里找不到带 from machine import 的完整代码页`);
    result[lesson] = `${block.code}\n`;
  }
  return result;
}

/** 默认代码来自哪一页（给报告 / 测试用）。 */
export function defaultPagesOf(repoRoot, files = SIM_LESSON_FILES) {
  const result = {};
  for (const [lesson, file] of Object.entries(files)) {
    result[lesson] = SIM_DEFAULT_PAGES[lesson] || [loadBlocks(repoRoot, file).find(isCompletePage).slide];
  }
  return result;
}
