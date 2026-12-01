import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export function allowlistPath(repoRoot) {
  return join(repoRoot, 'scripts/courseware-code-allowlist.json');
}

function sameBlock(entry, block) {
  return entry.file === block.file && entry.slide === block.slide && entry.sha256 === block.sha256;
}

function entryKey(entry) {
  return `${entry.file}\0${entry.slide}\0${entry.sha256}`;
}

export function loadAllowlist(repoRoot) {
  const raw = readFileSync(allowlistPath(repoRoot), 'utf8');
  const data = JSON.parse(raw);
  if (!data || !Array.isArray(data.entries)) {
    throw new Error('scripts/courseware-code-allowlist.json must contain an entries array');
  }
  const seen = new Set();
  for (const entry of data.entries) {
    const where = entry && entry.file ? `${entry.file} slide ${entry.slide}` : 'allowlist entry';
    if (!entry || typeof entry.file !== 'string' || entry.file === '') {
      throw new Error('allowlist entry is missing file');
    }
    if (!Number.isInteger(entry.slide) || entry.slide < 1) {
      throw new Error(`allowlist slide is invalid for ${where}`);
    }
    if (entry.language !== 'micropython' && entry.language !== 'arduino') {
      throw new Error(`allowlist language is invalid for ${where}`);
    }
    if (typeof entry.reason !== 'string' || entry.reason.trim() === '') {
      throw new Error(`allowlist reason is missing for ${where}`);
    }
    if (!/^[a-f0-9]{64}$/.test(entry.sha256 || '')) {
      throw new Error(`allowlist sha256 is invalid for ${where}`);
    }
    const key = entryKey(entry);
    if (seen.has(key)) throw new Error(`duplicate allowlist entry for ${where}`);
    seen.add(key);
  }
  return data.entries;
}

export function formatBlock(block) {
  const title = block.title ? ` 「${block.title}」` : '';
  return `${block.file} slide ${block.slide}${title}`;
}

// Failures whose file, slide, and code hash are listed are allowed.
// A listed hash that no longer matches, or that now passes, has to be reconfirmed.
export function applyAllowlist({ entries, blocks, failures, language }) {
  const relevant = entries.filter(entry => entry.language === language);
  const problems = [];
  const allowed = [];
  const used = new Set();

  for (const item of failures) {
    const entry = relevant.find(candidate => sameBlock(candidate, item.block));
    if (!entry) {
      problems.push(`FAIL ${formatBlock(item.block)}\n  ${item.message}`);
      continue;
    }
    used.add(entryKey(entry));
    allowed.push(entry);
  }

  for (const entry of relevant) {
    const block = blocks.find(candidate => sameBlock(entry, candidate));
    if (!block) {
      problems.push(`ALLOWLIST STALE ${entry.file} slide ${entry.slide}: no block has this hash, so the code changed and needs reconfirming`);
      continue;
    }
    if (block.language !== language) {
      problems.push(`ALLOWLIST STALE ${formatBlock(block)}: hash matches a ${block.language} block, not ${language}`);
      continue;
    }
    if (!used.has(entryKey(entry))) {
      problems.push(`ALLOWLIST STALE ${formatBlock(block)}: this block passes; remove the allowlist entry or reconfirm it`);
    }
  }

  return { allowed, problems };
}
