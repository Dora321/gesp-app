// ESP32 科创课件「手机阅读模式」检查（Playwright，目标 127.0.0.1）。
// 1) 遍历全部 deck，检查投影模式下的表格、流程图，以及 375×812 阅读模式：
//    - 页面无横向溢出（pre 内部滚动不算），也没有元素被裁出视口
//    - 所有可见文字计算字号 ≥ 14px（讲稿展开后同样检查）
//    - axe color-contrast 无违规（手机阅读按 WCAG AA）
//    - 每个带讲稿的 slide 恰有一个默认折叠的「老师讲解」<details>，且 slide 数与幻灯片模式一致
// 2) InnovationLesson 页面：手机默认阅读模式 + 可切换并记忆；桌面验证幻灯片和案例对照表。
// 用法：node scripts/with-preview.cjs scripts/check-esp32-read-mode.mjs（需先 npm run build）
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const deckDir = path.join(root, 'public/courseware/innovation');
const base = (process.env.READ_MODE_BASE_URL || process.env.EXPERIENCE_BASE_URL || 'http://127.0.0.1:4187/gesp-app').replace(/\/+$/, '');
const EXPECTED_DECKS = 43;
const MIN_FONT_PX = 14;
const NOTES_SELECTOR = '.notes, aside.notes, .speaker-notes';

const decks = readdirSync(deckDir).filter((name) => name.endsWith('.html') && name !== 'home.html').sort();
assert.equal(decks.length, EXPECTED_DECKS, `期望 ${EXPECTED_DECKS} 个 innovation deck，实际 ${decks.length}`);
const deckUrl = (file, query = '') => `${base}/courseware/innovation/${encodeURIComponent(file)}${query}`;

let browser;
try { browser = await chromium.launch({ headless: true }); }
catch { browser = await chromium.launch({ channel: 'chrome', headless: true }); }

// 在页面里执行：收集可见文字里字号小于阈值的元素。
const smallTextProbe = (min) => {
  const bad = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.textContent.trim()) continue;
    const el = node.parentElement;
    if (!el || el.closest('script, style, noscript')) continue;
    if (!el.checkVisibility({ checkVisibilityCSS: true, contentVisibilityAuto: true })) continue;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) continue;
    const size = parseFloat(getComputedStyle(el).fontSize);
    if (size < min) bad.push(`${el.tagName.toLowerCase()}.${el.className} ${size}px「${node.textContent.trim().slice(0, 20)}」`);
  }
  return bad;
};

// 在页面里执行：找出右边缘超出视口的可见元素（pre 内部的内容由 pre 自己滚动，不算）。
const clippedProbe = () => {
  const limit = document.documentElement.clientWidth + 1;
  const bad = [];
  for (const el of document.querySelectorAll('.deck *')) {
    if (el.closest('pre')) continue;
    if (!el.checkVisibility({ checkVisibilityCSS: true, contentVisibilityAuto: true })) continue;
    const rect = el.getBoundingClientRect();
    if (rect.width && rect.right > limit) bad.push(`${el.tagName.toLowerCase()}.${el.className} right=${Math.round(rect.right)}`);
  }
  return bad;
};

const failures = [];
const note = (file, message) => failures.push(`${file}: ${message}`);

// 逐页检查共享组件，覆盖未激活的幻灯片。它们仍参与布局，仅设为透明。
const projectionLayoutProbe = () => {
  const issues = [];
  const rect = (el) => el.getBoundingClientRect();
  for (const layout of document.querySelectorAll('.slide .tbl, .slide .flow')) {
    const slide = layout.closest('.slide');
    const body = layout.closest('.pbody');
    const strip = body?.querySelector('.strip');
    const title = slide.dataset.title;
    const box = rect(layout);
    const children = Array.from(layout.children);
    const style = getComputedStyle(layout);

    if (layout.matches('.tbl')) {
      const headers = children.filter((cell) => cell.matches('.th'));
      const columnPositions = new Set(headers.map((cell) => rect(cell).left));
      const rows = new Set(children.map((cell) => rect(cell).top));
      if (style.display !== 'grid' || columnPositions.size !== headers.length || rows.size * headers.length !== children.length) {
        issues.push(`「${title}」表格没有按表头分列`);
      }
    } else {
      const cards = children.filter((cell) => cell.matches('.fl'));
      const sameRow = new Set(cards.map((card) => rect(card).top)).size === 1;
      const leftToRight = children.slice(1).every((child, index) => rect(child).left >= rect(children[index]).right);
      if (style.display !== 'flex' || !sameRow || !leftToRight) {
        issues.push(`「${title}」流程图的卡片和箭头未横向排列`);
      }
    }

    if (box.bottom > rect(slide).bottom || (strip && box.bottom >= rect(strip).top)) {
      issues.push(`「${title}」${layout.matches('.tbl') ? '表格' : '流程图'}压住底部提示条或超出幻灯片`);
    }
    if (children.some((el) => el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)) {
      issues.push(`「${title}」${layout.matches('.tbl') ? '表格' : '流程图'}内容溢出`);
    }
  }
  return issues;
};

async function checkDeck(context, projection, file) {
  const slidePage = await projection.newPage();
  await slidePage.goto(deckUrl(file));
  const expected = await slidePage.evaluate((sel) => Array.from(document.querySelectorAll('.deck .slide')).map((s) => Boolean(s.querySelector(sel))), NOTES_SELECTOR);
  const projectionIssues = await slidePage.evaluate(projectionLayoutProbe);
  projectionIssues.forEach((issue) => note(file, issue));
  await slidePage.close();

  const page = await context.newPage();
  page.on('pageerror', (error) => note(file, `pageerror ${error.message}`));
  await page.goto(deckUrl(file, '?view=read'));
  await page.waitForFunction(() => document.querySelector('.rd-head') && document.documentElement.style.visibility !== 'hidden', null, { timeout: 8000 });

  const layout = await page.evaluate(() => {
    const se = document.scrollingElement;
    return { scrollWidth: se.scrollWidth, clientWidth: se.clientWidth, slides: document.querySelectorAll('.deck .slide').length, chrome: document.querySelectorAll('.progress-bar, .overview, .notes-overlay, .deck-footer').length, openDetails: document.querySelectorAll('details[open]').length };
  });
  const flowsStacked = await page.locator('.flow').evaluateAll((flows) => flows.every((flow) =>
    getComputedStyle(flow).flexDirection === 'column' &&
    Array.from(flow.querySelectorAll('.fl-arr')).every((arrow) => arrow.textContent.trim() === '↓')));
  if (!flowsStacked) note(file, '阅读模式的流程图应竖排，箭头应向下');
  if (layout.scrollWidth > layout.clientWidth + 1) note(file, `横向溢出 scrollWidth=${layout.scrollWidth} clientWidth=${layout.clientWidth}`);
  if (layout.slides !== expected.length) note(file, `slide 数 ${layout.slides} ≠ 幻灯片模式 ${expected.length}`);
  if (layout.chrome) note(file, `仍有 ${layout.chrome} 个投影 chrome 元素`);
  if (layout.openDetails) note(file, `${layout.openDetails} 个 details 默认展开`);

  const notes = await page.evaluate((hasNotes) => Array.from(document.querySelectorAll('.deck .slide')).map((slide, i) => ({
    expected: hasNotes[i],
    folded: slide.querySelectorAll(':scope > details.rd-notes:not([open])').length,
    summary: slide.querySelector(':scope > details.rd-notes > summary')?.textContent.trim(),
  })), expected);
  notes.forEach((n, i) => {
    if (n.expected && (n.folded !== 1 || n.summary !== '老师讲解')) note(file, `第 ${i + 1} 页讲稿未折叠成「老师讲解」details`);
    if (!n.expected && n.folded) note(file, `第 ${i + 1} 页没有讲稿却出现 details`);
  });

  const closed = await page.evaluate(smallTextProbe, MIN_FONT_PX);
  if (closed.length) note(file, `字号 < ${MIN_FONT_PX}px：${closed.slice(0, 3).join('；')}`);
  const clipped = await page.evaluate(clippedProbe);
  if (clipped.length) note(file, `元素超出视口：${clipped.slice(0, 3).join('；')}`);

  const axe = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze();
  for (const violation of axe.violations) note(file, `对比度不足 ${violation.nodes.length} 处：${violation.nodes.slice(0, 2).map((n) => n.target.join(' ')).join('；')}`);

  await page.evaluate(() => document.querySelectorAll('details.rd-notes').forEach((d) => { d.open = true; }));
  const opened = await page.evaluate(smallTextProbe, MIN_FONT_PX);
  if (opened.length) note(file, `讲稿展开后字号 < ${MIN_FONT_PX}px：${opened.slice(0, 3).join('；')}`);
  const openClipped = await page.evaluate(clippedProbe);
  if (openClipped.length) note(file, `讲稿展开后元素超出视口：${openClipped.slice(0, 3).join('；')}`);
  const openWidth = await page.evaluate(() => document.scrollingElement.scrollWidth - document.scrollingElement.clientWidth);
  if (openWidth > 1) note(file, `讲稿展开后横向溢出 ${openWidth}px`);
  await page.close();
}

async function checkLessonPage() {
  const route = `${base}/hardware/esp32/4`;
  const frameSrc = (page) => page.locator('iframe').first().getAttribute('src');
  const storedMode = (page) => page.evaluate(() => localStorage.getItem('esp32_deck_view_mode'));

  const mobile = await browser.newContext({ viewport: { width: 375, height: 812 } });
  const page = await mobile.newPage();
  await page.goto(route);
  await page.waitForSelector('iframe');
  assert.match(await frameSrc(page), /view=read/, '手机默认应加载 ?view=read');
  const frame = page.locator('iframe').first();
  await page.waitForFunction(() => document.querySelector('iframe').getBoundingClientRect().height > 1500, null, { timeout: 8000 });
  const box = await frame.boundingBox();
  assert.ok(Math.abs(box.width - 375) <= 1, `iframe 宽应为 100%，实际 ${box.width}`);
  assert.equal(await page.evaluate(() => document.scrollingElement.scrollWidth <= document.scrollingElement.clientWidth + 1), true, '手机页面不应横向滚动');
  assert.equal(await frame.evaluate((el) => el.style.transform), '', '阅读模式不应缩放 iframe');
  await page.getByRole('button', { name: '切换到幻灯片模式' }).click();
  await page.waitForFunction(() => !document.querySelector('iframe').getAttribute('src').includes('view=read'));
  assert.equal(await storedMode(page), 'slides');
  await page.reload();
  await page.waitForSelector('iframe');
  assert.doesNotMatch(await frameSrc(page), /view=read/, '刷新后应记住幻灯片模式');
  await page.getByRole('button', { name: '切换到阅读模式' }).click();
  await page.waitForFunction(() => document.querySelector('iframe').getAttribute('src').includes('view=read'));
  assert.equal(await storedMode(page), 'read');
  // localStorage 不可用时页面仍可用
  const blocked = await mobile.newPage();
  await blocked.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } }); });
  await blocked.goto(route);
  await blocked.waitForSelector('iframe');
  assert.match(await frameSrc(blocked), /view=read/, 'localStorage 不可用时仍应默认阅读模式');
  await mobile.close();

  const desktop = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const wide = await desktop.newPage();
  await wide.goto(route);
  await wide.waitForSelector('iframe');
  assert.doesNotMatch(await frameSrc(wide), /view=read/, '桌面应保持幻灯片模式');
  assert.equal(await wide.getByRole('button', { name: /切换到(阅读|幻灯片)模式/ }).count(), 0, '桌面不应出现模式切换按钮');
  assert.match(await wide.locator('iframe').first().getAttribute('style'), /scale\(/, '桌面应缩放 1280×720 舞台');

  await wide.goto(`${base}/hardware/esp32/16.5`);
  const next = wide.getByRole('button', { name: '下一页' });
  await next.click();
  await next.click();
  const table = wide.frameLocator('iframe').locator('.slide.is-active[data-title="拆案例"] .tbl');
  const layout = await table.evaluate((el) => {
    const cells = Array.from(el.children, (cell) => cell.getBoundingClientRect());
    const strip = el.closest('.slide').querySelector('.strip');
    return {
      display: getComputedStyle(el).display,
      headers: new Set(cells.slice(0, 4).map((cell) => cell.left)).size,
      rows: new Set(cells.map((cell) => cell.top)).size,
      tableBottom: el.getBoundingClientRect().bottom,
      stripTop: strip.getBoundingClientRect().top,
    };
  });
  assert.equal(layout.display, 'grid', '第 16.5 课案例表应使用网格布局');
  assert.equal(layout.headers, 4, '四个表头应分列');
  assert.equal(layout.rows, 5, '案例表应有一行表头和四行案例');
  assert.ok(layout.tableBottom < layout.stripTop, '案例表与底部提示条应留出间距');
  await desktop.close();

  // 其它课件目录不受影响
  const other = await (await browser.newContext({ viewport: { width: 375, height: 812 } })).newPage();
  await other.goto(`${base}/hardware/arduino/1`);
  await other.waitForSelector('iframe');
  assert.doesNotMatch(await frameSrc(other), /view=read/, 'arduino 课件不应启用阅读模式');
  assert.equal(await other.getByRole('button', { name: /切换到(阅读|幻灯片)模式/ }).count(), 0);
  await other.context().close();
}

try {
  const context = await browser.newContext({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const projection = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  for (const file of decks) await checkDeck(context, projection, file);
  await context.close();
  await projection.close();
  const passed = decks.length - new Set(failures.map((f) => f.split(': ')[0])).size;
  console.log(`ESP32 投影布局 / 阅读模式：${passed}/${decks.length} 个 deck 通过`);
  if (failures.length) {
    console.error(failures.join('\n'));
    process.exitCode = 1;
  } else {
    await checkLessonPage();
    console.log('InnovationLesson 阅读 / 幻灯片切换：通过');
  }
} finally {
  await browser.close();
}
