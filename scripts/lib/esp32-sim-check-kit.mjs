// ESP32 仿真器浏览器检查的公共工具：断网的页面、等待、点击 / 读数、截图。
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import path from 'node:path';

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function createKit({ browser, base, shotsDir }) {
  if (shotsDir) mkdirSync(shotsDir, { recursive: true });
  const problems = [];
  const external = [];
  const note = (label, message) => problems.push(`${label}: ${message}`);

  // 记录有没有创建 AudioContext / 振荡器：声音开关默认关，关着的时候一个都不该有。
  const AUDIO_PROBE = () => {
    window.__audio = { contexts: 0, started: 0, active: 0 };
    const Original = window.AudioContext || window.webkitAudioContext;
    if (!Original) return;
    const create = Original.prototype.createOscillator;
    Original.prototype.createOscillator = function patched(...args) {
      const oscillator = create.apply(this, args);
      const start = oscillator.start.bind(oscillator);
      const stop = oscillator.stop.bind(oscillator);
      let running = false;
      oscillator.start = (...a) => { if (!running) { running = true; window.__audio.started += 1; window.__audio.active += 1; } return start(...a); };
      oscillator.stop = (...a) => { if (running) { running = false; window.__audio.active -= 1; } return stop(...a); };
      return oscillator;
    };
    function Patched(...args) { window.__audio.contexts += 1; return new Original(...args); }
    Patched.prototype = Original.prototype;
    window.AudioContext = Patched;
    window.webkitAudioContext = Patched;
  };

  async function newPage(label, options) {
    // serviceWorkers: 'block'：让 context.route 能拦到页面和 Worker 发出的全部请求。
    const context = await browser.newContext({ serviceWorkers: 'block', ...options });
    // 断网：除 127.0.0.1 以外的请求一律拦截并记录，仿真器必须照样能跑（国内打不开国外站点）。
    await context.route('**/*', (route) => {
      const url = new URL(route.request().url());
      if (url.hostname === '127.0.0.1' || url.protocol === 'data:' || url.protocol === 'blob:') return route.continue();
      external.push(`${label}: ${route.request().url()}`);
      return route.abort('internetdisconnected');
    });
    await context.addInitScript(AUDIO_PROBE);
    const page = await context.newPage();
    page.on('console', (message) => { if (message.type() === 'error') note(label, `控制台报错 ${message.text()}`); });
    page.on('pageerror', (error) => note(label, `pageerror ${error.message}`));
    return page;
  }

  const sim = (page) => page.getByTestId('esp32-sim');
  const statusOf = (page) => sim(page).getAttribute('data-status');
  const serialText = (page) => page.getByTestId('sim-serial').innerText();
  const brightness = async (page, id = 'sim-led-onboard') => Number(await page.getByTestId(id).getAttribute('data-brightness'));
  const shot = async (page, name, locator) => {
    if (!shotsDir) return;
    const file = path.join(shotsDir, `${name}.png`);
    if (locator) await locator.screenshot({ path: file });
    else await page.screenshot({ path: file, fullPage: false });
  };
  const waitFor = async (label, predicate, timeout = 8000) => {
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
  const setCode = (page, code) => page.getByTestId('sim-code').fill(code);
  const workerCount = (page) => page.workers().length;
  // Playwright 是靠 CDP 事件才知道 Worker 没了，terminate() 之后会有一点延迟，所以要等。
  const noWorkers = (page, why) => waitFor(why, async () => workerCount(page) === 0, 3000);
  const atMostOneWorker = (page, why) => waitFor(why, async () => workerCount(page) <= 1, 3000);
  // 手机用触摸指针事件“按住”（Playwright 的 tap 只能点一下）。
  const touch = (locator, type) => locator.dispatchEvent(type, { pointerId: 9, pointerType: 'touch', isPrimary: true, bubbles: true });
  // 按住 / 松开一个控件：鼠标或触摸。
  const hold = async (page, locator, touchMode) => {
    if (touchMode) { await touch(locator, 'pointerdown'); return; }
    const box = await locator.boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
  };
  const release = async (page, locator, touchMode) => { if (touchMode) await touch(locator, 'pointerup'); else await page.mouse.up(); };

  // 主线程是否还在流畅地画帧：500ms 内应当至少有 15 帧 rAF。
  const frames = (page) => page.evaluate(() => new Promise((resolve) => {
    let count = 0;
    const start = performance.now();
    const tick = () => { count += 1; if (performance.now() - start >= 500) resolve(count); else requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }));

  // OLED 的指纹 / 亮点数 / 开关
  const oled = async (page) => {
    const element = page.getByTestId('sim-oled');
    return { sig: await element.getAttribute('data-sig'), lit: Number(await element.getAttribute('data-lit')), on: (await element.getAttribute('data-on')) === '1' };
  };
  const alertOf = async (page) => {
    const alert = page.getByTestId('sim-error');
    await alert.waitFor({ timeout: 10000 });
    return { text: await alert.innerText(), line: await alert.getAttribute('data-line') };
  };
  const readoutOf = (page, id) => page.getByTestId(id).innerText();
  const attr = (page, id, name) => page.getByTestId(id).getAttribute(name);

  return {
    problems, external, note, newPage, sim, statusOf, serialText, brightness, shot, waitFor, openLesson, run, stop, setCode,
    workerCount, noWorkers, atMostOneWorker, touch, hold, release, frames, oled, alertOf, readoutOf, attr, sleep,
  };
}
