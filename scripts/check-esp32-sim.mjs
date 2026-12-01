// ESP32 浏览器仿真器检查（Playwright，目标 127.0.0.1，需先 npm run build）。
// 用法：node scripts/with-preview.cjs scripts/check-esp32-sim.mjs   （npm run check:esp32-sim）
//
// 全程在“断网”下进行：除 127.0.0.1 以外的请求一律拦截并记录，仿真器必须照样能跑（国内打不开国外站点）。
// 覆盖（每节“可仿真”的课至少一条断言）：
//   第 1 / 2 课 板载 LED 亮 / 闪烁 / SOS；第 3 课 按住 BOOT 亮；第 8 课 光线滑块控制 PWM 亮度
//   第 4 课 OLED 上出现课件代码写的 Hello（和 framebuf 参照指纹一致）；第 5 课 默认出错、行号正确、改对能跑
//   第 6 课 Timer 按周期触发；第 7 课 升温后 OLED / 读数变化；第 9 课 灯带颜色变化
//   第 10 课 按钮 + 蜂鸣器（声音默认静音）；第 13 / 14 课 光敏 / DHT11 / OLED / 蜂鸣器
//   没有代码的课（11 / 12 / 15 / 16 / 16.5）和联网课（17 起）不显示入口
//   死循环运行时页面仍可点击；停止后状态不再变；连续多次运行不残留 Worker；控制台无报错
//   手机 390：第 4 / 7 / 9 课画面 + 控件在一屏内、无横向溢出
// 设置 ESP32_SIM_SCREENSHOTS=目录 会顺便把桌面 1280 / 手机 390 的截图存到那里（不提交）。
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { createKit, sleep } from './lib/esp32-sim-check-kit.mjs';
import { basicChecks } from './lib/esp32-sim-check-basic.mjs';
import { deviceChecks } from './lib/esp32-sim-check-devices.mjs';

const base = (process.env.ESP32_SIM_BASE_URL || process.env.EXPERIENCE_BASE_URL || 'http://127.0.0.1:4187/gesp-app').replace(/\/+$/, '');
const shotsDir = process.env.ESP32_SIM_SCREENSHOTS || '';

let browser;
try { browser = await chromium.launch({ headless: true }); }
catch { browser = await chromium.launch({ channel: 'chrome', headless: true }); }

const kit = createKit({ browser, base, shotsDir });
const basic = basicChecks(kit);
const devices = deviceChecks(kit);
const { problems, external, note, newPage } = kit;

// 每个检查单独包一层：一项失败不影响后面的，最后一起报告（失败项带标签）。
async function step(label, fn) {
  try { await fn(); } catch (error) { note(label, error.stack || String(error)); console.log(`  ✗ ${label}`); }
}

try {
  console.log('ESP32 仿真器检查（断网，仅放行 127.0.0.1）');
  const desktop = await newPage('桌面', { viewport: { width: 1280, height: 900 } });
  await step('桌面 第 1 课', () => basic.lesson1(desktop, '桌面', 'desktop'));
  await step('桌面 第 2 课', () => devices.lesson2(desktop, 'desktop'));
  await step('桌面 第 3 课', () => basic.lesson3(desktop, '桌面', 'desktop', { touchMode: false }));
  await step('桌面 第 4 课', () => devices.lesson4(desktop, 'desktop'));
  await step('桌面 第 5 课', () => devices.lesson5(desktop, 'desktop'));
  await step('桌面 第 6 课', () => devices.lesson6(desktop, 'desktop'));
  await step('桌面 第 7 课', () => devices.lesson7(desktop, 'desktop'));
  await step('桌面 第 8 课', () => basic.lesson8(desktop, '桌面', 'desktop'));
  await step('桌面 第 9 课', () => devices.lesson9(desktop, 'desktop'));
  await step('桌面 第 10 课', () => devices.lesson10(desktop, 'desktop'));
  await step('桌面 第 13 课', () => devices.lesson13(desktop, 'desktop'));
  await step('桌面 第 14 课', () => devices.lesson14(desktop, 'desktop'));
  await step('桌面 报错提示', () => basic.errors(desktop, '桌面'));
  await desktop.context().close();

  const mobile = await newPage('手机', { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await step('手机 布局', () => basic.mobileLayout(mobile));
  await step('手机 第 1 课', () => basic.lesson1(mobile, '手机', 'mobile'));
  await step('手机 第 3 课', () => basic.lesson3(mobile, '手机', 'mobile', { touchMode: true }));
  await step('手机 第 4 课', () => devices.lesson4(mobile, 'mobile', { mobile: true }));
  await step('手机 第 7 课', () => devices.lesson7(mobile, 'mobile', { touchMode: true, mobile: true }));
  await step('手机 第 8 课', () => basic.lesson8(mobile, '手机', 'mobile'));
  await step('手机 第 9 课', () => devices.lesson9(mobile, 'mobile', { mobile: true }));
  await step('手机 第 10 课', () => devices.lesson10(mobile, 'mobile', { touchMode: true }));
  console.log('  手机 390px：第 4 / 7 / 9 课画面 + 控件在一屏内、无横向溢出，触屏按住 / 升温 OK');
  await mobile.context().close();

  // 没有仿真配置的课不显示入口：无代码（规划 / 展示 / 联网预备）和联网课
  const other = await newPage('其它课', { viewport: { width: 1280, height: 900 } });
  for (const lesson of ['11', '12', '15', '16', '16.5', '17']) {
    await step(`第 ${lesson} 课无入口`, async () => {
      await other.goto(`${base}/hardware/esp32/${lesson}`, { waitUntil: 'domcontentloaded' });
      await other.waitForSelector('iframe');
      await sleep(400);
      assert.equal(await other.getByTestId('esp32-sim-section').count(), 0, `第 ${lesson} 课没有仿真配置，不应出现入口`);
    });
  }
  console.log('  第 11 / 12 / 15 / 16 / 16.5 / 17 课：没有代码或要联网，不显示仿真入口 OK');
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
