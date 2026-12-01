const assert = require('node:assert/strict');
const { readFile } = require('node:fs/promises');
const { chromium } = require('playwright');
const { default: AxeBuilder } = require('@axe-core/playwright');
const base = (process.env.EXPERIENCE_BASE_URL || 'http://127.0.0.1:5173').replace(/\/+$/, '');

const routePath = path => new URL(base + path).pathname;
const scienceEmpty = '还没有科创课程记录。进入一节课学习后，再回这里查看。';

async function assertRecordLink(scope, name, path) {
  const link = scope.getByRole('link', { name, exact: true });
  await link.waitFor();
  assert.equal(await link.getAttribute('href'), routePath(path));
  return link;
}

async function assertEmptyPortal(page) {
  const cpp = page.getByRole('region', { name: 'C++ 互动课', exact: true });
  const python = page.getByRole('region', { name: 'Python 课程', exact: true });
  const science = page.getByRole('region', { name: '科创课程 · 已浏览 0 课', exact: true });
  await science.getByText(scienceEmpty, { exact: true }).waitFor();
  assert.equal(await cpp.getByText('已浏览 0 / 16 · 已掌握 0 / 16', { exact: true }).count(), 8);
  for (const [index, name] of Array.from('一二三四五六七八').entries()) {
    await assertRecordLink(cpp, `查看${name}级课程`, `/level${index + 1}`);
  }
  await assertRecordLink(python, '开始基础课', '/python/f1');
  await assertRecordLink(python, '开始项目课', '/python/a1');
  await assertRecordLink(science, '选择一节科创课', '/hardware');
  await assertRecordLink(page, '获取项目记录单', '/ekart/toolbox');
  assert.equal(await page.locator('.mw-lab-records li').count(), 0);
}

async function assertSavedPortal(page) {
  const cpp = page.getByRole('region', { name: 'C++ 互动课', exact: true });
  const python = page.getByRole('region', { name: 'Python 课程', exact: true });
  const science = page.getByRole('region', { name: '科创课程 · 已浏览 1 课', exact: true });
  const cppLesson = await assertRecordLink(cpp, '第 4 课：数据类型与类型转换', '/lesson/1/4');
  const pythonLesson = await assertRecordLink(python, 'F3：列表与字典', '/python/f3');
  const pythonProject = await assertRecordLink(python, 'A1：算法思维入门', '/python/a1');
  const scienceLesson = await assertRecordLink(science, '看懂Blink', '/hardware/arduino/1');
  for (const [link, status] of [[cppLesson, '已掌握'], [pythonLesson, '学习中'], [pythonProject, '已掌握'], [scienceLesson, '已过关']]) {
    await link.locator('..').getByText(new RegExp(`^${status} · `)).waitFor();
  }
  await cpp.getByText('已浏览 1 / 16 · 已掌握 1 / 16', { exact: true }).waitFor();
  await python.getByText('已浏览 1 / 8 · 已掌握 0 / 8', { exact: true }).waitFor();
  await python.getByText('已浏览 1 / 9 · 已掌握 1 / 9', { exact: true }).waitFor();
  const overflow = await page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - document.documentElement.clientWidth);
  assert.ok(overflow <= 2, `Learning records overflow by ${overflow}px`);
}

async function openLessonSection(page, name) {
  await page.getByRole('button', { name: '打开课程目录', exact: true }).click();
  await page.locator('aside').getByRole('button', { name }).click();
}

async function completeMastery(page, storageKey) {
  const items = page.getByLabel('离开前过关检查').locator('button[aria-pressed]');
  await items.first().waitFor();
  for (const item of await items.all()) await item.click();
  await page.waitForFunction(key => JSON.parse(localStorage.getItem('gesp_learning_data') || '{}').lessons?.[key]?.status === 'mastered', storageKey);
}

(async () => {
  let browser;
  try { browser = await chromium.launch({ headless: true }); }
  catch { browser = await chromium.launch({ channel: 'chrome', headless: true }); }
  const errors = [];
  try {
    for (const width of [320, 1440]) {
      const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
      const page = await context.newPage();
      page.on('pageerror', error => errors.push(error.message));
      for (const route of ['/ekart/roadmap', '/ekart/toolbox', '/ekart/gallery', '/ekart/parent-portal']) {
        await page.goto(base + route);
        await page.locator('.mw-lab-page h1').waitFor();
        const text = await page.locator('main').innerText();
        assert.ok(!/陈小明|98%|850|62 KM|MISSION COMPLETE|SERVERS: ONLINE/.test(text), route + ' still has fake data');
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2), route + ' overflows');
        if (route === '/ekart/parent-portal') await assertEmptyPortal(page);
        const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
        assert.deepEqual(results.violations.filter(v => ['serious', 'critical'].includes(v.impact)).map(v => ({ id: v.id, nodes: v.nodes.map(n => ({ target: n.target, detail: n.failureSummary })) })), [], route + ' accessibility');
      }
      await page.goto(base + '/ekart/toolbox');
      for (const [title, filename, excerpt] of [
        ['项目记录单', 'project-notebook.md', '测试记录'],
        ['作品整理清单', 'portfolio-checklist.md', '要解决的问题与设计草图'],
      ]) {
        const summary = page.getByText(`预览${title}`, { exact: true });
        await summary.focus();
        await summary.press('Enter');
        const preview = page.getByRole('region', { name: `${title}正文`, exact: true });
        await preview.getByText(excerpt, { exact: true }).waitFor();
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2), `${title} preview overflows`);
        await summary.press('Enter');
        await preview.waitFor({ state: 'hidden' });

        const downloadPromise = page.waitForEvent('download');
        await page.getByRole('link', { name: `下载${title}`, exact: true }).click();
        const download = await downloadPromise;
        assert.equal(download.suggestedFilename(), filename);
        assert.ok((await readFile(await download.path(), 'utf8')).includes(excerpt));
      }
      await context.close();
      console.log('E-Kart routes, resource previews and real downloads passed at ' + width + 'px');
    }

    const context = await browser.newContext({ viewport: { width: 320, height: 900 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(() => { sessionStorage.setItem('ai_chat_messages', '{invalid'); localStorage.setItem('ai_selected_persona_id', 'tieba'); });
    const requests = [];
    await require('./classroom-browser-mock.cjs')(page, requests);
    await page.goto(base + '/python/f3');
    await page.getByRole('button', { name: '打开 AI 问答助手', exact: true }).filter({ visible: true }).click();
    await page.getByRole('button', { name: '打开 AI 设置', exact: true }).click();
    assert.equal(await page.getByText('嘴臭贴吧老哥', { exact: true }).count(), 0);
    assert.equal(await page.getByRole('textbox', { name: '对话输入', exact: true }).isVisible(), false);
    await page.getByLabel('课堂口令', { exact: true }).fill('123456');
    await page.getByRole('button', { name: '激活课堂', exact: true }).click();
    await page.getByText(/全班剩余 500 次/).waitFor();
    const panelBounds = await page.getByRole('dialog', { name: 'AI 问答助手', exact: true }).boundingBox();
    const sendBounds = await page.getByRole('button', { name: '发送', exact: true }).boundingBox();
    assert.ok(sendBounds.x >= panelBounds.x && sendBounds.x + sendBounds.width <= panelBounds.x + panelBounds.width, 'send button must fit inside the mobile assistant');
    assert.equal(await page.evaluate(() => localStorage.getItem('deepseek_api_key')), null);
    assert.equal(await page.evaluate(() => sessionStorage.getItem('deepseek_api_key')), null);
    await page.reload();
    await page.getByRole('button', { name: '打开 AI 问答助手', exact: true }).filter({ visible: true }).click();
    const pageContextToggle = page.getByLabel('附带当前页面标题与路径');
    assert.equal(await pageContextToggle.isChecked(), true);
    await page.getByPlaceholder('输入你的问题…（Enter 发送，Shift+Enter 换行）').fill('循环输出为什么少一项？');
    await page.getByPlaceholder('输入你的问题…（Enter 发送，Shift+Enter 换行）').press('Enter');
    await page.getByText('先观察循环变量。', { exact: true }).waitFor();
    assert.equal(Object.hasOwn(requests[0], 'context'), false);
    assert.deepEqual(Object.keys(requests[0].pageContext || {}).sort(), ['path', 'title']);
    assert.ok(requests[0].messages.every(message => message.role !== 'system'));
    await pageContextToggle.uncheck();
    await page.getByPlaceholder('输入你的问题…（Enter 发送，Shift+Enter 换行）').fill('再给一个提示');
    await page.getByPlaceholder('输入你的问题…（Enter 发送，Shift+Enter 换行）').press('Enter');
    await page.waitForFunction(() => document.body.innerText.split('先观察循环变量。').length >= 3);
    assert.equal(Object.hasOwn(requests[1], 'context'), false);
    assert.equal(requests[1].pageContext, undefined);
    await page.getByRole('button', { name: '打开 AI 设置', exact: true }).click();
    assert.equal(await page.evaluate(() => sessionStorage.getItem('deepseek_api_key')), null);
    assert.equal(await page.evaluate(() => localStorage.getItem('deepseek_api_key')), null);
    await page.getByRole('button', { name: '退出课堂', exact: true }).click();
    await page.getByText('已退出课堂。', { exact: true }).waitFor();
    assert.equal(await page.evaluate(() => localStorage.getItem('deepseek_api_key')), null);
    await page.getByRole('button', { name: '关闭 AI 问答助手', exact: true }).click();
    console.log('Classroom activation, reload, logout and mocked chat without page context passed.');

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(base + '/lesson/1/4');
    await page.getByText('这段程序输出什么？', { exact: true }).locator('..').getByRole('button', { name: /^A\s*80$/ }).click();
    await openLessonSection(page, /^离开前检查$/);
    await completeMastery(page, '/lesson/1/v2/4');
    await page.goto(base + '/lesson/1/4#programming-practice');
    await page.getByRole('region', { name: '本课上机练习', exact: true }).getByRole('checkbox').first().check();
    await page.goto(base + '/python/a1');
    await openLessonSection(page, /项目过关/);
    await page.getByLabel('迁移练习答案或思路').fill('依次使用枚举、贪心和递归，阶乘需要终止条件。');
    await page.getByRole('button', { name: '我推完了，看解答', exact: true }).click();
    await completeMastery(page, '/python/a1');
    await page.goto(base + '/hardware/arduino/1');
    await page.getByRole('button', { name: '完成本课学习（标记已过关）', exact: true }).click();
    await page.getByText('本课已过关', { exact: true }).waitFor();
    await page.goto(base + '/ekart/parent-portal');
    await assertSavedPortal(page);
    const backupPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: '导出', exact: true }).click();
    const backup = JSON.parse(await readFile(await (await backupPromise).path(), 'utf8'));
    assert.equal(backup.data.practice['cpp-1-4'][0], true);
    assert.ok(!JSON.stringify(backup).includes('test-only-not-a-real-key'));
    page.once('dialog', dialog => dialog.accept());
    await page.getByRole('button', { name: '一键重置', exact: true }).click();
    await assertEmptyPortal(page);
    await page.getByLabel('选择学习数据文件').setInputFiles({ name: 'backup.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(backup)) });
    await page.getByRole('button', { name: '合并导入（推荐：保留两边记录）', exact: true }).click();
    await assertSavedPortal(page);
    await page.goto(base + '/lesson/1/4#programming-practice');
    assert.ok(await page.getByRole('region', { name: '本课上机练习', exact: true }).getByRole('checkbox').first().isChecked());
    await page.evaluate(() => {
      const original = Storage.prototype.setItem;
      Storage.prototype.setItem = function(key, value) { if (key === 'gesp_learning_data') throw new DOMException('full', 'QuotaExceededError'); return original.call(this, key, value); };
    });
    await page.getByRole('region', { name: '本课上机练习', exact: true }).getByRole('checkbox').nth(1).click();
    await page.getByRole('alert').filter({ hasText: '学习记录未能保存' }).waitFor();
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('gesp_learning_data')).practice['cpp-1-4'][1]), false);
    await context.close();
    assert.deepEqual(errors, []);
    console.log('Real course records, backup/restore, practice checks and storage-failure notification passed.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
