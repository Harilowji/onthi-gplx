import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ExamResult } from '../types';
import { QUESTIONS } from '../data';

export type ThemeMode = 'dark' | 'light';

export interface AppSettings {
  autoAdvanceOnCorrect: boolean;
  showKeyboardHints: boolean;
  cheatSheetFontScale?: number;
  theme?: ThemeMode;
}

interface PersistedData {
  answers: Record<number, number>;
  wrongCounts: Record<number, number>;
  bookmarks: number[];
  examHistory: ExamResult[];
  settings: AppSettings;
}

interface AppState extends PersistedData {
  recordStudyAnswer: (questionId: number, optionIndex: number, isCorrect: boolean) => void;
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
  examHistory: [],
  settings: {
    autoAdvanceOnCorrect: false,
    showKeyboardHints: true,
    cheatSheetFontScale: 100,
    theme: 'dark',
  },
};

const VALID_IDS = new Set(QUESTIONS.map((q) => q.id));

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...DEFAULT_PERSISTED,

      recordStudyAnswer: (questionId, optionIndex, isCorrect) => {
        set((state) => {
          const nextWrongCounts = { ...state.wrongCounts };
          if (!isCorrect) {
            nextWrongCounts[questionId] = (nextWrongCounts[questionId] ?? 0) + 1;
          }
          return {
            answers: {
              ...state.answers,
              [questionId]: optionIndex,
            },
            wrongCounts: nextWrongCounts,
          };
        });
      },

      toggleBookmark: (questionId) => {
        set((state) => {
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
          const nextWrongCounts = { ...state.wrongCounts };
          for (const qid of result.questionIds) {
            const chosen = result.answers[qid];
            if (chosen === undefined) continue;
            const q = QUESTIONS.find((item) => item.id === qid);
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
          version: 1,
          exportedAt: new Date().toISOString(),
          answers: s.answers,
          wrongCounts: s.wrongCounts,
          bookmarks: s.bookmarks,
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
          const cleanAnswers: Record<number, number> = {};
          if (parsed.answers && typeof parsed.answers === 'object') {
            for (const [k, v] of Object.entries(parsed.answers)) {
              const id = Number(k);
              if (VALID_IDS.has(id) && typeof v === 'number' && v >= 0 && v <= 3) {
                cleanAnswers[id] = v;
              }
            }
          }
          const cleanWrongCounts: Record<number, number> = {};
          if (parsed.wrongCounts && typeof parsed.wrongCounts === 'object') {
            for (const [k, v] of Object.entries(parsed.wrongCounts)) {
              const id = Number(k);
              if (VALID_IDS.has(id) && typeof v === 'number' && v > 0) {
                cleanWrongCounts[id] = Math.floor(v);
              }
            }
          }
          const cleanBookmarks = Array.isArray(parsed.bookmarks)
            ? Array.from(new Set(parsed.bookmarks.map(Number).filter((id) => VALID_IDS.has(id)))).sort(
                (a, b) => a - b,
              )
            : [];
          const cleanHistory = Array.isArray(parsed.examHistory) ? parsed.examHistory.slice(0, 100) : [];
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
          };
          if (typeof document !== 'undefined') {
            document.documentElement.classList.toggle('dark', cleanSettings.theme !== 'light');
          }

          set({
            answers: cleanAnswers,
            wrongCounts: cleanWrongCounts,
            bookmarks: cleanBookmarks,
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
    },
  ),
);
