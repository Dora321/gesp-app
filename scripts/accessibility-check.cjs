const { spawn } = require('child_process');
const path = require('node:path');

const DEFAULT_PORT = 4179;
const baseUrl = (process.env.A11Y_BASE_URL || `http://127.0.0.1:${DEFAULT_PORT}/gesp-app/`).replace(/\/?$/, '/');
const shouldStartServer = !process.env.A11Y_BASE_URL;

const ROUTES = [
  '/',
  '/placement',
  '/question-bank',
  '/question-bank/topics/7',
  '/question-bank/review',
  '/question-bank/2/2026-03-l2',
  '/lesson/1/9',
  // 七级这几课各自带手写的交互实验台，配色是逐课挑的，必须单独查对比度。
  '/lesson/7/2',
  '/lesson/7/4',
  '/lesson/7/6',
  '/lesson/7/7',
  '/lesson/7/8',
  '/lesson/7/9',
  '/lesson/7/10',
  '/lesson/7/12',
  '/lesson/7/14',
  '/lesson/7/15',
  '/lesson/7/16',
  // 八级同样每课自带手写实验台，配色逐课不同，必须逐个查对比度。
  '/lesson/8/1',
  '/lesson/8/3',
  '/lesson/8/7',
  '/lesson/8/9',
  '/lesson/8/11',
  '/lesson/8/12',
  '/lesson/8/14',
  '/lesson/8/15',
  '/python/f2',
  '/museum',
  '/hardware',
  // Check both science catalogs and their embedded classroom presentations.
  '/hardware/esp32-curriculum',
  '/hardware/arduino',
  '/hardware/arduino/1',
  '/hardware/esp32/1',
  '/innovation-foundation',
  '/innovation-foundation/1',
  '/ekart',
];

const VIEWPORTS = [
  { name: 'desktop', width: 1365, height: 900, isMobile: false },
  { name: 'mobile', width: 390, height: 844, isMobile: true },
];

let server;
let browser;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function routeUrl(route) {
  return route === '/' ? baseUrl : `${baseUrl}${route.replace(/^\//, '')}`;
}

async function waitForServer(url, timeoutMs = 30000) {
  const startedAt = Date.now();
  while (Date.now() - startedAt < timeoutMs) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {
      // Preview is still starting.
    }
    await wait(500);
  }
  throw new Error(`Timed out waiting for ${url}`);
}

async function launchBrowser(chromium) {
  try {
    return await chromium.launch({ headless: true });
  } catch (error) {
    if (!error.message?.includes('Executable doesn')) throw error;
    return chromium.launch({
      channel: 'chrome',
      headless: true,
      args: ['--disable-extensions', '--disable-component-extensions-with-background-pages'],
    });
  }
}

async function stopServer() {
  if (!server || server.exitCode !== null) return;

  if (process.platform === 'win32') {
    const killer = spawn('taskkill', ['/pid', String(server.pid), '/t', '/f'], {
      stdio: 'ignore',
      windowsHide: true,
    });
    await new Promise((resolve) => killer.once('close', resolve));
    return;
  }

  try {
    process.kill(-server.pid, 'SIGTERM');
  } catch {
    server.kill('SIGTERM');
  }
}

async function findUndersizedIconButtons(page) {
  return page.evaluate(() => [...document.querySelectorAll('button')]
    .filter((button) => {
      const style = getComputedStyle(button);
      const rect = button.getBoundingClientRect();
      if (style.display === 'none' || style.visibility === 'hidden' || rect.width === 0 || rect.height === 0) return false;

      const visibleText = button.innerText.trim();
      const isIconOnly = visibleText.length <= 1 && Boolean(button.querySelector('svg'));
      return isIconOnly && (rect.width < 44 || rect.height < 44);
    })
    .map((button) => {
      const rect = button.getBoundingClientRect();
      return {
        name: button.getAttribute('aria-label') || button.title || button.innerText.trim() || '(unnamed)',
        size: `${Math.round(rect.width)}x${Math.round(rect.height)}`,
      };
    }));
}

function formatViolation(route, viewport, violation) {
  const nodes = violation.nodes.slice(0, 3).map((node) => {
    const target = node.target.join(' ');
    const detail = node.failureSummary?.replace(/\s+/g, ' ').trim() || node.html;
    return `    - ${target}: ${detail}`;
  });
  return [
    `${route} [${viewport}] ${violation.id} (${violation.impact}): ${violation.help}`,
    ...nodes,
    `    ${violation.helpUrl}`,
  ].join('\n');
}

async function run() {
  if (shouldStartServer) {
    server = spawn(process.execPath, [
      path.join(__dirname, '../node_modules/vite/bin/vite.js'),
      'preview', '--host', '127.0.0.1', '--port', String(DEFAULT_PORT), '--strictPort', '--base', '/gesp-app/'
    ], {
      stdio: ['ignore', 'pipe', 'pipe'],
      shell: false,
      detached: process.platform !== 'win32',
    });
    server.stdout.on('data', (chunk) => process.stdout.write(chunk));
    server.stderr.on('data', (chunk) => process.stderr.write(chunk));
    await waitForServer(baseUrl);
  }

  const [{ chromium }, { default: AxeBuilder }] = await Promise.all([
    import('playwright'),
    import('@axe-core/playwright'),
  ]);
  browser = await launchBrowser(chromium);
  const failures = [];

  for (const viewport of VIEWPORTS) {
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      isMobile: viewport.isMobile,
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();

    for (const route of ROUTES) {
      await page.goto(routeUrl(route), { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(1600);

      if (route === '/question-bank/2/2026-03-l2') {
        await page.getByRole('button', { name: /考试模式/ }).click();
        await page.locator('.question-option').first().waitFor({ state: 'visible', timeout: 10000 });
      }

      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      for (const violation of results.violations.filter(({ impact }) => ['serious', 'critical'].includes(impact))) {
        failures.push(formatViolation(route, viewport.name, violation));
      }

      if (viewport.isMobile) {
        const undersizedButtons = await findUndersizedIconButtons(page);
        for (const button of undersizedButtons) {
          failures.push(`${route} [mobile] icon button "${button.name}" is ${button.size}px; minimum target is 44x44px.`);
        }
      }

      if (route === '/question-bank/2/2026-03-l2') {
        await page.getByRole('button', { name: '现在交卷', exact: true }).click();
        for (const title of ['确认交卷？', '考试结束']) {
          await page.getByRole('dialog', { name: title, exact: true }).waitFor();
          const dialogResults = await new AxeBuilder({ page })
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
            .analyze();
          for (const violation of dialogResults.violations.filter(({ impact }) => ['serious', 'critical'].includes(impact))) {
            failures.push(formatViolation(`${route} ${title}`, viewport.name, violation));
          }
          if (title === '确认交卷？') await page.getByRole('button', { name: '确认交卷', exact: true }).click();
        }
      }

      process.stdout.write(`A11y checked ${route} [${viewport.name}]\n`);
    }

    await context.close();
  }

  if (failures.length) {
    throw new Error(`Accessibility checks failed:\n\n${failures.join('\n\n')}`);
  }

  console.log(`Accessibility checks passed (${ROUTES.length} routes x ${VIEWPORTS.length} viewports).`);
}

run()
  .catch((error) => {
    console.error(error.stack || error.message || error);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (browser) await browser.close();
    await stopServer();
  });
