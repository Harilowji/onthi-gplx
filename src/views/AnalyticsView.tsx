import React, { useMemo } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Award, CheckCircle2, Eye, ShieldAlert, TrendingUp, XCircle } from 'lucide-react';
import type { ExamResult } from '../types';
import { useActiveBank, useAppStore } from '../store/useAppStore';

interface AnalyticsViewProps {
  onReviewExam: (result: ExamResult) => void;
  onStartExam: () => void;
}

function getEvenYAxisTicks(total: number): number[] {
  if (total <= 0) return [0];
  let step = 5;
  if (total % 10 === 0) step = 10;
  else if (total % 15 === 0) step = 15;
  else if (total % 5 === 0) step = 5;
  else step = Math.max(1, Math.ceil(total / 4));

  const ticks: number[] = [];
  for (let v = 0; v <= total; v += step) {
    ticks.push(v);
  }
  if (ticks[ticks.length - 1] !== total) {
    ticks.push(total);
  }
  return ticks;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  onReviewExam,
  onStartExam,
}) => {
  const settings = useAppStore((s) => s.settings);
  const { licenseClass, config, questions, chapters, answers, examHistory } = useActiveBank();
  const isDark = settings.theme !== 'light';

  const classExamHistory = useMemo(
    () => examHistory.filter((r) => (r.licenseClass ?? 'A') === licenseClass),
    [examHistory, licenseClass],
  );

  const yAxisTicks = useMemo(
    () => getEvenYAxisTicks(config.totalQuestions),
    [config.totalQuestions],
  );

  const stats = useMemo(() => {
    const critCorrect = questions.filter(
      (q) => q.isCritical && answers[q.id] === q.correctIndex,
    ).length;
    const totalAnswered = Object.keys(answers).length;
    const totalCorrect = questions.filter((q) => answers[q.id] === q.correctIndex).length;

    const recent5 = classExamHistory.slice(0, 5);
    const recent5PassRate = recent5.length
      ? Math.round((recent5.filter((r) => r.passed).length / recent5.length) * 100)
      : 0;

    const chapterStats = chapters.map((ch) => {
      const qs = questions.filter((q) => q.chapterId === ch.id);
      const answered = qs.filter((q) => answers[q.id] !== undefined).length;
      const correct = qs.filter((q) => answers[q.id] === q.correctIndex).length;
      const pct = answered > 0 ? Math.round((correct / answered) * 100) : 0;
      return {
        ...ch,
        answered,
        correct,
        accuracyPct: pct,
        coveragePct: Math.round((correct / ch.count) * 100),
      };
    });

    const chartData = [...classExamHistory]
      .slice(0, 15)
      .reverse()
      .map((r, i) => ({
        name: `Lần ${i + 1}`,
        score: r.correctCount,
        passed: r.passed ? 'ĐẠT' : r.failedCritical ? 'LIỆT' : 'TRƯỢT',
      }));

    return {
      critCorrect,
      totalAnswered,
      totalCorrect,
      recent5PassRate,
      recent5Count: recent5.length,
      chapterStats,
      chartData,
    };
  }, [questions, chapters, answers, classExamHistory]);

  return (
    <div className="space-y-6">
      {/* Top Readiness Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass-card rounded-2xl p-5 flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-emerald-500/15 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400">
            <Award className="w-7 h-7" />
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400 font-semibold uppercase">
              Tỷ lệ đậu 5 đề gần nhất
            </div>
            <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">
              {stats.recent5Count > 0 ? `${stats.recent5PassRate}%` : 'Chưa thi'}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {stats.recent5Count > 0
                ? `Dựa trên ${stats.recent5Count} đề thi thử gần đây`
                : 'Hãy làm ít nhất 1 đề thi thử'}
            </div>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5 flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-red-500/15 dark:bg-red-500/20 text-red-600 dark:text-red-400">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400 font-semibold uppercase">
              Làm chủ {config.criticalTotal} câu điểm liệt
            </div>
            <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">
              {stats.critCorrect} / {config.criticalTotal} câu
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {stats.critCorrect === config.criticalTotal
                ? 'Đã thuộc 100% câu điểm liệt!'
                : `Cần đạt ${config.criticalTotal}/${config.criticalTotal} trước khi đi thi thật`}
            </div>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5 flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-sky-500/15 dark:bg-sky-500/20 text-sky-600 dark:text-sky-400">
            <TrendingUp className="w-7 h-7" />
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400 font-semibold uppercase">
              Độ phủ {questions.length} câu ôn tập
            </div>
            <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">
              {stats.totalCorrect} / {questions.length} đúng
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Đã làm {stats.totalAnswered}/{questions.length} câu (Học tập &amp; Thi thử)
            </div>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Exam Score Progression Chart */}
        <div className="lg:col-span-7 glass-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Biểu đồ điểm thi thử</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Ngưỡng đạt {config.label}: từ {config.passScore}/{config.totalQuestions} câu trở lên (đường nét đứt)
              </p>
            </div>
            {classExamHistory.length === 0 && (
              <button
                type="button"
                onClick={onStartExam}
                className="px-3.5 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs transition"
              >
                Thi thử ngay
              </button>
            )}
          </div>

          <div className="h-64 w-full">
            {stats.chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.chartData} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#38BDF8" stopOpacity={0.45} />
                      <stop offset="95%" stopColor="#38BDF8" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)'}
                  />
                  <XAxis dataKey="name" stroke={isDark ? '#94A3B8' : '#64748B'} fontSize={11} />
                  <YAxis
                    domain={[0, config.totalQuestions]}
                    ticks={yAxisTicks}
                    allowDecimals={false}
                    stroke={isDark ? '#94A3B8' : '#64748B'}
                    fontSize={11}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                      border: isDark ? '1px solid rgba(255,255,255,0.15)' : '1px solid rgba(15,23,42,0.12)',
                      borderRadius: '10px',
                      color: isDark ? '#F8FAFC' : '#0F172A',
                      fontSize: '12px',
                    }}
                  />
                  <ReferenceLine
                    y={config.passScore}
                    stroke="#22C55E"
                    strokeDasharray="5 5"
                    label={{ value: `Đạt ${config.passScore}/${config.totalQuestions}`, fill: '#22C55E', fontSize: 11, position: 'insideTopRight' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="score"
                    name="Số câu đúng"
                    stroke="#38BDF8"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#scoreGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-900/60 border border-dashed border-slate-300 dark:border-white/10 text-xs sm:text-sm text-slate-500 dark:text-slate-400 px-4 text-center">
                Chưa có dữ liệu thi thử {config.label}. Hoàn thành một bài thi {config.totalQuestions} câu để xem biểu đồ tiến bộ!
              </div>
            )}
          </div>
        </div>

        {/* Chapter Accuracy Bars */}
        <div className="lg:col-span-5 glass-card rounded-2xl p-5 space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Tỷ lệ làm đúng theo {chapters.length} chương</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Giúp nhận biết ngay phần đang yếu (Quy tắc, Biển báo hay Sa hình)
            </p>
          </div>

          <div className="space-y-3.5">
            {stats.chapterStats.map((ch) => (
              <div key={ch.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    Ch.{ch.id}: {ch.shortTitle}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                    Đúng <strong className="text-slate-900 dark:text-white">{ch.correct}/{ch.count}</strong>
                    {ch.answered > 0 ? ` (${ch.accuracyPct}% đã làm)` : ''}
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-900 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${ch.coveragePct}%`,
                      backgroundColor: ch.accentColor,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Exam History List */}
      <div className="glass-card rounded-2xl p-5 space-y-3">
        <h3 className="text-base font-bold text-slate-900 dark:text-white">
          Lịch sử các lần thi thử {config.label} ({classExamHistory.length})
        </h3>
        {classExamHistory.length === 0 ? (
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Bạn chưa hoàn thành bài thi thử nào cho {config.label}.
          </p>
        ) : (
          <div className="space-y-2.5">
            {classExamHistory.map((item) => {
              const dt = new Date(item.dateISO).toLocaleString('vi-VN');
              const m = Math.floor(item.durationUsedSec / 60);
              const s = item.durationUsedSec % 60;
              return (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-100 dark:bg-slate-900/70 border border-slate-200 dark:border-white/10"
                >
                  <div className="flex items-center gap-3">
                    {item.passed ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 dark:text-emerald-400 shrink-0" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-500 dark:text-red-400 shrink-0" />
                    )}
                    <div>
                      <div className="text-sm font-bold text-slate-900 dark:text-white flex flex-wrap items-center gap-2">
                        <span>{item.title}</span>
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-extrabold ${
                            item.passed
                              ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                              : 'bg-red-500/20 text-red-700 dark:text-red-300'
                          }`}
                        >
                          {item.passed
                            ? 'ĐẠT'
                            : item.failedCritical
                              ? 'KHÔNG ĐẠT (LIỆT)'
                              : 'KHÔNG ĐẠT'}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Đúng {item.correctCount}/{item.totalCount} câu • Thời gian {m}p {s}s • {dt}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onReviewExam(item)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/40 dark:border-sky-400/35 text-sky-700 dark:text-sky-300 text-xs font-bold transition"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Xem lại bài thi
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
