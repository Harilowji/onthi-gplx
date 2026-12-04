import questions250Raw from './questions.json';
import questions600Raw from './questions_600.json';
import signsRaw from './signs.json';
import type { Question, QuestionBankKey, TrafficSign } from '../types';

export const QUESTIONS_250: Question[] = questions250Raw as Question[];
export const QUESTIONS_600: Question[] = questions600Raw as Question[];
export const QUESTIONS: Question[] = QUESTIONS_250;
export const SIGNS: TrafficSign[] = signsRaw as TrafficSign[];

export const QUESTION_BY_ID_250: Record<number, Question> = Object.fromEntries(
  QUESTIONS_250.map((q) => [q.id, q]),
);

export const QUESTION_BY_ID_600: Record<number, Question> = Object.fromEntries(
  QUESTIONS_600.map((q) => [q.id, q]),
);

export const QUESTION_BY_ID: Record<number, Question> = QUESTION_BY_ID_250;

export function getQuestionsForBank(bank: QuestionBankKey): Question[] {
  return bank === 'oto600' ? QUESTIONS_600 : QUESTIONS_250;
}

export function getQuestionMapForBank(bank: QuestionBankKey): Record<number, Question> {
  return bank === 'oto600' ? QUESTION_BY_ID_600 : QUESTION_BY_ID_250;
}

export const CRITICAL_QUESTION_IDS: number[] = QUESTIONS_250.filter((q) => q.isCritical).map(
  (q) => q.id,
);
