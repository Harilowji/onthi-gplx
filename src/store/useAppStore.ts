import { useMemo } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import type { ExamResult, QuestionBankKey } from '../types';
import {
  QUESTIONS_250,
  QUESTIONS_600,
  getQuestionMapForBank,
  getQuestionsForBank,
} from '../data';
import { getChaptersForBank, getLicenseConfig } from '../data/chapters';
import { applyClearWrongCount, applyStudyAnswer } from './reviewHelpers';
import {
  DEFAULT_PERSISTED,
  STORE_PERSIST_VERSION,
  migratePersistedState,
  parseAndValidateProgressJson,
  type AppSettings,
  type PersistedData,
  type ThemeMode,
} from './storeSanitizers';

export type { AppSettings, ThemeMode };

interface AppState extends PersistedData {
  recordStudyAnswer: (questionId: number, optionIndex: number, isCorrect: boolean) => void;
  clearStudyAnswer: (questionId: number) => void;
  clearWrongCount: (questionId: number, bank?: QuestionBankKey) => void;
  toggleBookmark: (questionId: number) => void;
  saveExamResult: (result: ExamResult) => void;
  updateSettings: (patch: Partial<AppSettings>) => void;
  resetProgress: () => void;
  exportProgressJson: () => string;
  importProgressJson: (raw: string) => { ok: boolean; error?: string };
}

const VALID_IDS_250 = new Set(QUESTIONS_250.map((q) => q.id));
const VALID_IDS_600 = new Set(QUESTIONS_600.map((q) => q.id));

const safeLocalStorage: StateStorage = {
  getItem: (name) => {
    try {
      const raw = window.localStorage.getItem(name);
      if (raw === null) return null;
      // Validate JSON envelope so corrupted/truncated localStorage never throws during Zustand hydration
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return null;
      }
      return raw;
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
          return applyStudyAnswer(state, questionId, optionIndex, isCorrect, bank);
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

      clearWrongCount: (questionId, bank) => {
        set((state) => {
          const targetBank = bank ?? getLicenseConfig(state.settings.licenseClass).bank;
          return applyClearWrongCount(state, questionId, targetBank);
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
            const nextAnswers = { ...(state.answers600 ?? {}) };
            const nextWrong = { ...(state.wrongCounts600 ?? {}) };
            for (const qid of result.questionIds) {
              const chosen = result.answers[qid];
              if (chosen === undefined) continue;
              nextAnswers[qid] = chosen;
              const q = qMap[qid] ?? qs.find((item) => item.id === qid);
              if (q && chosen !== q.correctIndex) {
                nextWrong[qid] = (nextWrong[qid] ?? 0) + 1;
              }
            }
            return {
              examHistory: [result, ...state.examHistory].slice(0, 100),
              answers600: nextAnswers,
              wrongCounts600: nextWrong,
            };
          }
          const nextAnswers = { ...state.answers };
          const nextWrongCounts = { ...state.wrongCounts };
          for (const qid of result.questionIds) {
            const chosen = result.answers[qid];
            if (chosen === undefined) continue;
            nextAnswers[qid] = chosen;
            const q = qMap[qid] ?? qs.find((item) => item.id === qid);
            if (q && chosen !== q.correctIndex) {
              nextWrongCounts[qid] = (nextWrongCounts[qid] ?? 0) + 1;
            }
          }
          return {
            examHistory: [result, ...state.examHistory].slice(0, 100),
            answers: nextAnswers,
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
        const result = parseAndValidateProgressJson(raw, VALID_IDS_250, VALID_IDS_600);
        if (!result.ok) {
          return { ok: false, error: result.error };
        }
        if (typeof document !== 'undefined') {
          document.documentElement.classList.toggle('dark', result.data.settings.theme !== 'light');
        }
        set(result.data);
        return { ok: true };
      },
    }),
    {
      name: 'gplx-hang-a-2025-v1',
      version: STORE_PERSIST_VERSION,
      storage: createJSONStorage(() => safeLocalStorage),
      migrate: (persistedState, version) =>
        migratePersistedState(persistedState, version, VALID_IDS_250, VALID_IDS_600),
      // Always sanitize hydrated state even when stored version === STORE_PERSIST_VERSION
      // (Zustand skips `migrate` on same-version payloads, which could otherwise inject corrupted fields).
      merge: (persistedState, currentState) => {
        const sanitized = migratePersistedState(
          persistedState,
          STORE_PERSIST_VERSION,
          VALID_IDS_250,
          VALID_IDS_600,
        );
        return {
          ...currentState,
          ...sanitized,
        };
      },
      partialize: (state): PersistedData => ({
        answers: state.answers,
        wrongCounts: state.wrongCounts,
        bookmarks: state.bookmarks,
        answers600: state.answers600,
        wrongCounts600: state.wrongCounts600,
        bookmarks600: state.bookmarks600,
        examHistory: state.examHistory,
        settings: state.settings,
      }),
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
