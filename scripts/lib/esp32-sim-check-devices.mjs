// 第 2 / 4 / 5 / 6 / 7 / 9 / 10 / 13 / 14 课：OLED、DHT11、灯带、蜂鸣器、按钮、Timer、故意出错的课。
// 每节“可仿真”的课至少一条断言，屏幕内容用 MicroPython framebuf 现画的参照指纹比对（见 esp32-sim-check-ref.mjs）。
import assert from 'node:assert/strict';
import { referenceSignature } from './esp32-sim-check-ref.mjs';

export function deviceChecks(kit) {
  const { openLesson, run, stop, waitFor, brightness, statusOf, serialText, shot, noWorkers, setCode, hold, release, oled, alertOf, readoutOf, attr, sleep } = kit;

  const oledIs = async (page, draw, why, timeout = 6000) => {
    const expected = await referenceSignature(draw);
    await waitFor(why, async () => (await oled(page)).sig === expected, timeout).catch(async (error) => {
      throw new Error(`${error.message}（屏幕指纹 ${(await oled(page)).sig}，期望 ${expected}）`);
    });
  };
  const gotoPage = async (page, number) => { await page.getByTestId(`sim-page-${number}`).click(); };
  const stripState = async (page) => {
    const beads = page.getByTestId('sim-strip').locator('[data-led]');
    const count = await beads.count();
    const colors = [];
    for (let i = 0; i < count; i += 1) colors.push(await beads.nth(i).getAttribute('data-rgb'));
    return colors;
  };
  const buzzerOn = async (page) => (await attr(page, 'sim-buzzer-module', 'data-on')) === '1';
  const audio = (page) => page.evaluate(() => window.__audio);
  // 桌面截整个仿真面板；手机截当前视口（先用 oneScreen 滚到画面顶部）。
  const take = (page, name, mobile = false) => (mobile ? shot(page, name) : shot(page, name, page.getByTestId('esp32-sim')));

  async function lesson2(page, shots) {
    await openLesson(page, 2);
    await run(page);
    const seen = new Set();
    await waitFor('SOS 闪烁：灯亮灭交替', async () => { seen.add(await brightness(page)); return seen.has(0) && seen.has(1); }, 8000);
    await take(page, `${shots}-lesson2`);
    await stop(page);
    await noWorkers(page, '第 2 课停止后 Worker 应被终止');
    console.log('  第 2 课：课件 SOS 代码让板载 LED 亮灭交替 OK');
  }

  async function lesson4(page, shots, { mobile = false } = {}) {
    await openLesson(page, 4);
    await run(page);
    await waitFor('第 4 课程序结束', async () => (await statusOf(page)) === 'finished', 15000);
    await oledIs(page, 'fb.fill(0)\nfb.text("Hello", 0, 0, 1)', 'OLED 上出现课件代码写的 Hello');
    assert.ok((await oled(page)).lit > 20);
    assert.match(await readoutOf(page, 'sim-read-oled'), /亮着，点亮了 \d+ 个像素/);
    if (mobile) {
      await oneScreen(page, '第 4 课', '.sim-oled');
      await take(page, `${shots}-lesson4`, true);
      return;
    }
    await take(page, `${shots}-lesson4`);
    // 改文字和坐标，再运行
    const code = await page.getByTestId('sim-code').inputValue();
    await setCode(page, code.replace("'Hello', 0, 0", "'GESP', 40, 28"));
    await run(page);
    await oledIs(page, 'fb.fill(0)\nfb.text("GESP", 40, 28, 1)', '改了坐标后文字跟着移动');
    // 忘了 show()：屏幕保持原样
    const before = (await oled(page)).sig;
    await setCode(page, code.replace('oled.show()', 'pass').replace("'Hello'", "'Bye'"));
    await run(page);
    await waitFor('忘了 show() 的程序结束', async () => (await statusOf(page)) === 'finished', 15000);
    assert.notEqual((await oled(page)).sig, before, '重新运行会重新初始化屏幕（清空）');
    assert.equal((await oled(page)).lit, 0, '没 show() 屏幕上什么都没有');
    // 课件第 3 页：AI 猜的库名 → 第 1 行 ImportError
    await gotoPage(page, 3);
    await run(page);
    const alert = await alertOf(page);
    assert.equal(alert.line, '1');
    assert.match(alert.text, /找不到模块 “oled_display”/);
    // 引脚接反 → ENODEV
    await page.getByTestId('sim-reset').click();
    const swapped = (await page.getByTestId('sim-code').inputValue()).replace('scl=Pin(22), sda=Pin(21)', 'scl=Pin(21), sda=Pin(22)');
    await setCode(page, swapped);
    await run(page);
    const noReply = await alertOf(page);
    assert.match(noReply.text, /I2C 设备没有回应/);
    assert.equal(noReply.line, '5', '行号指向 SSD1306_I2C(...) 那一行');
    console.log('  第 4 课：OLED 显示课件代码写的文字 / 改坐标 / 忘 show() / 猜错库名 / 引脚接反 OK');
  }

  async function lesson5(page, shots) {
    await openLesson(page, 5);
    await run(page);
    // 默认就是课件里出错的版本：第 4 行漏了冒号
    const colon = await alertOf(page);
    assert.equal(colon.line, '4');
    assert.match(colon.text, /语法错误/);
    assert.equal(await page.locator('.sim-gutter span.is-error').innerText(), '4', '编辑框第 4 行的行号标红');
    assert.match(await page.getByTestId('sim-code').inputValue(), /while True {7}# 这里漏了冒号/, '默认代码保持课件原样，没有替学生修好');
    await take(page, `${shots}-lesson5`);
    // 学生自己改对：补上冒号，能跑通
    await setCode(page, (await page.getByTestId('sim-code').inputValue()).replace('while True       #', 'while True:       #'));
    await run(page);
    await waitFor('改对冒号后运行', async () => (await statusOf(page)) === 'running');
    assert.equal(await page.getByTestId('sim-error').count(), 0);
    const seen = new Set();
    await waitFor('改对后灯在闪', async () => { seen.add(await brightness(page)); return seen.size === 2; });
    await stop(page);
    // 第 9 页：漏了 import time → 第 6 行 NameError
    await gotoPage(page, 9);
    await run(page);
    const noTime = await alertOf(page);
    assert.equal(noTime.line, '6');
    assert.match(noTime.text, /“time”/);
    assert.match(noTime.text, /没有写 import time/);
    await setCode(page, (await page.getByTestId('sim-code').inputValue()).replace('# 这里漏了一行 import time', 'import time'));
    await run(page);
    await waitFor('补上 import time 后运行', async () => (await statusOf(page)) === 'running');
    await stop(page);
    // 第 10 页：按键方向写反（没有报错，要自己发现）
    await gotoPage(page, 10);
    await run(page);
    await waitFor('第 10 页运行', async () => (await statusOf(page)) === 'running');
    await waitFor('没按键时灯反而亮', async () => (await brightness(page)) === 1, 3000);
    await hold(page, page.getByTestId('sim-boot'), false);
    await waitFor('按下 BOOT 灯反而灭', async () => (await brightness(page)) === 0, 3000);
    await release(page, page.getByTestId('sim-boot'), false);
    await stop(page);
    // 第 11 页：SDA 引脚号 99 → 第 3 行 ValueError；改成 21 后能跑，但坐标超出屏幕所以黑屏
    await gotoPage(page, 11);
    await run(page);
    const sda = await alertOf(page);
    assert.equal(sda.line, '3');
    assert.match(sda.text, /GPIO99/);
    await setCode(page, (await page.getByTestId('sim-code').inputValue()).replace('Pin(99)', 'Pin(21)'));
    await run(page);
    await waitFor('改对 SDA 后程序结束', async () => (await statusOf(page)) === 'finished', 15000);
    assert.equal((await oled(page)).lit, 0, '坐标 (200, 100) 在屏幕外：没有报错，屏幕是黑的');
    await setCode(page, (await page.getByTestId('sim-code').inputValue()).replace("'Hi', 200, 100", "'Hi', 20, 20"));
    await run(page);
    await oledIs(page, 'fb.fill(0)\nfb.text("Hi", 20, 20, 1)', '改对坐标后屏幕上出现 Hi');
    console.log('  第 5 课：默认出错版本行号正确（第 4 / 6 / 3 行）、学生改对后能跑通、不替学生修好 OK');
  }

  async function lesson6(page, shots) {
    await openLesson(page, 6);
    await run(page);
    const seen = new Set();
    await waitFor('第 6 课闪灯', async () => { seen.add(await brightness(page)); return seen.size === 2; }, 8000);
    await stop(page);
    // 第 13 页：LED + OLED 一起亮灭
    await gotoPage(page, 13);
    await run(page);
    await oledIs(page, 'fb.fill(0)\nfb.text("ON", 56, 28, 1)', 'OLED 先显示 ON', 8000);
    await oledIs(page, 'fb.fill(0)\nfb.text("OFF", 52, 28, 1)', '1 秒后 OLED 显示 OFF', 8000);
    await stop(page);
    // Timer 示例：脚本写完了，Timer 照常按周期触发
    await page.getByRole('button', { name: /Timer 示例/ }).click();
    await run(page);
    await waitFor('Timer 示例运行', async () => (await statusOf(page)) === 'running');
    const ticks = async () => Number(await attr(page, 'sim-read-timer', 'data-ticks'));
    await waitFor('Timer 触发几次', async () => (await ticks()) >= 3, 8000);
    const start = await ticks();
    const startedAt = Date.now();
    await sleep(1600);
    const elapsed = Date.now() - startedAt;
    const gained = (await ticks()) - start;
    assert.ok(Math.abs(gained - elapsed / 500) <= 1.6, `500ms 的 Timer 在 ${elapsed}ms 里应触发约 ${(elapsed / 500).toFixed(1)} 次，实际 ${gained}`);
    assert.equal(await statusOf(page), 'running', '脚本写完了但 Timer 还在转，状态仍是运行中');
    assert.match(await serialText(page), /第 \d+ 次/);
    assert.match(await readoutOf(page, 'sim-read-timer'), /每 500 ms 触发一次，已触发 \d+ 次/);
    await take(page, `${shots}-lesson6-timer`);
    // 停止后 Timer 不再触发
    await stop(page);
    const frozen = await ticks();
    const frozenLed = await brightness(page);
    await sleep(1200);
    assert.equal(await ticks(), frozen, '停止后 Timer 不应再触发');
    assert.equal(await brightness(page), frozenLed);
    await noWorkers(page, '停止后 Worker 应被终止');
    // 回调里 sleep → 静态检查给中文提示，带 callback= 那一行
    await setCode(page, 'from machine import Pin, Timer\nimport time\n\nled = Pin(2, Pin.OUT)\ndef tick(t):\n    led.value(1)\n    time.sleep(1)\n\ntim = Timer(0)\ntim.init(period=500, callback=tick)\n');
    await run(page);
    const sleeping = await alertOf(page);
    assert.match(sleeping.text, /Timer 的回调函数 tick 里 sleep（第 10 行）/);
    assert.match(sleeping.text, /回调要又快又短/);
    await noWorkers(page, '静态检查不通过时不应启动 Worker');
    console.log('  第 6 课：Timer 按周期触发 / 脚本结束后继续跑 / 停止后冻结 / 回调里 sleep 给中文提示 OK');
  }

  async function lesson7(page, shots, { touchMode = false, mobile = false } = {}) {
    await openLesson(page, 7);
    const ambient = page.getByTestId('sim-temp');
    await ambient.fill('20');
    await run(page);
    await waitFor('第 7 课运行中', async () => (await statusOf(page)) === 'running');
    const screen = (temp, hum, state) => `fb.fill(0)\nfb.text("Temp: ${temp} C", 0, 10, 1)\nfb.text("Hum: ${hum} %", 0, 30, 1)\nfb.text("${state}", 0, 50, 1)`;
    await oledIs(page, screen(20, 60, 'Normal'), '20 度：OLED 显示 Normal', 8000);
    assert.equal(await brightness(page), 0);
    assert.match(await readoutOf(page, 'sim-read-dht'), /代码最近测到 20 ℃ \/ 60 %/);
    // “用手捂”：按住 → 温度上升 → 超过 30 度报警
    const warm = page.getByTestId('sim-warm');
    assert.ok((await warm.boundingBox()).height >= 44, '“用手捂”按钮触控高度应 ≥ 44px');
    const tempNow = async () => Number(await attr(page, 'sim-dht-module', 'data-temp'));
    await hold(page, warm, touchMode);
    await waitFor('捂着时温度上升到 31 度以上', async () => (await tempNow()) > 31, 10000);
    await waitFor('LED 亮（报警）', async () => (await brightness(page)) === 1, 6000);
    const measured = Number((/代码最近测到 (\d+) ℃/.exec(await readoutOf(page, 'sim-read-dht')) || [])[1]);
    assert.ok(measured >= 30, `串口 / 读数里的温度应跟着升高，实际 ${measured}`);
    await oledIs(page, screen(measured, 60, '! ALARM !'), '屏幕上是 ! ALARM !', 6000);
    if (mobile) await oneScreen(page, '第 7 课', '.sim-controls');
    await take(page, `${shots}-lesson7`, mobile);
    await release(page, warm, touchMode);
    await waitFor('松手后温度回落', async () => (await tempNow()) <= 30, 15000);
    await waitFor('温度回落后报警解除', async () => (await brightness(page)) === 0, 8000);
    await waitFor('温度回到环境温度 20 度', async () => (await tempNow()) <= 20.5, 15000);
    await oledIs(page, screen(20, 60, 'Normal'), '回落后屏幕回到 20 度 / Normal', 8000);
    // 湿度滑块
    await page.getByTestId('sim-humidity').fill('75');
    await oledIs(page, screen(20, 75, 'Normal'), '湿度滑块：下一次读数就是 75 %', 8000);
    // 停止后：拖滑块 / 按“用手捂”都不再影响屏幕
    await stop(page);
    const frozen = await oled(page);
    const frozenLed = await brightness(page);
    await ambient.fill('45');
    await hold(page, warm, touchMode);
    await sleep(2600);
    await release(page, warm, touchMode);
    assert.deepEqual(await oled(page), frozen, '停止后 OLED 不应再变');
    assert.equal(await brightness(page), frozenLed);
    await noWorkers(page, '停止后 Worker 应被终止');
    console.log('  第 7 课：温度滑块 / 按住“用手捂”升温 → OLED 出现 ALARM、LED 亮 / 松手回落 / 停止后冻结 OK');
  }

  async function lesson9(page, shots, { mobile = false } = {}) {
    await openLesson(page, 9);
    await run(page);
    await waitFor('第 9 课程序结束', async () => (await statusOf(page)) === 'finished', 15000);
    let beads = await stripState(page);
    assert.equal(beads.length, 10, '灯珠数 = 代码里 NeoPixel(Pin(5), 10) 的 10');
    assert.equal(beads[0], 'rgb(80, 0, 0)', '第 1 颗灯（编号 0）是红色');
    assert.ok(beads.slice(1).every((color) => color === 'rgb(0, 0, 0)'));
    assert.match(await readoutOf(page, 'sim-read-strip'), /10 颗灯珠，亮着 1 颗/);
    if (mobile) {
      await oneScreen(page, '第 9 课', '.sim-strip');
      await take(page, `${shots}-lesson9`, true);
      return;
    }
    await take(page, `${shots}-lesson9`);
    // 第 9 页：for 循环点亮整排绿色
    await gotoPage(page, 9);
    await run(page);
    await waitFor('整排变绿', async () => (await stripState(page)).every((color) => color === 'rgb(0, 80, 0)'), 15000);
    // 灯珠数跟着 n 变；没写 write() 灯带不会变（课件第 14 页的坑）
    await setCode(page, 'from machine import Pin\nimport neopixel\nnp = neopixel.NeoPixel(Pin(5), 16)\nfor i in range(16):\n    np[i] = (0, 0, 60)\nnp.write()\n');
    await run(page);
    await waitFor('16 颗灯珠', async () => (await stripState(page)).length === 16 && (await stripState(page)).every((color) => color === 'rgb(0, 0, 60)'), 15000);
    await setCode(page, 'from machine import Pin\nimport neopixel\nnp = neopixel.NeoPixel(Pin(5), 10)\nfor i in range(10):\n    np[i] = (80, 0, 0)\n');
    await run(page);
    await waitFor('忘了 write() 的程序结束', async () => (await statusOf(page)) === 'finished', 15000);
    assert.ok((await stripState(page)).every((color) => color === 'rgb(0, 0, 0)'), '没有 write()，灯带一片漆黑');
    // 第 11 页：跑马灯，颜色一颗一颗往前跑
    await gotoPage(page, 11);
    await run(page);
    await waitFor('第 11 页运行', async () => (await statusOf(page)) === 'running', 15000);
    const positions = new Set();
    await waitFor('跑马灯：至少 4 个不同位置亮过', async () => {
      const colors = await stripState(page);
      const lit = colors.map((color, index) => (color === 'rgb(0, 80, 0)' ? index : -1)).filter((index) => index >= 0);
      if (lit.length === 1) positions.add(lit[0]);
      return positions.size >= 4;
    }, 15000);
    await take(page, `${shots}-lesson9-chase`);
    await stop(page);
    const frozen = await stripState(page);
    await sleep(900);
    assert.deepEqual(await stripState(page), frozen, '停止后灯带不应再变');
    await noWorkers(page, '停止后 Worker 应被终止');
    console.log('  第 9 课：灯带颜色（红 / 整排绿 / 跑马灯）随代码变化，灯珠数跟 n，没 write() 不变，停止后冻结 OK');
  }

  async function lesson10(page, shots, { touchMode = false } = {}) {
    await openLesson(page, 10);
    const button = page.getByTestId('sim-button');
    assert.ok((await button.boundingBox()).height >= 44);
    assert.equal((await audio(page)).contexts, 0, '默认静音：没点声音开关之前不创建 AudioContext');
    // 第 10 页：只打印按钮值，按下印 0，松开印 1
    await run(page);
    await waitFor('串口印出 1（松开）', async () => /^1$/m.test(await serialText(page)), 6000);
    await hold(page, button, touchMode);
    await waitFor('按住后串口印出 0', async () => /^0$/m.test(await serialText(page)), 3000);
    assert.equal(await attr(page, 'sim-button-module', 'data-pressed'), '1', '板上的按钮模块画面同步按下');
    assert.match(await readoutOf(page, 'sim-read-button'), /按下/);
    await release(page, button, touchMode);
    await stop(page);
    // 第 12 页：完整抢答器。按下 → 灯亮 + 蜂鸣器响 0.2 秒；松开 → 灯灭
    await gotoPage(page, 12);
    await run(page);
    await waitFor('第 12 页运行', async () => (await statusOf(page)) === 'running');
    assert.equal(await buzzerOn(page), false);
    await hold(page, button, touchMode);
    await waitFor('按下后 LED 亮', async () => (await brightness(page)) === 1, 3000);
    await waitFor('按下后蜂鸣器响', () => buzzerOn(page), 3000);
    assert.match(await readoutOf(page, 'sim-read-buzzer'), /正在响 · 频率 2000 Hz/);
    assert.equal(await attr(page, 'sim-buzzer-module', 'data-freq'), '2000');
    await take(page, `${shots}-lesson10`);
    assert.equal((await audio(page)).contexts, 0, '声音开关没开：蜂鸣器画面在响，但不能发声');
    await release(page, button, touchMode);
    await waitFor('松开后 LED 灭', async () => (await brightness(page)) === 0, 3000);
    await waitFor('蜂鸣器停响', async () => !(await buzzerOn(page)), 3000);
    // 打开声音开关：按住时才真的出声，停响 / 关开关 / 停止仿真都立刻静音
    const sound = page.getByTestId('sim-sound');
    assert.equal(await sound.isChecked(), false);
    await sound.check();
    await hold(page, button, touchMode);
    await waitFor('开声音后蜂鸣器响，振荡器启动', async () => (await audio(page)).active >= 1, 4000);
    await release(page, button, touchMode);
    await waitFor('蜂鸣器停响后立刻静音', async () => (await audio(page)).active === 0, 4000);
    await sound.uncheck();
    await hold(page, button, touchMode);
    await waitFor('关了声音开关再按：画面响', () => buzzerOn(page), 3000);
    assert.equal((await audio(page)).active, 0, '关了开关就不出声');
    await release(page, button, touchMode);
    await stop(page);
    await noWorkers(page, '停止后 Worker 应被终止');
    // 教学点：无源蜂鸣器只用 Pin.value(1) 驱动，只会“咔”一下，画面提示要用 PWM，不会持续响
    await setCode(page, 'from machine import Pin\nimport time\nbuzzer = Pin(13, Pin.OUT)\nbuzzer.value(1)\ntime.sleep(0.2)\nbuzzer.value(0)\n');
    await run(page);
    await waitFor('程序结束', async () => (await statusOf(page)) === 'finished', 6000);
    assert.equal(await buzzerOn(page), false, '无源蜂鸣器不会因为 value(1) 持续响');
    await waitFor('画面提示只咔了一下', async () => /只咔了一下：要用 PWM 才会持续响/.test(await page.getByTestId('sim-buzzer-hint').innerText()), 3000);
    assert.match(await readoutOf(page, 'sim-read-buzzer'), /只咔了一下：要用 PWM 才会持续响/);
    assert.equal(await attr(page, 'sim-buzzer-module', 'data-click'), '1');
    await take(page, `${shots}-lesson10-click`);
    console.log('  第 10 课：按钮按下读 0 / 抢答器亮灯 + 无源蜂鸣器（PWM）/ 声音默认静音，开关打开才出声，停响即静音；value(1) 只咔一下并提示要用 PWM OK');
  }

  async function lesson13(page, shots) {
    await openLesson(page, 13);
    await page.getByTestId('sim-light').fill('90');
    await run(page);
    await waitFor('第 4 页代码运行', async () => (await statusOf(page)) === 'running');
    await waitFor('串口输出亮度', async () => /亮度： \d+/.test(await serialText(page)));
    await waitFor('代码点亮了 LED', async () => (await brightness(page)) === 1);
    const reading = async () => Number((/亮度： (\d+)/.exec((await serialText(page)).split('\n').filter((line) => /亮度/.test(line)).pop() || '') || [])[1]);
    await waitFor('亮处读数很大', async () => (await reading()) > 3000, 6000);
    await page.getByTestId('sim-light').fill('10');
    await waitFor('拖暗后读数变小', async () => (await reading()) < 600, 6000);
    await take(page, `${shots}-lesson13`);
    await stop(page);
    // 第 5 页：DHT11 + OLED
    await gotoPage(page, 5);
    await run(page);
    await oledIs(page, 'fb.fill(0)\nfb.text("Temp: 26C", 0, 0, 1)', 'OLED 显示 Temp: 26C', 8000);
    await page.getByTestId('sim-temp').fill('31');
    await oledIs(page, 'fb.fill(0)\nfb.text("Temp: 31C", 0, 0, 1)', '拖温度后 OLED 显示 Temp: 31C', 8000);
    await stop(page);
    console.log('  第 13 课：光敏读数跟滑块、LED 点亮 / DHT11 温度显示在 OLED 上 OK');
  }

  async function lesson14(page, shots) {
    await openLesson(page, 14);
    // 第 3 页：天黑亮灯（阈值 1000）
    await page.getByTestId('sim-light').fill('90');
    await run(page);
    await waitFor('第 3 页运行', async () => (await statusOf(page)) === 'running');
    await waitFor('天亮灯灭', async () => (await brightness(page)) === 0, 5000);
    await page.getByTestId('sim-light').fill('5');
    await waitFor('天黑灯亮', async () => (await brightness(page)) === 1, 5000);
    await stop(page);
    // 第 4 页：温度超过 30 报警：OLED 显示 ALARM!，蜂鸣器响
    await gotoPage(page, 4);
    await page.getByTestId('sim-temp').fill('22');
    await run(page);
    await oledIs(page, 'fb.fill(0)\nfb.text("Temp: 22C", 0, 0, 1)', '22 度：只有温度', 8000);
    assert.equal(await buzzerOn(page), false);
    await page.getByTestId('sim-temp').fill('36');
    await oledIs(page, 'fb.fill(0)\nfb.text("Temp: 36C", 0, 0, 1)\nfb.text("ALARM!", 0, 20, 1)', '36 度：OLED 出现 ALARM!', 8000);
    await waitFor('温度报警时蜂鸣器响', () => buzzerOn(page), 3000);
    assert.equal((await audio(page)).contexts, 0, '默认静音');
    await take(page, `${shots}-lesson14`);
    await stop(page);
    console.log('  第 14 课：天黑亮灯 / 温度超 30 度 OLED 出现 ALARM! 且蜂鸣器响（默认静音）OK');
  }

  // 手机 390：控件和被控制的画面能在一屏内看到（滚到画面顶部，控件底边不超出视口）。
  async function oneScreen(page, label, controlsSelector) {
    await page.evaluate(() => document.querySelector('.sim-scene').scrollIntoView({ block: 'start' }));
    await sleep(150);
    const viewport = page.viewportSize();
    const overflow = await page.evaluate(() => document.scrollingElement.scrollWidth - document.scrollingElement.clientWidth);
    assert.ok(overflow <= 1, `${label}：手机页面不应横向溢出，实际 ${overflow}px`);
    const bottom = await page.locator(controlsSelector).last().evaluate((element) => element.getBoundingClientRect().bottom);
    const top = await page.locator('.sim-scene').evaluate((element) => element.getBoundingClientRect().top);
    assert.ok(bottom - top <= viewport.height - 8, `${label}：画面 + 控件应在一屏内（占 ${Math.round(bottom - top)}px，屏高 ${viewport.height}）`);
    assert.ok(bottom <= viewport.height, `${label}：控件底边 ${Math.round(bottom)} 应在视口内`);
  }

  return { lesson2, lesson4, lesson5, lesson6, lesson7, lesson9, lesson10, lesson13, lesson14, oneScreen, gotoPage };
}
