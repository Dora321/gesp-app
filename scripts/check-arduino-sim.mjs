// 用 vite preview 的生产资源验证 Arduino 仿真，所有站外请求都被拦截。
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { chromium } from 'playwright';

const base = (process.env.EXPERIENCE_BASE_URL || 'http://127.0.0.1:4187/gesp-app').replace(/\/+$/, '');
const origin = new URL(base).origin;
const problems = [];
const screenshots = process.env.ARDUINO_SIM_SCREENSHOTS;
let browser;
try { browser = await chromium.launch({ headless: true }); }
catch { browser = await chromium.launch({ channel: 'chrome', headless: true }); }

async function newPage(options) {
  const context = await browser.newContext({ ...options, serviceWorkers: 'block' });
  const page = await context.newPage();
  page.on('pageerror', (error) => problems.push(error.message));
  await context.route('**/*', async (route) => {
    const request = route.request();
    if (new URL(request.url()).origin === origin) return route.continue();
    let source;
    try { source = request.frame().url(); } catch { /* Worker 的请求可能不带 frame */ }
    if (!source?.includes('/courseware/')) problems.push(`出现站外请求 ${request.url()}`);
    return route.abort();
  });
  return page;
}

async function openLesson(page, lesson) {
  const requestedSimAssets = [];
  const record = (request) => {
    if (/\/assets\/(?:ArduinoSim-[^/]+\.js|arduinoWorker-[^/]+\.js)$/.test(new URL(request.url()).pathname)) {
      requestedSimAssets.push(request.url());
    }
  };
  page.on('request', record);
  try {
    await page.goto(`${base}/hardware/arduino/${lesson}`, { waitUntil: 'domcontentloaded' });
    const entry = page.getByTestId('arduino-sim-section');
    const summary = entry.locator('details > summary').first();
    await summary.waitFor();
    assert.equal(await page.getByTestId('arduino-sim').count(), 0);
    assert.deepEqual(requestedSimAssets, [], '收起的入口无需加载界面或执行引擎');
    await summary.click();
    const sim = page.getByTestId('arduino-sim');
    await sim.getByRole('button', { name: '运行', exact: true }).waitFor();
    assert.equal(page.workers().length, 0, '点击运行前不创建 Worker');
    return sim;
  } finally {
    page.off('request', record);
  }
}

async function capture(sim, name) {
  if (!screenshots) return;
  await mkdir(screenshots, { recursive: true });
  await sim.screenshot({ path: join(screenshots, `${name}.png`) });
}

async function waitDuty(page, pin, value) {
  await page.waitForSelector(`[data-testid="arduino-pin-${pin}"][data-duty="${value}"]`);
}

async function stopAndWait(page, sim) {
  const worker = page.workers()[0];
  assert.ok(worker, '应当在可终止的 Worker 中运行');
  const closed = worker.waitForEvent('close', { timeout: 3000 });
  await sim.getByRole('button', { name: '停止', exact: true }).click();
  await closed;
  await page.waitForSelector('[data-testid="arduino-sim"][data-status="stopped"]');
  assert.equal(page.workers().length, 0, '停止后应立即释放 Worker');
}

try {
  const desktop = await newPage({ viewport: { width: 1280, height: 900 } });
  const blink = await openLesson(desktop, 1);
  const editor = blink.getByRole('textbox', { name: /Arduino 代码/ });
  const reference = await editor.inputValue();
  await blink.getByRole('button', { name: '运行', exact: true }).click();
  await waitDuty(desktop, 13, 255);
  await waitDuty(desktop, 13, 0);
  await waitDuty(desktop, 13, 255);
  await stopAndWait(desktop, blink);
  console.log('  第 1 课 Blink 翻转，停止释放 Worker');

  const broken = reference.replace('delay(1000);', 'delay(1000)');
  const errorLine = broken.split('\n').findIndex((line) => line.includes('delay(1000)')) + 1;
  await editor.fill(broken);
  await blink.getByRole('button', { name: '运行', exact: true }).click();
  const error = blink.getByTestId('arduino-error');
  await error.waitFor();
  assert.match(await error.innerText(), new RegExp(`第 ${errorLine} 行末尾少了分号 ;`));
  assert.match(await error.innerText(), /以 Arduino IDE 编译结果为准/);
  assert.equal(await error.getAttribute('data-line'), String(errorLine));
  assert.equal(await blink.locator('.sim-gutter .is-error').textContent(), String(errorLine));

  await editor.fill('void setup() { pinMode(13, OUTPUT); digitalWrite(13, HIGH); }\nvoid loop() { while (true) { } }');
  await blink.getByRole('button', { name: '运行', exact: true }).click();
  await waitDuty(desktop, 13, 255);
  await stopAndWait(desktop, blink);
  await blink.getByRole('button', { name: '恢复课件代码', exact: true }).click();
  assert.equal(await editor.inputValue(), reference);
  assert.equal(await error.count(), 0);
  console.log('  漏分号显示中文和行号，死循环能停止，恢复后代码与课件一致');

  const buttonLesson = await openLesson(desktop, 5);
  await buttonLesson.getByRole('button', { name: '运行', exact: true }).click();
  await waitDuty(desktop, 10, 0);
  const button = buttonLesson.getByTestId('arduino-button');
  await button.hover();
  await desktop.mouse.down();
  await waitDuty(desktop, 10, 255);
  assert.equal(await buttonLesson.getByTestId('arduino-read-button').innerText(), 'LOW（0）');
  await capture(buttonLesson, 'desktop-button');
  await desktop.mouse.up();
  await waitDuty(desktop, 10, 0);
  assert.equal(await buttonLesson.getByTestId('arduino-read-button').innerText(), 'HIGH（1）');
  await stopAndWait(desktop, buttonLesson);
  console.log('  第 5 课按住点亮红灯，松开熄灭');

  for (const lesson of [8, 15, 16]) {
    await desktop.goto(`${base}/hardware/arduino/${lesson}`, { waitUntil: 'domcontentloaded' });
    await desktop.getByRole('heading', { level: 1 }).waitFor();
    assert.equal(await desktop.getByTestId('arduino-sim-section').count(), 0);
  }
  await desktop.context().close();

  const mobile = await newPage({
    viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, colorScheme: 'dark',
  });
  const sonar = await openLesson(mobile, 13);
  const noOverflow = await mobile.evaluate(() => {
    const root = document.documentElement;
    const section = document.querySelector('[data-testid="arduino-sim-section"]');
    const box = section.getBoundingClientRect();
    return root.scrollWidth <= root.clientWidth && section.scrollWidth <= box.width;
  });
  assert.ok(noOverflow, '390px 竖屏页面及仿真面板应无横向滚动');
  const range = sonar.getByTestId('arduino-distance');
  await range.fill('10');
  await sonar.getByRole('button', { name: '运行', exact: true }).tap();
  await waitDuty(mobile, 10, 255);
  await range.fill('100');
  await waitDuty(mobile, 10, 0);
  await stopAndWait(mobile, sonar);
  await capture(sonar, 'mobile-sonar');
  const axe = await new AxeBuilder({ page: mobile }).include('[data-testid="arduino-sim-section"]')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  assert.deepEqual(axe.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) })), []);
  await mobile.context().close();
  console.log('  手机 390px 深色竖屏无横向滚动，距离滑块可触发报警灯');
} catch (error) {
  problems.push(error.stack || String(error));
} finally {
  await browser.close();
}

if (problems.length) {
  console.error(`Arduino 仿真器检查失败\n- ${problems.join('\n- ')}`);
  process.exitCode = 1;
} else {
  console.log('Arduino 仿真器检查通过。');
}
