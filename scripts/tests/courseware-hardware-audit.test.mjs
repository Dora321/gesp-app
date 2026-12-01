import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  applyAllowlist,
  auditHtml,
  classifyHardwareHit,
} from '../lib/courseware-hardware-audit.mjs';

const root = fileURLToPath(new URL('../..', import.meta.url));

test('student LED-leg wiring is class A', () => {
  const judged = classifyHardwareHit({
    patternId: 'led-legs',
    excerpt: 'LED 长脚接 GPIO2、短脚经 220Ω 电阻接 GND',
    file: 'public/courseware/innovation/第08课_光感小夜灯.html',
    handsOn: true,
  });
  assert.equal(judged.klass, 'A');
  assert.match(judged.suggestion, /PH2\.0/);
});

test('foundation breadboard lesson stays class B', () => {
  const judged = classifyHardwareHit({
    patternId: 'breadboard',
    excerpt: '把第 1 课那个电路，从鳄鱼夹搬到面包板上',
    file: 'public/courseware/innovation-foundation/第04课_面包板探险/index.html',
    handsOn: true,
  });
  assert.equal(judged.klass, 'B');
});

test('a resistor already soldered on the module stays class B', () => {
  const judged = classifyHardwareHit({
    patternId: 'series-resistor',
    excerpt: '灯要串的电阻，厂家已经焊在板子上了，我们直接接线就行',
    file: 'public/courseware/arduino/第03课_交通灯.html',
    handsOn: true,
  });
  assert.equal(judged.klass, 'B');
});

test('ESP32 cable tidy-up that still says dupont is class A', () => {
  const judged = classifyHardwareHit({
    patternId: 'dupont',
    excerpt: '把那几根乱七八糟的杜邦线捋顺',
    file: 'public/courseware/innovation/第24课_联调与上线下.html',
    handsOn: true,
  });
  assert.equal(judged.klass, 'A');
  assert.match(judged.suggestion, /PH2\.0/);
});

test('dupont leads seated on module pins stay class B', () => {
  const judged = classifyHardwareHit({
    patternId: 'dupont',
    excerpt: '母对母杜邦线，两头都是孔，一头套在模块的针上',
    file: 'public/courseware/arduino/第03课_交通灯.html',
    handsOn: true,
  });
  assert.equal(judged.klass, 'B');
});

test('LED strip wire colors stay class C', () => {
  const judged = classifyHardwareHit({
    patternId: 'strip-color',
    excerpt: 'DIN 那一头接 GPIO5，红线接 5V，黑线接 GND',
    file: 'public/courseware/innovation/第09课_彩虹灯带.html',
    handsOn: true,
  });
  assert.equal(judged.klass, 'C');
});

test('a 4-pin light module mapped onto S/V/G stays class B', () => {
  const judged = classifyHardwareHit({
    patternId: 'gvs-mismatch',
    excerpt: '光敏模块有 4 根针：AO。那就用杜邦线：AO 插 A1 的 S，VCC 插 V',
    file: 'public/courseware/arduino/第11课_自动小夜灯.html',
    handsOn: true,
  });
  assert.equal(judged.klass, 'B');
});

test('allowlist turns an A hit into a documented B exception', () => {
  const hit = {
    file: 'public/courseware/arduino/第03课_交通灯.html',
    patternId: 'series-resistor',
    excerpt: '灯要串的电阻，厂家已经焊在板子上了',
    klass: 'A',
    suggestion: '删掉',
  };
  const next = applyAllowlist(hit, [{
    file: hit.file,
    patternId: 'series-resistor',
    excerptIncludes: '焊',
    reason: '模块上已经焊好，这是原理说明。',
  }]);
  assert.equal(next.klass, 'B');
  assert.match(next.suggestion, /模块上已经焊好/);
});

test('slide text outside code blocks is classified, and pre is ignored', () => {
  const html = `<section class="slide" data-title="接线">
    <p>先拔 USB。LED 长脚接 GPIO2。</p>
    <pre>tone(330); // 不要把这段当接线</pre>
    <div class="notes"><p>接线前：短脚经 220Ω 电阻接 GND。</p></div>
  </section>`;
  const hits = auditHtml(html, 'public/courseware/innovation/demo.html');
  assert.ok(hits.some((hit) => hit.klass === 'A' && hit.patternId === 'led-legs' && hit.zone === 'body'));
  assert.ok(hits.some((hit) => hit.klass === 'A' && hit.patternId === 'series-resistor' && hit.zone === 'notes'));
  assert.ok(!hits.some((hit) => hit.excerpt.includes('tone')));
});

test('the published decks have no remaining A-class wiring instructions', () => {
  const output = execFileSync(process.execPath, ['scripts/audit-courseware-hardware.mjs'], {
    cwd: root,
    encoding: 'utf8',
  });
  assert.match(output, /A 0,/);
});
