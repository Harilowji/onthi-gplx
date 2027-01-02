#!/usr/bin/env node
/**
 * Comprehensive Data Integrity & Asset Audit for onthi-gplx.
 * Validates:
 *  - Schema & bounds for moto250, oto600, signs, chapters, practicalData, cheatSheetData
 *  - Merged multi-column option detection & explanation-vs-answer contradiction checks
 *  - Exact 1-to-1 cross-set consistency between oto600 and moto250 (answers, explanations, images, critical flags, inHangA)
 *  - Asset & image integrity (disk existence, PNG/JPEG/WebP/SVG validity & dimensions, GitHub Pages /onthi-gplx/ resolution, orphaned files)
 *  - Text hygiene (UTF-8/mojibake, raw HTML entities/tags, OCR spacing glitches, PDF scraper junk, whitespace)
 *
 * Usage:
 *   node scripts/verify-data-integrity.mjs           # standard CI gate (fails on errors)
 *   node scripts/verify-data-integrity.mjs --report  # verbose report including warnings & anomalies
 *   node scripts/verify-data-integrity.mjs --strict  # also fail on warnings
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  CHAPTERS_250,
  CHAPTERS_600,
  LICENSE_LIST,
} from '../src/data/chapters.ts';
import { getPracticalSpec } from '../src/data/practicalData.ts';
import {
  CONFUSING_SIGN_PAIRS,
  MOTO_CRITICAL_TIPS,
  MOTO_KEY_NUMBERS,
  OTO_CRITICAL_TIPS,
  OTO_EXTRA_TIPS,
  OTO_KEY_NUMBERS,
  QUICK_MNEMONIC_GROUPS,
} from '../src/data/cheatSheetData.ts';
import { resolveAssetUrl } from '../src/utils/assets.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');
const SRC_DIR = path.join(ROOT, 'src');

const VERBOSE = process.argv.includes('--report');
const STRICT = process.argv.includes('--strict');
const GH_PAGES_BASE = 'https://harilowji.github.io/onthi-gplx/';

// Known wording-variant pairs between moto250 and oto600 (identical visual question & correct answer)
const EXPLICIT_250_TO_600 = new Map([
  [129, 306],
  [238, 543],
  [244, 561],
]);

const errors = [];
const warnings = [];
const anomalies = [];

function addError(category, message) {
  errors.push({ category, message });
}
function addWarning(category, message) {
  warnings.push({ category, message });
}
function addAnomaly(category, message) {
  anomalies.push({ category, message });
}

function readJson(relPath) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, relPath), 'utf8'));
}

function normalizeForCompare(str) {
  return String(str ?? '')
    .normalize('NFC')
    .toLowerCase()
    .replace(/[“”„‟"']/g, '"')
    .replace(/[–—−]/g, '-')
    .replace(/[\s.,;:!?()[\]]+/g, ' ')
    .trim();
}

function normalizeExactText(str) {
  return String(str ?? '')
    .normalize('NFC')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function parseImageHeader(filePath) {
  const buf = fs.readFileSync(filePath);
  const size = buf.length;
  if (size === 0) return { ok: false, reason: '0-byte empty file', size };

  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.png') {
    const pngSig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    if (size < 24 || !buf.subarray(0, 8).equals(pngSig)) {
      return { ok: false, reason: 'invalid PNG signature', size };
    }
    const width = buf.readUInt32BE(16);
    const height = buf.readUInt32BE(20);
    if (width <= 0 || height <= 0) {
      return { ok: false, reason: `invalid PNG dimensions ${width}x${height}`, size };
    }
    return { ok: true, format: 'png', width, height, size };
  }

  if (ext === '.jpg' || ext === '.jpeg') {
    if (size < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) {
      return { ok: false, reason: 'invalid JPEG signature', size };
    }
    return { ok: true, format: 'jpeg', width: null, height: null, size };
  }

  if (ext === '.webp') {
    if (
      size < 12 ||
      buf.subarray(0, 4).toString('ascii') !== 'RIFF' ||
      buf.subarray(8, 12).toString('ascii') !== 'WEBP'
    ) {
      return { ok: false, reason: 'invalid WebP signature', size };
    }
    return { ok: true, format: 'webp', width: null, height: null, size };
  }

  if (ext === '.svg') {
    const text = buf.toString('utf8');
    if (!/<svg[\s>]/i.test(text) || !/<\/svg>/i.test(text)) {
      return { ok: false, reason: 'invalid SVG markup', size };
    }
    return { ok: true, format: 'svg', width: null, height: null, size };
  }

  return { ok: false, reason: `unsupported image extension ${ext}`, size };
}

function checkGitHubPagesResolution(rawPath, contextLabel) {
  const resolved = resolveAssetUrl(rawPath);
  if (!resolved) {
    addError('asset', `${contextLabel}: empty asset path`);
    return null;
  }
  if (/^https?:\/\/|^data:/i.test(resolved)) {
    return null;
  }
  if (rawPath.startsWith('/')) {
    addWarning(
      'asset-path',
      `${contextLabel}: path "${rawPath}" uses leading slash (prefer "./..." for GitHub Pages consistency)`,
    );
  }
  const url = new URL(resolved, GH_PAGES_BASE);
  if (!url.pathname.startsWith('/onthi-gplx/')) {
    addError(
      'asset',
      `${contextLabel}: "${rawPath}" -> "${resolved}" resolves outside /onthi-gplx/ (${url.pathname})`,
    );
    return null;
  }
  const relFromPublic = url.pathname.slice('/onthi-gplx/'.length);
  if (relFromPublic.includes('..') || relFromPublic.includes('\\')) {
    addError('asset', `${contextLabel}: suspicious asset path "${rawPath}"`);
    return null;
  }
  return relFromPublic;
}

const HTML_ENTITY_RE = /&(amp|lt|gt|quot|nbsp|apos|#\d+|#x[0-9a-f]+);/i;
const HTML_TAG_RE = /<\/?(br|p|div|span|b|i|strong|em|ul|ol|li|img|script|style|table|tr|td)\b[^>]*>/i;
const MOJIBAKE_RE = /\uFFFD|Ã[\x80-\xBF]|Â[\x80-\xBF]|á»|áº|Æ°|Ä‘|Ã¡|Ã |Ã©|Ã¨|Ã­|Ã¬|Ã³|Ã²|Ãº|Ã¹/;
const CONTROL_CHAR_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B-\u200D\uFEFF]/;
const JUNK_TEXT_PATTERNS = [
  'TÀI LIỆU 250',
  'TRƯỜNG DẠY LÁI XE',
  'HOCLAIXEMOTO',
  'CÂU LIỆT',
  'CHƯƠNG ',
  'HUỐNG GIAO THÔNG',
  'NĂNG PHÒNG CHÁY',
];
const BROKEN_VN_SPLIT_RE =
  /(?:^|\s)([a-zđ])\s+([àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ][\p{L}]*)(?=$|[^\p{L}])/gu;

function checkTextHygiene(text, location, opts = {}) {
  const { allowShort = false, checkJunk = true } = opts;
  if (typeof text !== 'string') {
    addError('schema', `${location}: expected string, got ${typeof text}`);
    return;
  }
  if (!allowShort && text.trim().length === 0) {
    addError('schema', `${location}: empty string`);
    return;
  }
  if (text !== text.trim()) {
    addWarning('text-hygiene', `${location}: leading/trailing whitespace`);
  }
  if (/\s{2,}/.test(text)) {
    addError('text-hygiene', `${location}: repeated whitespace in "${text.slice(0, 90)}"`);
  }
  if (MOJIBAKE_RE.test(text)) {
    addError('text-hygiene', `${location}: broken UTF-8 / mojibake detected in "${text.slice(0, 90)}"`);
  }
  if (CONTROL_CHAR_RE.test(text)) {
    addError('text-hygiene', `${location}: control or zero-width character in "${text.slice(0, 90)}"`);
  }
  if (HTML_ENTITY_RE.test(text)) {
    addError('text-hygiene', `${location}: raw HTML entity detected in "${text.slice(0, 90)}"`);
  }
  if (HTML_TAG_RE.test(text)) {
    addError('text-hygiene', `${location}: raw HTML tag detected in "${text.slice(0, 90)}"`);
  }
  if (text !== text.normalize('NFC')) {
    addWarning('text-hygiene', `${location}: non-NFC Unicode normalization in "${text.slice(0, 90)}"`);
  }
  if (/\(\s|\s\)/.test(text)) {
    addWarning('text-hygiene', `${location}: stray space inside parentheses in "${text.slice(0, 90)}"`);
  }
  if (checkJunk) {
    for (const junk of JUNK_TEXT_PATTERNS) {
      if (text.includes(junk)) {
        addError('text-hygiene', `${location}: leftover scraper junk "${junk}"`);
      }
    }
  }
  for (const m of text.matchAll(BROKEN_VN_SPLIT_RE)) {
    const first = m[1];
    const second = m[2];
    if (['m', 's', 'h', 't', 'l'].includes(first) && /^(ở|ít|áp|ưu|ổ|ống|ảnh|ăn|êm)$/i.test(second)) {
      continue;
    }
    addError(
      'text-hygiene',
      `${location}: broken Vietnamese OCR split "${first} ${second}" in "...${text.slice(Math.max(0, m.index - 20), m.index + 35)}..."`,
    );
  }
  if (/\s+[,;:?!](?!\.)/.test(text) || /[^\s.]\s+\.(?!\.)/.test(text)) {
    addWarning('text-hygiene', `${location}: space before punctuation in "${text.slice(0, 100)}"`);
  }
}

const VISUAL_PHRASES = [
  'hình dưới đây',
  'biển nào',
  'biển báo dưới đây',
  'biển này',
  'hình vẽ',
  'biển 1',
  'như hình',
  'theo hướng mũi tên',
  'thứ tự các xe',
  'vạch dưới đây',
  'vạch kẻ đường nào',
  'trong hình',
  'hiệu lệnh điều khiển của cảnh sát giao thông',
  'trường hợp này xe nào',
  'xe nào đỗ vi phạm',
  'xe nào vi phạm',
  'xe nào được quyền đi trước',
  'xe nào dừng đúng',
  'những hướng nào',
  'hình nào dưới đây',
  'biểu tượng nào dưới đây',
];

function questionRequiresImage(q, bank) {
  const visualChapters = bank === 'oto600' ? [5, 6] : [4, 5];
  if (visualChapters.includes(q.chapterId)) return true;
  const low = q.question.toLowerCase();
  return VISUAL_PHRASES.some((p) => low.includes(p));
}

const referencedAssets = new Set();

function verifyAsset(rawPath, contextLabel, minBytes = 150, minW = 30, minH = 20) {
  const rel = checkGitHubPagesResolution(rawPath, contextLabel);
  if (!rel) return;
  referencedAssets.add(rel.replace(/\\/g, '/'));
  const diskPath = path.join(PUBLIC_DIR, rel);
  if (!fs.existsSync(diskPath)) {
    addError('asset', `${contextLabel}: missing file on disk "${rel}" (from "${rawPath}")`);
    return;
  }
  const info = parseImageHeader(diskPath);
  if (!info.ok) {
    addError('asset', `${contextLabel}: corrupt image "${rel}" (${info.reason})`);
    return;
  }
  if (info.size < minBytes) {
    addError('asset', `${contextLabel}: image "${rel}" too small (${info.size} bytes < ${minBytes})`);
  }
  if (info.width !== null && (info.width < minW || info.height < minH)) {
    addError('asset', `${contextLabel}: image "${rel}" dimensions too small (${info.width}x${info.height})`);
  }
}

function auditQuestionBank(bank, questions, chaptersMeta, expectedCount, expectedCritical) {
  const label = bank;
  if (!Array.isArray(questions)) {
    addError('schema', `${label}: dataset is not an array`);
    return;
  }
  if (questions.length !== expectedCount) {
    addError('schema', `${label}: expected ${expectedCount} questions, got ${questions.length}`);
  }

  const seenIds = new Set();
  const chapterCounts = new Map();
  let criticalCount = 0;
  let imageCount = 0;
  const seenKey = new Map();

  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    const qLoc = `${label}#${q?.id ?? `idx:${i}`}`;
    if (!q || typeof q !== 'object') {
      addError('schema', `${qLoc}: not an object`);
      continue;
    }

    if (!Number.isInteger(q.id) || q.id < 1 || q.id > expectedCount) {
      addError('schema', `${qLoc}: invalid id ${JSON.stringify(q.id)}`);
    } else if (seenIds.has(q.id)) {
      addError('schema', `${qLoc}: duplicate id ${q.id}`);
    } else {
      seenIds.add(q.id);
    }

    const validChapIds = new Set(chaptersMeta.map((c) => c.id));
    if (!validChapIds.has(q.chapterId)) {
      addError('schema', `${qLoc}: invalid chapterId ${JSON.stringify(q.chapterId)}`);
    } else {
      chapterCounts.set(q.chapterId, (chapterCounts.get(q.chapterId) ?? 0) + 1);
    }

    if (typeof q.isCritical !== 'boolean') {
      addError('schema', `${qLoc}: isCritical must be boolean`);
    } else if (q.isCritical) {
      criticalCount++;
    }

    checkTextHygiene(q.question, `${qLoc}.question`);
    if (typeof q.question === 'string') {
      if (q.question.trim().length < 8) {
        addError('schema', `${qLoc}: suspiciously short question "${q.question}"`);
      }
      if (!/[?:.]$/.test(q.question.trim())) {
        addError('text-hygiene', `${qLoc}.question: abnormal ending (missing punctuation or trailing junk): "${q.question}"`);
      }
    }

    if (!Array.isArray(q.options) || q.options.length < 2 || q.options.length > 4) {
      addError('schema', `${qLoc}: options must be array of length 2..4 (got ${q.options?.length})`);
    } else {
      const optSeen = new Set();
      for (let oi = 0; oi < q.options.length; oi++) {
        const opt = q.options[oi];
        checkTextHygiene(opt, `${qLoc}.options[${oi}]`);
        if (/(?:^|\s)[1-4]\.\s+\p{Lu}/u.test(opt)) {
          addError('schema', `${qLoc}.options[${oi}]: embedded option numbering (merged multi-column option): "${opt}"`);
        }
        const normOpt = normalizeExactText(opt);
        if (optSeen.has(normOpt)) {
          addError('schema', `${qLoc}: duplicate option detected: "${opt}"`);
        }
        optSeen.add(normOpt);
      }

      if (
        !Number.isInteger(q.correctIndex) ||
        q.correctIndex < 0 ||
        q.correctIndex >= q.options.length
      ) {
        addError(
          'schema',
          `${qLoc}: correctIndex ${JSON.stringify(q.correctIndex)} out of bounds for ${q.options.length} options`,
        );
      } else {
        // Check explanation / tip vs correctIndex contradictions
        const combined = `${q.explanation ?? ''} ${q.tip ?? ''}`;
        const ci1 = q.correctIndex + 1;
        const ansText = q.options[q.correctIndex];
        const pm = combined.match(/phương án\s+(\d)/i);
        if (pm && Number(pm[1]) !== ci1) {
          addError('explanation-mismatch', `${qLoc}: explanation references "phương án ${pm[1]}" but correctIndex=${q.correctIndex} (option ${ci1})`);
        }
        const ym = combined.match(/(?:->|→|\()\s*ý\s+(\d)\s*(?:\)|\.|$)/i);
        if (ym && Number(ym[1]) !== ci1) {
          addError('explanation-mismatch', `${qLoc}: tip/explanation references "ý ${ym[1]}" but correctIndex=${q.correctIndex} (option ${ci1})`);
        }
        const bmOpt = ansText.match(/^Biển\s+(\d)\.$/i);
        if (bmOpt) {
          const tipEnd = (q.tip ?? '').match(/\(Biển\s+(\d)\)/i);
          if (tipEnd && tipEnd[1] !== bmOpt[1]) {
            addError('explanation-mismatch', `${qLoc}: tip says "(Biển ${tipEnd[1]})" but answer is "${ansText}"`);
          }
        }
      }
    }

    checkTextHygiene(q.explanation, `${qLoc}.explanation`);
    if (typeof q.explanation === 'string' && q.explanation.trim().length < 15) {
      addWarning('schema', `${qLoc}: short explanation (${q.explanation.length} chars)`);
    }
    if (q.tip !== undefined) {
      checkTextHygiene(q.tip, `${qLoc}.tip`);
    } else {
      addWarning('schema', `${qLoc}: missing tip`);
    }

    if (q.image) {
      imageCount++;
      verifyAsset(q.image, `${qLoc}.image`, 1000, 60, 40);
      if (q.imageAlt !== undefined) {
        checkTextHygiene(q.imageAlt, `${qLoc}.imageAlt`);
      }
    } else if (questionRequiresImage(q, bank)) {
      addError('asset', `${qLoc}: question requires an image but "image" is missing: "${q.question.slice(0, 80)}"`);
    }

    // Duplicate question detection within same bank:
    // Same prompt + same options is a duplicate unless backed by distinct images.
    const normPrompt = normalizeForCompare(q.question);
    const normOpts = Array.isArray(q.options) ? q.options.map(normalizeForCompare).join('||') : '';
    const dupKey = `${normPrompt}###${normOpts}`;
    if (seenKey.has(dupKey)) {
      const prevId = seenKey.get(dupKey);
      if (!q.image) {
        addError('duplicate', `${label}: duplicate text-only question #${prevId} and #${q.id}: "${q.question.slice(0, 70)}"`);
      } else {
        const prevQ = questions.find((item) => item.id === prevId);
        const rel1 = prevQ?.image ? prevQ.image.replace(/^\.?\//, '') : '';
        const rel2 = q.image.replace(/^\.?\//, '');
        const p1 = rel1 ? path.join(PUBLIC_DIR, rel1) : '';
        const p2 = path.join(PUBLIC_DIR, rel2);
        const sameBytes =
          p1 && p2 && fs.existsSync(p1) && fs.existsSync(p2) && fs.readFileSync(p1).equals(fs.readFileSync(p2));
        if (sameBytes) {
          addError('duplicate', `${label}: identical question+options+image #${prevId} and #${q.id}: "${q.question.slice(0, 70)}"`);
        } else {
          addAnomaly('duplicate-prompt-diff-image', `${label}: same prompt+options but distinct images (#${prevId} vs #${q.id})`);
        }
      }
    } else {
      seenKey.set(dupKey, q.id);
    }
  }

  for (let id = 1; id <= expectedCount; id++) {
    if (!seenIds.has(id)) addError('schema', `${label}: missing id ${id}`);
  }
  if (criticalCount !== expectedCritical) {
    addError('schema', `${label}: expected ${expectedCritical} critical questions, got ${criticalCount}`);
  }
  for (const ch of chaptersMeta) {
    const actual = chapterCounts.get(ch.id) ?? 0;
    if (actual !== ch.count) {
      addError('schema', `${label}: Chapter ${ch.id} count mismatch (data=${actual}, chapters.ts=${ch.count})`);
    }
  }

  return { count: questions.length, criticalCount, imageCount, chapterCounts: Object.fromEntries(chapterCounts) };
}

function auditCrossSetConsistency(q250, q600) {
  const m6 = new Map(q600.map((q) => [q.id, q]));
  const inHangA600 = q600.filter((q) => q.inHangA === true);

  // Build exact fingerprint index for oto600: prompt + options + correctIndex
  const byFingerprint600 = new Map();
  for (const q of q600) {
    const fp = `${normalizeForCompare(q.question)}||${q.options.map(normalizeForCompare).join('|')}||${q.correctIndex}`;
    if (!byFingerprint600.has(fp)) byFingerprint600.set(fp, []);
    byFingerprint600.get(fp).push(q);
  }

  let matchedCount = 0;
  let exactAnswerMatch = 0;
  let critBoth = 0;
  let critOnly600 = 0;
  const matched600Ids = new Set();

  for (const q2 of q250) {
    let match = null;
    if (EXPLICIT_250_TO_600.has(q2.id)) {
      match = m6.get(EXPLICIT_250_TO_600.get(q2.id)) ?? null;
    } else {
      const fp = `${normalizeForCompare(q2.question)}||${q2.options.map(normalizeForCompare).join('|')}||${q2.correctIndex}`;
      const cands = (byFingerprint600.get(fp) || []).filter((c) => !matched600Ids.has(c.id));
      if (cands.length >= 1) match = cands[0];
    }

    if (!match) {
      addError('cross-set-unmatched', `moto250#${q2.id} has no 1-to-1 match in oto600: "${q2.question.slice(0, 75)}"`);
      continue;
    }

    matchedCount++;
    matched600Ids.add(match.id);

    // 1. Answer consistency
    const ans2 = normalizeForCompare(q2.options[q2.correctIndex]);
    const ans6 = normalizeForCompare(match.options[match.correctIndex]);
    if (ans2 !== ans6) {
      addError(
        'cross-set-answer',
        `Answer mismatch: moto250#${q2.id} ("${q2.options[q2.correctIndex]}") vs oto600#${match.id} ("${match.options[match.correctIndex]}")`,
      );
    } else {
      exactAnswerMatch++;
    }

    // 2. Explanation consistency
    if (normalizeForCompare(q2.explanation) !== normalizeForCompare(match.explanation)) {
      addError(
        'cross-set-explanation',
        `Explanation mismatch: moto250#${q2.id} vs oto600#${match.id}`,
      );
    }

    // 3. Critical flag subset rule:
    // Every moto250 critical question MUST also be critical in oto600.
    // (oto600 has 60 critical questions while moto250 has 20 per CSGT 2025, so oto600-only critical flags are logged as anomalies.)
    if (q2.isCritical && !match.isCritical) {
      addError(
        'cross-set-critical',
        `moto250#${q2.id} is critical but oto600#${match.id} is NOT critical`,
      );
    } else if (q2.isCritical && match.isCritical) {
      critBoth++;
    } else if (!q2.isCritical && match.isCritical) {
      critOnly600++;
      addAnomaly(
        'cross-set-critical-subset',
        `oto600#${match.id} isCritical=true (60-crit car bank) while moto250#${q2.id} isCritical=false (20-crit moto bank)`,
      );
    }

    // 4. Image presence consistency
    if (Boolean(q2.image) !== Boolean(match.image)) {
      addError(
        'cross-set-image',
        `Image presence mismatch: moto250#${q2.id} (${q2.image ?? 'none'}) vs oto600#${match.id} (${match.image ?? 'none'})`,
      );
    }

    // 5. inHangA metadata consistency
    if (!match.inHangA) {
      addError('cross-set-inHangA', `oto600#${match.id} matches moto250#${q2.id} but has inHangA=${match.inHangA}`);
    }
  }

  for (const q6 of inHangA600) {
    if (!matched600Ids.has(q6.id)) {
      addError('cross-set-inHangA', `oto600#${q6.id} has inHangA=true but does not correspond to any moto250 question`);
    }
  }

  return {
    inHangACount600: inHangA600.length,
    matchedCount,
    exactAnswerMatch,
    critBoth,
    critOnly600,
  };
}

function auditSigns(signs, q250, q600) {
  const validGroups = new Set(['P', 'W', 'R', 'I', 'S', 'V']);
  const groupCounts = new Map();
  const seenCodes = new Set();
  const validIds250 = new Set(q250.map((q) => q.id));
  const m2 = new Map(q250.map((q) => [q.id, q]));
  const fp600 = new Set(
    q600.map((q) => `${normalizeForCompare(q.question)}||${q.options.map(normalizeForCompare).join('|')}||${q.correctIndex}`),
  );

  for (let i = 0; i < signs.length; i++) {
    const s = signs[i];
    const loc = `signs[${s?.code ?? i}]`;
    if (!s.code || typeof s.code !== 'string') {
      addError('schema', `${loc}: missing code`);
    } else if (seenCodes.has(s.code)) {
      addError('schema', `${loc}: duplicate sign code ${s.code}`);
    } else {
      seenCodes.add(s.code);
    }

    if (!validGroups.has(s.group)) {
      addError('schema', `${loc}: invalid sign group ${JSON.stringify(s.group)}`);
    } else {
      groupCounts.set(s.group, (groupCounts.get(s.group) ?? 0) + 1);
    }

    checkTextHygiene(s.name, `${loc}.name`);
    checkTextHygiene(s.description, `${loc}.description`);
    verifyAsset(s.image, `${loc}.image`, 150, 30, 20);

    if (!Array.isArray(s.relatedQuestionIds)) {
      addError('schema', `${loc}: relatedQuestionIds must be an array`);
    } else {
      const dupRel = new Set();
      for (const qid of s.relatedQuestionIds) {
        if (!validIds250.has(qid)) {
          addError('schema', `${loc}: relatedQuestionIds contains invalid moto250 id ${qid}`);
        } else {
          if (dupRel.has(qid)) addWarning('schema', `${loc}: duplicate relatedQuestionId ${qid}`);
          dupRel.add(qid);
          const q2 = m2.get(qid);
          const fp = `${normalizeForCompare(q2.question)}||${q2.options.map(normalizeForCompare).join('|')}||${q2.correctIndex}`;
          if (!EXPLICIT_250_TO_600.has(qid) && !fp600.has(fp)) {
            addError('signs-cross-bank', `${loc}: related moto250#${qid} fails exact cross-bank mapping to oto600`);
          }
        }
      }
    }
  }

  for (const g of validGroups) {
    if (!groupCounts.has(g)) addError('schema', `signs: group ${g} has 0 entries`);
  }
  return { count: signs.length, groupCounts: Object.fromEntries(groupCounts) };
}

function auditPracticalData() {
  let totalExercisesChecked = 0;
  for (const cfg of LICENSE_LIST) {
    const spec = getPracticalSpec(cfg.code);
    const loc = `practicalData[${cfg.code}]`;
    const expectedKind = cfg.bank === 'oto600' ? 'auto' : 'moto';
    if (spec.kind !== expectedKind) {
      addError('schema', `${loc}: expected kind=${expectedKind}, got ${spec.kind}`);
    }
    checkTextHygiene(spec.badge, `${loc}.badge`);
    checkTextHygiene(spec.heading, `${loc}.heading`);
    checkTextHygiene(spec.tipTitle, `${loc}.tipTitle`);
    if (!Array.isArray(spec.tips) || spec.tips.length === 0) {
      addError('schema', `${loc}: tips must be non-empty`);
    } else {
      spec.tips.forEach((t, i) => checkTextHygiene(t, `${loc}.tips[${i}]`));
    }
    const expectedExercises = expectedKind === 'auto' ? 11 : 4;
    if (spec.exercises.length !== expectedExercises) {
      addError('schema', `${loc}: expected ${expectedExercises} exercises, got ${spec.exercises.length}`);
    }
    const exIds = new Set();
    for (const ex of spec.exercises) {
      totalExercisesChecked++;
      const exLoc = `${loc}.exercise#${ex.id}`;
      if (exIds.has(ex.id)) addError('schema', `${exLoc}: duplicate exercise id`);
      exIds.add(ex.id);
      checkTextHygiene(ex.shortTitle, `${exLoc}.shortTitle`);
      checkTextHygiene(ex.title, `${exLoc}.title`);
      checkTextHygiene(ex.dimensions, `${exLoc}.dimensions`);
      checkTextHygiene(ex.goal, `${exLoc}.goal`);
      if (!ex.steps?.length) addError('schema', `${exLoc}: empty steps`);
      ex.steps.forEach((s, i) => checkTextHygiene(s, `${exLoc}.steps[${i}]`));
      if (!ex.mistakes?.length) addError('schema', `${exLoc}: empty mistakes`);
      ex.mistakes.forEach((m, i) => checkTextHygiene(m, `${exLoc}.mistakes[${i}]`));
    }
    spec.minus5Rules.forEach((r, i) => checkTextHygiene(r, `${loc}.minus5Rules[${i}]`));
    spec.disqualifyRules.forEach((r, i) => checkTextHygiene(r, `${loc}.disqualifyRules[${i}]`));
    if (spec.kind === 'auto') {
      spec.minus10Rules.forEach((r, i) => checkTextHygiene(r, `${loc}.minus10Rules[${i}]`));
      checkTextHygiene(spec.emergencyNote.title, `${loc}.emergencyNote.title`);
      spec.emergencyNote.tips.forEach((t, i) => checkTextHygiene(t, `${loc}.emergencyNote.tips[${i}]`));
    }
  }
  return { licenseClassesChecked: LICENSE_LIST.length, totalExercisesChecked };
}

function auditCheatSheetData(q250) {
  const seenGroupIds = new Set();
  for (const g of QUICK_MNEMONIC_GROUPS) {
    if (seenGroupIds.has(g.id)) addError('schema', `cheatSheetData: duplicate group id ${g.id}`);
    seenGroupIds.add(g.id);
    checkTextHygiene(g.title, `cheatSheetData.group[${g.id}].title`);
    checkTextHygiene(g.subtitle, `cheatSheetData.group[${g.id}].subtitle`);
    const seenLabels = new Set();
    for (const item of g.items) {
      if (seenLabels.has(item.label)) addError('schema', `cheatSheetData.group[${g.id}]: duplicate label "${item.label}"`);
      seenLabels.add(item.label);
      checkTextHygiene(item.label, `cheatSheetData.group[${g.id}].${item.label}.label`);
      checkTextHygiene(item.rule, `cheatSheetData.group[${g.id}].${item.label}.rule`);
      if (item.note) checkTextHygiene(item.note, `cheatSheetData.group[${g.id}].${item.label}.note`);
    }
  }

  for (const [name, list] of [
    ['MOTO_KEY_NUMBERS', MOTO_KEY_NUMBERS],
    ['OTO_KEY_NUMBERS', OTO_KEY_NUMBERS],
  ]) {
    const badges = new Set();
    for (const item of list) {
      if (badges.has(item.badge)) addError('schema', `cheatSheetData.${name}: duplicate badge "${item.badge}"`);
      badges.add(item.badge);
      checkTextHygiene(item.segments.map((s) => s.text).join(''), `cheatSheetData.${name}[${item.badge}]`);
    }
  }

  for (const [name, list] of [
    ['MOTO_CRITICAL_TIPS', MOTO_CRITICAL_TIPS],
    ['OTO_CRITICAL_TIPS', OTO_CRITICAL_TIPS],
  ]) {
    list.forEach((item, idx) => {
      checkTextHygiene(item.segments.map((s) => s.text).join(''), `cheatSheetData.${name}[${idx}]`);
    });
  }

  OTO_EXTRA_TIPS.forEach((g, idx) => {
    checkTextHygiene(g.title, `cheatSheetData.OTO_EXTRA_TIPS[${idx}].title`);
    g.bullets.forEach((b, bi) => checkTextHygiene(b, `cheatSheetData.OTO_EXTRA_TIPS[${idx}].bullets[${bi}]`));
  });

  // Validate CONFUSING_SIGN_PAIRS from cheatSheetData.ts
  for (const pair of CONFUSING_SIGN_PAIRS) {
    checkTextHygiene(pair.title, `cheatSheetData.CONFUSING_SIGN_PAIRS[${pair.title}]`);
    for (const side of [pair.left, pair.right]) {
      checkTextHygiene(side.code, `cheatSheetData.CONFUSING_SIGN_PAIRS.${side.code}.code`);
      checkTextHygiene(side.name, `cheatSheetData.CONFUSING_SIGN_PAIRS.${side.code}.name`);
      checkTextHygiene(side.note, `cheatSheetData.CONFUSING_SIGN_PAIRS.${side.code}.note`);
      verifyAsset(side.img, `cheatSheetData.CONFUSING_SIGN_PAIRS.${side.code}.img`, 150, 30, 20);
    }
  }

  // Also scan all src/**/*.ts(x) for any other ./images/ or /images/ references
  let sourceImageRefs = 0;
  function walkSrc(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walkSrc(full);
      else if (/\.(ts|tsx)$/.test(entry.name)) {
        const content = fs.readFileSync(full, 'utf8');
        for (const m of content.matchAll(/['"`](\.?\/images\/[^'"`\s]+)['"`]/g)) {
          sourceImageRefs++;
          verifyAsset(m[1], path.relative(ROOT, full).replace(/\\/g, '/'), 150, 30, 20);
        }
      }
    }
  }
  walkSrc(SRC_DIR);

  // Verify hardcoded moto250 critical IDs range text in CheatSheetView.tsx
  const cheatViewSrc = fs.readFileSync(path.join(SRC_DIR, 'views', 'CheatSheetView.tsx'), 'utf8');
  const actualCritIds = q250.filter((q) => q.isCritical).map((q) => q.id).sort((a, b) => a - b);
  const critListMatch = cheatViewSrc.match(/14–21[^']+/);
  if (critListMatch) {
    const parsed = [];
    for (const part of critListMatch[0].split(',')) {
      const seg = part.trim();
      const range = seg.match(/^(\d+)[–-](\d+)$/);
      if (range) {
        for (let n = Number(range[1]); n <= Number(range[2]); n++) parsed.push(n);
      } else if (/^\d+$/.test(seg)) {
        parsed.push(Number(seg));
      }
    }
    if (JSON.stringify(parsed) !== JSON.stringify(actualCritIds)) {
      addError('cheatSheet-mismatch', `CheatSheetView critical IDs (${parsed.join(',')}) != questions.json (${actualCritIds.join(',')})`);
    }
  }

  return { confusingPairs: CONFUSING_SIGN_PAIRS.length, sourceImageRefs };
}

function auditOrphanedAssets() {
  const allPublicFiles = [];
  function walk(dir) {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else allPublicFiles.push(path.relative(PUBLIC_DIR, full).replace(/\\/g, '/'));
    }
  }
  walk(PUBLIC_DIR);

  const orphans = allPublicFiles.filter((rel) => !referencedAssets.has(rel));
  for (const orphan of orphans) {
    addError('orphan-asset', `Unreferenced file in public/: "${orphan}"`);
  }
  return { totalPublicFiles: allPublicFiles.length, referencedCount: referencedAssets.size, orphanCount: orphans.length };
}

const q250 = readJson('src/data/questions.json');
const q600 = readJson('src/data/questions_600.json');
const signs = readJson('src/data/signs.json');

const stats250 = auditQuestionBank('moto250', q250, CHAPTERS_250, 250, 20);
const stats600 = auditQuestionBank('oto600', q600, CHAPTERS_600, 600, 60);
const statsCross = auditCrossSetConsistency(q250, q600);
const statsSigns = auditSigns(signs, q250, q600);
const statsPractical = auditPracticalData();
const statsCheat = auditCheatSheetData(q250);
const statsAssets = auditOrphanedAssets();

console.log('=== DATA INTEGRITY AUDIT SUMMARY ===');
console.log(`moto250        : ${stats250.count} questions, ${stats250.criticalCount} critical, ${stats250.imageCount} with images, chapters=${JSON.stringify(stats250.chapterCounts)}`);
console.log(`oto600         : ${stats600.count} questions, ${stats600.criticalCount} critical, ${stats600.imageCount} with images, chapters=${JSON.stringify(stats600.chapterCounts)}`);
console.log(`cross-set      : matched=${statsCross.matchedCount}/250, exactAnswerMatch=${statsCross.exactAnswerMatch}/250, oto600.inHangA=${statsCross.inHangACount600}, critBoth=${statsCross.critBoth}/20, critOnly600=${statsCross.critOnly600}`);
console.log(`signs          : ${statsSigns.count} signs, groups=${JSON.stringify(statsSigns.groupCounts)}`);
console.log(`practicalData  : ${statsPractical.licenseClassesChecked} license classes, ${statsPractical.totalExercisesChecked} exercise entries verified`);
console.log(`cheatSheetData : ${statsCheat.confusingPairs} sign pairs, ${statsCheat.sourceImageRefs} source image refs verified`);
console.log(`public assets  : ${statsAssets.totalPublicFiles} total files, ${statsAssets.referencedCount} referenced, ${statsAssets.orphanCount} orphaned`);
console.log(`results        : ${errors.length} errors, ${warnings.length} warnings, ${anomalies.length} informational anomalies`);

if (errors.length > 0) {
  console.log('\n--- ERRORS ---');
  for (const e of errors) console.log(`[ERROR][${e.category}] ${e.message}`);
}
if (warnings.length > 0 && (VERBOSE || STRICT)) {
  console.log('\n--- WARNINGS ---');
  for (const w of warnings) console.log(`[WARN][${w.category}] ${w.message}`);
}
if (anomalies.length > 0 && VERBOSE) {
  console.log('\n--- INFORMATIONAL ANOMALIES ---');
  for (const a of anomalies) console.log(`[ANOMALY][${a.category}] ${a.message}`);
}

if (errors.length > 0 || (STRICT && warnings.length > 0)) {
  process.exit(1);
}
console.log('ALL DATA INTEGRITY CHECKS PASSED!');
