import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Award, CheckCircle2, Info, ShieldAlert } from 'lucide-react';
import { useActiveBank } from '../store/useAppStore';
import { getPracticalSpec, type MotoPracticalSpec } from '../data/practicalData';

const MotoSvgDiagram: React.FC<{ spec: MotoPracticalSpec; activeId: number }> = ({ spec, activeId }) => {
  if (activeId === 1) {
    return (
      <svg viewBox="0 0 640 340" className="w-full h-auto" aria-label={`Sơ đồ bài thi hình số 8 ${spec.classTag}`}>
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

        <g fill="none">
          <circle cx="220" cy="170" r="118" stroke="#F8FAFC" strokeWidth="3" fill="#1E293B" fillOpacity="0.55" />
          <circle cx="420" cy="170" r="118" stroke="#F8FAFC" strokeWidth="3" fill="#1E293B" fillOpacity="0.55" />
          <circle cx="220" cy="170" r="68" stroke="#F5C451" strokeWidth="2.5" fill="#0B1120" />
          <circle cx="420" cy="170" r="68" stroke="#F5C451" strokeWidth="2.5" fill="#0B1120" />
          <rect x="295" y="130" width="50" height="80" fill="#1E293B" />
        </g>

        <path d="M 30 245 L 135 245" stroke="#22C55E" strokeWidth="3" strokeDasharray="6 4" markerEnd="url(#arrowCyan)" />
        <path d="M 495 255 L 610 255" stroke="#F5C451" strokeWidth="3" strokeDasharray="6 4" markerEnd="url(#arrowGold)" />

        <path
          d="M 135 245 C 120 215, 115 110, 175 82 C 235 55, 290 105, 320 170 C 350 235, 405 280, 465 255 C 520 230, 520 110, 465 85 C 405 58, 350 105, 320 170 C 290 235, 235 280, 175 255"
          fill="none"
          stroke="#38BDF8"
          strokeWidth="3.5"
          strokeDasharray="10 6"
          markerEnd="url(#arrowCyan)"
        />

        <text x="26" y="232" fill="#22C55E" fontSize="12" fontWeight="700">1. CỬA VÀO</text>
        <text x="542" y="240" fill="#F5C451" fontSize="12" fontWeight="700">4. CỬA RA</text>
        <text x="542" y="274" fill="#CBD5E1" fontSize="11">→ Sang Bài 2</text>
        <text x="220" y="166" textAnchor="middle" fill="#94A3B8" fontSize="12" fontWeight="700">VÒNG 1</text>
        <text x="220" y="184" textAnchor="middle" fill="#F5C451" fontSize="11">R trong = {spec.rIn}</text>
        <text x="420" y="166" textAnchor="middle" fill="#94A3B8" fontSize="12" fontWeight="700">VÒNG 2</text>
        <text x="420" y="184" textAnchor="middle" fill="#F5C451" fontSize="11">R ngoài = {spec.rOut}</text>
        <text x="320" y="34" textAnchor="middle" fill="#CBD5E1" fontSize="12">
          Chiều rộng làn chạy: {spec.laneWidth} ({spec.classTag})
        </text>
      </svg>
    );
  }

  if (activeId === 2) {
    return (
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
        <text x="320" y="220" textAnchor="middle" fill="#CBD5E1" fontSize="13" fontWeight="700">
          Chiều dài 18 m • Chiều rộng làn {spec.straightWidth} ({spec.classTag})
        </text>
      </svg>
    );
  }

  if (activeId === 3) {
    return (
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
        <rect x="145" y="75" width="16" height="58" fill="#EF4444" rx="2" />
        <rect x="245" y="142" width="16" height="58" fill="#EF4444" rx="2" />
        <rect x="345" y="75" width="16" height="58" fill="#EF4444" rx="2" />
        <rect x="445" y="142" width="16" height="58" fill="#EF4444" rx="2" />
        <path
          d="M 40 138 C 90 138, 110 168, 153 168 C 198 168, 208 106, 253 106 C 298 106, 308 168, 353 168 C 398 168, 408 106, 453 106 C 498 106, 520 138, 575 138"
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
    );
  }

  return (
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
  );
};

const AutoSvgDiagram: React.FC<{ activeId: number; speedLimit: string }> = ({ activeId, speedLimit }) => {
  return (
    <svg viewBox="0 0 640 280" className="w-full h-auto" aria-label={`Sơ đồ minh họa bài thi ô tô số ${activeId}`}>
      <defs>
        <pattern id="autoGrid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(148,163,184,0.12)" strokeWidth="1" />
        </pattern>
        <marker id="autoArrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#38BDF8" />
        </marker>
        <marker id="autoRevArrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#F5C451" />
        </marker>
      </defs>
      <rect width="640" height="280" fill="url(#autoGrid)" />

      {/* Bài 1: Xuất phát */}
      {activeId === 1 && (
        <>
          <rect x="60" y="95" width="520" height="90" fill="#1E293B" stroke="#F8FAFC" strokeWidth="2.5" />
          <line x1="250" y1="95" x2="250" y2="185" stroke="#22C55E" strokeWidth="5" />
          <line x1="390" y1="95" x2="390" y2="185" stroke="#F5C451" strokeWidth="3" strokeDasharray="6 4" />
          <rect x="115" y="118" width="95" height="44" rx="8" fill="#0EA5E9" fillOpacity="0.28" stroke="#38BDF8" strokeWidth="2.5" />
          <circle cx="206" cy="122" r="5" fill="#F59E0B" />
          <path d="M 218 140 L 535 140" stroke="#38BDF8" strokeWidth="3.5" strokeDasharray="10 6" markerEnd="url(#autoArrow)" />
          <text x="162" y="145" textAnchor="middle" fill="#E0F2FE" fontSize="11" fontWeight="700">XE THI</text>
          <text x="195" y="82" textAnchor="middle" fill="#F59E0B" fontSize="11" fontWeight="700">Bật xi-nhan TRÁI</text>
          <text x="250" y="212" textAnchor="middle" fill="#22C55E" fontSize="12" fontWeight="700">VẠCH XUẤT PHÁT</text>
          <text x="390" y="82" textAnchor="middle" fill="#F5C451" fontSize="11" fontWeight="700">Sau "tính toong" (≤5m): Tắt xi-nhan</text>
          <text x="320" y="250" textAnchor="middle" fill="#CBD5E1" fontSize="12">Thắt dây an toàn • Nhả phanh tay • Xuất phát trong 20s</text>
        </>
      )}

      {/* Bài 2 & Bài 8: Dừng trước vạch (Người đi bộ / Đường sắt) */}
      {(activeId === 2 || activeId === 8) && (
        <>
          <rect x="60" y="90" width="520" height="96" fill="#1E293B" stroke="#F8FAFC" strokeWidth="2.5" />
          <rect x="330" y="92" width="38" height="92" fill="#22C55E" fillOpacity="0.18" />
          <line x1="368" y1="90" x2="368" y2="186" stroke="#F8FAFC" strokeWidth="5" />
          {activeId === 2 ? (
            [98, 114, 130, 146, 162, 174].map((y) => (
              <rect key={y} x="392" y={y} width="54" height="9" fill="#CBD5E1" opacity="0.85" />
            ))
          ) : (
            <>
              <line x1="418" y1="76" x2="418" y2="200" stroke="#F59E0B" strokeWidth="4" />
              <line x1="446" y1="76" x2="446" y2="200" stroke="#F59E0B" strokeWidth="4" />
              {[86, 106, 126, 146, 166, 186].map((y) => (
                <line key={y} x1="408" y1={y} x2="456" y2={y} stroke="#94A3B8" strokeWidth="3" />
              ))}
            </>
          )}
          <rect x="248" y="116" width="96" height="44" rx="8" fill="#0EA5E9" fillOpacity="0.28" stroke="#38BDF8" strokeWidth="2.5" />
          <path d="M 90 138 L 236 138" stroke="#38BDF8" strokeWidth="3" strokeDasharray="8 5" markerEnd="url(#autoArrow)" />
          <text x="296" y="143" textAnchor="middle" fill="#E0F2FE" fontSize="11" fontWeight="700">DỪNG HẲN</text>
          <text x="349" y="78" textAnchor="middle" fill="#22C55E" fontSize="11" fontWeight="700">Vùng đạt ≤ 50cm</text>
          <text x="430" y="218" textAnchor="middle" fill="#F5C451" fontSize="12" fontWeight="700">
            {activeId === 2 ? 'VẠCH NGƯỜI ĐI BỘ' : 'GIAO CẮT ĐƯỜNG SẮT'}
          </text>
          <text x="320" y="252" textAnchor="middle" fill="#CBD5E1" fontSize="12">
            Căn điểm chuẩn vai/gương tới cột STOP • Dừng sai vị trí -5 điểm
          </text>
        </>
      )}

      {/* Bài 3: Dốc Đề-pa */}
      {activeId === 3 && (
        <>
          <path d="M 40 215 L 150 215 L 330 115 L 445 115 L 580 215 L 605 215" fill="none" stroke="#F8FAFC" strokeWidth="4" />
          <path d="M 40 215 L 150 215 L 330 115 L 445 115 L 580 215 L 605 215 L 605 245 L 40 245 Z" fill="#1E293B" fillOpacity="0.7" />
          <line x1="280" y1="120" x2="280" y2="165" stroke="#EF4444" strokeWidth="4" />
          <g transform="translate(185,152) rotate(-29)">
            <rect x="0" y="0" width="84" height="36" rx="7" fill="#0EA5E9" fillOpacity="0.35" stroke="#38BDF8" strokeWidth="2.5" />
            <text x="42" y="22" textAnchor="middle" fill="#E0F2FE" fontSize="10" fontWeight="700">ĐỀ-PA</text>
          </g>
          <path d="M 285 115 L 365 92" stroke="#22C55E" strokeWidth="3" strokeDasharray="7 4" markerEnd="url(#autoArrow)" />
          <text x="280" y="102" textAnchor="middle" fill="#FCA5A5" fontSize="12" fontWeight="700">VẠCH STOP (Quá vạch = LOẠI)</text>
          <text x="155" y="128" fill="#F5C451" fontSize="11" fontWeight="700">Tụt &gt; 50cm = LOẠI</text>
          <text x="445" y="100" textAnchor="middle" fill="#22C55E" fontSize="11" fontWeight="700">Vượt đỉnh trong 30s</text>
          <text x="320" y="264" textAnchor="middle" fill="#CBD5E1" fontSize="12">
            Mẹo: Dừng sớm nhẹ trước vạch • Nhả côn rung đầu xe rồi thả phanh lên ga êm
          </text>
        </>
      )}

      {/* Bài 4: Vệt bánh xe + Vuông góc */}
      {activeId === 4 && (
        <>
          <path d="M 50 185 L 320 185 L 320 95 L 490 95 L 490 195 L 590 195" fill="none" stroke="#1E293B" strokeWidth="68" strokeLinejoin="miter" />
          <path d="M 50 151 L 286 151 L 286 61 L 524 61 L 524 161 L 590 161" fill="none" stroke="#F8FAFC" strokeWidth="2.5" />
          <path d="M 50 219 L 354 219 L 354 129 L 456 129 L 456 229 L 590 229" fill="none" stroke="#F8FAFC" strokeWidth="2.5" />
          {/* Vệt bánh xe bên phải (hàng đinh) */}
          <rect x="105" y="196" width="135" height="16" fill="#EF4444" fillOpacity="0.25" stroke="#EF4444" strokeWidth="2" />
          <path d="M 60 185 L 320 185 L 320 95 L 490 95 L 490 195 L 580 195" fill="none" stroke="#38BDF8" strokeWidth="3" strokeDasharray="9 5" markerEnd="url(#autoArrow)" />
          <text x="172" y="242" textAnchor="middle" fill="#FCA5A5" fontSize="11" fontWeight="700">HÀNG ĐINH (Bánh phải lọt giữa)</text>
          <text x="405" y="46" textAnchor="middle" fill="#F5C451" fontSize="12" fontWeight="700">ĐƯỜNG HẸP VUÔNG GÓC (CHỮ Z)</text>
          <text x="320" y="266" textAnchor="middle" fill="#CBD5E1" fontSize="11.5">
            Chỉnh thẳng thân xe trước hàng đinh • Vai ngang góc cua đánh hết lái
          </text>
        </>
      )}

      {/* Bài 5: Ngã tư đèn tín hiệu */}
      {activeId === 5 && (
        <>
          <rect x="250" y="25" width="140" height="230" fill="#1E293B" />
          <rect x="70" y="95" width="500" height="90" fill="#1E293B" />
          <line x1="70" y1="95" x2="250" y2="95" stroke="#F8FAFC" strokeWidth="2.5" />
          <line x1="390" y1="95" x2="570" y2="95" stroke="#F8FAFC" strokeWidth="2.5" />
          <line x1="70" y1="185" x2="250" y2="185" stroke="#F8FAFC" strokeWidth="2.5" />
          <line x1="390" y1="185" x2="570" y2="185" stroke="#F8FAFC" strokeWidth="2.5" />
          {/* Vạch vàng dừng */}
          <line x1="238" y1="97" x2="238" y2="183" stroke="#F5C451" strokeWidth="5" />
          {/* Cột đèn */}
          <rect x="398" y="42" width="24" height="58" rx="6" fill="#0F172A" stroke="#64748B" strokeWidth="2" />
          <circle cx="410" cy="55" r="5" fill="#EF4444" />
          <circle cx="410" cy="71" r="5" fill="#F59E0B" />
          <circle cx="410" cy="87" r="5" fill="#22C55E" />
          <path d="M 110 140 L 520 140" stroke="#38BDF8" strokeWidth="3.5" strokeDasharray="10 6" markerEnd="url(#autoArrow)" />
          <path d="M 270 140 Q 320 140, 320 65" fill="none" stroke="#F5C451" strokeWidth="2.5" strokeDasharray="6 4" markerEnd="url(#autoRevArrow)" />
          <text x="165" y="78" textAnchor="middle" fill="#F5C451" fontSize="11" fontWeight="700">Dừng trước vạch vàng</text>
          <text x="485" y="75" fill="#22C55E" fontSize="11" fontWeight="700">Đèn xanh qua ≤ 20s</text>
          <text x="320" y="268" textAnchor="middle" fill="#FCA5A5" fontSize="12" fontWeight="700">
            Vượt đèn đỏ: -10 điểm • Rẽ trái/phải quên xi-nhan: -5 điểm
          </text>
        </>
      )}

      {/* Bài 6: Đường vòng quanh co (chữ S) */}
      {activeId === 6 && (
        <>
          <path
            d="M 65 205 C 145 205, 165 85, 295 85 C 405 85, 425 195, 575 195"
            fill="none"
            stroke="#1E293B"
            strokeWidth="76"
            strokeLinecap="round"
          />
          <path
            d="M 65 167 C 135 167, 155 47, 295 47 C 415 47, 435 157, 575 157"
            fill="none"
            stroke="#F8FAFC"
            strokeWidth="2.5"
          />
          <path
            d="M 65 243 C 155 243, 175 123, 295 123 C 395 123, 415 233, 575 233"
            fill="none"
            stroke="#F8FAFC"
            strokeWidth="2.5"
          />
          <path
            d="M 65 205 C 150 205, 175 80, 295 80 C 400 80, 420 198, 570 198"
            fill="none"
            stroke="#38BDF8"
            strokeWidth="3.5"
            strokeDasharray="10 6"
            markerEnd="url(#autoArrow)"
          />
          <text x="115" y="136" fill="#22C55E" fontSize="11" fontWeight="700">1. Bám mép phải</text>
          <text x="410" y="65" fill="#F5C451" fontSize="11" fontWeight="700">2. Bám mép trái</text>
          <text x="320" y="266" textAnchor="middle" fill="#CBD5E1" fontSize="12">
            Nguyên tắc “Tiến bám lưng” • Đi chậm đều ({speedLimit}) • Đè vạch -5đ
          </text>
        </>
      )}

      {/* Bài 7: Ghép xe dọc vào nơi đỗ */}
      {activeId === 7 && (
        <>
          {/* Đường ngoài */}
          <rect x="45" y="155" width="550" height="75" fill="#1E293B" stroke="#F8FAFC" strokeWidth="2.5" />
          {/* Chuồng dọc */}
          <rect x="275" y="40" width="90" height="118" fill="#1E293B" stroke="#F8FAFC" strokeWidth="2.5" />
          <line x1="278" y1="68" x2="362" y2="68" stroke="#F5C451" strokeWidth="4" />
          <rect x="298" y="64" width="44" height="72" rx="7" fill="#22C55E" fillOpacity="0.22" stroke="#22C55E" strokeWidth="2" />
          {/* Quỹ đạo tiến 45 độ rồi lùi vào */}
          <path d="M 85 192 L 320 192 Q 390 192, 435 168" fill="none" stroke="#38BDF8" strokeWidth="3" strokeDasharray="8 5" markerEnd="url(#autoArrow)" />
          <path d="M 435 168 Q 340 165, 320 98" fill="none" stroke="#F5C451" strokeWidth="3.5" strokeDasharray="7 4" markerEnd="url(#autoRevArrow)" />
          <text x="320" y="30" textAnchor="middle" fill="#22C55E" fontSize="11.5" fontWeight="700">CHUỒNG DỌC (Qua vạch vàng báo "TU")</text>
          <text x="485" y="145" fill="#F5C451" fontSize="11" fontWeight="700">Lùi hết lái trái</text>
          <text x="165" y="144" fill="#38BDF8" fontSize="11" fontWeight="700">Tiến cách cửa 30–40cm</text>
          <text x="320" y="258" textAnchor="middle" fill="#CBD5E1" fontSize="12">
            Giới hạn 2 phút • Ra chuồng: vai qua mép cửa mới đánh hết lái phải
          </text>
        </>
      )}

      {/* Bài 9: Thay đổi số trên đường bằng */}
      {activeId === 9 && (
        <>
          <rect x="50" y="100" width="540" height="84" fill="#1E293B" stroke="#F8FAFC" strokeWidth="2.5" />
          <line x1="165" y1="90" x2="165" y2="194" stroke="#22C55E" strokeWidth="4" />
          <line x1="355" y1="90" x2="355" y2="194" stroke="#38BDF8" strokeWidth="4" />
          <line x1="510" y1="90" x2="510" y2="194" stroke="#F5C451" strokeWidth="4" />
          <path d="M 70 142 L 560 142" stroke="#38BDF8" strokeWidth="3.5" strokeDasharray="10 6" markerEnd="url(#autoArrow)" />
          <text x="165" y="76" textAnchor="middle" fill="#22C55E" fontSize="11" fontWeight="700">Bắt đầu (Tính toong)</text>
          <text x="260" y="128" textAnchor="middle" fill="#38BDF8" fontSize="11.5" fontWeight="700">25m: Lên số 2 ≥ 24 km/h</text>
          <text x="355" y="76" textAnchor="middle" fill="#38BDF8" fontSize="11" fontWeight="700">Biển Tối thiểu 20</text>
          <text x="432" y="168" textAnchor="middle" fill="#F5C451" fontSize="11.5" fontWeight="700">Phanh &lt;20 km/h + Về số 1</text>
          <text x="510" y="76" textAnchor="middle" fill="#F5C451" fontSize="11" fontWeight="700">Biển Tối đa 20</text>
          <text x="320" y="236" textAnchor="middle" fill="#CBD5E1" fontSize="12">
            Xe hạng C/D đạt ≥ 20 km/h trong 25m đầu • Sai số hoặc thiếu tốc độ -5 điểm
          </text>
        </>
      )}

      {/* Bài 10: Ghép xe ngang vào nơi đỗ */}
      {activeId === 10 && (
        <>
          <rect x="45" y="65" width="550" height="75" fill="#1E293B" stroke="#F8FAFC" strokeWidth="2.5" />
          {/* Chuồng ngang bên phải */}
          <rect x="215" y="140" width="165" height="72" fill="#1E293B" stroke="#F8FAFC" strokeWidth="2.5" />
          <line x1="222" y1="205" x2="373" y2="205" stroke="#F5C451" strokeWidth="3.5" />
          <rect x="245" y="156" width="105" height="40" rx="7" fill="#22C55E" fillOpacity="0.22" stroke="#22C55E" strokeWidth="2" />
          <path d="M 85 102 L 455 102" stroke="#38BDF8" strokeWidth="3" strokeDasharray="8 5" markerEnd="url(#autoArrow)" />
          <path d="M 455 102 Q 405 125, 360 160 Q 335 178, 295 176" fill="none" stroke="#F5C451" strokeWidth="3.5" strokeDasharray="7 4" markerEnd="url(#autoRevArrow)" />
          <text x="455" y="88" textAnchor="middle" fill="#38BDF8" fontSize="11" fontWeight="700">1. Dừng song song mốc</text>
          <text x="472" y="168" fill="#F5C451" fontSize="11" fontWeight="700">2. Lùi 45° → Trả thẳng</text>
          <text x="472" y="186" fill="#F5C451" fontSize="11" fontWeight="700">3. Hết lái trái vào gọn</text>
          <text x="297" y="232" textAnchor="middle" fill="#22C55E" fontSize="11.5" fontWeight="700">CHUỒNG NGANG (Nghe "TU" mới tiến ra)</text>
          <text x="320" y="260" textAnchor="middle" fill="#CBD5E1" fontSize="11.5">
            Giới hạn 2 phút • Bắt buộc với Hạng B (Hạng C1/C/D tham khảo thêm)
          </text>
        </>
      )}

      {/* Bài 11: Kết thúc */}
      {activeId === 11 && (
        <>
          <rect x="60" y="95" width="520" height="90" fill="#1E293B" stroke="#F8FAFC" strokeWidth="2.5" />
          <line x1="420" y1="84" x2="420" y2="196" stroke="#22C55E" strokeWidth="6" />
          <rect x="195" y="118" width="96" height="44" rx="8" fill="#0EA5E9" fillOpacity="0.28" stroke="#38BDF8" strokeWidth="2.5" />
          <circle cx="286" cy="158" r="5" fill="#F59E0B" />
          <path d="M 300 140 L 535 140" stroke="#38BDF8" strokeWidth="3.5" strokeDasharray="10 6" markerEnd="url(#autoArrow)" />
          <text x="243" y="145" textAnchor="middle" fill="#E0F2FE" fontSize="11" fontWeight="700">XE THI</text>
          <text x="260" y="205" textAnchor="middle" fill="#F59E0B" fontSize="11.5" fontWeight="700">Bật &amp; giữ xi-nhan PHẢI</text>
          <text x="420" y="72" textAnchor="middle" fill="#22C55E" fontSize="12" fontWeight="700">VẠCH KẾT THÚC (≥ 80Đ = ĐẠT)</text>
          <text x="320" y="248" textAnchor="middle" fill="#CBD5E1" fontSize="12">
            Quên xi-nhan phải khi qua vạch kết thúc bị trừ 5 điểm
          </text>
        </>
      )}
    </svg>
  );
};

export const PracticalView: React.FC = () => {
  const { licenseClass } = useActiveBank();
  const spec = useMemo(() => getPracticalSpec(licenseClass), [licenseClass]);
  const [activeId, setActiveId] = useState<number>(1);

  useEffect(() => {
    setActiveId(1);
  }, [licenseClass]);

  const active = spec.exercises.find((e) => e.id === activeId) ?? spec.exercises[0];

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="glass-card rounded-2xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/15 border border-teal-500/35 text-teal-700 dark:text-teal-300 text-xs font-bold mb-2">
            {spec.badge}
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
            {spec.heading}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Tổng điểm xuất phát: <strong className="text-slate-900 dark:text-white">100 điểm</strong> • Điểm đạt:{' '}
            <strong className="text-emerald-600 dark:text-emerald-400">&ge; 80 / 100 điểm</strong>
            {spec.kind === 'auto' ? (
              <>
                {' '}• Thời gian: <strong className="text-slate-900 dark:text-white">{spec.timeLimit}</strong> • Tốc độ sân:{' '}
                <strong className="text-slate-900 dark:text-white">{spec.speedLimit}</strong>
              </>
            ) : (
              <> • Chấm tự động bằng chip cảm biến.</>
            )}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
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
            {spec.exercises.map((ex) => (
              <button
                key={ex.id}
                type="button"
                onClick={() => setActiveId(ex.id)}
                className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold border whitespace-nowrap ${
                  active.id === ex.id
                    ? 'bg-teal-500/15 border-teal-500 text-teal-700 dark:bg-teal-400/20 dark:border-teal-400 dark:text-teal-200'
                    : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200 dark:bg-slate-900/70 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5'
                }`}
              >
                {spec.kind === 'auto' ? `${ex.id}. ${ex.shortTitle}` : ex.shortTitle}
              </button>
            ))}
          </div>

          {/* Precision Technical SVG Canvas */}
          <div className="bg-[#08101E] rounded-2xl border border-slate-300 dark:border-white/10 p-4 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 mb-2">
              <span className="font-bold text-teal-300">{active.title}</span>
              <span>{active.dimensions}</span>
            </div>

            {spec.kind === 'moto' ? (
              <MotoSvgDiagram spec={spec} activeId={active.id} />
            ) : (
              <AutoSvgDiagram activeId={active.id} speedLimit={spec.speedLimit} />
            )}
          </div>

          {spec.kind === 'auto' && (
            <div className="rounded-xl bg-red-500/10 border border-red-500/30 p-4 space-y-2">
              <div className="flex items-center gap-2 text-red-700 dark:text-red-300 font-bold text-xs sm:text-sm">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{spec.emergencyNote.title}</span>
              </div>
              <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                {spec.emergencyNote.tips.map((t, i) => (
                  <li key={i}>• {t}</li>
                ))}
              </ul>
            </div>
          )}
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
              <Info className="w-4 h-4 shrink-0" />
              <span>{spec.tipTitle}</span>
            </div>
            <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {spec.tips.map((tip, i) => (
                <li key={i}>• {tip}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Scoring & Disqualification Table */}
      <div className={`grid grid-cols-1 ${spec.kind === 'auto' ? 'md:grid-cols-3' : 'md:grid-cols-2'} gap-5`}>
        <div className="glass-card rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-amber-600 dark:text-amber-300 font-bold text-base">
            <Award className="w-5 h-5 shrink-0" />
            Lỗi bị trừ 5 điểm / lần
          </div>
          <ul className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
            {spec.minus5Rules.map((item, i) => (
              <li key={i} className="flex items-start gap-2 p-2.5 rounded-xl bg-amber-500/10 border border-amber-400/25 dark:border-amber-400/20">
                <span className="text-amber-600 dark:text-amber-300 font-extrabold shrink-0 whitespace-nowrap">-5đ</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {spec.kind === 'auto' && (
          <div className="glass-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-orange-600 dark:text-orange-300 font-bold text-base">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              Lỗi bị trừ 10 điểm / lần
            </div>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
              {spec.minus10Rules.map((item, i) => (
                <li key={i} className="flex items-start gap-2 p-2.5 rounded-xl bg-orange-500/10 border border-orange-500/25">
                  <span className="text-orange-600 dark:text-orange-300 font-extrabold shrink-0 whitespace-nowrap">-10đ</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="glass-card rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-red-600 dark:text-red-400 font-bold text-base">
            <ShieldAlert className="w-5 h-5 shrink-0" />
            Lỗi truất quyền thi (Rớt trực tiếp)
          </div>
          <ul className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
            {spec.disqualifyRules.map((item, i) => (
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
