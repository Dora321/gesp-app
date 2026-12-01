import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import {
  contentHash,
  extractCoursewareBlocks,
  extractFromHtml,
} from '../extract-courseware-code.mjs';

const repoRoot = fileURLToPath(new URL('../../', import.meta.url));

function slide(title, inner, layout = 'lay-codefull') {
  return `<section class="slide ${layout}" data-title="${title}">${inner}</section>`;
}

test('HTML entities in highlighted code are restored', () => {
  const html = slide('A &amp; B', `<pre><span class="k">name</span> = "A &amp; B"
value = 1 &lt; 2
flag = True</pre>`);
  const [block] = extractFromHtml(html, 'innovation/fixture.html');
  assert.equal(block.title, 'A & B');
  assert.equal(block.code, 'name = "A & B"\nvalue = 1 < 2\nflag = True');
  assert.equal(block.language, 'micropython');
});

test('highlight spans are removed, including nested line markers', () => {
  const html = slide('高亮', `<pre class="nums"><span class="k">from</span> machine <span class="k">import</span> Pin
<span class="ln hl"><span class="f">led</span> = Pin(<span class="k">2</span>, Pin.OUT)</span>
<span class="k">while</span> <span class="k">True</span>:
    led.value(1)</pre>`);
  const [block] = extractFromHtml(html, 'innovation/fixture.html');
  assert.equal(block.code, 'from machine import Pin\nled = Pin(2, Pin.OUT)\nwhile True:\n    led.value(1)');
  assert.equal(block.language, 'micropython');
  assert.doesNotMatch(block.code, /<span|class=/);
});

test('short, omitted, prose, and comparison-table code is marked snippet', () => {
  const html = [
    slide('两行', '<pre>led.value(1)\ntime.sleep(1)</pre>'),
    slide('省略', `<pre>from machine import Pin
import time
led = Pin(2, Pin.OUT)
tim = Timer(0)
tim.init(period=1000, callback=...)
time.sleep(1)</pre>`),
    slide('伪代码', `<pre>帮我做个有用的东西。
先想清楚再动手。
不要一上来就写代码。
最后再问 AI。</pre>`),
    slide('对照', `<div class="tr-row"><div class="cd">if temp &gt;= THRESHOLD:</div><div class="pl">到门槛了</div></div>
<div class="td mono"><span>#include &lt;Servo.h&gt;</span></div>`, 'lay-table'),
    slide('节选', `<pre>    if button.value() == 0:
        led.value(1)
    time.sleep(0.01)</pre>`),
    slide('半段', `<pre>void loop() {
  digitalWrite(LED_BUILTIN, HIGH);
  delay(1000);
  digitalWrite(LED_BUILTIN, LOW);
}</pre>`, 'lay-code'),
  ].join('');
  const blocks = extractFromHtml(html, 'innovation/fixture.html');
  assert.equal(blocks.length, 7);
  assert.deepEqual(blocks.map(block => block.language), [
    'snippet',
    'snippet',
    'snippet',
    'snippet',
    'snippet',
    'snippet',
    'snippet',
  ]);
  assert.equal(blocks[3].code, 'if temp >= THRESHOLD:');
  assert.equal(blocks[4].code, '#include <Servo.h>');
  assert.equal(blocks[3].slide, 4);
  assert.equal(blocks[5].source, 'pre');
});

test('comment ellipsis does not hide a complete program, and compiler output is ignored', () => {
  const html = [
    '<section class="slide lay-cover" data-title="封面"></section>',
    slide('完整', `<pre>from machine import Pin
import time
# 串口会刷 4095 4095 ...
while True:
    led.value(1)
    time.sleep(1)</pre>
<div class="notes"><pre>不要把讲稿里的字
当成要编译的代码
真的不要</pre></div>
<pre class="out">SyntaxError: invalid syntax</pre>`),
    slide('草图', `<pre class="nums"><span class="t">void</span> setup() {
  pinMode(LED_BUILTIN, OUTPUT);
}
<span class="t">void</span> loop() {
  digitalWrite(LED_BUILTIN, HIGH);
}</pre>
<pre class="out">error: expected ';' before 'delay'</pre>`, 'lay-codes'),
  ].join('');
  const blocks = extractFromHtml(html, 'arduino/fixture.html');
  assert.equal(blocks.length, 2);
  assert.equal(blocks[0].slide, 2);
  assert.equal(blocks[0].language, 'micropython');
  assert.doesNotMatch(blocks[0].code, /讲稿/);
  assert.equal(blocks[1].language, 'arduino');
  assert.doesNotMatch(blocks[1].code, /expected/);
});

test('fill-in blanks are snippets and the content hash tracks the code', () => {
  const html = slide('填空', `<pre>void setup() {
  pinMode(LED_BUILTIN, OUTPUT);
}
void loop() {
  delay(____);
}</pre>`);
  const [block] = extractFromHtml(html, 'arduino/fixture.html');
  assert.equal(block.language, 'snippet');
  assert.equal(contentHash(block.code), block.sha256);
  assert.notEqual(contentHash(block.code), contentHash(block.code.replace('____', '1000')));
  assert.equal(contentHash('led.value(1)'), contentHash('led.value(1)\n'));
});

test('published decks yield hardware blocks and keep the intentional syntax bug', () => {
  const blocks = extractCoursewareBlocks(repoRoot);
  assert.ok(blocks.every(block => !block.file.includes('3d-course')));
  assert.ok(blocks.every(block => !block.file.includes('electronics-101')));
  const micropython = blocks.filter(block => block.course === 'innovation' && block.language === 'micropython');
  const arduino = blocks.filter(block => block.course === 'arduino' && block.language === 'arduino');
  assert.ok(micropython.length >= 40, `expected dozens of MicroPython blocks, got ${micropython.length}`);
  assert.ok(arduino.length >= 5, `expected complete Arduino sketches, got ${arduino.length}`);
  const bug = blocks.find(block => block.file.endsWith('第05课_AI错了.html') && block.title === 'Bug 1 实战');
  assert.ok(bug, 'Bug 1 slide should still be extracted');
  assert.equal(bug.language, 'micropython');
  assert.equal(bug.slide, 6);
  assert.match(bug.code, /while True/);
  assert.doesNotMatch(bug.code, /while True\s*:/);
});
