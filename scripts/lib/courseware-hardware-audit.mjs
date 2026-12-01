/**
 * Classify courseware sentences that still describe bare-component wiring.
 * School kits are HelloSTEM modules: single-signal parts use G/V/S on a
 * PH2.0 3-pin lead; multi-pin parts follow the silkscreen (VCC/GND/SDA/SCL
 * or VCC/GND/DIO/CLK). A = students are told to wire it the old way.
 */

import fs from 'node:fs';
import path from 'node:path';

export const DECK_ROOTS = [
  'public/courseware/innovation',
  'public/courseware/arduino',
  'public/courseware/innovation-foundation',
];

const SKIP_DIRS = new Set(['3d-course', 'electronics-101', 'assets']);

const HANDS_ON = /接线速查|先拔\s*USB|现在接线|动手之前|接线口诀|接线前|开始接线|接好了/;

const PATTERNS = [
  { id: 'breadboard', re: /面包板/g },
  { id: 'led-legs', re: /长脚|短脚/g },
  { id: 'led-polarity', re: /(?:LED|灯珠|灯).{0,16}(?:正极|负极)|(?:正极|负极).{0,16}(?:长脚|短脚|LED|灯珠)/g },
  { id: 'series-resistor', re: /限流电阻|把电阻接|电阻接在|串[^。]{0,6}电阻|\d+\s*(?:Ω|欧)/g },
  { id: 'dupont', re: /杜邦/g },
  { id: 'strip-color', re: /红线接|黑线接|VCC（\+|GND（[−\-－]）/g },
  {
    id: 'gvs-mismatch',
    re: /各模块\s*VCC|光敏\s*VCC|光敏\s*GND|光敏\s*AO|光敏[^。]{0,40}AO|DHT11\s*数据脚|接错\s*DO|别接\s*DO|(?:LED|按钮|蜂鸣器|光敏|DHT11)\s*(?:→|接(?:到)?)\s*GPIO\s*\d+/g,
  },
];

export function listDeckFiles(rootDir) {
  const files = [];
  for (const relative of DECK_ROOTS) {
    walk(path.join(rootDir, relative), files);
  }
  return files.sort();
}

function walk(dir, out) {
  if (!fs.existsSync(dir)) return;
  for (const name of fs.readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;
    const full = path.join(dir, name);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) walk(full, out);
    else if (name.endsWith('.html')) out.push(full);
  }
}

export function visibleText(html) {
  return decode(html
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<pre[\s\S]*?<\/pre>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' '));
}

function decode(text) {
  return text
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/\s+/g, ' ')
    .trim();
}

function attr(tag, name) {
  const match = tag.match(new RegExp(`\\b${name}="([^"]*)"`, 'i'));
  return match ? match[1] : '';
}

export function splitSlides(html) {
  const slides = [];
  const re = /<section\b([^>]*)>([\s\S]*?)<\/section>/gi;
  let match;
  while ((match = re.exec(html))) {
    const tag = match[1];
    if (!/\bslide\b/.test(attr(tag, 'class'))) continue;
    const title = attr(tag, 'data-title');
    if (!title) continue;
    const inner = match[2];
    const notesMatch = inner.match(/<(?:div|aside)\b[^>]*class="[^"]*\bnotes\b[^"]*"[^>]*>([\s\S]*?)<\/(?:div|aside)>/i);
    const notesHtml = notesMatch ? notesMatch[1] : '';
    const bodyHtml = notesMatch ? inner.replace(notesMatch[0], ' ') : inner;
    slides.push({
      index: slides.length + 1,
      title,
      bodyText: visibleText(bodyHtml),
      notesText: visibleText(notesHtml),
    });
  }
  return slides;
}

function excerptAround(text, start, length) {
  const from = Math.max(0, start - 36);
  const to = Math.min(text.length, start + length + 52);
  return text.slice(from, to).trim();
}

export function findHitsInSlide(slide, file) {
  const hits = [];
  for (const zone of ['body', 'notes']) {
    const text = zone === 'body' ? slide.bodyText : slide.notesText;
    if (!text) continue;
    const handsOn = HANDS_ON.test(text);
    for (const pattern of PATTERNS) {
      const re = new RegExp(pattern.re.source, 'g');
      let found;
      while ((found = re.exec(text))) {
        const excerpt = excerptAround(text, found.index, found[0].length);
        const hit = {
          file,
          slideIndex: slide.index,
          slideTitle: slide.title,
          zone,
          patternId: pattern.id,
          excerpt,
          handsOn,
        };
        const judged = classifyHardwareHit(hit);
        hits.push({ ...hit, ...judged });
      }
    }
  }
  return dedupe(hits);
}

function dedupe(hits) {
  const seen = new Set();
  return hits.filter((hit) => {
    const key = [hit.slideIndex, hit.zone, hit.patternId, hit.excerpt].join('|');
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function classifyHardwareHit(hit) {
  const { patternId, excerpt, file, handsOn } = hit;
  const foundation = file.includes('innovation-foundation');

  if (foundation && ['breadboard', 'led-legs', 'led-polarity', 'series-resistor', 'dupont'].includes(patternId)) {
    return {
      klass: 'B',
      suggestion: '保留。初阶科创课里，面包板、灯珠极性和限流电阻本身就是要学生建立的电路概念。',
    };
  }

  if (patternId === 'breadboard') {
    if (/不用面包板|不使用面包板|别用面包板/.test(excerpt)) {
      return { klass: 'B', suggestion: '保留。这句话是在告诉学生这套课不用面包板。' };
    }
    return handsOn
      ? { klass: 'A', suggestion: '学生动手不要再搭面包板。改成模块：PH2.0 线，单信号模块 S/V/G 对位。' }
      : { klass: 'C', suggestion: '确认是不是在让学生搭面包板。比喻或回顾可以保留。' };
  }

  if (patternId === 'led-legs' || patternId === 'led-polarity') {
    return handsOn
      ? { klass: 'A', suggestion: '改成模块写法：LED 模块 S 接信号脚，V 接 3V3，G 接 GND（PH2.0 3P 线）。不看长脚短脚。' }
      : { klass: 'C', suggestion: '若学生手里已经是 LED 模块，这句极性说明会让他们去找裸灯珠的脚。' };
  }

  if (patternId === 'series-resistor') {
    if (/已经焊|焊在板|焊好|模块里|上拉电阻|不用再串|不必再串|为什么需要|是什么/.test(excerpt)) {
      return { klass: 'B', suggestion: '保留。这是在讲电阻是什么，或模块上为什么已经有电阻，不是让学生再串一颗。' };
    }
    return handsOn
      ? { klass: 'A', suggestion: '删掉让学生再串电阻的步骤。单信号模块自带限流或上拉，只接 G/V/S。' }
      : { klass: 'C', suggestion: '确认这是在布置接线，还是在讲电阻原理。原理保留。' };
  }

  if (patternId === 'dupont') {
    if (/母对母|套在|扩展板|模块|3P|插\s*V|插\s*G|的\s*S/.test(excerpt)) {
      return { klass: 'B', suggestion: '保留。杜邦线套在模块针或扩展板针上，并按 V/G/S 对位，不是直插裸元件引脚。' };
    }
    if (file.includes('/innovation/') && /捋|理线|乱七八糟/.test(excerpt)) {
      return { klass: 'A', suggestion: 'ESP32 用 ESP32-EXP2，学生手上是 PH2.0 线。把「杜邦线」改成「PH2.0 线」。' };
    }
    if (handsOn && /引脚|灯脚|长脚|元件腿|灯珠/.test(excerpt)) {
      return { klass: 'A', suggestion: '不要把杜邦线直插元件引脚。改成模块插座：PH2.0 3P，G/V/S 对位。' };
    }
    return { klass: 'C', suggestion: '确认杜邦线是套在模块针上，还是直插裸引脚。只有直插裸引脚才要改。' };
  }

  if (patternId === 'strip-color') {
    return {
      klass: 'C',
      suggestion: '灯带若丝印就是 VCC/GND/DIN，红黑线和正负标记可以保留；若模块是 G/V/S，再改成 S/V/G。',
    };
  }

  if (patternId === 'gvs-mismatch') {
    if (/的\s*S|插\s*V|插\s*G/.test(excerpt) && /AO|VCC|GND|DO/.test(excerpt)) {
      return { klass: 'B', suggestion: '保留。多针模块的 AO/VCC/GND 已经改接到扩展板的 S/V/G。' };
    }
    if (/按丝印/.test(excerpt) && !/各模块\s*VCC|光敏\s*(?:VCC|GND|AO)|DHT11\s*数据脚|别接\s*DO/.test(excerpt)) {
      return { klass: 'B', suggestion: '保留。多针模块按丝印接 VCC/GND/SDA/SCL 或 DIN，不必改成三针 G/V/S。' };
    }
    const wrongPin = /光敏\s*(?:VCC|GND|AO)|DHT11\s*数据脚|接错\s*DO|别接\s*DO|各模块\s*VCC|模拟输出脚\s*AO|AO\s*接/;
    const plugging = handsOn && /→\s*GPIO|接(?:到)?\s*GPIO|VCC|GND|数据脚|AO|DO/.test(excerpt);
    if (wrongPin.test(excerpt) || plugging) {
      return { klass: 'A', suggestion: '单信号模块改成 G/V/S：S 接信号脚，V 接 3V3，G 接 GND，用 PH2.0 3P 线。OLED 等仍按丝印。' };
    }
    return { klass: 'C', suggestion: '这句只写了信号脚号，多半是在给 AI 或设计图用。若学生会照着它插线，再补上 V 和 G。' };
  }

  return { klass: 'C', suggestion: '人工看一下这句是不是在让学生按裸元件接线。' };
}

export function applyAllowlist(hit, entries) {
  const entry = entries.find((item) => entryMatches(item, hit));
  if (!entry) return hit;
  if (hit.klass !== 'A') {
    return { ...hit, allowReason: entry.reason };
  }
  return {
    ...hit,
    klass: 'B',
    allowReason: entry.reason,
    suggestion: `白名单保留。${entry.reason}`,
  };
}

function entryMatches(entry, hit) {
  if (entry.patternId && entry.patternId !== hit.patternId) return false;
  if (entry.file && normalize(entry.file) !== normalize(hit.file)) return false;
  if (entry.excerptIncludes && !hit.excerpt.includes(entry.excerptIncludes)) return false;
  if (!entry.reason) return false;
  return Boolean(entry.file || entry.patternId);
}

function normalize(file) {
  return file.replaceAll('\\', '/').replace(/^\.\//, '');
}

export function loadAllowlist(filePath) {
  const raw = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  const entries = Array.isArray(raw) ? raw : raw.entries;
  if (!Array.isArray(entries)) throw new Error('allowlist must be an array or { entries: [] }');
  for (const entry of entries) {
    if (!entry || typeof entry.reason !== 'string' || !entry.reason.trim()) {
      throw new Error('each allowlist entry needs a reason');
    }
    if (!entry.file && !entry.patternId) {
      throw new Error('each allowlist entry needs a file or a patternId');
    }
  }
  return entries;
}

export function auditHtml(html, file, entries = []) {
  const hits = [];
  for (const slide of splitSlides(html)) {
    hits.push(...findHitsInSlide(slide, normalize(file)));
  }
  return hits.map((hit) => applyAllowlist(hit, entries));
}

export function toRepoPath(absolute, rootDir) {
  return normalize(path.relative(rootDir, absolute));
}
