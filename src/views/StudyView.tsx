import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  FileCheck2,
  Gauge,
  Handshake,
  Image as ImageIcon,
  Route,
  Search,
  ShieldAlert,
  Signpost,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import type { Question, StudyLaunchFilter } from '../types';
import { useActiveBank } from '../store/useAppStore';
import { QuestionRunner } from '../components/QuestionRunner';
import { matchesVietnameseQuery } from '../utils/vietnamese';

interface StudyViewProps {
  initialFilter?: StudyLaunchFilter;
}

type TopicScope = 'all' | 'critical' | 1 | 2 | 3 | 4 | 5 | 6;
type SubFilter = 'all' | 'unanswered' | 'wrong' | 'critical' | 'bookmarked' | 'with-image';

interface TopicCardDef {
  scope: TopicScope;
  title: string;
  icon: React.ReactNode;
  match: (q: Question) => boolean;
}

const TOPICS_250: TopicCardDef[] = [
  {
    scope: 'critical',
    title: 'Tổng hợp câu điểm liệt (20 câu)',
    icon: <Zap className="w-6 h-6 text-sky-400" />,
    match: (q) => q.isCritical,
  },
  {
    scope: 1,
    title: 'Quy định chung và quy tắc GTĐB',
    icon: <FileCheck2 className="w-6 h-6 text-sky-400" />,
    match: (q) => q.chapterId === 1,
  },
  {
    scope: 2,
    title: 'Văn hóa, đạo đức và kỹ năng PCCC',
    icon: <Handshake className="w-6 h-6 text-sky-400" />,
    match: (q) => q.chapterId === 2,
  },
  {
    scope: 3,
    title: 'Kỹ thuật lái xe',
    icon: <Gauge className="w-6 h-6 text-sky-400" />,
    match: (q) => q.chapterId === 3,
  },
  {
    scope: 4,
    title: 'Báo hiệu đường bộ',
    icon: <Signpost className="w-6 h-6 text-sky-400" />,
    match: (q) => q.chapterId === 4,
  },
  {
    scope: 5,
    title: 'Sa hình',
    icon: <Route className="w-6 h-6 text-sky-400" />,
    match: (q) => q.chapterId === 5,
  },
];

const TOPICS_600: TopicCardDef[] = [
  {
    scope: 'critical',
    title: 'Tổng hợp câu điểm liệt (60 câu)',
    icon: <Zap className="w-6 h-6 text-sky-400" />,
    match: (q) => q.isCritical,
  },
  {
    scope: 1,
    title: 'Quy định chung và quy tắc GTĐB',
    icon: <FileCheck2 className="w-6 h-6 text-sky-400" />,
    match: (q) => q.chapterId === 1,
  },
  {
    scope: 2,
    title: 'Văn hóa, đạo đức, PCCC & cứu hộ',
    icon: <Handshake className="w-6 h-6 text-sky-400" />,
    match: (q) => q.chapterId === 2,
  },
  {
    scope: 3,
    title: 'Kỹ thuật lái xe',
    icon: <Gauge className="w-6 h-6 text-sky-400" />,
    match: (q) => q.chapterId === 3,
  },
  {
    scope: 4,
    title: 'Cấu tạo và sửa chữa',
    icon: <Wrench className="w-6 h-6 text-sky-400" />,
    match: (q) => q.chapterId === 4,
  },
  {
    scope: 5,
    title: 'Báo hiệu đường bộ',
    icon: <Signpost className="w-6 h-6 text-sky-400" />,
    match: (q) => q.chapterId === 5,
  },
  {
    scope: 6,
    title: 'Sa hình & xử lý tình huống',
    icon: <Route className="w-6 h-6 text-sky-400" />,
    match: (q) => q.chapterId === 6,
  },
];

export const StudyView: React.FC<StudyViewProps> = ({ initialFilter }) => {
  const { bank, config, questions, chapters, answers, bookmarks } = useActiveBank();
  const TOPICS = bank === 'oto600' ? TOPICS_600 : TOPICS_250;

  const hasExplicitLaunch = Boolean(
    initialFilter?.chapterId !== undefined || initialFilter?.questionId !== undefined,
  );
  const [viewMode, setViewMode] = useState<'topics' | 'runner'>(
    hasExplicitLaunch ? 'runner' : 'topics',
  );
  const [scope, setScope] = useState<TopicScope>(initialFilter?.chapterId ?? 'all');
  const [subFilter, setSubFilter] = useState<SubFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [snapshotIds, setSnapshotIds] = useState<Set<number> | null>(null);

  const computeSnapshot = (nextSub: SubFilter): Set<number> | null => {
    if (nextSub === 'unanswered') {
      return new Set(questions.filter((q) => answers[q.id] === undefined).map((q) => q.id));
    }
    if (nextSub === 'wrong') {
      return new Set(
        questions
          .filter((q) => answers[q.id] !== undefined && answers[q.id] !== q.correctIndex)
          .map((q) => q.id),
      );
    }
    if (nextSub === 'bookmarked') {
      return new Set(bookmarks);
    }
    return null;
  };

  const selectScope = (nextScope: TopicScope) => {
    setScope(nextScope);
    setSnapshotIds(computeSnapshot(subFilter));
  };

  const selectSubFilter = (nextSub: SubFilter) => {
    setSubFilter(nextSub);
    setSnapshotIds(computeSnapshot(nextSub));
  };

  const openTopic = (nextScope: TopicScope) => {
    setScope(nextScope);
    setSubFilter('all');
    setSearchQuery('');
    setSnapshotIds(null);
    setViewMode('runner');
  };

  const topicStats = useMemo(() => {
    return TOPICS.map((t) => {
      const qs = questions.filter(t.match);
      let correct = 0;
      let wrong = 0;
      for (const q of qs) {
        const ans = answers[q.id];
        if (ans !== undefined) {
          if (ans === q.correctIndex) correct++;
          else wrong++;
        }
      }
      const total = qs.length;
      const done = correct + wrong;
      return {
        ...t,
        total,
        done,
        correct,
        wrong,
        correctPct: total > 0 ? (correct / total) * 100 : 0,
        wrongPct: total > 0 ? (wrong / total) * 100 : 0,
      };
    });
  }, [TOPICS, questions, answers]);

  const filteredQuestions = useMemo(() => {
    const qTrimmed = searchQuery.trim();
    return questions.filter((q) => {
      if (scope === 'critical' && !q.isCritical) return false;
      if (typeof scope === 'number' && q.chapterId !== scope) return false;

      if (subFilter === 'unanswered' || subFilter === 'wrong' || subFilter === 'bookmarked') {
        if (snapshotIds && !snapshotIds.has(q.id)) return false;
      }
      if (subFilter === 'critical' && !q.isCritical) return false;
      if (subFilter === 'with-image' && !q.image) return false;

      if (qTrimmed) {
        const hay = `${q.id} ${q.question} ${q.options.join(' ')}`;
        if (!matchesVietnameseQuery(hay, qTrimmed)) return false;
      }
      return true;
    });
  }, [questions, scope, subFilter, searchQuery, snapshotIds]);

  const initialIndex = useMemo(() => {
    if (!initialFilter?.questionId) return 0;
    const idx = filteredQuestions.findIndex((q) => q.id === initialFilter.questionId);
    return idx >= 0 ? idx : 0;
  }, [initialFilter?.questionId, filteredQuestions]);

  if (viewMode === 'topics') {
    return (
      <div className="max-w-3xl mx-auto space-y-4">
        {/* Header bar */}
        <div className="glass-card rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
              Học theo chủ đề • {config.label}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
              Chọn 1 trong {TOPICS.length} chủ đề bên dưới để bắt đầu ôn luyện, hoặc mở toàn bộ {questions.length} câu.
            </p>
          </div>
          <button
            type="button"
            onClick={() => openTopic('all')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/40 dark:border-sky-400/40 text-sky-700 dark:text-sky-300 text-xs sm:text-sm font-bold transition"
          >
            <BookOpen className="w-4 h-4" />
            Ôn toàn bộ {questions.length} câu
          </button>
        </div>

        {/* 6 Topic Cards matching 473.jpg */}
        <div className="flex flex-col gap-3">
          {topicStats.map((t) => (
            <button
              key={String(t.scope)}
              type="button"
              onClick={() => openTopic(t.scope)}
              className="w-full rounded-2xl bg-white hover:bg-sky-50/70 dark:bg-[#161E2E] dark:hover:bg-[#1C263B] border border-slate-200 dark:border-white/10 hover:border-sky-500/50 dark:hover:border-sky-400/45 p-4 sm:p-5 text-left flex items-center gap-4 transition-all shadow-sm dark:shadow-md"
            >
              {/* Circular blue-tinted icon on left */}
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-sky-500/15 border border-sky-500/25 dark:border-sky-400/25 flex items-center justify-center shrink-0">
                {t.icon}
              </div>

              {/* Right 3 rows */}
              <div className="flex-1 min-w-0 space-y-2">
                {/* Row 1: Title */}
                <div className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">
                  {t.title}
                </div>

                {/* Row 2: Segmented Progress Bar (green = correct, red = wrong, slate = remaining) */}
                <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-[#334155] overflow-hidden flex">
                  {t.correctPct > 0 && (
                    <div
                      className="h-full bg-[#22C55E] transition-all duration-300"
                      style={{ width: `${t.correctPct}%` }}
                    />
                  )}
                  {t.wrongPct > 0 && (
                    <div
                      className="h-full bg-[#EF4444] transition-all duration-300"
                      style={{ width: `${t.wrongPct}%` }}
                    />
                  )}
                </div>

                {/* Row 3: Đã học X/Y | A đúng  B sai */}
                <div className="flex items-center justify-between text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">
                  <span className="tabular-nums">
                    Đã học <strong className="text-slate-800 dark:text-slate-200">{t.done}/{t.total}</strong>
                  </span>
                  <span className="tabular-nums flex items-center gap-3">
                    <span>
                      <strong className="text-slate-800 dark:text-slate-200">{t.correct}</strong> đúng
                    </span>
                    <span>
                      <strong className="text-slate-800 dark:text-slate-200">{t.wrong}</strong> sai
                    </span>
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Scope & Filters Toolbar */}
      <div className="glass-card rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setViewMode('topics')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-300 dark:border-white/15 text-slate-800 dark:text-slate-200 text-xs font-bold transition mr-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Học theo chủ đề
            </button>

            <button
              type="button"
              onClick={() => selectScope('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                scope === 'all'
                  ? 'bg-sky-500/20 border-sky-500/50 dark:border-sky-400/50 text-sky-700 dark:text-sky-300'
                  : 'bg-slate-100 dark:bg-slate-900/60 border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/5'
              }`}
            >
              Tất cả ({questions.length})
            </button>
            <button
              type="button"
              onClick={() => selectScope('critical')}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                scope === 'critical'
                  ? 'bg-red-500/25 border-red-500 dark:border-red-400 text-red-800 dark:text-red-200 shadow-sm shadow-red-500/20'
                  : 'bg-red-500/10 border-red-500/35 text-red-700 dark:text-red-300 hover:bg-red-500/20'
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              {config.criticalTotal} Điểm liệt
            </button>
            {chapters.map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => selectScope(ch.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                  scope === ch.id
                    ? 'bg-sky-500/20 border-sky-500/50 dark:border-sky-400/50 text-sky-700 dark:text-sky-300'
                    : 'bg-slate-100 dark:bg-slate-900/60 border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/5'
                }`}
              >
                Ch.{ch.id}: {ch.shortTitle} ({ch.count})
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm số câu hoặc từ khóa..."
              className="w-full pl-9 pr-8 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-900/90 border border-slate-300 dark:border-white/15 focus:border-sky-500 dark:focus:border-sky-400 focus:outline-none text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Sub-filters */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-200 dark:border-white/10">
          <span className="text-[11px] uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 mr-1">
            Lọc nhanh:
          </span>
          {(
            [
              ['all', 'Tất cả'],
              ['unanswered', 'Chưa làm'],
              ['wrong', 'Đang sai'],
              ['critical', 'Điểm liệt'],
              ['bookmarked', 'Đánh dấu'],
            ] as [SubFilter, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => selectSubFilter(key)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition ${
                subFilter === key
                  ? 'bg-slate-200 dark:bg-white/15 text-slate-900 dark:text-white border border-slate-300 dark:border-white/25'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 border border-transparent'
              }`}
            >
              {label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => selectSubFilter(subFilter === 'with-image' ? 'all' : 'with-image')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border transition ${
              subFilter === 'with-image'
                ? 'bg-amber-400/20 border-amber-500/50 dark:border-amber-400/50 text-amber-800 dark:text-amber-200'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 border-transparent'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            Chỉ xem câu có hình ảnh
          </button>

          <span className="ml-auto text-xs text-slate-500 dark:text-slate-400">
            Hiển thị <strong className="text-sky-600 dark:text-sky-400">{filteredQuestions.length}</strong> câu
          </span>
        </div>
      </div>

      <QuestionRunner
        key={`${scope}-${subFilter}`}
        questions={filteredQuestions}
        mode="study"
        initialIndex={initialIndex}
        emptyMessage="Không tìm thấy câu hỏi nào khớp với điều kiện lọc."
      />
    </div>
  );
};
