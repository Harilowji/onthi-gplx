import { useMemo } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import type { ExamResult, LicenseClass } from '../types';
import {
  QUESTIONS_250,
  QUESTIONS_600,
  getQuestionMapForBank,
  getQuestionsForBank,
} from '../data';
import { getChaptersForBank, getLicenseConfig } from '../data/chapters';

export type ThemeMode = 'dark' | 'light';

export interface AppSettings {
  autoAdvanceOnCorrect: boolean;
  showKeyboardHints: boolean;
  cheatSheetFontScale?: number;
  theme?: ThemeMode;
  licenseClass?: LicenseClass;
}

interface PersistedData {
  answers: Record<number, number>;
  wrongCounts: Record<number, number>;
  bookmarks: number[];
  answers600: Record<number, number>;
  wrongCounts600: Record<number, number>;
  bookmarks600: number[];
  examHistory: ExamResult[];
  settings: AppSettings;
}

interface AppState extends PersistedData {
  recordStudyAnswer: (questionId: number, optionIndex: number, isCorrect: boolean) => void;
  clearStudyAnswer: (questionId: number) => void;
  toggleBookmark: (questionId: number) => void;
  saveExamResult: (result: ExamResult) => void;
  updateSettings: (patch: Partial<AppSettings>) => void;
  resetProgress: () => void;
  exportProgressJson: () => string;
  importProgressJson: (raw: string) => { ok: boolean; error?: string };
}

const DEFAULT_PERSISTED: PersistedData = {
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

const VALID_IDS_250 = new Set(QUESTIONS_250.map((q) => q.id));
const VALID_IDS_600 = new Set(QUESTIONS_600.map((q) => q.id));

function cleanRecord(
  raw: unknown,
  validIds: Set<number>,
  maxVal?: number,
): Record<number, number> {
  const out: Record<number, number> = {};
  if (raw && typeof raw === 'object') {
    for (const [k, v] of Object.entries(raw)) {
      const id = Number(k);
      if (
        validIds.has(id) &&
        typeof v === 'number' &&
        (maxVal === undefined ? v > 0 : v >= 0 && v <= maxVal)
      ) {
        out[id] = maxVal === undefined ? Math.floor(v) : v;
      }
    }
  }
  return out;
}

const safeLocalStorage: StateStorage = {
  getItem: (name) => {
    try {
      return window.localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    try {
      window.localStorage.setItem(name, value);
    } catch {
      // Ignore quota / private-mode storage errors
    }
  },
  removeItem: (name) => {
    try {
      window.localStorage.removeItem(name);
    } catch {
      // Ignore
    }
  },
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...DEFAULT_PERSISTED,

      recordStudyAnswer: (questionId, optionIndex, isCorrect) => {
        set((state) => {
          const bank = getLicenseConfig(state.settings.licenseClass).bank;
          if (bank === 'oto600') {
            const nextWrong = { ...(state.wrongCounts600 ?? {}) };
            if (!isCorrect) {
              nextWrong[questionId] = (nextWrong[questionId] ?? 0) + 1;
            }
            return {
              answers600: { ...(state.answers600 ?? {}), [questionId]: optionIndex },
              wrongCounts600: nextWrong,
            };
          }
          const nextWrongCounts = { ...state.wrongCounts };
          if (!isCorrect) {
            nextWrongCounts[questionId] = (nextWrongCounts[questionId] ?? 0) + 1;
          }
          return {
            answers: { ...state.answers, [questionId]: optionIndex },
            wrongCounts: nextWrongCounts,
          };
        });
      },

      clearStudyAnswer: (questionId) => {
        set((state) => {
          const bank = getLicenseConfig(state.settings.licenseClass).bank;
          if (bank === 'oto600') {
            const nextAnswers = { ...(state.answers600 ?? {}) };
            delete nextAnswers[questionId];
            return { answers600: nextAnswers };
          }
          const nextAnswers = { ...state.answers };
          delete nextAnswers[questionId];
          return { answers: nextAnswers };
        });
      },

      toggleBookmark: (questionId) => {
        set((state) => {
          const bank = getLicenseConfig(state.settings.licenseClass).bank;
          if (bank === 'oto600') {
            const cur = state.bookmarks600 ?? [];
            const exists = cur.includes(questionId);
            return {
              bookmarks600: exists
                ? cur.filter((id) => id !== questionId)
                : [...cur, questionId].sort((a, b) => a - b),
            };
          }
          const exists = state.bookmarks.includes(questionId);
          return {
            bookmarks: exists
              ? state.bookmarks.filter((id) => id !== questionId)
              : [...state.bookmarks, questionId].sort((a, b) => a - b),
          };
        });
      },

      saveExamResult: (result) => {
        set((state) => {
          const bank =
            result.bank ?? getLicenseConfig(result.licenseClass ?? state.settings.licenseClass).bank;
          const qs = getQuestionsForBank(bank);
          const qMap = getQuestionMapForBank(bank);
          if (bank === 'oto600') {
            const nextWrong = { ...(state.wrongCounts600 ?? {}) };
            for (const qid of result.questionIds) {
              const chosen = result.answers[qid];
              if (chosen === undefined) continue;
              const q = qMap[qid] ?? qs.find((item) => item.id === qid);
              if (q && chosen !== q.correctIndex) {
                nextWrong[qid] = (nextWrong[qid] ?? 0) + 1;
              }
            }
            return {
              examHistory: [result, ...state.examHistory].slice(0, 100),
              wrongCounts600: nextWrong,
            };
          }
          const nextWrongCounts = { ...state.wrongCounts };
          for (const qid of result.questionIds) {
            const chosen = result.answers[qid];
            if (chosen === undefined) continue;
            const q = qMap[qid] ?? qs.find((item) => item.id === qid);
            if (q && chosen !== q.correctIndex) {
              nextWrongCounts[qid] = (nextWrongCounts[qid] ?? 0) + 1;
            }
          }
          return {
            examHistory: [result, ...state.examHistory].slice(0, 100),
            wrongCounts: nextWrongCounts,
          };
        });
      },

      updateSettings: (patch) => {
        set((state) => {
          const nextSettings = {
            ...state.settings,
            ...patch,
          };
          if (patch.theme !== undefined && typeof document !== 'undefined') {
            document.documentElement.classList.toggle('dark', patch.theme !== 'light');
          }
          return { settings: nextSettings };
        });
      },

      resetProgress: () => {
        set((state) => ({
          ...DEFAULT_PERSISTED,
          settings: state.settings,
        }));
      },

      exportProgressJson: () => {
        const s = get();
        const payload: PersistedData & { version: number; exportedAt: string } = {
          version: 2,
          exportedAt: new Date().toISOString(),
          answers: s.answers,
          wrongCounts: s.wrongCounts,
          bookmarks: s.bookmarks,
          answers600: s.answers600 ?? {},
          wrongCounts600: s.wrongCounts600 ?? {},
          bookmarks600: s.bookmarks600 ?? [],
          examHistory: s.examHistory,
          settings: s.settings,
        };
        return JSON.stringify(payload, null, 2);
      },

      importProgressJson: (raw) => {
        try {
          const parsed = JSON.parse(raw) as Partial<PersistedData>;
          if (!parsed || typeof parsed !== 'object') {
            return { ok: false, error: 'Định dạng JSON không hợp lệ.' };
          }
          const cleanAnswers = cleanRecord(parsed.answers, VALID_IDS_250, 3);
          const cleanWrongCounts = cleanRecord(parsed.wrongCounts, VALID_IDS_250);
          const cleanBookmarks = Array.isArray(parsed.bookmarks)
            ? Array.from(
                new Set(parsed.bookmarks.map(Number).filter((id) => VALID_IDS_250.has(id))),
              ).sort((a, b) => a - b)
            : [];

          const cleanAnswers600 = cleanRecord(parsed.answers600, VALID_IDS_600, 3);
          const cleanWrongCounts600 = cleanRecord(parsed.wrongCounts600, VALID_IDS_600);
          const cleanBookmarks600 = Array.isArray(parsed.bookmarks600)
            ? Array.from(
                new Set(parsed.bookmarks600.map(Number).filter((id) => VALID_IDS_600.has(id))),
              ).sort((a, b) => a - b)
            : [];

          const cleanHistory = Array.isArray(parsed.examHistory)
            ? parsed.examHistory.slice(0, 100)
            : [];
          const cleanSettings: AppSettings = {
            autoAdvanceOnCorrect: Boolean(parsed.settings?.autoAdvanceOnCorrect),
            showKeyboardHints:
              parsed.settings?.showKeyboardHints === undefined
                ? true
                : Boolean(parsed.settings.showKeyboardHints),
            cheatSheetFontScale:
              typeof parsed.settings?.cheatSheetFontScale === 'number'
                ? Math.min(140, Math.max(85, parsed.settings.cheatSheetFontScale))
                : 100,
            theme: parsed.settings?.theme === 'light' ? 'light' : 'dark',
            licenseClass: parsed.settings?.licenseClass ?? 'A',
          };
          if (typeof document !== 'undefined') {
            document.documentElement.classList.toggle('dark', cleanSettings.theme !== 'light');
          }

          set({
            answers: cleanAnswers,
            wrongCounts: cleanWrongCounts,
            bookmarks: cleanBookmarks,
            answers600: cleanAnswers600,
            wrongCounts600: cleanWrongCounts600,
            bookmarks600: cleanBookmarks600,
            examHistory: cleanHistory,
            settings: cleanSettings,
          });
          return { ok: true };
        } catch {
          return { ok: false, error: 'Không thể đọc tệp JSON tiến độ.' };
        }
      },
    }),
    {
      name: 'gplx-hang-a-2025-v1',
      storage: createJSONStorage(() => safeLocalStorage),
    },
  ),
);

export function useActiveBank() {
  const store = useAppStore();
  const licenseClass = store.settings.licenseClass ?? 'A';
  const config = useMemo(() => getLicenseConfig(licenseClass), [licenseClass]);
  const bank = config.bank;
  const questions = useMemo(() => getQuestionsForBank(bank), [bank]);
  const questionById = useMemo(() => getQuestionMapForBank(bank), [bank]);
  const chapters = useMemo(() => getChaptersForBank(bank), [bank]);

  const answers = bank === 'oto600' ? (store.answers600 ?? {}) : store.answers;
  const wrongCounts = bank === 'oto600' ? (store.wrongCounts600 ?? {}) : store.wrongCounts;
  const bookmarks = bank === 'oto600' ? (store.bookmarks600 ?? []) : store.bookmarks;
  const examHistory = useMemo(
    () =>
      store.examHistory.filter((item) => {
        const itemBank = item.bank ?? getLicenseConfig(item.licenseClass ?? 'A').bank;
        return itemBank === bank;
      }),
    [store.examHistory, bank],
  );

  return {
    licenseClass,
    config,
    bank,
    questions,
    questionById,
    chapters,
    answers,
    wrongCounts,
    bookmarks,
    examHistory,
  };
}
