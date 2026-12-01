import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import {
    appendReadView, normalizeStoredMode, readFrameHeight, readStoredViewMode, resolveViewMode,
    storeViewMode, supportsReadMode, READ_HEIGHT_MESSAGE, VIEW_MODE_STORAGE_KEY,
} from '../../src/utils/innovationReadMode.js';
import { scienceCourses } from '../../src/data/innovationCourseCatalog.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const assets = path.join(root, 'public/courseware/innovation/assets');

// read-mode.js 是浏览器端 UMD 脚本（包是 type:module），用 vm 在 CommonJS 环境里加载它的纯函数。
const loadReadMode = () => {
    const sandbox = { module: { exports: {} } };
    vm.runInNewContext(fs.readFileSync(path.join(assets, 'read-mode.js'), 'utf8'), sandbox);
    return sandbox.module.exports;
};

test('appendReadView adds view=read before any hash and respects existing query', () => {
    assert.equal(appendReadView('/c/a.html'), '/c/a.html?view=read');
    assert.equal(appendReadView('/c/a.html?x=1'), '/c/a.html?x=1&view=read');
    assert.equal(appendReadView('/c/a.html#/3'), '/c/a.html?view=read#/3');
});

test('resolveViewMode: phones default to read, desktop always slides, explicit slides choice sticks', () => {
    assert.equal(resolveViewMode(null, true), 'read');
    assert.equal(resolveViewMode('read', true), 'read');
    assert.equal(resolveViewMode('slides', true), 'slides');
    assert.equal(resolveViewMode('read', false), 'slides');
    assert.equal(resolveViewMode(null, false), 'slides');
});

test('stored view mode is validated and survives broken storage', () => {
    const memory = new Map();
    const storage = { getItem: (k) => memory.get(k) ?? null, setItem: (k, v) => memory.set(k, v) };
    assert.equal(readStoredViewMode(storage), null);
    assert.equal(storeViewMode('slides', storage), true);
    assert.equal(memory.get(VIEW_MODE_STORAGE_KEY), 'slides');
    assert.equal(readStoredViewMode(storage), 'slides');
    memory.set(VIEW_MODE_STORAGE_KEY, 'garbage');
    assert.equal(readStoredViewMode(storage), null);
    assert.equal(normalizeStoredMode('read'), 'read');
    const broken = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } };
    assert.equal(readStoredViewMode(broken), null);
    assert.equal(storeViewMode('read', broken), false);
});

test('only the shared innovation runtime directory supports read mode', () => {
    assert.equal(supportsReadMode(scienceCourses.advanced), true);
    assert.equal(supportsReadMode(scienceCourses.contest), true);
    assert.equal(supportsReadMode(scienceCourses.arduino), false);
    assert.equal(supportsReadMode(scienceCourses.foundation), false);
    assert.equal(supportsReadMode(undefined), false);
});

test('readFrameHeight only trusts height messages from the iframe at our origin', () => {
    const frame = {};
    const msg = (over = {}) => ({ source: frame, origin: 'https://a.test', data: { type: READ_HEIGHT_MESSAGE, height: 1234.2 }, ...over });
    assert.equal(readFrameHeight(msg(), frame, 'https://a.test'), 1235);
    assert.equal(readFrameHeight(msg({ source: {} }), frame, 'https://a.test'), null);
    assert.equal(readFrameHeight(msg({ origin: 'https://evil.test' }), frame, 'https://a.test'), null);
    assert.equal(readFrameHeight(msg({ data: { type: 'other', height: 500 } }), frame, 'https://a.test'), null);
    assert.equal(readFrameHeight(msg({ data: { type: READ_HEIGHT_MESSAGE, height: 'NaN' } }), frame, 'https://a.test'), null);
    assert.equal(readFrameHeight(msg({ data: { type: READ_HEIGHT_MESSAGE, height: 0 } }), frame, 'https://a.test'), null);
    assert.equal(readFrameHeight(msg({ data: { type: READ_HEIGHT_MESSAGE, height: 1e9 } }), frame, 'https://a.test'), 200000);
    assert.equal(readFrameHeight(null, frame, 'https://a.test'), null);
});

test('deck-side helpers: isReadView, chunk, slideTitle, tableColumnCount', () => {
    const rm = loadReadMode();
    assert.equal(rm.isReadView('?view=read'), true);
    assert.equal(rm.isReadView('?a=1&view=read'), true);
    assert.equal(rm.isReadView('?view=readonly'), false);
    assert.equal(rm.isReadView('?view=read&preview=2'), false);
    assert.equal(rm.isReadView(''), false);
    assert.deepEqual(JSON.parse(JSON.stringify(rm.chunk([1, 2, 3, 4, 5, 6, 7], 3))), [[1, 2, 3], [4, 5, 6], [7]]);
    assert.deepEqual(JSON.parse(JSON.stringify(rm.chunk([1, 2], 0))), [[1, 2]]);
    assert.equal(rm.chunk([], 3).length, 0);
    assert.equal(rm.slideTitle(' 悬念导入 ', 'x', 1), '悬念导入');
    assert.equal(rm.slideTitle('', ' 标题 ', 1), '标题');
    assert.equal(rm.slideTitle(null, null, 4), '第 5 页');
    assert.equal(rm.tableColumnCount('0.8fr 1.1fr 1.9fr', 2), 3);
    assert.equal(rm.tableColumnCount('', 4), 4);
    assert.equal(rm.tableColumnCount('', 0), 0);
    assert.equal(rm.HEIGHT_MESSAGE, READ_HEIGHT_MESSAGE);
});

test('runtime.js delegates ?view=read to the files that exist next to it', () => {
    const runtime = fs.readFileSync(path.join(assets, 'runtime.js'), 'utf8');
    assert.match(runtime, /read-mode\.css/);
    assert.match(runtime, /read-mode\.js/);
    assert.ok(fs.existsSync(path.join(assets, 'read-mode.css')));
    assert.ok(fs.existsSync(path.join(assets, 'read-mode.js')));
});
