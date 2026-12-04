import questionsRaw from './questions.json';
import signsRaw from './signs.json';
import type { Question, TrafficSign } from '../types';

export const QUESTIONS: Question[] = questionsRaw as Question[];
export const SIGNS: TrafficSign[] = signsRaw as TrafficSign[];

export const QUESTION_BY_ID: Record<number, Question> = Object.fromEntries(
  QUESTIONS.map((q) => [q.id, q]),
);

export const CRITICAL_QUESTION_IDS: number[] = QUESTIONS.filter((q) => q.isCritical).map(
  (q) => q.id,
);
