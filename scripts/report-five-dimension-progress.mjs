import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { paperIds, paperMeta } from '../src/data/gesp/_generated.js';
import { getPaper } from '../src/data/gesp/index.js';
import { paperSources } from '../src/data/gesp/paperSources.js';
import { resolveVerification } from '../src/data/gesp/verificationModel.js';
import { editorialRulingFor, loadUserRulings, uncoveredOpenIssues } from './lib/level-barrier.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'docs/question-bank-verification');
const rulings = loadUserRulings(path.join(dir, 'user-rulings.json'));
const rulingsByPaper = new Map();
for (const ruling of rulings) {
    const questions = rulingsByPaper.get(ruling.paperId) || new Set();
    questions.add(String(ruling.questionId));
    rulingsByPaper.set(ruling.paperId, questions);
}
const formal = paperIds.filter(id => !paperSources[id]?.unofficial);
const complete = formal.filter(id => resolveVerification(paperMeta[id]).status === 'verified');
const doubleReviewPath = 'ai-reviews/2026-11-07/';
const codexReviewPath = 'ai-reviews/2026-12-03/';
const rows = [];
let pendingChanges = 0;
for (const id of formal) {
    const file = path.join(dir, `${id}.json`);
    if (!fs.existsSync(file)) continue;
    const evidence = JSON.parse(fs.readFileSync(file, 'utf8'));
    pendingChanges += evidence.pendingChanges?.length || 0;
    const batch = [doubleReviewPath, codexReviewPath].find(prefix => evidence.reviewFiles?.review?.startsWith(prefix));
    if (!batch) continue;
    const paper = await getPaper(id);
    const questions = new Map([...(paper.questions || []), ...(paper.programmingQuestions || []), ...(paper.codingQuestions || [])].map(question => [question.id, question]));
    const open = evidence.questions.filter(question => question.blockedDimensions?.length);
    const editorial = open.filter(editorialRulingFor).length;
    const pending = uncoveredOpenIssues(id, evidence, rulings).length;
    const verification = resolveVerification(paper);
    rows.push({ id, batch, reviewed: evidence.questions.length, total: questions.size, dimensions: evidence.questions.reduce((sum, question) => sum + question.dimensions.length, 0), open: open.length, editorial, pending, rulings: rulingsByPaper.get(id)?.size || 0, complete: verification.status === 'verified' });
}
const summarizeReviews = (reviews) => ({
    papers: reviews.length,
    fullPapers: reviews.filter(row => row.reviewed === row.total).length,
    questions: reviews.reduce((sum, row) => sum + row.reviewed, 0),
});
const reviewed = summarizeReviews(rows);
const doubleReviewed = summarizeReviews(rows.filter(row => row.batch === doubleReviewPath));
const codexReviewed = summarizeReviews(rows.filter(row => row.batch === codexReviewPath));
const pending = rows.reduce((sum, row) => sum + row.pending, 0);
const text = [
    '# 题库五维核验进度', '',
    `更新时间：${new Date().toISOString()}。本表由逐题证据和网站运行时数据生成。`, '',
    `正式试卷 ${formal.length} 套，五维全部完成 ${complete.length} 套，仍有未完成维度 ${formal.length - complete.length} 套。`, '',
    `逐题审校证据已接入 ${reviewed.papers}/${formal.length} 套、${reviewed.questions} 道题，其中 ${reviewed.fullPapers} 套覆盖全卷。五维通过情况见下表。`, '',
    `2026-11-07 批次由 OpenCode Go 双模型审校，已接入 ${doubleReviewed.papers} 套、${doubleReviewed.questions} 道题，其中 ${doubleReviewed.fullPapers} 套已完成全卷初核及复核。初始待办为 98 套，尚未接入全卷双模型结果 ${98 - doubleReviewed.fullPapers} 套。`, '',
    `2026-12-03 批次由 Codex（gpt-6.2-sol）对照原卷逐页进行五维复核，已接入 ${codexReviewed.papers} 套、${codexReviewed.questions} 道题，其中 ${codexReviewed.fullPapers} 套覆盖全卷。`, '',
    `本轮待裁定事项 ${pending} 个。`, '',
    `待应用修订候选 ${pendingChanges} 条。已应用或由后续裁定取代的候选保存在各卷证据的 changeHistory。`, '',
    'OpenCode Go 批次由 DeepSeek V4.1 Flash（max）初核、GLM 5.3 Flash（max）独立复核，本机负责调度、集成、自动测试和发布。', '',
    '| 试卷 | 已审题数 | 通过的题目×维度 | 有维度未通过的题数 | 用户裁定题数 | 委托裁定题数 | 待裁定事项 | 五维全部通过 |',
    '|---|---:|---:|---:|---:|---:|---:|---|',
    ...rows.map(row => `| [${row.id}](./${row.id}.json) | ${row.reviewed}/${row.total} | ${row.dimensions} | ${row.open} | ${row.rulings} | ${row.editorial} | ${row.pending} | ${row.complete ? '是' : '否'} |`), '',
    '题面与解析适用于全部题，选项只统计单选题，答案只统计客观题，参考代码只统计编程题。裁定结论保留在逐题证据中，涉及的原卷争议继续计入未通过维度。', '',
    '逐题证据记录原卷来源、摘要与审校结论。双模型审校分批交付记录位于 `ai-reviews/2026-11-07/*.delivery.json`，Codex 复核记录位于 `ai-reviews/2026-12-03/`。', '',
].join('\n');
fs.writeFileSync(path.join(dir, 'PROGRESS-2026-11-07.md'), text);
console.log(JSON.stringify({
    formal: formal.length,
    fiveDimensionsComplete: complete.length,
    reviewedPapers: reviewed.papers,
    reviewedQuestions: reviewed.questions,
    fullyReviewedPapers: reviewed.fullPapers,
    doubleReviewedPapers: doubleReviewed.fullPapers,
    doubleReviewedQuestions: doubleReviewed.questions,
    codexReviewedPapers: codexReviewed.fullPapers,
    codexReviewedQuestions: codexReviewed.questions,
    pending,
    pendingChanges,
}));
