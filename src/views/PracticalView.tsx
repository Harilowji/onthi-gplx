import React, { useState } from 'react';
import { AlertTriangle, Award, CheckCircle2, Info, ShieldAlert } from 'lucide-react';

type ExerciseId = 1 | 2 | 3 | 4;

interface ExerciseInfo {
  id: ExerciseId;
  title: string;
  dimensions: string;
  goal: string;
  steps: string[];
  mistakes: string[];
}

const EXERCISES: ExerciseInfo[] = [
  {
    id: 1,
    title: 'Bài 1: Đi qua hình số 8',
    dimensions: 'Bán kính vòng ngoài 3,0 m • Bán kính vòng trong 2,3 m • Chiều rộng làn 0,7 m',
    goal: 'Điều khiển xe giữ thăng bằng ôm trọn 1,5 vòng hình số 8 liên tục không chạm vạch, không chống chân.',
    steps: [
      'Xuất phát từ vạch chuẩn khi có hiệu lệnh loa, đi vào cửa hình số 8 (ưu tiên đi số 2 hoặc số 3 cho xe côn tay êm ga).',
      'Vòng 1: Ôm cua theo cung tròn bên trái vòng trên, mắt nhìn xa về phía đỉnh cung tiếp theo (không nhìn xuống bánh trước).',
      'Chuyển nhịp sang vòng dưới: Giữ ga đều, rà nhẹ phanh sau (tuyệt đối không bóp phanh trước khi đang nghiêng xe).',
      'Hoàn thành vòng dưới rồi rẽ phải đi thẳng ra cửa thoát sang Bài 2.',
    ],
    mistakes: [
      'Cán vạch cảm biến đen/vàng (-5 điểm/lần).',
      'Chống chân xuống đất (-5 điểm/lần).',
      'Đi ngược chiều mũi tên hoặc đi ra ngoài hình bằng cả 2 bánh (truất quyền thi).',
    ],
  },
  {
    id: 2,
    title: 'Bài 2: Đi qua vạch đường thẳng',
    dimensions: 'Chiều dài 18 m • Chiều rộng làn 0,6 m',
    goal: 'Giữ xe đi thẳng ổn định trong dải làn hẹp 60 cm, không lạng tay lái.',
    steps: [
      'Sau khi thoát khỏi hình số 8, căn bánh trước vào chính giữa làn đường thẳng.',
      'Giữ đều tay ga ở tốc độ vừa phải (~12–15 km/h); đi quá chậm xe dễ bị rung lắc.',
      'Nhìn thẳng về cuối vạch thẳng để thân xe tự cân bằng.',
    ],
    mistakes: [
      'Bánh xe đè vạch giới hạn hai bên (-5 điểm/lần).',
      'Chết máy hoặc chống chân (-5 điểm/lần).',
    ],
  },
  {
    id: 3,
    title: 'Bài 3: Đi qua đường có vạch cản (Ziczac)',
    dimensions: 'Chiều dài 18 m • Khoảng cách các vạch cản lệch nhau 1,5 m',
    goal: 'Đánh lái luồn lách nhịp nhàng tránh các thanh/vạch cản nhô từ hai phía vào làn.',
    steps: [
      'Đi chậm ổn định bằng số 2, kết hợp rà côn (nếu xe côn tay) và giữ thăng bằng bằng thân người.',
      'Mắt luôn nhìn trước 1 nhịp vạch cản kế tiếp để căn góc mở lái rộng ở đầu cua.',
      'Không bóp phanh trước đột ngột khi đang bẻ lái.',
    ],
    mistakes: [
      'Bánh xe chạm vào vạch cản hoặc vạch biên (-5 điểm/lần).',
      'Bỏ qua vạch cản không đi qua (truất quyền thi).',
    ],
  },
  {
    id: 4,
    title: 'Bài 4: Đi qua đường gồ ghề',
    dimensions: 'Chiều dài 15 m • Các gờ giảm tốc cao 5 cm đặt cách đều 1,5 m',
    goal: 'Vượt qua chuỗi gờ mấp mô mà không tắt máy, không mất lái, không chống chân về tới đích.',
    steps: [
      'Giữ vững tay lái bằng hai tay, không ghì cứng khuỷu tay để tay lái hấp thụ xóc tự nhiên.',
      'Vào số thấp (số 1 hoặc số 2), giữ ga nhẹ ổn định để xe có lực kéo leo qua từng gờ, tránh bị chết máy.',
      'Qua hết vạch kết thúc để máy chấm điểm tự động báo hoàn thành bài thi.',
    ],
    mistakes: [
      'Để xe chết máy khi leo gờ (-5 điểm/lần).',
      'Chống chân hoặc ngã xe (ngã xe bị truất quyền thi).',
    ],
  },
];

export const PracticalView: React.FC = () => {
  const [activeId, setActiveId] = useState<ExerciseId>(1);
  const active = EXERCISES.find((e) => e.id === activeId)!;

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="glass-card rounded-2xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/15 border border-teal-500/35 text-teal-700 dark:text-teal-300 text-xs font-bold mb-2">
            SÁT HẠCH THỰC HÀNH HẠNG A (MÔ TÔ &gt; 125 cm³)
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
            4 Bài thi Sa hình liên hoàn &amp; Quy chuẩn chấm điểm
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Tổng điểm xuất phát: <strong className="text-slate-900 dark:text-white">100 điểm</strong> • Điểm đạt:{' '}
            <strong className="text-emerald-600 dark:text-emerald-400">&ge; 80 / 100 điểm</strong> • Chấm tự động bằng chip cảm biến.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-4 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-center">
            <div className="text-[11px] text-emerald-700 dark:text-emerald-300 font-semibold">Điểm đạt tối thiểu</div>
            <div className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400">80 / 100</div>
          </div>
        </div>
      </div>

      {/* Tabs + Technical SVG Diagram */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 glass-card rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap gap-2">
            {EXERCISES.map((ex) => (
              <button
                key={ex.id}
                type="button"
                onClick={() => setActiveId(ex.id)}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border transition ${
                  activeId === ex.id
                    ? 'bg-teal-500/15 border-teal-500 text-teal-700 dark:bg-teal-400/20 dark:border-teal-400 dark:text-teal-200'
                    : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200 dark:bg-slate-900/70 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5'
                }`}
              >
                Bài {ex.id}
              </button>
            ))}
          </div>

          {/* Precision Technical SVG Canvas */}
          <div className="bg-[#08101E] rounded-2xl border border-slate-300 dark:border-white/10 p-4 overflow-hidden">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span className="font-bold text-teal-300">{active.title}</span>
              <span>{active.dimensions}</span>
            </div>

            {activeId === 1 && (
              <svg viewBox="0 0 640 340" className="w-full h-auto" aria-label="Sơ đồ bài thi hình số 8 hạng A">
                <defs>
                  <pattern id="grid1" width="20" height="20" patternUnits="userSpaceOnUse">
                    <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(148,163,184,0.12)" strokeWidth="1" />
                  </pattern>
                  <marker id="arrowCyan" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#38BDF8" />
                  </marker>
                  <marker id="arrowGold" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#F5C451" />
                  </marker>
                </defs>
                <rect width="640" height="340" fill="url(#grid1)" />

                {/* Asphalt Figure-8 Corridor */}
                <g fill="none">
                  {/* Left & Right Circles outer border */}
                  <circle cx="220" cy="170" r="118" stroke="#F8FAFC" strokeWidth="3" fill="#1E293B" fillOpacity="0.55" />
                  <circle cx="420" cy="170" r="118" stroke="#F8FAFC" strokeWidth="3" fill="#1E293B" fillOpacity="0.55" />
                  {/* Inner islands */}
                  <circle cx="220" cy="170" r="68" stroke="#F5C451" strokeWidth="2.5" fill="#0B1120" />
                  <circle cx="420" cy="170" r="68" stroke="#F5C451" strokeWidth="2.5" fill="#0B1120" />
                  {/* Clean merge junction */}
                  <rect x="295" y="130" width="50" height="80" fill="#1E293B" />
                </g>

                {/* Entry & Exit Lanes */}
                <path d="M 30 245 L 135 245" stroke="#22C55E" strokeWidth="3" strokeDasharray="6 4" markerEnd="url(#arrowCyan)" />
                <path d="M 495 255 L 610 255" stroke="#F5C451" strokeWidth="3" strokeDasharray="6 4" markerEnd="url(#arrowGold)" />

                {/* Ideal path inside Figure-8 */}
                <path
                  d="M 135 245 C 120 215, 115 110, 175 82 C 235 55, 290 105, 320 170 C 350 235, 405 280, 465 255 C 520 230, 520 110, 465 85 C 405 58, 350 105, 320 170 C 290 235, 235 280, 175 255"
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="3.5"
                  strokeDasharray="10 6"
                  markerEnd="url(#arrowCyan)"
                />

                {/* Labels & Dimensions */}
                <text x="26" y="232" fill="#22C55E" fontSize="12" fontWeight="700">1. CỬA VÀO</text>
                <text x="542" y="240" fill="#F5C451" fontSize="12" fontWeight="700">4. CỬA RA</text>
                <text x="542" y="274" fill="#CBD5E1" fontSize="11">→ Sang Bài 2</text>
                <text x="220" y="166" textAnchor="middle" fill="#94A3B8" fontSize="12" fontWeight="700">VÒNG 1</text>
                <text x="220" y="184" textAnchor="middle" fill="#F5C451" fontSize="11">R trong = 2,3m</text>
                <text x="420" y="166" textAnchor="middle" fill="#94A3B8" fontSize="12" fontWeight="700">VÒNG 2</text>
                <text x="420" y="184" textAnchor="middle" fill="#F5C451" fontSize="11">R ngoài = 3,0m</text>
                <text x="320" y="34" textAnchor="middle" fill="#CBD5E1" fontSize="12">Chiều rộng làn chạy: 0,7m (Hạng A)</text>
              </svg>
            )}

            {activeId === 2 && (
              <svg viewBox="0 0 640 260" className="w-full h-auto" aria-label="Sơ đồ bài thi vạch đường thẳng">
                <defs>
                  <pattern id="grid2" width="20" height="20" patternUnits="userSpaceOnUse">
                    <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(148,163,184,0.12)" strokeWidth="1" />
                  </pattern>
                  <marker id="arrow2" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#38BDF8" />
                  </marker>
                </defs>
                <rect width="640" height="260" fill="url(#grid2)" />

                <rect x="60" y="95" width="520" height="70" fill="#1E293B" stroke="#F8FAFC" strokeWidth="3" />
                <line x1="60" y1="95" x2="60" y2="165" stroke="#22C55E" strokeWidth="4" />
                <line x1="580" y1="95" x2="580" y2="165" stroke="#F5C451" strokeWidth="4" />
                <path d="M 35 130 L 595 130" stroke="#38BDF8" strokeWidth="3.5" strokeDasharray="10 6" markerEnd="url(#arrow2)" />

                <text x="60" y="80" fill="#22C55E" fontSize="12" fontWeight="700">VẠCH BẮT ĐẦU</text>
                <text x="580" y="80" textAnchor="end" fill="#F5C451" fontSize="12" fontWeight="700">RA BÀI 3 →</text>
                <line x1="60" y1="200" x2="580" y2="200" stroke="#94A3B8" strokeWidth="1.5" />
                <text x="320" y="220" textAnchor="middle" fill="#CBD5E1" fontSize="13" fontWeight="700">Chiều dài 18 m • Chiều rộng làn 0,6 m (60 cm)</text>
              </svg>
            )}

            {activeId === 3 && (
              <svg viewBox="0 0 640 280" className="w-full h-auto" aria-label="Sơ đồ bài thi đường có vạch cản ziczac">
                <defs>
                  <pattern id="grid3" width="20" height="20" patternUnits="userSpaceOnUse">
                    <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(148,163,184,0.12)" strokeWidth="1" />
                  </pattern>
                  <marker id="arrow3" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#38BDF8" />
                  </marker>
                </defs>
                <rect width="640" height="280" fill="url(#grid3)" />
                <rect x="60" y="75" width="520" height="125" fill="#1E293B" stroke="#F8FAFC" strokeWidth="3" />
                {/* Obstacles (vạch cản) alternating top & bottom */}
                <rect x="145" y="75" width="16" height="58" fill="#EF4444" rx="2" />
                <rect x="245" y="142" width="16" height="58" fill="#EF4444" rx="2" />
                <rect x="345" y="75" width="16" height="58" fill="#EF4444" rx="2" />
                <rect x="445" y="142" width="16" height="58" fill="#EF4444" rx="2" />

                <path
                  d="M 40 138 Q 100 138, 153 165 T 253 112 T 353 165 T 453 112 T 575 138"
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="3.5"
                  strokeDasharray="9 5"
                  markerEnd="url(#arrow3)"
                />
                <text x="60" y="60" fill="#22C55E" fontSize="12" fontWeight="700">VÀO ZICZAC</text>
                <text x="580" y="60" textAnchor="end" fill="#F5C451" fontSize="12" fontWeight="700">RA BÀI 4 →</text>
                <text x="320" y="236" textAnchor="middle" fill="#FCA5A5" fontSize="12" fontWeight="700">
                  Màu đỏ: Vạch cản cảm biến (cách nhau 1,5m) • Chạm vạch trừ 5 điểm
                </text>
              </svg>
            )}

            {activeId === 4 && (
              <svg viewBox="0 0 640 260" className="w-full h-auto" aria-label="Sơ đồ bài thi đường gồ ghề">
                <defs>
                  <pattern id="grid4" width="20" height="20" patternUnits="userSpaceOnUse">
                    <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(148,163,184,0.12)" strokeWidth="1" />
                  </pattern>
                  <marker id="arrow4" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#38BDF8" />
                  </marker>
                </defs>
                <rect width="640" height="260" fill="url(#grid4)" />
                <rect x="60" y="90" width="520" height="80" fill="#1E293B" stroke="#F8FAFC" strokeWidth="3" />
                {[120, 175, 230, 285, 340, 395, 450, 505].map((x) => (
                  <rect key={x} x={x} y="92" width="12" height="76" rx="3" fill="#F59E0B" opacity="0.85" />
                ))}
                <line x1="580" y1="80" x2="580" y2="180" stroke="#22C55E" strokeWidth="5" />
                <path d="M 40 130 L 605 130" stroke="#38BDF8" strokeWidth="3.5" strokeDasharray="10 6" markerEnd="url(#arrow4)" />
                <text x="60" y="74" fill="#38BDF8" fontSize="12" fontWeight="700">VÀO ĐƯỜNG GỒ GHỀ</text>
                <text x="580" y="74" textAnchor="end" fill="#22C55E" fontSize="12" fontWeight="700">VẠCH KẾT THÚC (ĐÍCH)</text>
                <text x="320" y="214" textAnchor="middle" fill="#FDE68A" fontSize="12" fontWeight="700">
                  Các gờ cao 5cm cách đều 1,5m • Giữ đều ga số thấp để không chết máy
                </text>
              </svg>
            )}
          </div>
        </div>

        {/* Exercise Details & Step-by-Step Tips */}
        <div className="lg:col-span-5 space-y-4">
          <div className="glass-card rounded-2xl p-5 space-y-4">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">{active.title}</h3>
              <p className="text-xs sm:text-sm text-sky-600 dark:text-sky-300 mt-1">{active.goal}</p>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Các bước thực hiện chuẩn
              </div>
              <ol className="space-y-2">
                {active.steps.map((s, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                    <span className="w-5 h-5 rounded-full bg-teal-500/20 text-teal-700 dark:text-teal-300 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span className="leading-relaxed">{s}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-white/10 space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-red-600 dark:text-red-300">
                Lỗi cần tránh ở bài này
              </div>
              <ul className="space-y-1.5">
                {active.mistakes.map((m, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs sm:text-sm text-red-700 dark:text-red-200/90">
                    <AlertTriangle className="w-4 h-4 text-red-500 dark:text-red-400 shrink-0 mt-0.5" />
                    <span>{m}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-5 space-y-2.5 border border-amber-400/35 dark:border-amber-400/25">
            <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300 font-bold text-sm">
              <Info className="w-4 h-4" />
              Mẹo đi xe côn tay / PKL (&gt;125cc) khi thi Hạng A
            </div>
            <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              <li>• Để sẵn <strong>số 2</strong> (hoặc số 1 tùy tua máy xe sát hạch) trước khi vào số 8 để máy đủ lực kéo, tránh tắt máy giữa vòng cua.</li>
              <li>• Luôn rà nhẹ <strong>phanh sau</strong> thay cho phanh trước khi muốn hãm tốc trong hình số 8 hoặc đường ziczac.</li>
              <li>• Kẹp nhẹ hai đầu gối vào bình xăng giúp giữ trọng tâm cực ổn định khi ôm cua chậm.</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Scoring & Disqualification Table */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="glass-card rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-amber-600 dark:text-amber-300 font-bold text-base">
            <Award className="w-5 h-5" />
            Lỗi bị trừ 5 điểm / lần
          </div>
          <ul className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
            {[
              'Bánh xe đè lên vạch giới hạn hình số 8, vạch đường thẳng hoặc vạch cản.',
              'Chống chân xuống đất trong lúc thực hiện bài thi.',
              'Để xe bị chết máy trong quá trình thi (mỗi lần -5 điểm).',
              'Vượt quá thời gian quy định chung (mỗi 1 phút quá giờ trừ 5 điểm).',
            ].map((item, i) => (
              <li key={i} className="flex items-start gap-2 p-2.5 rounded-xl bg-amber-500/10 border border-amber-400/25 dark:border-amber-400/20">
                <span className="text-amber-600 dark:text-amber-300 font-extrabold shrink-0">-5đ</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="glass-card rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-red-600 dark:text-red-400 font-bold text-base">
            <ShieldAlert className="w-5 h-5" />
            Lỗi truất quyền thi (Rớt trực tiếp)
          </div>
          <ul className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
            {[
              'Đi sai trình tự các bài thi hoặc đi ngược chiều quy định trong hình số 8.',
              'Cả hai bánh xe đi ra ngoài vạch giới hạn của hình bài thi.',
              'Bị ngã xe hoặc gây đổ xe trong sân sát hạch.',
              'Tổng điểm tụt xuống dưới 80 điểm (lỗi quá 4 lần trừ 5 điểm).',
            ].map((item, i) => (
              <li key={i} className="flex items-start gap-2 p-2.5 rounded-xl bg-red-500/10 border border-red-500/25">
                <CheckCircle2 className="w-4 h-4 text-red-500 dark:text-red-400 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
