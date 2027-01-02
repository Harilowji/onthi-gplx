export interface TextSegment {
  text: string;
  bold?: boolean;
}

export interface KeyNumberItem {
  badge: string;
  segments: TextSegment[];
}

export interface CriticalTipItem {
  segments: TextSegment[];
}

export interface OtoExtraTipGroup {
  title: string;
  bullets: string[];
}

export interface ConfusingSignItem {
  code: string;
  name: string;
  img: string;
  note: string;
}

export interface ConfusingSignPair {
  title: string;
  left: ConfusingSignItem;
  right: ConfusingSignItem;
}

export const CONFUSING_SIGN_PAIRS: ConfusingSignPair[] = [
  {
    title: 'Đường đôi vs Kết thúc đường đôi',
    left: {
      code: 'W.235',
      name: 'Bắt đầu đường đôi',
      img: './images/signs/W_235.png',
      note: 'Cục dải phân cách nằm ở PHÍA TRÊN.',
    },
    right: {
      code: 'W.236',
      name: 'Kết thúc đường đôi',
      img: './images/signs/W_236.png',
      note: 'Cục dải phân cách nằm ở PHÍA DƯỚI.',
    },
  },
  {
    title: 'Giao đường KHÔNG ưu tiên vs Giao đường ƯU TIÊN',
    left: {
      code: 'W.207a',
      name: 'Giao với đường không ưu tiên',
      img: './images/signs/W_207a.png',
      note: 'Mũi tên to đâm thẳng (mình đang trên đường ưu tiên).',
    },
    right: {
      code: 'W.208',
      name: 'Giao với đường ưu tiên',
      img: './images/signs/W_208.png',
      note: 'Tam giác ngược duy nhất -> phải nhường đường.',
    },
  },
  {
    title: 'Đường hai chiều vs Giao với đường hai chiều',
    left: {
      code: 'W.204',
      name: 'Đường hai chiều',
      img: './images/signs/W_204.png',
      note: 'Hai mũi tên ĐỨNG ngược chiều nhau.',
    },
    right: {
      code: 'W.234',
      name: 'Giao nhau với đường hai chiều',
      img: './images/signs/W_234.png',
      note: 'Hai mũi tên NẰM NGANG ngược chiều nhau.',
    },
  },
  {
    title: 'Tốc độ TỐI ĐA vs Tốc độ TỐI THIỂU',
    left: {
      code: 'P.127',
      name: 'Tốc độ tối đa 50 km/h',
      img: './images/signs/P_127.png',
      note: 'Tròn trắng viền ĐỎ: không được chạy vượt quá.',
    },
    right: {
      code: 'R.306',
      name: 'Tốc độ tối thiểu 60 km/h',
      img: './images/signs/R_306.png',
      note: 'Tròn XANH số trắng: không được chạy chậm hơn.',
    },
  },
  {
    title: 'Đi thẳng phải theo vs Đường một chiều',
    left: {
      code: 'R.301a',
      name: 'Hướng đi thẳng phải theo',
      img: './images/signs/R_301a.png',
      note: 'Hình TRÒN nền xanh -> hiệu lệnh bắt buộc đi thẳng.',
    },
    right: {
      code: 'I.407a',
      name: 'Đường một chiều',
      img: './images/signs/I_407a.png',
      note: 'Hình VUÔNG nền xanh -> chỉ dẫn đường một chiều.',
    },
  },
  {
    title: 'Cấm rẽ trái vs Cấm quay đầu xe',
    left: {
      code: 'P.123a',
      name: 'Cấm rẽ trái',
      img: './images/signs/P_123a.png',
      note: 'Cấm rẽ trái nhưng VẪN ĐƯỢC quay đầu xe.',
    },
    right: {
      code: 'P.124a',
      name: 'Cấm quay đầu xe',
      img: './images/signs/P_124a.png',
      note: 'Cấm quay đầu xe nhưng VẪN ĐƯỢC rẽ trái.',
    },
  },
];

export interface MnemonicItem {
  label: string;
  rule: string;
  note?: string;
}

export interface MnemonicGroup {
  id: 'concepts' | 'signs' | 'formulas' | 'situations';
  title: string;
  subtitle: string;
  accent: 'sky' | 'amber' | 'emerald' | 'pink';
  items: MnemonicItem[];
}

export const QUICK_MNEMONIC_GROUPS: MnemonicGroup[] = [
  {
    id: 'concepts',
    title: 'Khái niệm & Quy tắc cốt lõi',
    subtitle: 'Mẹo bản chất áp dụng chung cho 250 & 600 câu',
    accent: 'sky',
    items: [
      {
        label: 'Làn đường & Khổ giới hạn',
        rule: 'Làn đường = đủ 2 vế (chiều dọc + chiều rộng); Khổ giới hạn = đủ 2 vế (chiều rộng + chiều cao).',
      },
      {
        label: '3 hệ xe tách biệt (biển cấm)',
        rule: 'Xe gắn máy (không có người ngồi) – Mô tô (có người ngồi) – Ô tô → cấm xe này không cấm xe kia.',
      },
      {
        label: 'Xe 3 bánh (ba gác)',
        rule: 'Là “con lai” mô tô + ô tô → bị cấm khi gặp biển cấm mô tô 2 bánh HOẶC cấm ô tô con.',
      },
      {
        label: '4 loại ô tô (nhỏ → lớn)',
        rule: 'Xe con → Xe tải → Máy kéo → Đầu kéo rơ-moóc (Cấm nhỏ = cấm lớn; Cấm lớn ≠ cấm nhỏ).',
      },
      {
        label: 'Vòng xuyến',
        rule: '“Có trái – Không phải”: Có biển báo vòng xuyến nhường bên trái; Không có biển nhường bên phải.',
      },
      {
        label: 'Câu hỏi bắt đầu bằng “Quan sát...”',
        rule: 'Khi các đáp án đều bắt đầu bằng “Quan sát...” → chọn câu dài và đầy đủ nhất.',
        note: 'Mẹo theo cấu trúc đáp án chuẩn bộ đề CSGT',
      },
      {
        label: 'Tay ga & Phanh an toàn',
        rule: 'Tay ga “Tăng từ từ – Giảm thật nhanh”; phanh an toàn = giảm hết ga + kết hợp đồng thời cả phanh trước & sau.',
      },
    ],
  },
  {
    id: 'signs',
    title: 'Khẩu quyết Biển báo (hình ảnh)',
    subtitle: 'Nhận diện nhanh không cần học vẹt mã biển',
    accent: 'amber',
    items: [
      {
        label: '4 dấu toán học',
        rule: '+ (Giao đường cùng cấp) | − (Cấm đi ngược chiều) | × (Đường sắt giao vuông góc) | = (Giao đường hai chiều).',
      },
      {
        label: 'Biển tốc độ',
        rule: 'Viền ĐỎ là tốc độ tối đa – Nền XANH là tốc độ tối thiểu.',
      },
      {
        label: 'Đường đôi (“Ly ngửa – Ly úp”)',
        rule: 'Ly ngửa (dải phân cách trên) = Bắt đầu đường đôi; Ly úp (dưới) = Kết thúc đường đôi; mũi tên thẳng đứng = Chướng ngại vật.',
      },
      {
        label: 'Độ dốc (“Lên 9 – Xuống 10”)',
        rule: '9% là dốc lên nguy hiểm, 10% là dốc xuống nguy hiểm (hoặc nhìn đường chéo vàng–đen từ trái sang phải).',
      },
      {
        label: 'Ổ gà vs Gờ giảm tốc (“1 gờ – 2 gà”)',
        rule: 'Hình 1 cục nhô lên = Gờ giảm tốc; hình 2 cục lồi lõm = Ổ gà / Đường lồi lõm.',
      },
      {
        label: 'Cầu vượt vs Hầm chui',
        rule: '“Lên cầu – Xuống hầm”; Cầu vượt liên thông có chữ trên mũi tên, cầu vượt cắt qua không có chữ.',
      },
      {
        label: 'Vạch kẻ đường',
        rule: '“Trắng phân làn – Vàng phân chiều” (Trắng phân làn cùng chiều; Vàng phân 2 chiều ngược nhau).',
      },
      {
        label: 'Biển STOP vs Đường cấm',
        rule: 'Biển STOP cấm cả xe ưu tiên; Đường cấm / Cấm đi ngược chiều vẫn trừ xe ưu tiên đang làm nhiệm vụ.',
      },
    ],
  },
  {
    id: 'formulas',
    title: 'Tốc độ, Khoảng cách, Tuổi & Phân hạng',
    subtitle: 'Công thức chuẩn Luật TTATGTĐB 2024 & CSGT 2025',
    accent: 'emerald',
    items: [
      {
        label: 'Tốc độ khu đông dân cư',
        rule: 'Đường đôi / 1 chiều ≥ 2 làn: 60 km/h | Đường 2 chiều / 1 chiều 1 làn: 50 km/h | Xe gắn máy & chuyên dùng: tối đa 40 km/h.',
      },
      {
        label: 'Khoảng cách an toàn (V_max − 30)',
        rule: 'Lấy tốc độ tối đa trừ 30, chọn số bằng hoặc sát nhất (60 → 35m; 80 → 55m; 100 → 70m; 120 → 100m).',
      },
      {
        label: 'Độ tuổi lái xe',
        rule: 'Loại số 30, chọn số tuổi lớn nhất (18, 24, 27, 57); đủ 16 đến dưới 18 tuổi chỉ lái xe gắn máy.',
        note: 'Mẹo chọn nhanh đáp án chuẩn CSGT 2025',
      },
      {
        label: 'Phân hạng mới (từ 2025)',
        rule: 'Hạng ghép chữ E (BE, CE, DE) → bỏ E lấy chữ đầu (B, C, D); A1 ≤ 125cc; A lái được cả A1 & A; B1 là mô tô 3 bánh.',
      },
    ],
  },
  {
    id: 'situations',
    title: 'Sa hình 5 bước & Mẹo ngã tư',
    subtitle: 'Thứ tự ưu tiên & xử lý nhanh câu hỏi hình vẽ',
    accent: 'pink',
    items: [
      {
        label: '5 bước giải sa hình',
        rule: 'Nhất chớm → Nhì ưu (“Hỏa – Quân – Công – Thương”) → Tam đường (biển phụ nét đậm) → Tứ hướng (tay phải không vướng) → Ngũ hướng đi (Rẽ phải → Đi thẳng → Rẽ trái).',
      },
      {
        label: 'Ngã tư nhiều xe hỏi “Xe nào vi phạm?”',
        rule: 'Chọn đáp án không có chữ “xe con”.',
        note: 'Mẹo theo đáp án chuẩn bộ đề CSGT — vẫn nên đối chiếu mũi tên làn',
      },
      {
        label: 'Dừng trước đường sắt',
        rule: 'Dừng trước vạch dừng và cách ray ngoài cùng tối thiểu 5 m (6 m đúng, 3 m sai).',
      },
    ],
  },
];

export const MOTO_KEY_NUMBERS: KeyNumberItem[] = [
  {
    badge: '16',
    segments: [
      { text: 'Đủ 16 tuổi đến dưới 18 tuổi: chỉ được điều khiển ' },
      { text: 'xe gắn máy', bold: true },
      { text: ' (< 50 cm³ hoặc công suất điện ≤ 4 kW).' },
    ],
  },
  {
    badge: '18',
    segments: [
      { text: 'Đủ 18 tuổi: được cấp GPLX mô tô hạng ' },
      { text: 'A1', bold: true },
      { text: ' (và hạng ' },
      { text: 'A, B1, B, C1', bold: true },
      { text: ') theo Luật TTATGTĐB 2024.' },
    ],
  },
  {
    badge: '125',
    segments: [
      { text: 'Hạng A1: mô tô hai bánh đến ' },
      { text: '125 cm³', bold: true },
      { text: ' hoặc động cơ điện đến ' },
      { text: '11 kW', bold: true },
      { text: '; không điều khiển mô tô ba bánh.' },
    ],
  },
  {
    badge: 'A',
    segments: [
      { text: 'Hạng A: được điều khiển mô tô hai bánh trên ' },
      { text: '125 cm³ / trên 11 kW', bold: true },
      { text: ' và các loại xe thuộc hạng A1.' },
    ],
  },
  {
    badge: '12',
    segments: [
      { text: 'GPLX có ' },
      { text: '12 điểm', bold: true },
      { text: '; nếu chưa bị trừ hết điểm và 12 tháng không bị trừ thêm thì phục hồi đủ 12 điểm. Trừ hết 12 điểm: chờ ít nhất ' },
      { text: '06 tháng', bold: true },
      { text: ' và thi kiểm tra lại kiến thức.' },
    ],
  },
  {
    badge: '60',
    segments: [
      { text: 'Tốc độ mô tô trong khu đông dân cư: đường đôi / đường một chiều từ 2 làn xe cơ giới: ' },
      { text: '60 km/h', bold: true },
      { text: '; đường hai chiều / đường một chiều 1 làn xe cơ giới: ' },
      { text: '50 km/h', bold: true },
      { text: '.' },
    ],
  },
  {
    badge: '70',
    segments: [
      { text: 'Tốc độ mô tô ngoài khu đông dân cư: đường đôi / đường một chiều từ 2 làn xe cơ giới: ' },
      { text: '70 km/h', bold: true },
      { text: '; đường hai chiều / đường một chiều 1 làn xe cơ giới: ' },
      { text: '60 km/h', bold: true },
      { text: '.' },
    ],
  },
  {
    badge: '5m',
    segments: [
      { text: 'Dừng chờ tàu hỏa tại đường ngang không rào chắn: dừng trước vạch dừng và cách ray ngoài cùng tối thiểu ' },
      { text: '5 mét', bold: true },
      { text: '.' },
    ],
  },
  {
    badge: '0',
    segments: [
      { text: 'Nồng độ cồn: ' },
      { text: 'Nghiêm cấm tuyệt đối (0 mg/L)', bold: true },
      { text: ' khi điều khiển ô tô, mô tô, xe gắn máy tham gia giao thông.' },
    ],
  },
  {
    badge: '22h',
    segments: [
      { text: 'Trong khu đông dân cư từ ' },
      { text: '22:00 đến 05:00 sáng', bold: true },
      { text: ': không được bấm còi; khi xin vượt chỉ báo hiệu bằng đèn.' },
    ],
  },
];

export const OTO_KEY_NUMBERS: KeyNumberItem[] = [
  {
    badge: '18',
    segments: [
      { text: 'Đủ 18 tuổi: được cấp GPLX hạng ' },
      { text: 'B', bold: true },
      { text: ' (ô tô đến 8 chỗ không kể người lái, tải ≤ 3,5 tấn) và hạng ' },
      { text: 'C1', bold: true },
      { text: ' (ô tô tải > 3,5 đến 7,5 tấn).' },
    ],
  },
  {
    badge: '21',
    segments: [
      { text: 'Đủ 21 tuổi: được cấp GPLX hạng ' },
      { text: 'C', bold: true },
      { text: ' (ô tô tải trên 7,5 tấn) và hạng ' },
      { text: 'BE', bold: true },
      { text: '.' },
    ],
  },
  {
    badge: '24',
    segments: [
      { text: 'Đủ 24 tuổi: được cấp GPLX hạng ' },
      { text: 'D1', bold: true },
      { text: ' (9–16 chỗ), ' },
      { text: 'D2', bold: true },
      { text: ' (17–29 chỗ) và ' },
      { text: 'C1E, CE', bold: true },
      { text: '.' },
    ],
  },
  {
    badge: '27',
    segments: [
      { text: 'Đủ 27 tuổi: được cấp GPLX hạng ' },
      { text: 'D', bold: true },
      { text: ' (> 29 chỗ) và ' },
      { text: 'D1E, D2E, DE', bold: true },
      { text: '. Tuổi tối đa lái xe > 29 chỗ: ' },
      { text: '57 tuổi (nam) / 55 tuổi (nữ)', bold: true },
      { text: '.' },
    ],
  },
  {
    badge: '12',
    segments: [
      { text: 'GPLX có ' },
      { text: '12 điểm', bold: true },
      { text: '; 12 tháng không bị trừ thêm được phục hồi đủ 12 điểm. Trừ hết 12 điểm: chờ tối thiểu ' },
      { text: '06 tháng', bold: true },
      { text: ' và kiểm tra lại kiến thức.' },
    ],
  },
  {
    badge: '0',
    segments: [
      { text: 'Nồng độ cồn: ' },
      { text: 'Nghiêm cấm tuyệt đối (0 mg/L)', bold: true },
      { text: ' trong máu hoặc hơi thở khi điều khiển phương tiện tham gia giao thông.' },
    ],
  },
  {
    badge: '60',
    segments: [
      { text: 'Tốc độ tối đa ô tô trong khu đông dân cư: ' },
      { text: '60 km/h', bold: true },
      { text: ' (đường đôi / 1 chiều ≥ 2 làn cơ giới); ' },
      { text: '50 km/h', bold: true },
      { text: ' (đường 2 chiều / 1 chiều 1 làn cơ giới).' },
    ],
  },
  {
    badge: '90',
    segments: [
      { text: 'Ô tô con & tải ≤ 3,5 tấn ngoài khu đông dân cư: ' },
      { text: '90 km/h', bold: true },
      { text: ' (đường đôi / 1 chiều ≥ 2 làn); ' },
      { text: '80 km/h', bold: true },
      { text: ' (đường 2 chiều / 1 chiều 1 làn). (Xe > 30 chỗ / tải > 3,5T: 80 / 70 km/h).' },
    ],
  },
  {
    badge: '120',
    segments: [
      { text: 'Đường cao tốc: tối đa không quá ' },
      { text: '120 km/h', bold: true },
      { text: ', tối thiểu ' },
      { text: '60 km/h', bold: true },
      { text: ' (nếu không có biển khác). Khoảng cách an toàn: ' },
      { text: '60→35m, 80→55m, 100→70m, 120→100m', bold: true },
      { text: '.' },
    ],
  },
  {
    badge: '4h',
    segments: [
      { text: 'Thời gian lái xe ô tô kinh doanh vận tải: không quá ' },
      { text: '4 giờ liên tục', bold: true },
      { text: ', tối đa ' },
      { text: '10 giờ/ngày', bold: true },
      { text: ' và không quá ' },
      { text: '48 giờ/tuần', bold: true },
      { text: '.' },
    ],
  },
  {
    badge: '25',
    segments: [
      { text: 'Niên hạn sử dụng ô tô: ' },
      { text: '25 năm', bold: true },
      { text: ' với ô tô chở hàng (xe tải); ' },
      { text: '20 năm', bold: true },
      { text: ' với ô tô chở người từ 9 chỗ trở lên (không kể người lái).' },
    ],
  },
  {
    badge: '5m',
    segments: [
      { text: 'Dừng/đỗ an toàn: cách ray đường sắt gần nhất ' },
      { text: '≥ 5 m', bold: true },
      { text: '; không đỗ trong phạm vi ' },
      { text: '5 m', bold: true },
      { text: ' quanh miệng cống/trụ cứu hỏa; bánh xe cách lề đường ' },
      { text: '≤ 0,25 m', bold: true },
      { text: '; cách xe đỗ ngược chiều trên đường hẹp ' },
      { text: '≥ 20 m', bold: true },
      { text: '.' },
    ],
  },
  {
    badge: '22h',
    segments: [
      { text: 'Trong khu đông dân cư từ ' },
      { text: '22:00 đến 05:00 sáng', bold: true },
      { text: ': cấm bấm còi, chỉ được báo hiệu xin vượt bằng đèn.' },
    ],
  },
];

export const MOTO_CRITICAL_TIPS: CriticalTipItem[] = [
  {
    segments: [
      { text: 'Thấy đáp án chứa cụm ' },
      { text: '“Bị nghiêm cấm”', bold: true },
      { text: ', ' },
      { text: '“Không được phép”', bold: true },
      { text: ', ' },
      { text: '“Không được vượt”', bold: true },
      { text: ' → chọn ngay!' },
    ],
  },
  {
    segments: [
      { text: 'Câu hỏi rượu bia: chọn ' },
      { text: '“Người điều khiển”', bold: true },
      { text: ' (nghiêm cấm tuyệt đối 0 mg/L đối với người lái, không cấm người ngồi sau).' },
    ],
  },
  {
    segments: [
      { text: 'Giao xe cho người chưa đủ tuổi / không GPLX / hết 12 điểm → chọn ' },
      { text: 'Cả ba ý trên', bold: true },
      { text: '.' },
    ],
  },
  {
    segments: [
      { text: 'Đội mũ bảo hiểm: bắt buộc ' },
      { text: 'cả người lái và người ngồi sau', bold: true },
      { text: ' + cài quai đúng quy cách.' },
    ],
  },
];

export const OTO_CRITICAL_TIPS: CriticalTipItem[] = [
  {
    segments: [
      { text: 'Đáp án chứa cụm ' },
      { text: '“Bị nghiêm cấm”', bold: true },
      { text: ', ' },
      { text: '“Không được phép”', bold: true },
      { text: ', ' },
      { text: '“Không được quay đầu / lùi xe”', bold: true },
      { text: ' → ưu tiên chọn ngay!' },
    ],
  },
  {
    segments: [
      { text: 'Trên đường cao tốc: ' },
      { text: 'cấm tuyệt đối lùi xe, quay đầu, đi ngược chiều', bold: true },
      { text: ' và cấm chạy trên làn dừng khẩn cấp; gặp sự cố phải tấp làn khẩn cấp + đặt biển cảnh báo.' },
    ],
  },
  {
    segments: [
      { text: 'Nồng độ cồn & ma túy: ' },
      { text: 'nghiêm cấm tuyệt đối (0 mg/L)', bold: true },
      { text: ' với người điều khiển phương tiện; không giao xe cho người không đủ điều kiện.' },
    ],
  },
  {
    segments: [
      { text: 'Qua đường sắt: khi chuông reo, đèn đỏ sáng hoặc cần chắn đang hạ → ' },
      { text: 'dừng cách ray tối thiểu 5 m', bold: true },
      { text: ', tuyệt đối không cố vượt hay quay đầu trên đường sắt.' },
    ],
  },
  {
    segments: [
      { text: 'Cấm vượt xe tại: ' },
      { text: 'cầu hẹp 1 làn, đầu dốc, đường cong tầm nhìn bị che khuất, nơi đường bộ giao đường sắt', bold: true },
      { text: ' và khi có xe ưu tiên đang phát tín hiệu.' },
    ],
  },
  {
    segments: [
      { text: 'Kỹ thuật xuống dốc dài / đường trơn: ' },
      { text: 'về số thấp kết hợp phanh động cơ', bold: true },
      { text: ', không đạp cắt côn / về số N (số 0) thả trôi; xe số tự động không dùng 2 chân ga-phanh.' },
    ],
  },
];

export const OTO_EXTRA_TIPS: OtoExtraTipGroup[] = [
  {
    title: 'Cao tốc & Khoảng cách an toàn',
    bullets: [
      'Quy tắc trừ 30 nhanh để nhớ khoảng cách (mặt đường khô): tốc độ 80→55m, 100→70m, 120→100m; riêng ≤ 60 km/h thì chủ động giữ khoảng cách an toàn, 60 km/h là 35 m.',
      'Khi vào cao tốc phải nhường đường cho xe đang chạy trên cao tốc và chạy tăng tốc trên làn tăng tốc trước khi nhập làn.',
    ],
  },
  {
    title: 'Kỹ thuật lái xe ô tô (Số sàn & Tự động)',
    bullets: [
      'Lên dốc nào xuống dốc số đó: về số thấp để tận dụng lực hãm động cơ, tuyệt đối không về số 0 (N) thả trôi.',
      'Đỗ xe trên đường dốc: đánh lái hướng bánh vào lề đường / chèn bánh, kéo chặt phanh tay và cài số 1 (lên dốc) hoặc số lùi R (xuống dốc) với xe số sàn, về P với xe số tự động.',
    ],
  },
  {
    title: 'Cấu tạo, Đèn táp-lô & Sửa chữa',
    bullets: [
      'Đèn màu ĐỎ (áp suất dầu, nhiệt độ nước làm mát, phanh tay, ắc-quy): cảnh báo nguy hiểm — dừng xe kiểm tra ngay.',
      'Đèn màu VÀNG (ABS, áp suất lốp TPMS, kiểm tra động cơ Check Engine): cảnh báo lỗi hệ thống — cần kiểm tra bảo dưỡng sớm.',
      'Kính chắn gió ô tô bắt buộc dùng kính an toàn nhiều lớp; niên hạn xe tải 25 năm, xe chở người ≥ 9 chỗ là 20 năm.',
    ],
  },
  {
    title: 'Đạo đức nghề nghiệp, PCCC & Cứu hộ',
    bullets: [
      'Gặp tai nạn giao thông: giữ nguyên hiện trường, đặt vật cảnh báo từ xa, ưu tiên sơ cứu người bị nạn (cầm máu, cố định xương, gọi 115/CSGT).',
      'Khi xe xảy ra cháy: tắt ngay khóa điện, đưa mọi người rời khỏi xe, dùng bình bột/CO₂ phun vào gốc lửa từ hướng đầu gió (không mở nắp capo đột ngột).',
    ],
  },
];
