const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');

const root = path.resolve(__dirname, '..');
const distDir = path.join(root, 'dist');
const manifestPath = path.join(distDir, '.vite', 'manifest.json');

if (!fs.existsSync(manifestPath)) {
  throw new Error('Missing dist/.vite/manifest.json. Run npm run build first.');
}

const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const failures = [];

const metricCache = new Map();
const getMetrics = relativePath => {
  if (metricCache.has(relativePath)) return metricCache.get(relativePath);
  const filePath = path.join(distDir, relativePath);
  const content = fs.readFileSync(filePath);
  const metrics = { raw: content.byteLength, gzip: zlib.gzipSync(content, { level: 9 }).byteLength };
  metricCache.set(relativePath, metrics);
  return metrics;
};

const collectStaticAssets = (manifestKey, collected = new Set(), visited = new Set()) => {
  if (!manifestKey || visited.has(manifestKey)) return collected;
  visited.add(manifestKey);
  const chunk = manifest[manifestKey];
  if (!chunk) throw new Error(`Manifest entry not found: ${manifestKey}`);
  if (chunk.file) collected.add(chunk.file);
  for (const css of chunk.css || []) collected.add(css);
  for (const importedKey of chunk.imports || []) collectStaticAssets(importedKey, collected, visited);
  return collected;
};

const difference = (set, excluded) => new Set([...set].filter(item => !excluded.has(item)));
const totalMetrics = assets => [...assets].reduce((total, asset) => {
  const metrics = getMetrics(asset);
  total.raw += metrics.raw;
  total.gzip += metrics.gzip;
  return total;
}, { raw: 0, gzip: 0 });
const kb = bytes => `${(bytes / 1024).toFixed(1)}KB`;

const assertBudget = (label, assets, limits) => {
  const metrics = totalMetrics(assets);
  console.log(`${label}: ${kb(metrics.raw)} raw / ${kb(metrics.gzip)} gzip`);
  if (metrics.raw > limits.raw) failures.push(`${label} raw ${kb(metrics.raw)} > ${kb(limits.raw)}`);
  if (metrics.gzip > limits.gzip) failures.push(`${label} gzip ${kb(metrics.gzip)} > ${kb(limits.gzip)}`);
};

const findKey = (predicate, label) => {
  const entry = Object.entries(manifest).find(([key, value]) => predicate(value, key));
  if (!entry) throw new Error(`Required bundle entry is missing from the Vite manifest: ${label}`);
  return entry[0];
};

const entryKey = findKey((value, key) => value.isEntry && key === 'index.html', 'entry');
const mathKey = findKey(value => value.src === 'src/components/MathMarkdownContent.jsx', 'MathMarkdownContent');
const museumKey = findKey(value => value.src === 'src/pages/ComputingMuseum.jsx', 'ComputingMuseum');
const luoguKey = findKey(value => value.src === 'src/data/gesp/luoguCodingByLevel.js', 'luoguCodingByLevel');
const homeKey = findKey(value => value.src === 'src/Home.jsx', 'Home');

const entryAssets = collectStaticAssets(entryKey);
const mathAssets = collectStaticAssets(mathKey);
const manifestJsAssets = new Set(
  Object.values(manifest)
    .map(value => value.file)
    .filter(file => file && file.endsWith('.js'))
);

// 预算要拦的是「意外把一整块东西拉上首屏」这类回归——比如把 96 节课的课程流
// 元数据从 routeMeta 引进来，一次就让 gzip 从 115KB 冲到 149KB。余量卡到 0.3%
// 则相反：任何一次正常改动都会红，唯一的修法永远是抬高数字，防线就名存实亡。
// 这里按当前值留约 7% 余量，既能挡住上面那种量级的回归，又不会天天误报。
// 首屏三块：vendor-react ~73KB gzip（不可再拆）、全局 CSS ~32KB、入口 ~11KB。
assertBudget('Initial app graph', entryAssets, { raw: 570 * 1024, gzip: 124 * 1024 });

// Home 是 lazy() 分块，不在入口静态图里，上面那条量不到它。首页真正首屏要下载的是
// 「入口 + Home 分块及其静态依赖」：此前 ContinueLearning 为取卷名静态引入了
// data/gesp/index，把整份注册表（每卷内联 verification JSON）和全部勘误一起拖进来，
// 首页增量约 317KB raw / 66KB gzip（整图 852KB / 189KB），其中注册表分块独占 205KB。
// 改用 _paperTitles 后整图约 656KB / 162KB；同上按约 7% 留余量。
const homeAssets = collectStaticAssets(homeKey);
assertBudget('Home route graph (entry + Home static deps)', new Set([...entryAssets, ...homeAssets]), { raw: 700 * 1024, gzip: 174 * 1024 });

const scienceExitCheckKey = findKey(value => value.src === 'src/components/science/ExitCheck.jsx', 'science exit check');
const scienceExitCheckAsset = manifest[scienceExitCheckKey].file;
if (entryAssets.has(scienceExitCheckAsset) || homeAssets.has(scienceExitCheckAsset)) {
  failures.push(`Science exit questions leaked into the first-paint graph: ${scienceExitCheckAsset}`);
}

// The markdown/katex families must stay off the first-paint path and must not
// grow unbounded. Measuring the shipped bytes directly (rather than the size of
// one specific shared chunk) keeps this budget meaningful even when Rollup
// regroups chunks — the earlier version asserted on a `MarkdownRenderer` shared
// chunk that silently stopped existing when imports shifted.
const MARKDOWN_RUNTIME_SIGNATURES = ['react-markdown', 'micromark', 'remark-gfm', 'remarkGfm'];
const containsMarkdownRuntime = relativePath => {
  const text = fs.readFileSync(path.join(distDir, relativePath), 'utf8');
  return MARKDOWN_RUNTIME_SIGNATURES.some(signature => text.includes(signature));
};

const firstPaintMarkdown = [...entryAssets].filter(asset => asset.endsWith('.js') && containsMarkdownRuntime(asset));
if (firstPaintMarkdown.length > 0) {
  failures.push(`Markdown runtime leaked onto the first-paint path: ${firstPaintMarkdown.join(', ')}`);
}

const markdownAssets = new Set(
  [...manifestJsAssets]
    .filter(containsMarkdownRuntime)
);
assertBudget('Markdown runtime (all lazy chunks)', markdownAssets, { raw: 470 * 1024, gzip: 140 * 1024 });
// 同样的理由：gzip 余量此前只有 1%。
assertBudget('On-demand math incremental graph', difference(mathAssets, entryAssets), { raw: 500 * 1024, gzip: 149 * 1024 });
assertBudget('Museum route chunk', new Set([manifest[museumKey].file]), { raw: 135 * 1024, gzip: 36 * 1024 });
assertBudget('Luogu question data chunk', new Set([manifest[luoguKey].file]), { raw: 190 * 1024, gzip: 52 * 1024 });

// ESP32 浏览器仿真器：界面分块、MicroPython 加载器（Worker）、wasm 三块都只能在学生点开
// 「仿真试一试」/「启动仿真」时才下载，既不进入口静态图，也不能被首页预加载。
// Worker 分块不在 Vite manifest 里，按文件名在 dist/assets 里找。
const simUiKey = findKey(value => value.src === 'src/components/sim/Esp32Sim.jsx', 'Esp32Sim');
const simLoaderKey = findKey(value => value.src === 'src/components/sim/Esp32SimLoader.jsx', 'Esp32SimLoader');
const findAsset = (pattern, label) => {
  const name = fs.readdirSync(path.join(distDir, 'assets')).find(file => pattern.test(file));
  if (!name) throw new Error(`Required simulator asset is missing from dist/assets: ${label}`);
  return `assets/${name}`;
};
const simWorkerAsset = findAsset(/^simWorker-.+\.js$/, 'simWorker');
const simWasmAsset = findAsset(/^micropython-.+\.wasm$/, 'micropython wasm');
const simUiAssets = difference(new Set([...collectStaticAssets(simUiKey), ...collectStaticAssets(simLoaderKey)]), entryAssets);
for (const asset of [...simUiAssets, simWorkerAsset, simWasmAsset]) {
  if (entryAssets.has(asset) || homeAssets.has(asset)) failures.push(`Simulator asset leaked into the first-paint graph: ${asset}`);
}
const indexHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
if (/simWorker|micropython|Esp32Sim/.test(indexHtml)) failures.push('dist/index.html references simulator assets (preload leak)');
// 界面分块（只在点开「仿真试一试」时才下载）：第 4~14 课加了 OLED / DHT11 / 灯带 / 蜂鸣器 / 按钮的画面和控件，
// 并且把 12 节课的课件代码页（默认代码 + 可载入的页）内联进来，所以从 60KB / 25KB 放宽到 100KB / 36KB。
// 蜂鸣器改成无源（PWM）后，第 6 课补了 LED 模块接线、画面多了“只咔一下”的提示，raw 放宽到 104KB、gzip 放宽到 37KB（按需加载，不影响首屏）。
assertBudget('ESP32 simulator UI chunk (lazy)', simUiAssets, { raw: 104 * 1024, gzip: 37 * 1024 });
assertBudget('ESP32 simulator worker (MicroPython loader)', new Set([simWorkerAsset]), { raw: 110 * 1024, gzip: 38 * 1024 });
assertBudget('ESP32 simulator wasm (MicroPython)', new Set([simWasmAsset]), { raw: 470 * 1024, gzip: 210 * 1024 });

const globalCss = new Set([...entryAssets].filter(asset => asset.endsWith('.css')));
if (!globalCss.size) throw new Error('The initial app graph has no CSS asset.');
assertBudget('Global CSS', globalCss, { raw: 290 * 1024, gzip: 35 * 1024 });

const mathFile = manifest[mathKey].file;
for (const relativePath of manifestJsAssets) {
  const limit = relativePath === mathFile ? 285 * 1024 : 235 * 1024;
  const { raw } = getMetrics(relativePath);
  if (raw > limit) failures.push(`${relativePath} raw ${kb(raw)} > ${kb(limit)}`);
}

if (failures.length > 0) {
  throw new Error(`Bundle budgets exceeded:\n- ${failures.join('\n- ')}`);
}

console.log('Bundle budgets passed.');
