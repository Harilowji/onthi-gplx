import type { LicenseClass, Question, QuestionBankKey } from '../types';

export interface ChapterMeta {
  id: 1 | 2 | 3 | 4 | 5 | 6;
  title: string;
  shortTitle: string;
  count: number;
  rangeText: string;
  description: string;
  accentColor: string;
}

export interface LicenseConfig {
  code: LicenseClass;
  label: string;
  shortLabel: string;
  vehicleDesc: string;
  bank: QuestionBankKey;
  totalQuestions: number;
  passScore: number;
  durationSec: number;
  criticalTotal: number;
  fixedSetCount: number;
}

export const LICENSE_LIST: LicenseConfig[] = [
  {
    code: 'A1',
    label: 'Hạng A1',
    shortLabel: 'A1',
    vehicleDesc: 'Mô tô 2 bánh ≤ 125cc / điện ≤ 11 kW',
    bank: 'moto250',
    totalQuestions: 25,
    passScore: 21,
    durationSec: 19 * 60,
    criticalTotal: 20,
    fixedSetCount: 14,
  },
  {
    code: 'A',
    label: 'Hạng A',
    shortLabel: 'A',
    vehicleDesc: 'Mô tô 2 bánh > 125cc / điện > 11 kW',
    bank: 'moto250',
    totalQuestions: 25,
    passScore: 23,
    durationSec: 19 * 60,
    criticalTotal: 20,
    fixedSetCount: 14,
  },
  {
    code: 'B1',
    label: 'Hạng B1',
    shortLabel: 'B1',
    vehicleDesc: 'Mô tô 3 bánh & xe thuộc hạng A1',
    bank: 'moto250',
    totalQuestions: 25,
    passScore: 23,
    durationSec: 19 * 60,
    criticalTotal: 20,
    fixedSetCount: 14,
  },
  {
    code: 'B',
    label: 'Hạng B',
    shortLabel: 'B',
    vehicleDesc: 'Ô tô đến 8 chỗ, xe tải ≤ 3,5 tấn',
    bank: 'oto600',
    totalQuestions: 30,
    passScore: 27,
    durationSec: 20 * 60,
    criticalTotal: 60,
    fixedSetCount: 20,
  },
  {
    code: 'C1',
    label: 'Hạng C1',
    shortLabel: 'C1',
    vehicleDesc: 'Ô tô tải từ 3,5 tấn đến 7,5 tấn',
    bank: 'oto600',
    totalQuestions: 35,
    passScore: 32,
    durationSec: 22 * 60,
    criticalTotal: 60,
    fixedSetCount: 20,
  },
  {
    code: 'C',
    label: 'Hạng C',
    shortLabel: 'C',
    vehicleDesc: 'Ô tô tải trên 7,5 tấn',
    bank: 'oto600',
    totalQuestions: 40,
    passScore: 36,
    durationSec: 24 * 60,
    criticalTotal: 60,
    fixedSetCount: 20,
  },
  {
    code: 'D1',
    label: 'Hạng D1',
    shortLabel: 'D1',
    vehicleDesc: 'Ô tô chở người từ 10 đến 16 chỗ',
    bank: 'oto600',
    totalQuestions: 45,
    passScore: 41,
    durationSec: 26 * 60,
    criticalTotal: 60,
    fixedSetCount: 20,
  },
  {
    code: 'D2',
    label: 'Hạng D2',
    shortLabel: 'D2',
    vehicleDesc: 'Ô tô chở người từ 17 đến 29 chỗ',
    bank: 'oto600',
    totalQuestions: 45,
    passScore: 41,
    durationSec: 26 * 60,
    criticalTotal: 60,
    fixedSetCount: 20,
  },
  {
    code: 'D',
    label: 'Hạng D / E',
    shortLabel: 'D',
    vehicleDesc: 'Ô tô > 30 chỗ & kéo rơ-moóc (BE, CE, DE)',
    bank: 'oto600',
    totalQuestions: 45,
    passScore: 41,
    durationSec: 26 * 60,
    criticalTotal: 60,
    fixedSetCount: 20,
  },
];

export const LICENSE_CONFIGS: Record<LicenseClass, LicenseConfig> = Object.fromEntries(
  LICENSE_LIST.map((cfg) => [cfg.code, cfg]),
) as Record<LicenseClass, LicenseConfig>;

export function getLicenseConfig(cls?: LicenseClass): LicenseConfig {
  return LICENSE_CONFIGS[cls ?? 'A'] ?? LICENSE_CONFIGS.A;
}

export const CHAPTERS_250: ChapterMeta[] = [
  {
    id: 1,
    title: 'Quy định chung và quy tắc giao thông đường bộ',
    shortTitle: 'Quy tắc giao thông',
    count: 100,
    rangeText: 'Câu 1 – 100',
    description: 'Khái niệm, hành vi bị nghiêm cấm (gồm 20 câu điểm liệt), tốc độ, nhường đường, hiệu lệnh CSGT.',
    accentColor: '#38BDF8',
  },
  {
    id: 2,
    title: 'Văn hóa giao thông, đạo đức người lái xe',
    shortTitle: 'Văn hóa giao thông',
    count: 10,
    rangeText: 'Câu 101 – 110',
    description: 'Ứng xử văn minh, dùng còi đúng mực, trách nhiệm khi xảy ra tai nạn giao thông.',
    accentColor: '#A78BFA',
  },
  {
    id: 3,
    title: 'Kỹ thuật lái xe mô tô an toàn',
    shortTitle: 'Kỹ thuật lái xe',
    count: 15,
    rangeText: 'Câu 111 – 125',
    description: 'Kỹ năng phanh, xuống dốc, đi đường vòng, đường xấu, qua đường sắt, tiết kiệm nhiên liệu.',
    accentColor: '#34D399',
  },
  {
    id: 4,
    title: 'Hệ thống báo hiệu đường bộ',
    shortTitle: 'Biển báo đường bộ',
    count: 90,
    rangeText: 'Câu 126 – 215',
    description: 'Biển báo cấm, nguy hiểm, hiệu lệnh, chỉ dẫn, biển phụ và vạch kẻ đường QCVN 41:2024.',
    accentColor: '#F59E0B',
  },
  {
    id: 5,
    title: 'Giải thế sa hình & kỹ năng xử lý tình huống',
    shortTitle: 'Giải thế sa hình',
    count: 35,
    rangeText: 'Câu 216 – 250',
    description: 'Phân tích tình huống thực tế qua sơ đồ giao lộ, biển báo, đèn tín hiệu và thứ tự ưu tiên.',
    accentColor: '#F472B6',
  },
];

export const CHAPTERS_600: ChapterMeta[] = [
  {
    id: 1,
    title: 'Quy định chung và quy tắc giao thông đường bộ',
    shortTitle: 'Quy tắc giao thông',
    count: 180,
    rangeText: 'Câu 1 – 180',
    description: 'Khái niệm, quy tắc lưu thông, tốc độ, khoảng cách, hành vi nghiêm cấm và các câu điểm liệt.',
    accentColor: '#38BDF8',
  },
  {
    id: 2,
    title: 'Văn hóa giao thông, đạo đức, PCCC & cứu hộ',
    shortTitle: 'Văn hóa & PCCC',
    count: 25,
    rangeText: 'Câu 181 – 205',
    description: 'Đạo đức nghề nghiệp người lái xe, văn hóa giao thông, phòng cháy chữa cháy và cứu nạn.',
    accentColor: '#A78BFA',
  },
  {
    id: 3,
    title: 'Kỹ thuật lái xe ô tô & mô tô',
    shortTitle: 'Kỹ thuật lái xe',
    count: 58,
    rangeText: 'Câu 206 – 263',
    description: 'Khởi hành, lên xuống dốc, phanh ABS, lái xe ban đêm, đường trơn trượt và qua đường sắt.',
    accentColor: '#34D399',
  },
  {
    id: 4,
    title: 'Cấu tạo và sửa chữa thông thường',
    shortTitle: 'Cấu tạo & Sửa chữa',
    count: 37,
    rangeText: 'Câu 264 – 300',
    description: 'Động cơ, hệ thống truyền lực, phanh, lái, đèn báo táp-lô và bảo dưỡng xe.',
    accentColor: '#FB923C',
  },
  {
    id: 5,
    title: 'Hệ thống báo hiệu đường bộ',
    shortTitle: 'Biển báo đường bộ',
    count: 185,
    rangeText: 'Câu 301 – 485',
    description: 'Đầy đủ 185 câu biển báo cấm, nguy hiểm, hiệu lệnh, chỉ dẫn, biển phụ và vạch kẻ đường.',
    accentColor: '#F59E0B',
  },
  {
    id: 6,
    title: 'Giải thế sa hình & kỹ năng xử lý tình huống',
    shortTitle: 'Giải thế sa hình',
    count: 115,
    rangeText: 'Câu 486 – 600',
    description: '115 tình huống sa hình thực tế, xử lý giao lộ, vượt xe và quy tắc nhường đường.',
    accentColor: '#F472B6',
  },
];

export const CHAPTERS = CHAPTERS_250;

export function getChaptersForBank(bank: QuestionBankKey): ChapterMeta[] {
  return bank === 'oto600' ? CHAPTERS_600 : CHAPTERS_250;
}

export const EXAM_DURATION_SEC = 19 * 60;
export const EXAM_TOTAL_QUESTIONS = 25;
export const EXAM_PASS_SCORE = 23;

function pickRandom<T>(arr: T[], count: number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

export function pickStrided(pool: number[], count: number, offset: number, step: number): number[] {
  if (pool.length === 0 || count <= 0) return [];
  const target = Math.min(count, pool.length);
  const res: number[] = [];
  const seen = new Set<number>();
  const safeStep = Math.max(1, Math.floor(Math.abs(step)) || 1);
  let idx = ((Math.floor(offset) % pool.length) + pool.length) % pool.length;
  while (res.length < target) {
    let val = pool[idx];
    if (seen.has(val)) {
      let probes = 0;
      while (seen.has(val) && probes < pool.length) {
        idx = (idx + 1) % pool.length;
        val = pool[idx];
        probes++;
      }
      if (seen.has(val)) break;
    }
    seen.add(val);
    res.push(val);
    idx = (idx + safeStep) % pool.length;
  }
  return res;
}

const OTO600_MATRIX: Record<'B' | 'C1' | 'C' | 'D', { ch1: number; crit: number; ch2: number; ch3: number; ch4: number; ch5: number; ch6: number }> = {
  B: { ch1: 8, crit: 1, ch2: 1, ch3: 2, ch4: 1, ch5: 9, ch6: 8 }, // 30
  C1: { ch1: 9, crit: 1, ch2: 1, ch3: 2, ch4: 2, ch5: 11, ch6: 9 }, // 35
  C: { ch1: 10, crit: 1, ch2: 2, ch3: 3, ch4: 2, ch5: 12, ch6: 10 }, // 40
  D: { ch1: 11, crit: 1, ch2: 2, ch3: 3, ch4: 3, ch5: 14, ch6: 11 }, // 45
};

function getOtoMatrixKey(cls: LicenseClass): 'B' | 'C1' | 'C' | 'D' {
  if (cls === 'B') return 'B';
  if (cls === 'C1') return 'C1';
  if (cls === 'C') return 'C';
  return 'D';
}

export function buildRandomExamQuestionIds(questions: Question[], cls: LicenseClass = 'A'): number[] {
  const cfg = getLicenseConfig(cls);
  if (cfg.bank === 'moto250') {
    const ch1Normal = questions.filter((q) => q.chapterId === 1 && !q.isCritical);
    const ch1Crit = questions.filter((q) => q.isCritical);
    const ch2 = questions.filter((q) => q.chapterId === 2);
    const ch3 = questions.filter((q) => q.chapterId === 3);
    const ch4 = questions.filter((q) => q.chapterId === 4);
    const ch5 = questions.filter((q) => q.chapterId === 5);

    const selected = [
      ...pickRandom(ch1Normal, 8),
      ...pickRandom(ch1Crit, 1),
      ...pickRandom(ch2, 1),
      ...pickRandom(ch3, 1),
      ...pickRandom(ch4, 8),
      ...pickRandom(ch5, 6),
    ];
    return selected.sort((a, b) => a.id - b.id).map((q) => q.id);
  }

  const m = OTO600_MATRIX[getOtoMatrixKey(cls)];
  const crit = questions.filter((q) => q.isCritical);
  const ch1 = questions.filter((q) => q.chapterId === 1 && !q.isCritical);
  const ch2 = questions.filter((q) => q.chapterId === 2 && !q.isCritical);
  const ch3 = questions.filter((q) => q.chapterId === 3 && !q.isCritical);
  const ch4 = questions.filter((q) => q.chapterId === 4 && !q.isCritical);
  const ch5 = questions.filter((q) => q.chapterId === 5 && !q.isCritical);
  const ch6 = questions.filter((q) => q.chapterId === 6 && !q.isCritical);

  const selected = [
    ...pickRandom(ch1, m.ch1),
    ...pickRandom(crit, m.crit),
    ...pickRandom(ch2, m.ch2),
    ...pickRandom(ch3, m.ch3),
    ...pickRandom(ch4, m.ch4),
    ...pickRandom(ch5, m.ch5),
    ...pickRandom(ch6, m.ch6),
  ];
  return selected.sort((a, b) => a.id - b.id).map((q) => q.id);
}

export function buildFixedExamSets(questions: Question[], cls: LicenseClass = 'A'): number[][] {
  const cfg = getLicenseConfig(cls);
  if (cfg.bank === 'moto250') {
    const ch1Normal = questions.filter((q) => q.chapterId === 1 && !q.isCritical).map((q) => q.id);
    const ch1Crit = questions.filter((q) => q.isCritical).map((q) => q.id);
    const ch2 = questions.filter((q) => q.chapterId === 2).map((q) => q.id);
    const ch3 = questions.filter((q) => q.chapterId === 3).map((q) => q.id);
    const ch4 = questions.filter((q) => q.chapterId === 4).map((q) => q.id);
    const ch5 = questions.filter((q) => q.chapterId === 5).map((q) => q.id);

    let i1n = 0, i1c = 0, i2 = 0, i3 = 0, i4 = 0, i5 = 0;
    const sets: number[][] = [];
    const pushIfDefined = (bucket: number[], pool: number[], idx: number) => {
      if (idx >= 0 && idx < pool.length) bucket.push(pool[idx]);
    };
    for (let s = 0; s < 10; s++) {
      const takeCh3 = s < 5 ? 2 : 1;
      const takeCh5 = s < 5 ? 3 : 4;
      const bucket: number[] = [];
      for (let k = 0; k < 8; k++) pushIfDefined(bucket, ch1Normal, i1n++);
      for (let k = 0; k < 2; k++) pushIfDefined(bucket, ch1Crit, i1c++);
      pushIfDefined(bucket, ch2, i2++);
      for (let k = 0; k < takeCh3; k++) pushIfDefined(bucket, ch3, i3++);
      for (let k = 0; k < 9; k++) pushIfDefined(bucket, ch4, i4++);
      for (let k = 0; k < takeCh5; k++) pushIfDefined(bucket, ch5, i5++);
      bucket.sort((a, b) => a - b);
      sets.push(bucket);
    }

    for (let extra = 0; extra < 4; extra++) {
      const bucket = [
        ...pickStrided(ch1Normal, 8, extra * 17 + 3, 7),
        ...pickStrided(ch1Crit, 1, extra * 5 + 2, 3),
        ...pickStrided(ch2, 1, extra * 3 + 1, 1),
        ...pickStrided(ch3, 1, extra * 4 + 2, 3),
        ...pickStrided(ch4, 8, extra * 19 + 5, 11),
        ...pickStrided(ch5, 6, extra * 7 + 1, 5),
      ];
      bucket.sort((a, b) => a - b);
      sets.push(bucket);
    }
    return sets;
  }

  // 20 deterministic fixed sets for 600-question car/truck classes
  const m = OTO600_MATRIX[getOtoMatrixKey(cls)];
  const crit = questions.filter((q) => q.isCritical).map((q) => q.id);
  const ch1 = questions.filter((q) => q.chapterId === 1 && !q.isCritical).map((q) => q.id);
  const ch2 = questions.filter((q) => q.chapterId === 2 && !q.isCritical).map((q) => q.id);
  const ch3 = questions.filter((q) => q.chapterId === 3 && !q.isCritical).map((q) => q.id);
  const ch4 = questions.filter((q) => q.chapterId === 4 && !q.isCritical).map((q) => q.id);
  const ch5 = questions.filter((q) => q.chapterId === 5 && !q.isCritical).map((q) => q.id);
  const ch6 = questions.filter((q) => q.chapterId === 6 && !q.isCritical).map((q) => q.id);

  const sets: number[][] = [];
  for (let s = 0; s < cfg.fixedSetCount; s++) {
    const bucket = [
      ...pickStrided(ch1, m.ch1, s * 11 + 1, 13),
      ...pickStrided(crit, m.crit, s * 3, 7),
      ...pickStrided(ch2, m.ch2, s * 2 + 1, 3),
      ...pickStrided(ch3, m.ch3, s * 5 + 2, 7),
      ...pickStrided(ch4, m.ch4, s * 3 + 1, 5),
      ...pickStrided(ch5, m.ch5, s * 13 + 4, 17),
      ...pickStrided(ch6, m.ch6, s * 7 + 3, 11),
    ];
    bucket.sort((a, b) => a - b);
    sets.push(bucket);
  }
  return sets;
}
