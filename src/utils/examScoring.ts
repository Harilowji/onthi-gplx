export interface ScorableQuestion {
  id: number;
  correctIndex: number;
  isCritical?: boolean;
}

export interface ExamEvaluation {
  correctCount: number;
  totalCount: number;
  failedCritical: boolean;
  passed: boolean;
}

/**
 * Evaluate a completed exam against passScore and critical ("điểm liệt") fail rules.
 */
export function evaluateExamAnswers(
  questions: readonly ScorableQuestion[],
  examAnswers: Record<number, number>,
  passScore: number,
): ExamEvaluation {
  let correctCount = 0;
  let failedCritical = false;

  for (const q of questions) {
    const chosen = examAnswers[q.id];
    const isRight = chosen !== undefined && chosen === q.correctIndex;
    if (isRight) {
      correctCount += 1;
    } else if (q.isCritical) {
      failedCritical = true;
    }
  }

  return {
    correctCount,
    totalCount: questions.length,
    failedCritical,
    passed: correctCount >= passScore && !failedCritical,
  };
}
