import type { ExamResult, LicenseClass, QuestionBankKey } from '../types/index.ts';

export type ThemeMode = 'dark' | 'light';

export interface AppSettings {
  autoAdvanceOnCorrect: boolean;
  showKeyboardHints: boolean;
  cheatSheetFontScale?: number;
  theme?: ThemeMode;
  licenseClass?: LicenseClass;
}

export interface PersistedData {
  answers: Record<number, number>;
  wrongCounts: Record<number, number>;
  bookmarks: number[];
  answers600: Record<number, number>;
  wrongCounts600: Record<number, number>;
  bookmarks600: number[];
  examHistory: ExamResult[];
  settings: AppSettings;
}

export const STORE_PERSIST_VERSION = 2;

export const VALID_LICENSE_CLASSES = new Set<LicenseClass>([
  'A1',
  'A',
  'B1',
  'B',
  'C1',
  'C',
  'D1',
  'D2',
  'D',
]);

const VALID_BANKS = new Set<QuestionBankKey>(['moto250', 'oto600']);
const OTO600_CLASSES = new Set<LicenseClass>(['B', 'C1', 'C', 'D1', 'D2', 'D']);
const MAX_IMPORT_JSON_BYTES = 5 * 1024 * 1024;

export const DEFAULT_PERSISTED: PersistedData = {
  answers: {},
  wrongCounts: {},
  bookmarks: [],
  answers600: {},
  wrongCounts600: {},
  bookmarks600: [],
  examHistory: [],
  settings: {
    autoAdvanceOnCorrect: false,
    showKeyboardHints: true,
    cheatSheetFontScale: 100,
    theme: 'dark',
    licenseClass: 'A',
  },
};

export function isValidLicenseClass(value: unknown): value is LicenseClass {
  return typeof value === 'string' && VALID_LICENSE_CLASSES.has(value as LicenseClass);
}

export function cleanRecord(
  raw: unknown,
  validIds: Set<number>,
  maxVal?: number,
): Record<number, number> {
  const out: Record<number, number> = {};
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    for (const [k, v] of Object.entries(raw)) {
      const id = Number(k);
      if (
        Number.isInteger(id) &&
        validIds.has(id) &&
        typeof v === 'number' &&
        Number.isFinite(v) &&
        Number.isInteger(v) &&
        (maxVal === undefined ? v > 0 : v >= 0 && v <= maxVal)
      ) {
        out[id] = v;
      }
    }
  }
  return out;
}

export function cleanBookmarks(raw: unknown, validIds: Set<number>): number[] {
  if (!Array.isArray(raw)) return [];
  return Array.from(
    new Set(
      raw
        .map(Number)
        .filter((id) => Number.isInteger(id) && validIds.has(id)),
    ),
  ).sort((a, b) => a - b);
}

export function validateExamResult(
  item: unknown,
  validIds250: Set<number>,
  validIds600: Set<number>,
): ExamResult | null {
  if (!item || typeof item !== 'object' || Array.isArray(item)) return null;
  const r = item as Record<string, unknown>;

  if (typeof r.id !== 'string' || r.id.trim().length === 0) return null;
  if (typeof r.title !== 'string') return null;
  if (r.mode !== 'random' && r.mode !== 'fixed') return null;
  if (typeof r.dateISO !== 'string' || Number.isNaN(Date.parse(r.dateISO))) return null;
  if (typeof r.durationUsedSec !== 'number' || !Number.isFinite(r.durationUsedSec) || r.durationUsedSec < 0) {
    return null;
  }
  if (!Array.isArray(r.questionIds) || r.questionIds.length === 0) return null;
  if (!r.answers || typeof r.answers !== 'object' || Array.isArray(r.answers)) return null;
  if (
    typeof r.correctCount !== 'number' ||
    !Number.isFinite(r.correctCount) ||
    !Number.isInteger(r.correctCount) ||
    r.correctCount < 0
  ) {
    return null;
  }
  if (
    typeof r.totalCount !== 'number' ||
    !Number.isFinite(r.totalCount) ||
    !Number.isInteger(r.totalCount) ||
    r.totalCount < 0 ||
    r.correctCount > r.totalCount
  ) {
    return null;
  }
  if (typeof r.failedCritical !== 'boolean' || typeof r.passed !== 'boolean') return null;
  if (r.licenseClass !== undefined && !isValidLicenseClass(r.licenseClass)) return null;
  if (r.bank !== undefined && (typeof r.bank !== 'string' || !VALID_BANKS.has(r.bank as QuestionBankKey))) {
    return null;
  }
  if (
    r.examSetNumber !== undefined &&
    (typeof r.examSetNumber !== 'number' ||
      !Number.isFinite(r.examSetNumber) ||
      !Number.isInteger(r.examSetNumber) ||
      r.examSetNumber < 1)
  ) {
    return null;
  }

  const inferredBank: QuestionBankKey =
    r.bank === 'oto600' || r.bank === 'moto250'
      ? r.bank
      : r.licenseClass !== undefined && OTO600_CLASSES.has(r.licenseClass as LicenseClass)
        ? 'oto600'
        : 'moto250';
  const validIdSet = inferredBank === 'oto600' ? validIds600 : validIds250;
  if (
    !r.questionIds.every(
      (qid) =>
        typeof qid === 'number' &&
        Number.isFinite(qid) &&
        Number.isInteger(qid) &&
        validIdSet.has(qid),
    )
  ) {
    return null;
  }
  const cleanedAnswers = cleanRecord(r.answers, validIdSet, 3);

  return {
    id: r.id,
    title: r.title,
    ...(r.licenseClass !== undefined ? { licenseClass: r.licenseClass } : {}),
    ...(r.bank !== undefined ? { bank: r.bank as QuestionBankKey } : {}),
    mode: r.mode,
    ...(r.examSetNumber !== undefined ? { examSetNumber: r.examSetNumber } : {}),
    dateISO: r.dateISO,
    durationUsedSec: Math.floor(r.durationUsedSec),
    questionIds: r.questionIds as number[],
    answers: cleanedAnswers,
    correctCount: r.correctCount,
    totalCount: r.totalCount,
    failedCritical: r.failedCritical,
    passed: r.passed,
  };
}

export function migratePersistedState(
  persistedState: unknown,
  _version: number,
  validIds250: Set<number>,
  validIds600: Set<number>,
): PersistedData {
  if (!persistedState || typeof persistedState !== 'object' || Array.isArray(persistedState)) {
    return { ...DEFAULT_PERSISTED, settings: { ...DEFAULT_PERSISTED.settings } };
  }

  const raw = persistedState as Partial<PersistedData>;
  const rawSettings: Partial<AppSettings> =
    raw.settings && typeof raw.settings === 'object' && !Array.isArray(raw.settings)
      ? raw.settings
      : {};

  const safeHistory: ExamResult[] = [];
  if (Array.isArray(raw.examHistory)) {
    for (const item of raw.examHistory.slice(0, 100)) {
      const valid = validateExamResult(item, validIds250, validIds600);
      if (valid) safeHistory.push(valid);
    }
  }

  return {
    answers: cleanRecord(raw.answers, validIds250, 3),
    wrongCounts: cleanRecord(raw.wrongCounts, validIds250),
    bookmarks: cleanBookmarks(raw.bookmarks, validIds250),
    answers600: cleanRecord(raw.answers600, validIds600, 3),
    wrongCounts600: cleanRecord(raw.wrongCounts600, validIds600),
    bookmarks600: cleanBookmarks(raw.bookmarks600, validIds600),
    examHistory: safeHistory,
    settings: {
      autoAdvanceOnCorrect: Boolean(rawSettings.autoAdvanceOnCorrect),
      showKeyboardHints:
        rawSettings.showKeyboardHints === undefined ? true : Boolean(rawSettings.showKeyboardHints),
      cheatSheetFontScale:
        typeof rawSettings.cheatSheetFontScale === 'number' &&
        Number.isFinite(rawSettings.cheatSheetFontScale)
          ? Math.min(140, Math.max(85, rawSettings.cheatSheetFontScale))
          : 100,
      theme: rawSettings.theme === 'light' ? 'light' : 'dark',
      licenseClass: isValidLicenseClass(rawSettings.licenseClass) ? rawSettings.licenseClass : 'A',
    },
  };
}

export function parseAndValidateProgressJson(
  raw: string,
  validIds250: Set<number>,
  validIds600: Set<number>,
): { ok: true; data: PersistedData } | { ok: false; error: string } {
  if (typeof raw !== 'string' || raw.length > MAX_IMPORT_JSON_BYTES) {
    return { ok: false, error: 'Tệp JSON vượt quá kích thước cho phép (tối đa 5MB).' };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, error: 'Không thể đọc tệp JSON tiến độ.' };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: 'Định dạng JSON không hợp lệ.' };
  }

  const obj = parsed as Partial<PersistedData>;

  if (obj.settings !== undefined && (!obj.settings || typeof obj.settings !== 'object' || Array.isArray(obj.settings))) {
    return { ok: false, error: 'Cấu trúc cài đặt (settings) không hợp lệ.' };
  }

  if (obj.settings?.licenseClass !== undefined && !isValidLicenseClass(obj.settings.licenseClass)) {
    return { ok: false, error: 'Giá trị hạng bằng lái (licenseClass) không hợp lệ.' };
  }

  const cleanHistory: ExamResult[] = [];
  if (obj.examHistory !== undefined) {
    if (!Array.isArray(obj.examHistory)) {
      return { ok: false, error: 'Lịch sử thi (examHistory) phải là mảng.' };
    }
    for (const item of obj.examHistory.slice(0, 100)) {
      const valid = validateExamResult(item, validIds250, validIds600);
      if (!valid) {
        return { ok: false, error: 'Cấu trúc phần tử examHistory không hợp lệ.' };
      }
      cleanHistory.push(valid);
    }
  }

  const rawFontScale = obj.settings?.cheatSheetFontScale;
  const cleanSettings: AppSettings = {
    autoAdvanceOnCorrect: Boolean(obj.settings?.autoAdvanceOnCorrect),
    showKeyboardHints:
      obj.settings?.showKeyboardHints === undefined
        ? true
        : Boolean(obj.settings.showKeyboardHints),
    cheatSheetFontScale:
      typeof rawFontScale === 'number' && Number.isFinite(rawFontScale)
        ? Math.min(140, Math.max(85, rawFontScale))
        : 100,
    theme: obj.settings?.theme === 'light' ? 'light' : 'dark',
    licenseClass: obj.settings?.licenseClass ?? 'A',
  };

  return {
    ok: true,
    data: {
      answers: cleanRecord(obj.answers, validIds250, 3),
      wrongCounts: cleanRecord(obj.wrongCounts, validIds250),
      bookmarks: cleanBookmarks(obj.bookmarks, validIds250),
      answers600: cleanRecord(obj.answers600, validIds600, 3),
      wrongCounts600: cleanRecord(obj.wrongCounts600, validIds600),
      bookmarks600: cleanBookmarks(obj.bookmarks600, validIds600),
      examHistory: cleanHistory,
      settings: cleanSettings,
    },
  };
}
