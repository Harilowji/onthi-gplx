import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cleanRecord,
  migratePersistedState,
  parseAndValidateProgressJson,
} from '../src/store/storeSanitizers.ts';
import {
  applyClearWrongCount,
  applyStudyAnswer,
  getCurrentWrongIds,
  resolveDisplayedStudyOption,
  sortFrequentWrongIds,
  summarizeCriticalFailures,
} from '../src/store/reviewHelpers.ts';

const VALID_250 = new Set([1, 2, 3, 10, 25]);
const VALID_600 = new Set([1, 2, 3, 100, 600]);

test('cleanRecord blocks Infinity, NaN, floats, and out-of-range values while keeping 0 for answer A', () => {
  const answers = cleanRecord(
    {
      1: 0, // Đáp án A (phải giữ nguyên)
      2: 3, // Đáp án D hợp lệ
      3: 1.5, // Số lẻ -> chặn
      10: Number.POSITIVE_INFINITY, // Infinity -> chặn
      25: Number.NaN, // NaN -> chặn
      999: 1, // ID không tồn tại -> chặn
    },
    VALID_250,
    3,
  );
  assert.deepEqual(answers, { 1: 0, 2: 3 });

  const wrongCounts = cleanRecord(
    {
      1: 0, // wrongCounts phải > 0 -> chặn
      2: 4, // hợp lệ
      3: 2.5, // số lẻ -> chặn
      10: Number.POSITIVE_INFINITY, // Infinity -> chặn
      25: -2, // âm -> chặn
    },
    VALID_250,
  );
  assert.deepEqual(wrongCounts, { 2: 4 });
});

test('migratePersistedState preserves legacy v0 localStorage data and fills v2 fields safely', () => {
  const legacyV0 = {
    answers: { 1: 0, 2: 2, 3: Number.POSITIVE_INFINITY },
    wrongCounts: { 2: 3, 10: 1.5 },
    bookmarks: [2, 1, 999, 2],
    examHistory: [
      {
        id: 'ex-1',
        title: 'Đề 1',
        mode: 'fixed',
        dateISO: '2026-01-01T00:00:00.000Z',
        durationUsedSec: 320,
        questionIds: [1, 2],
        answers: { 1: 0, 2: 1 },
        correctCount: 2,
        totalCount: 2,
        failedCritical: false,
        passed: true,
      },
      { id: '', broken: true }, // phần tử hỏng sẽ bị lọc khi migrate
    ],
    settings: {
      autoAdvanceOnCorrect: true,
      theme: 'light',
      licenseClass: 'INVALID_CLASS',
    },
  };

  const migrated = migratePersistedState(legacyV0, 0, VALID_250, VALID_600);
  assert.deepEqual(migrated.answers, { 1: 0, 2: 2 });
  assert.deepEqual(migrated.wrongCounts, { 2: 3 });
  assert.deepEqual(migrated.bookmarks, [1, 2]);
  assert.deepEqual(migrated.answers600, {});
  assert.deepEqual(migrated.wrongCounts600, {});
  assert.deepEqual(migrated.bookmarks600, []);
  assert.equal(migrated.examHistory.length, 1);
  assert.equal(migrated.examHistory[0].id, 'ex-1');
  assert.equal(migrated.settings.licenseClass, 'A');
  assert.equal(migrated.settings.theme, 'light');
  assert.equal(migrated.settings.autoAdvanceOnCorrect, true);
  assert.equal(migrated.settings.showKeyboardHints, true);
});

test('importProgressJson rejects invalid licenseClass and malformed examHistory schemas', () => {
  const badLicense = parseAndValidateProgressJson(
    JSON.stringify({ settings: { licenseClass: 'Z99' } }),
    VALID_250,
    VALID_600,
  );
  assert.equal(badLicense.ok, false);

  const badHistoryType = parseAndValidateProgressJson(
    JSON.stringify({ examHistory: 'not-an-array' }),
    VALID_250,
    VALID_600,
  );
  assert.equal(badHistoryType.ok, false);

  const badHistoryItem = parseAndValidateProgressJson(
    JSON.stringify({
      examHistory: [
        {
          id: 'ex-bad',
          title: 'Đề lỗi',
          mode: 'unknown_mode',
          dateISO: '2026-01-01T00:00:00.000Z',
          durationUsedSec: 100,
          questionIds: [1],
          answers: { 1: 0 },
          correctCount: 5,
          totalCount: 1,
          failedCritical: false,
          passed: true,
        },
      ],
    }),
    VALID_250,
    VALID_600,
  );
  assert.equal(badHistoryItem.ok, false);

  const validImport = parseAndValidateProgressJson(
    JSON.stringify({
      answers: { 1: 0, 2: 3 },
      wrongCounts: { 2: 1 },
      bookmarks: [1],
      settings: { licenseClass: 'B', theme: 'light', cheatSheetFontScale: 110 },
      examHistory: [
        {
          id: 'ex-ok',
          title: 'Đề chuẩn B',
          licenseClass: 'B',
          bank: 'oto600',
          mode: 'random',
          dateISO: '2026-06-01T10:00:00.000Z',
          durationUsedSec: 450,
          questionIds: [1, 2],
          answers: { 1: 0, 2: 2 },
          correctCount: 2,
          totalCount: 2,
          failedCritical: false,
          passed: true,
        },
      ],
    }),
    VALID_250,
    VALID_600,
  );
  assert.equal(validImport.ok, true);
  if (validImport.ok) {
    assert.deepEqual(validImport.data.answers, { 1: 0, 2: 3 });
    assert.equal(validImport.data.settings.licenseClass, 'B');
    assert.equal(validImport.data.examHistory.length, 1);
  }
});

test('validateExamResult infers oto600 bank from licenseClass when bank is omitted and rejects invalid questionIds', () => {
  const inferredOto = parseAndValidateProgressJson(
    JSON.stringify({
      examHistory: [
        {
          id: 'ex-b-no-bank',
          title: 'Hạng B • Đề số 1',
          licenseClass: 'B',
          mode: 'fixed',
          examSetNumber: 1,
          dateISO: '2026-06-01T10:00:00.000Z',
          durationUsedSec: 500,
          questionIds: [100, 600],
          answers: { 100: 1, 600: 2 },
          correctCount: 2,
          totalCount: 2,
          failedCritical: false,
          passed: true,
        },
      ],
    }),
    VALID_250,
    VALID_600,
  );
  assert.equal(inferredOto.ok, true);
  if (inferredOto.ok) {
    assert.deepEqual(inferredOto.data.examHistory[0].answers, { 100: 1, 600: 2 });
  }

  const badIds = parseAndValidateProgressJson(
    JSON.stringify({
      examHistory: [
        {
          id: 'ex-bad-ids',
          title: 'Đề hỏng ID',
          licenseClass: 'A',
          mode: 'random',
          dateISO: '2026-06-01T10:00:00.000Z',
          durationUsedSec: 120,
          questionIds: [1, 9999],
          answers: { 1: 0 },
          correctCount: 1,
          totalCount: 2,
          failedCritical: false,
          passed: false,
        },
      ],
    }),
    VALID_250,
    VALID_600,
  );
  assert.equal(badIds.ok, false);

  const oversized = parseAndValidateProgressJson(' '.repeat(5 * 1024 * 1024 + 10), VALID_250, VALID_600);
  assert.equal(oversized.ok, false);
});

test('applyClearWrongCount removes wrongCount strictly for the target bank (250 vs 600) without mutating answers', () => {
  const state = {
    answers: { 14: 1, 20: 0 },
    wrongCounts: { 14: 3, 20: 1 },
    answers600: { 14: 2, 100: 1 },
    wrongCounts600: { 14: 2, 100: 4 },
  };

  // Clear question 14 in moto250 only
  const patch250 = applyClearWrongCount(state, 14, 'moto250');
  const next250 = { ...state, ...patch250 };
  assert.deepEqual(next250.wrongCounts, { 20: 1 });
  assert.deepEqual(next250.wrongCounts600, { 14: 2, 100: 4 });
  assert.deepEqual(next250.answers, { 14: 1, 20: 0 });
  assert.deepEqual(next250.answers600, { 14: 2, 100: 1 });

  // Clear question 100 in oto600 only
  const patch600 = applyClearWrongCount(next250, 100, 'oto600');
  const next600 = { ...next250, ...patch600 };
  assert.deepEqual(next600.wrongCounts600, { 14: 2 });
  assert.deepEqual(next600.wrongCounts, { 20: 1 });
  assert.deepEqual(next600.answers600, { 14: 2, 100: 1 });

  // Frequent-wrong sort keeps >= 1 and orders descending by count, then ID asc
  assert.deepEqual(sortFrequentWrongIds({ 5: 1, 2: 3, 9: 3, 1: 0 }), [2, 9, 5]);
});

test('local retry preserves Đang sai in store until a new answer is actually submitted', () => {
  const qs = [
    { id: 10, correctIndex: 0 },
    { id: 11, correctIndex: 2 },
  ];
  let state = {
    answers: { 10: 1 }, // Q10 is currently wrong
    wrongCounts: { 10: 1 },
    answers600: {},
    wrongCounts600: {},
  };

  // User clicks "Làm lại câu" (isRetrying = true) without choosing a new answer yet:
  // UI hides old choice, but persisted store keeps Q10 in Đang sai
  assert.equal(resolveDisplayedStudyOption(state.answers[10], true), undefined);
  assert.deepEqual(getCurrentWrongIds(qs, state.answers), [10]);

  // User submits another wrong answer -> stays in Đang sai and increments wrongCount
  state = { ...state, ...applyStudyAnswer(state, 10, 2, false, 'moto250') };
  assert.deepEqual(getCurrentWrongIds(qs, state.answers), [10]);
  assert.equal(state.wrongCounts[10], 2);

  // User submits the correct answer -> removed from Đang sai, wrongCount preserved
  state = { ...state, ...applyStudyAnswer(state, 10, 0, true, 'moto250') };
  assert.deepEqual(getCurrentWrongIds(qs, state.answers), []);
  assert.equal(state.wrongCounts[10], 2);
});

test('summarizeCriticalFailures distinguishes unanswered vs wrongly chosen critical questions', () => {
  const qs = [
    { id: 19, correctIndex: 1, isCritical: true },
    { id: 44, correctIndex: 0, isCritical: true },
    { id: 50, correctIndex: 2, isCritical: false },
  ];
  const order = { 19: 3, 44: 12, 50: 15 };

  // Unanswered critical only
  const onlyUnanswered = summarizeCriticalFailures(qs, { 44: 0, 50: 2 }, order);
  assert.equal(onlyUnanswered.unansweredCount, 1);
  assert.equal(onlyUnanswered.wrongChosenCount, 0);
  assert.equal(onlyUnanswered.verdictTitle, 'KHÔNG ĐẠT (CHƯA LÀM CÂU ĐIỂM LIỆT)');
  assert.match(onlyUnanswered.detailText, /Câu 3 \(#19\) \(Chưa làm\)/);

  // Wrongly chosen critical only
  const onlyWrong = summarizeCriticalFailures(qs, { 19: 0, 44: 0, 50: 2 }, order);
  assert.equal(onlyWrong.wrongChosenCount, 1);
  assert.equal(onlyWrong.unansweredCount, 0);
  assert.equal(onlyWrong.verdictTitle, 'KHÔNG ĐẠT (SAI CÂU ĐIỂM LIỆT)');
  assert.equal(onlyWrong.detailText, 'Sai 1 câu điểm liệt (Câu 3 (#19))');

  // Mixed: 1 wrong + 1 unanswered
  const mixed = summarizeCriticalFailures(qs, { 19: 0, 50: 2 }, order);
  assert.equal(mixed.wrongChosenCount, 1);
  assert.equal(mixed.unansweredCount, 1);
  assert.match(mixed.detailText, /Câu 3 \(#19\)/);
  assert.match(mixed.detailText, /Câu 12 \(#44\) \(Chưa làm\)/);
});

test('migratePersistedState safely sanitizes severely corrupted same-version (v2) payloads', () => {
  const corruptedV2 = {
    answers: null,
    wrongCounts: 'not-an-object',
    bookmarks: 'corrupted-string',
    answers600: [1, 2, 3],
    wrongCounts600: { 1: -5, 2: 'bad' },
    bookmarks600: [null, 'abc', 100, 99999],
    examHistory: { broken: true },
    settings: {
      theme: 'neon-pink',
      licenseClass: 'HACKED',
      cheatSheetFontScale: Number.NaN,
      autoAdvanceOnCorrect: 'yes',
    },
  };

  const safe = migratePersistedState(corruptedV2, 2, VALID_250, VALID_600);
  assert.deepEqual(safe.answers, {});
  assert.deepEqual(safe.wrongCounts, {});
  assert.deepEqual(safe.bookmarks, []);
  assert.deepEqual(safe.answers600, {});
  assert.deepEqual(safe.wrongCounts600, {});
  assert.deepEqual(safe.bookmarks600, [100]);
  assert.deepEqual(safe.examHistory, []);
  assert.equal(safe.settings.theme, 'dark');
  assert.equal(safe.settings.licenseClass, 'A');
  assert.equal(safe.settings.cheatSheetFontScale, 100);
  assert.equal(safe.settings.autoAdvanceOnCorrect, true);
  assert.equal(safe.settings.showKeyboardHints, true);

  // Also test null / primitive / array top-level payloads
  for (const bad of [null, undefined, 'raw-string', 42, [1, 2, 3]]) {
    const recovered = migratePersistedState(bad, 2, VALID_250, VALID_600);
    assert.deepEqual(recovered.answers, {});
    assert.deepEqual(recovered.examHistory, []);
    assert.equal(recovered.settings.licenseClass, 'A');
  }
});
