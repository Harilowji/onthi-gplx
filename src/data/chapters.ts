import type { Question } from '../types';

export interface ChapterMeta {
  id: 1 | 2 | 3 | 4 | 5;
  title: string;
  shortTitle: string;
  count: number;
  rangeText: string;
  description: string;
  accentColor: string;
}

export const CHAPTERS: ChapterMeta[] = [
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

export const EXAM_DURATION_SEC = 19 * 60; // 1140 giây
export const EXAM_TOTAL_QUESTIONS = 25;
export const EXAM_PASS_SCORE = 23; // Hạng A đạt từ 23/25 và không sai câu điểm liệt

function pickRandom<T>(arr: T[], count: number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

/**
 * Đề ngẫu nhiên chuẩn ma trận CSGT Hạng A:
 * 8 câu Ch.1 thường + 1 câu điểm liệt + 1 câu Ch.2 + 1 câu Ch.3 + 8 câu Ch.4 + 6 câu Ch.5 = 25 câu.
 */
export function buildRandomExamQuestionIds(questions: Question[]): number[] {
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

  // Put critical question smoothly inside the exam flow while preserving chapter ordering
  return selected.sort((a, b) => a.id - b.id).map((q) => q.id);
}

/**
 * 14 Bộ đề cố định (Đề 1 -> Đề 14):
 * - 10 đề đầu (Đề 1 -> Đề 10): Quét trọn 250 câu không trùng lặp (10 x 25 = 250), mỗi đề 2 câu điểm liệt.
 * - 4 đề nâng cao (Đề 11 -> Đề 14): 4 đề tổng hợp chuẩn ma trận CSGT (8+1+1+1+8+6 = 25 câu, có câu điểm liệt).
 */
export function buildFixedExamSets(questions: Question[]): number[][] {
  const ch1Normal = questions.filter((q) => q.chapterId === 1 && !q.isCritical).map((q) => q.id); // 80
  const ch1Crit = questions.filter((q) => q.isCritical).map((q) => q.id); // 20
  const ch2 = questions.filter((q) => q.chapterId === 2).map((q) => q.id); // 10
  const ch3 = questions.filter((q) => q.chapterId === 3).map((q) => q.id); // 15
  const ch4 = questions.filter((q) => q.chapterId === 4).map((q) => q.id); // 90
  const ch5 = questions.filter((q) => q.chapterId === 5).map((q) => q.id); // 35

  let i1n = 0;
  let i1c = 0;
  let i2 = 0;
  let i3 = 0;
  let i4 = 0;
  let i5 = 0;

  const sets: number[][] = [];
  for (let s = 0; s < 10; s++) {
    const takeCh3 = s < 5 ? 2 : 1;
    const takeCh5 = s < 5 ? 3 : 4;

    const bucket: number[] = [];
    for (let k = 0; k < 8; k++) bucket.push(ch1Normal[i1n++]);
    for (let k = 0; k < 2; k++) bucket.push(ch1Crit[i1c++]);
    bucket.push(ch2[i2++]);
    for (let k = 0; k < takeCh3; k++) bucket.push(ch3[i3++]);
    for (let k = 0; k < 9; k++) bucket.push(ch4[i4++]);
    for (let k = 0; k < takeCh5; k++) bucket.push(ch5[i5++]);

    bucket.sort((a, b) => a - b);
    sets.push(bucket);
  }

  // Build 4 deterministic CSGT-matrix synthesis sets (Đề 11..14)
  const pickStrided = (pool: number[], count: number, offset: number, step: number): number[] => {
    const res: number[] = [];
    const seen = new Set<number>();
    let idx = offset % pool.length;
    while (res.length < count) {
      const val = pool[idx % pool.length];
      if (!seen.has(val)) {
        seen.add(val);
        res.push(val);
      }
      idx += step;
    }
    return res;
  };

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
