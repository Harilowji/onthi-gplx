export type LicenseClass = 'A1' | 'A' | 'B1' | 'B' | 'C1' | 'C' | 'D1' | 'D2' | 'D';

export type QuestionBankKey = 'moto250' | 'oto600';

export interface Question {
  id: number;
  chapterId: 1 | 2 | 3 | 4 | 5 | 6;
  isCritical: boolean;
  inHangA?: boolean;
  question: string;
  image?: string;
  imageAlt?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  tip?: string;
}

export type SignGroup = 'P' | 'W' | 'R' | 'I' | 'S' | 'V';

export interface TrafficSign {
  code: string;
  group: SignGroup;
  name: string;
  description: string;
  image: string;
  relatedQuestionIds: number[];
}

export interface ExamResult {
  id: string;
  title: string;
  licenseClass?: LicenseClass;
  bank?: QuestionBankKey;
  mode: 'random' | 'fixed';
  examSetNumber?: number;
  dateISO: string;
  durationUsedSec: number;
  questionIds: number[];
  answers: Record<number, number>;
  correctCount: number;
  totalCount: number;
  failedCritical: boolean;
  passed: boolean;
}

export type AppView =
  | 'dashboard'
  | 'study'
  | 'signs'
  | 'exam'
  | 'frequent-wrong'
  | 'current-wrong'
  | 'bookmarks'
  | 'cheatsheet'
  | 'practical'
  | 'analytics';

export interface StudyLaunchFilter {
  chapterId?: 1 | 2 | 3 | 4 | 5 | 6 | 'all' | 'critical';
  questionId?: number;
}
