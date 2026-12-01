// 第 1 / 3 / 8 课（Pin / ADC / PWM）、报错提示、手机布局、“没有仿真的课不显示入口”。
import assert from 'node:assert/strict';

export function basicChecks(kit) {
  const { openLesson, run, stop, waitFor, brightness, statusOf, serialText, shot, noWorkers, atMostOneWorker, workerCount, frames, hold, release, sleep } = kit;

  async function lesson1(page, label, shots) {
    await openLesson(page, 1);
    assert.equal(workerCount(page), 0, '没点「启动仿真」之前不应创建 Worker（wasm 不加载）');
    assert.equal(await brightness(page), 0, '运行前 LED 灭');
    await shot(page, `${shots}-lesson1-before`);
    await run(page);
    await waitFor('第 1 课 LED 亮', async () => (await brightness(page)) === 1);
    await waitFor('第 1 课程序结束', async () => (await statusOf(page)) === 'finished');
    await noWorkers(page, '程序结束后 Worker 应已释放');
    await shot(page, `${shots}-lesson1`);

    // 闪烁示例：灭 → 亮 → 灭交替出现
    await page.getByRole('button', { name: /闪烁/ }).click();
    await run(page);
    const seen = new Set();
    await waitFor('闪烁示例亮灭交替', async () => { seen.add(await brightness(page)); return seen.has(0) && seen.has(1); }, 6000);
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
    await waitFor('第 3 课运行中', async () => (await statusOf(page)) === 'running');
    assert.equal(await brightness(page), 0, '没按 BOOT 时 LED 灭（读到 1）');
    // 运行 while True 忙等循环时页面仍可点击、仍在出帧
    assert.ok((await frames(page)) >= 15, '死循环运行时主线程应保持流畅出帧');
    const box = await boot.boundingBox();
    assert.ok(box.height >= 44, `BOOT 按钮触控高度应 ≥ 44px，实际 ${box.height}`);
    await hold(page, boot, touchMode);
    await waitFor('按住 BOOT 后 LED 亮', async () => (await brightness(page)) === 1, 3000);
    assert.match(await page.getByTestId('sim-read-boot').innerText(), /按下/);
    assert.equal(await page.getByTestId('sim-boot-key').getAttribute('data-pressed'), '1', '板上的 BOOT 键画面应同步按下');
    await shot(page, `${shots}-lesson3-pressed`);
    await release(page, boot, touchMode);
    await waitFor('松开后 LED 灭', async () => (await brightness(page)) === 0, 3000);
    await shot(page, `${shots}-lesson3`);
    // 板子上画的 BOOT 键也能按（鼠标）
    if (!touchMode) {
      const key = page.getByTestId('sim-boot-key').locator('rect').first();
      const keyBox = await key.boundingBox();
      await page.mouse.move(keyBox.x + keyBox.width / 2, keyBox.y + keyBox.height / 2);
      await page.mouse.down();
      await waitFor('点板上的 BOOT 键 LED 亮', async () => (await brightness(page)) === 1, 3000);
      await page.mouse.up();
      await waitFor('松开板上的 BOOT 键 LED 灭', async () => (await brightness(page)) === 0, 3000);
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
    await waitFor('第 8 课运行中', async () => (await statusOf(page)) === 'running');
    await waitFor('串口有 light: 输出', async () => /light: \d+/.test(await serialText(page)));
    await waitFor('亮处灯很暗', async () => (await brightness(page, 'sim-led-module')) < 0.2);
    await shot(page, `${shots}-lesson8-bright`);
    const bright = await brightness(page, 'sim-led-module');
    // 拖暗：下一次读取就能读到
    await slider.fill('5');
    await waitFor('暗处灯很亮', async () => (await brightness(page, 'sim-led-module')) > 0.8, 3000);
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
    await waitFor('重新运行后仍能工作', async () => (await statusOf(page)) === 'running');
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
    await code.fill('from machine import SPI\n');
    await run(page);
    assert.match(await page.getByTestId('sim-error').innerText(), /仿真器暂不支持 machine\.SPI（第 1 行）/);
    await code.fill('import network\n');
    await run(page);
    assert.match(await page.getByTestId('sim-error').innerText(), /仿真器暂不支持 network（第 1 行）/);
    await code.fill('import urequests\nx = 1\n');
    await run(page);
    assert.match(await page.getByTestId('sim-error').innerText(), /仿真器暂不支持 urequests（第 1 行）/);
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

  return { lesson1, lesson3, lesson8, errors, mobileLayout };
}
