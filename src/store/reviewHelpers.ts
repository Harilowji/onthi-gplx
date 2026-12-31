import type { QuestionBankKey } from '../types';

export interface StudyProgressSlice {
  answers: Record<number, number>;
  wrongCounts: Record<number, number>;
  answers600: Record<number, number>;
  wrongCounts600: Record<number, number>;
}

/**
 * Remove a question from the "Hay sai" (wrongCounts) list for a specific bank
 * without touching the user's answer history (`answers` / `answers600`).
 */
export function applyClearWrongCount<T extends StudyProgressSlice>(
  state: T,
  questionId: number,
  bank: QuestionBankKey,
): Pick<StudyProgressSlice, 'wrongCounts'> | Pick<StudyProgressSlice, 'wrongCounts600'> {
  if (bank === 'oto600') {
    const nextWrong = { ...(state.wrongCounts600 ?? {}) };
    delete nextWrong[questionId];
    return { wrongCounts600: nextWrong };
  }
  const nextWrong = { ...state.wrongCounts };
  delete nextWrong[questionId];
  return { wrongCounts: nextWrong };
}

/**
 * Record a newly chosen study answer into the bank's answers map and increment wrongCounts if wrong.
 */
export function applyStudyAnswer<T extends StudyProgressSlice>(
  state: T,
  questionId: number,
  optionIndex: number,
  isCorrect: boolean,
  bank: QuestionBankKey,
):
  | Pick<StudyProgressSlice, 'answers' | 'wrongCounts'>
  | Pick<StudyProgressSlice, 'answers600' | 'wrongCounts600'> {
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
  const nextWrong = { ...state.wrongCounts };
  if (!isCorrect) {
    nextWrong[questionId] = (nextWrong[questionId] ?? 0) + 1;
  }
  return {
    answers: { ...state.answers, [questionId]: optionIndex },
    wrongCounts: nextWrong,
  };
}

/**
 * While retrying locally (`isRetrying === true`), hide the stored answer in the UI
 * without deleting it from the persisted store.
 */
export function resolveDisplayedStudyOption(
  storedOption: number | undefined,
  isRetrying: boolean,
): number | undefined {
  return isRetrying ? undefined : storedOption;
}

/**
 * Compute IDs of questions currently answered wrongly ("Đang sai").
 */
export function getCurrentWrongIds(
  questions: readonly { id: number; correctIndex: number }[],
  answers: Record<number, number>,
): number[] {
  return questions
    .filter((q) => answers[q.id] !== undefined && answers[q.id] !== q.correctIndex)
    .map((q) => q.id);
}

/**
 * Sort question IDs with wrongCount >= 1 descending by wrongCount, then ascending by ID.
 */
export function sortFrequentWrongIds(wrongCounts: Record<number, number>): number[] {
  return Object.entries(wrongCounts)
    .filter(([, cnt]) => cnt >= 1)
    .sort((a, b) => b[1] - a[1] || Number(a[0]) - Number(b[0]))
    .map(([id]) => Number(id));
}

export interface CriticalFailureSummary {
  wrongChosenCount: number;
  unansweredCount: number;
  verdictTitle: string;
  detailText: string;
}

/**
 * Distinguish unanswered vs. wrongly chosen critical ("điểm liệt") questions in exam results.
 */
export function summarizeCriticalFailures(
  questions: readonly { id: number; correctIndex: number; isCritical?: boolean }[],
  answers: Record<number, number>,
  orderById: Record<number, number>,
): CriticalFailureSummary {
  const failed = questions.filter(
    (q) => q.isCritical && answers[q.id] !== q.correctIndex,
  );
  let wrongChosenCount = 0;
  let unansweredCount = 0;
  const formattedItems: string[] = [];

  for (const q of failed) {
    const pos = orderById[q.id] ?? q.id;
    const isUnanswered = answers[q.id] === undefined;
    if (isUnanswered) {
      unansweredCount += 1;
      formattedItems.push(`Câu ${pos} (#${q.id}) (Chưa làm)`);
    } else {
      wrongChosenCount += 1;
      formattedItems.push(`Câu ${pos} (#${q.id})`);
    }
  }

  let verdictTitle = 'KHÔNG ĐẠT (SAI CÂU ĐIỂM LIỆT)';
  let detailText = '';

  if (wrongChosenCount === 0 && unansweredCount > 0) {
    verdictTitle = 'KHÔNG ĐẠT (CHƯA LÀM CÂU ĐIỂM LIỆT)';
    detailText = `Chưa làm ${unansweredCount} câu điểm liệt (${formattedItems.join(', ')})`;
  } else if (wrongChosenCount > 0 && unansweredCount > 0) {
    verdictTitle = 'KHÔNG ĐẠT (SAI / CHƯA LÀM CÂU ĐIỂM LIỆT)';
    detailText = `Lỗi ${failed.length} câu điểm liệt — ${wrongChosenCount} chọn sai, ${unansweredCount} chưa làm (${formattedItems.join(', ')})`;
  } else if (wrongChosenCount > 0) {
    verdictTitle = 'KHÔNG ĐẠT (SAI CÂU ĐIỂM LIỆT)';
    detailText = `Sai ${wrongChosenCount} câu điểm liệt (${formattedItems.join(', ')})`;
  }

  return {
    wrongChosenCount,
    unansweredCount,
    verdictTitle,
    detailText,
  };
}
