// ESP32 浏览器仿真器检查（Playwright，目标 127.0.0.1，需先 npm run build）。
// 用法：node scripts/with-preview.cjs scripts/check-esp32-sim.mjs   （npm run check:esp32-sim）
//
// 全程在“断网”下进行：除 127.0.0.1 以外的请求一律拦截并记录，仿真器必须照样能跑（国内打不开国外站点）。
// 覆盖：
//   第 1 课 运行后板载 LED 亮；闪烁示例会亮灭交替
//   第 3 课 按住 BOOT 时 LED 亮、松开灭（鼠标；手机用触摸指针事件）
//   第 8 课 光线滑块拖暗后 LED 亮度上升，print 输出到串口
//   死循环运行时页面仍可点击（主线程不卡）；停止后状态不再变化；连续多次运行不残留 Worker
//   控制台无报错；运行出错时显示中文提示和行号
// 设置 ESP32_SIM_SCREENSHOTS=目录 会顺便把桌面 1280 / 手机 390 的截图存到那里（不提交）。
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import path from 'node:path';

const base = (process.env.ESP32_SIM_BASE_URL || process.env.EXPERIENCE_BASE_URL || 'http://127.0.0.1:4187/gesp-app').replace(/\/+$/, '');
const shotsDir = process.env.ESP32_SIM_SCREENSHOTS || '';
if (shotsDir) mkdirSync(shotsDir, { recursive: true });

let browser;
try { browser = await chromium.launch({ headless: true }); }
catch { browser = await chromium.launch({ channel: 'chrome', headless: true }); }

const problems = [];
const external = [];
const note = (label, message) => problems.push(`${label}: ${message}`);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function newPage(label, options) {
  // serviceWorkers: 'block'：让 context.route 能拦到页面和 Worker 发出的全部请求。
  const context = await browser.newContext({ serviceWorkers: 'block', ...options });
  await context.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.hostname === '127.0.0.1' || url.protocol === 'data:' || url.protocol === 'blob:') return route.continue();
    external.push(`${label}: ${route.request().url()}`);
    return route.abort('internetdisconnected');
  });
  const page = await context.newPage();
  page.on('console', (message) => { if (message.type() === 'error') note(label, `控制台报错 ${message.text()}`); });
  page.on('pageerror', (error) => note(label, `pageerror ${error.message}`));
  return page;
}

const sim = (page) => page.getByTestId('esp32-sim');
const brightness = async (page, id = 'sim-led-onboard') => Number(await page.getByTestId(id).getAttribute('data-brightness'));
const statusOf = (page) => sim(page).getAttribute('data-status');
const serialText = (page) => page.getByTestId('sim-serial').innerText();
const shot = async (page, name) => { if (shotsDir) await page.screenshot({ path: path.join(shotsDir, `${name}.png`), fullPage: false }); };
const waitFor = async (page, label, predicate, timeout = 8000) => {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    if (await predicate()) return;
    await sleep(40);
  }
  throw new Error(`${label}：等待超时 ${timeout}ms`);
};

async function openLesson(page, lesson) {
  await page.goto(`${base}/hardware/esp32/${lesson}`, { waitUntil: 'domcontentloaded' });
  const section = page.getByTestId('esp32-sim-section');
  await section.waitFor({ timeout: 15000 });
  assert.equal(await page.getByTestId('esp32-sim').count(), 0, '默认应收起，点开前不渲染仿真界面');
  await section.locator('summary').click();
  await page.getByTestId('sim-run').waitFor({ timeout: 15000 });
  await page.getByTestId('sim-run').scrollIntoViewIfNeeded();
}

const run = (page) => page.getByTestId('sim-run').click();
const stop = (page) => page.getByTestId('sim-stop').click();
const workerCount = (page) => page.workers().length;
// Playwright 是靠 CDP 事件才知道 Worker 没了，terminate() 之后会有一点延迟，所以要等。
const noWorkers = (page, why) => waitFor(page, why, async () => workerCount(page) === 0, 3000);
const atMostOneWorker = (page, why) => waitFor(page, why, async () => workerCount(page) <= 1, 3000);

// 手机用触摸指针事件“按住”（Playwright 的 tap 只能点一下）。
const touch = (locator, type) => locator.dispatchEvent(type, { pointerId: 9, pointerType: 'touch', isPrimary: true, bubbles: true });

// 主线程是否还在流畅地画帧：500ms 内应当至少有 15 帧 rAF。
const frames = (page) => page.evaluate(() => new Promise((resolve) => {
  let count = 0;
  const start = performance.now();
  const tick = () => { count += 1; if (performance.now() - start >= 500) resolve(count); else requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}));

async function lesson1(page, label, shots) {
  await openLesson(page, 1);
  assert.equal(workerCount(page), 0, '没点「启动仿真」之前不应创建 Worker（wasm 不加载）');
  assert.equal(await brightness(page), 0, '运行前 LED 灭');
  await shot(page, `${shots}-lesson1-before`);
  await run(page);
  await waitFor(page, '第 1 课 LED 亮', async () => (await brightness(page)) === 1);
  await waitFor(page, '第 1 课程序结束', async () => (await statusOf(page)) === 'finished');
  await noWorkers(page, '程序结束后 Worker 应已释放');
  await shot(page, `${shots}-lesson1`);

  // 闪烁示例：灭 → 亮 → 灭交替出现
  await page.getByRole('button', { name: /闪烁/ }).click();
  await run(page);
  const seen = new Set();
  await waitFor(page, '闪烁示例亮灭交替', async () => { seen.add(await brightness(page)); return seen.has(0) && seen.has(1); }, 6000);
  // 停止后状态不再变化
  await stop(page);
  assert.equal(await statusOf(page), 'stopped');
  const frozen = await brightness(page);
  const frozenSerial = await serialText(page);
  const samples = new Set();
  for (let i = 0; i < 12; i += 1) { samples.add(await brightness(page)); await sleep(100); }
  assert.deepEqual([...samples], [frozen], `停止后 LED 状态不应再变（出现 ${[...samples]}）`);
  assert.equal(await serialText(page), frozenSerial, '停止后串口不应再有输出');
  await noWorkers(page, '停止后 Worker 应被终止');
  console.log(`  ${label} 第 1 课：LED 亮 / 闪烁 / 停止后冻结 OK`);
}

async function lesson3(page, label, shots, { touchMode }) {
  await openLesson(page, 3);
  const boot = page.getByTestId('sim-boot');
  await run(page);
  await waitFor(page, '第 3 课运行中', async () => (await statusOf(page)) === 'running');
  assert.equal(await brightness(page), 0, '没按 BOOT 时 LED 灭（读到 1）');
  // 运行 while True 忙等循环时页面仍可点击、仍在出帧
  assert.ok((await frames(page)) >= 15, '死循环运行时主线程应保持流畅出帧');
  const box = await boot.boundingBox();
  assert.ok(box.height >= 44, `BOOT 按钮触控高度应 ≥ 44px，实际 ${box.height}`);
  if (touchMode) await touch(boot, 'pointerdown');
  else { await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await page.mouse.down(); }
  await waitFor(page, '按住 BOOT 后 LED 亮', async () => (await brightness(page)) === 1, 3000);
  assert.match(await page.getByTestId('sim-read-boot').innerText(), /按下/);
  assert.equal(await page.getByTestId('sim-boot-key').getAttribute('data-pressed'), '1', '板上的 BOOT 键画面应同步按下');
  await shot(page, `${shots}-lesson3-pressed`);
  if (touchMode) await touch(boot, 'pointerup');
  else await page.mouse.up();
  await waitFor(page, '松开后 LED 灭', async () => (await brightness(page)) === 0, 3000);
  await shot(page, `${shots}-lesson3`);
  // 板子上画的 BOOT 键也能按（鼠标）
  if (!touchMode) {
    const key = page.getByTestId('sim-boot-key').locator('rect').first();
    const keyBox = await key.boundingBox();
    await page.mouse.move(keyBox.x + keyBox.width / 2, keyBox.y + keyBox.height / 2);
    await page.mouse.down();
    await waitFor(page, '点板上的 BOOT 键 LED 亮', async () => (await brightness(page)) === 1, 3000);
    await page.mouse.up();
    await waitFor(page, '松开板上的 BOOT 键 LED 灭', async () => (await brightness(page)) === 0, 3000);
  }
  await stop(page);
  await noWorkers(page, '停止后 Worker 应被终止');
  console.log(`  ${label} 第 3 课：按住 BOOT 亮 / 松开灭 / 忙等循环不卡页面 OK`);
}

async function lesson8(page, label, shots) {
  await openLesson(page, 8);
  const slider = page.getByTestId('sim-light');
  await slider.fill('90');
  await run(page);
  await waitFor(page, '第 8 课运行中', async () => (await statusOf(page)) === 'running');
  await waitFor(page, '串口有 light: 输出', async () => /light: \d+/.test(await serialText(page)));
  await waitFor(page, '亮处灯很暗', async () => (await brightness(page, 'sim-led-module')) < 0.2);
  await shot(page, `${shots}-lesson8-bright`);
  const bright = await brightness(page, 'sim-led-module');
  // 拖暗：下一次读取就能读到
  await slider.fill('5');
  await waitFor(page, '暗处灯很亮', async () => (await brightness(page, 'sim-led-module')) > 0.8, 3000);
  const dark = await brightness(page, 'sim-led-module');
  assert.ok(dark > bright + 0.6, `光线变暗后亮度应明显上升（亮处 ${bright}，暗处 ${dark}）`);
  assert.equal(await brightness(page, 'sim-led-onboard'), dark, '模块 LED 和板载 LED 都接 GPIO2，亮度应一致');
  assert.ok((await frames(page)) >= 15, '运行中主线程应保持流畅出帧');
  await shot(page, `${shots}-lesson8-dark`);
  assert.match(await serialText(page), /light: [0-9]+/);
  assert.match(await page.getByTestId('sim-read-adc').innerText(), /光线 5%/);

  // 停止后拖动滑块，状态不再变化
  await stop(page);
  const frozen = await brightness(page, 'sim-led-module');
  await slider.fill('95');
  await sleep(600);
  assert.equal(await brightness(page, 'sim-led-module'), frozen, '停止后拖动滑块 LED 不应再变');
  await noWorkers(page, '停止后 Worker 应被终止');

  // 连续多次运行不残留 Worker
  for (let i = 0; i < 6; i += 1) { await run(page); await sleep(150); await atMostOneWorker(page, `第 ${i + 1} 次重新运行后 Worker 数应 ≤ 1`); }
  await waitFor(page, '重新运行后仍能工作', async () => (await statusOf(page)) === 'running');
  await stop(page);
  await noWorkers(page, '多次运行后停止应清掉全部 Worker');
  console.log(`  ${label} 第 8 课：光线滑块控制 PWM 亮度 / 停止 / 连续运行 OK`);
}

async function errors(page, label) {
  await openLesson(page, 3);
  const code = page.getByTestId('sim-code');
  await code.fill('from machine import Pin\nled = Pin(2, Pin.OUT)\nled.vlue(1)\n');
  await run(page);
  const alert = page.getByTestId('sim-error');
  await alert.waitFor({ timeout: 10000 });
  assert.match(await alert.innerText(), /第 3 行/);
  assert.match(await alert.innerText(), /没有叫.*vlue/);
  assert.equal(await alert.getAttribute('data-line'), '3');
  await alert.locator('summary').click();
  assert.match(await alert.locator('pre').innerText(), /Traceback[\s\S]*line 3[\s\S]*AttributeError/);
  await code.fill('from machine import Pin, I2C\n');
  await run(page);
  assert.match(await page.getByTestId('sim-error').innerText(), /仿真器暂不支持 machine\.I2C（第 1 行）/);
  await code.fill('import network\n');
  await run(page);
  assert.match(await page.getByTestId('sim-error').innerText(), /仿真器暂不支持 network/);
  await noWorkers(page, '静态检查不通过时不应启动 Worker');
  await page.getByTestId('sim-reset').click();
  assert.match(await code.inputValue(), /btn = Pin\(0, Pin\.IN\)/, '「重置为课件代码」应恢复课件原样代码');
  console.log(`  ${label} 报错：中文提示 + 行号 + 原始 traceback / 暂不支持 API 提示 / 重置 OK`);
}

async function mobileLayout(page) {
  await openLesson(page, 8);
  const overflow = await page.evaluate(() => document.scrollingElement.scrollWidth - document.scrollingElement.clientWidth);
  assert.ok(overflow <= 1, `手机页面不应横向溢出，实际溢出 ${overflow}px`);
  const [code, run8, scene] = await Promise.all([
    page.getByTestId('sim-code').boundingBox(),
    page.getByTestId('sim-run').boundingBox(),
    page.locator('.sim-scene').boundingBox(),
  ]);
  assert.ok(run8.y > code.y + code.height - 1, '手机上按钮应在代码框下面');
  assert.ok(scene.y > run8.y, '手机上模块图应在按钮下面');
  assert.ok(scene.width >= 300 && scene.x >= 0 && scene.x + scene.width <= 391, `手机上模块图应占满一行（宽 ${scene.width}）`);
  console.log('  手机 390px：代码框 / 按钮 / 模块图上下排列，无横向溢出 OK');
}

try {
  console.log('ESP32 仿真器检查（断网，仅放行 127.0.0.1）');
  const desktop = await newPage('桌面', { viewport: { width: 1280, height: 900 } });
  await lesson1(desktop, '桌面', 'desktop');
  await lesson3(desktop, '桌面', 'desktop', { touchMode: false });
  await lesson8(desktop, '桌面', 'desktop');
  await errors(desktop, '桌面');
  await desktop.context().close();

  const mobile = await newPage('手机', { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await mobileLayout(mobile);
  await lesson1(mobile, '手机', 'mobile');
  await lesson3(mobile, '手机', 'mobile', { touchMode: true });
  await lesson8(mobile, '手机', 'mobile');
  await mobile.context().close();

  // 没有仿真配置的课不显示入口
  const other = await newPage('其它课', { viewport: { width: 1280, height: 900 } });
  await other.goto(`${base}/hardware/esp32/2`, { waitUntil: 'domcontentloaded' });
  await other.waitForSelector('iframe');
  await sleep(500);
  assert.equal(await other.getByTestId('esp32-sim-section').count(), 0, '第 2 课没有仿真配置，不应出现入口');
  await other.context().close();

  // 课程页自己的资源（课件 iframe 内）可能引用外链；仿真器相关的请求一条都不许出去。
  const simExternal = external.filter((entry) => !/\/courseware\//.test(entry));
  if (external.length) console.log(`  被拦截的外部请求 ${external.length} 条（均来自课件页本身）：${[...new Set(external.map((e) => new URL(e.split(': ').slice(1).join(': ')).hostname))].join(', ')}`);
  if (simExternal.length) note('断网', `出现外部请求：${simExternal.join(' | ')}`);
} catch (error) {
  note('检查', error.stack || String(error));
} finally {
  await browser.close();
}

if (problems.length) {
  console.error(`\nESP32 仿真器检查失败：\n- ${problems.join('\n- ')}`);
  process.exitCode = 1;
} else {
  console.log('ESP32 仿真器检查通过。');
}
