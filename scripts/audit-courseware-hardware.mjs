/**
 * Scan innovation / arduino / foundation decks for bare-component wiring.
 * Exits 1 when any hit is still class A after the allowlist.
 * Writes scratch/hardware-audit.md and does not touch deploy.yml.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  auditHtml,
  listDeckFiles,
  loadAllowlist,
  splitSlides,
  toRepoPath,
} from './lib/courseware-hardware-audit.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const allowlistPath = path.join(root, 'scripts/courseware-hardware-allowlist.json');
const reportPath = path.join(root, 'scratch/hardware-audit.md');

const entries = loadAllowlist(allowlistPath);
const files = listDeckFiles(root);
const hits = [];
let decks = 0;

for (const absolute of files) {
  const html = fs.readFileSync(absolute, 'utf8');
  const file = toRepoPath(absolute, root);
  const found = auditHtml(html, file, entries);
  if (splitSlides(html).length) decks += 1;
  hits.push(...found);
}

const counts = { A: 0, B: 0, C: 0 };
for (const hit of hits) counts[hit.klass] += 1;

const report = renderReport(hits, counts, files.length, decks);
fs.mkdirSync(path.dirname(reportPath), { recursive: true });
fs.writeFileSync(reportPath, report);

const summary = `courseware hardware audit: A ${counts.A}, B ${counts.B}, C ${counts.C}; report ${path.relative(root, reportPath)}`;
console.log(summary);
if (counts.A > 0) {
  console.error(`A-class wiring instructions still present: ${counts.A}`);
  process.exitCode = 1;
}

function renderReport(all, counts, fileCount, deckCount) {
  const lines = [
    '# 课件器材审计',
    '',
    `扫描 HTML ${fileCount} 个，其中含 slide 的 deck ${deckCount} 个。`,
    `A 类 ${counts.A} 条，B 类 ${counts.B} 条，C 类 ${counts.C} 条。`,
    'A 类是学生动手接线，必须改成模块写法。B 类是原理或本课教学目标。C 类留给人工判断。',
    'A 类大于 0 时，`npm run audit:courseware-hardware` 以非 0 退出。',
    '',
  ];
  for (const klass of ['A', 'B', 'C']) {
    lines.push(`## ${klass} 类`, '');
    const group = all.filter((hit) => hit.klass === klass);
    if (!group.length) {
      lines.push('（无）', '');
      continue;
    }
    let lastFile = '';
    for (const hit of group) {
      if (hit.file !== lastFile) {
        lines.push(`### ${hit.file}`, '');
        lastFile = hit.file;
      }
      const where = hit.zone === 'notes' ? '讲稿' : '版面';
      lines.push(`- 第 ${hit.slideIndex} 页「${hit.slideTitle}」 · ${where} · \`${hit.patternId}\``);
      lines.push(`  - 原文：${hit.excerpt}`);
      lines.push(`  - 建议：${hit.suggestion}`);
      if (hit.allowReason) lines.push(`  - 白名单：${hit.allowReason}`);
    }
    lines.push('');
  }
  return `${lines.join('\n')}\n`;
}
