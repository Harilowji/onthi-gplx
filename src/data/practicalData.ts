import type { LicenseClass } from '../types';

export interface PracticalExercise {
  id: number;
  shortTitle: string;
  title: string;
  dimensions: string;
  goal: string;
  steps: string[];
  mistakes: string[];
}

export interface MotoPracticalSpec {
  kind: 'moto';
  badge: string;
  heading: string;
  rIn: string;
  rOut: string;
  laneWidth: string;
  straightWidth: string;
  classTag: string;
  tipTitle: string;
  tips: string[];
  exercises: PracticalExercise[];
  minus5Rules: string[];
  disqualifyRules: string[];
}

export interface AutoClassMeta {
  badge: string;
  timeLimit: string;
  speedLimit: string;
  tipTitle: string;
  tips: string[];
}

export interface AutoPracticalSpec {
  kind: 'auto';
  badge: string;
  heading: string;
  timeLimit: string;
  speedLimit: string;
  tipTitle: string;
  tips: string[];
  emergencyNote: {
    title: string;
    tips: string[];
  };
  exercises: PracticalExercise[];
  minus5Rules: string[];
  minus10Rules: string[];
  disqualifyRules: string[];
}

export type PracticalSpec = MotoPracticalSpec | AutoPracticalSpec;

const MOTO_MINUS5_COMMON = [
  'Bánh xe đè lên vạch giới hạn hình số 8, vạch đường thẳng hoặc vạch cản.',
  'Chống chân xuống đất trong lúc thực hiện bài thi.',
  'Để xe bị chết máy trong quá trình thi (mỗi lần -5 điểm).',
  'Vượt quá thời gian quy định chung (mỗi 1 phút quá giờ trừ 5 điểm).',
];

const MOTO_DISQUALIFY_COMMON = [
  'Đi sai trình tự các bài thi hoặc đi ngược chiều quy định trong hình số 8.',
  'Cả hai bánh xe đi ra ngoài vạch giới hạn của hình bài thi.',
  'Bị ngã xe hoặc gây đổ xe trong sân sát hạch.',
  'Tổng điểm tụt xuống dưới 80 điểm (lỗi quá 4 lần trừ 5 điểm).',
];

const MOTO_SPECS: Record<'A1' | 'A' | 'B1', MotoPracticalSpec> = {
  A1: {
    kind: 'moto',
    badge: 'SÁT HẠCH THỰC HÀNH HẠNG A1 (MÔ TÔ ≤ 125 cm³ / ĐIỆN ≤ 11 kW)',
    heading: '4 Bài thi Sa hình liên hoàn Hạng A1 & Quy chuẩn chấm điểm',
    rIn: '1,6m',
    rOut: '2,3m',
    laneWidth: '0,7m',
    straightWidth: '0,6 m (60 cm)',
    classTag: 'Hạng A1',
    tipTitle: 'Mẹo đi xe số / xe ga khi thi Hạng A1',
    tips: [
      'Với xe số phổ thông (Wave, Sirius...), vào sẵn số 3 trước khi vào vòng số 8 để ga êm, không bị giật cục khi nhích ga.',
      'Giữ đầu gối khép gọn, mắt nhìn xa về phía trước 2–3 mét theo hướng cung cua (không nhìn chằm chằm xuống bánh trước).',
      'Khi cần giảm tốc trong vòng số 8 hoặc ziczac, chỉ rà nhẹ phanh sau; tuyệt đối không bóp phanh trước lúc đang nghiêng xe.',
    ],
    exercises: [
      {
        id: 1,
        shortTitle: 'Bài 1',
        title: 'Bài 1: Đi qua hình số 8',
        dimensions: 'Bán kính vòng ngoài 2,3 m • Bán kính vòng trong 1,6 m • Chiều rộng làn 0,7 m',
        goal: 'Điều khiển xe giữ thăng bằng ôm trọn 1,5 vòng hình số 8 (kích thước nhỏ hơn hạng A) không đè vạch, không chống chân.',
        steps: [
          'Chờ loa gọi tên và hiệu lệnh xuất phát, vào số 3 (xe số) hoặc nhích ga đều (xe ga) tiến vào cửa hình số 8.',
          'Bám sát mép ngoài khi ôm cua vòng trên bên trái để mở rộng bán kính cho bánh sau không cắt vào vòng trong.',
          'Chuyển nhịp sang vòng dưới: giữ ga nhẹ đều, rà nhẹ phanh sau nếu cần hãm tốc, không dừng giữa vòng.',
          'Hoàn thành 1,5 vòng rồi rẽ phải đi thẳng ra cửa thoát nối sang Bài 2.',
        ],
        mistakes: [
          'Bánh trước hoặc bánh sau cán vạch cảm biến (-5 điểm/lần).',
          'Chống chân xuống đất hoặc chết máy (-5 điểm/lần).',
          'Đi ngược chiều mũi tên hoặc ra ngoài hình bằng cả 2 bánh (truất quyền thi).',
        ],
      },
      {
        id: 2,
        shortTitle: 'Bài 2',
        title: 'Bài 2: Đi qua vạch đường thẳng',
        dimensions: 'Chiều dài 18 m • Chiều rộng làn 0,6 m',
        goal: 'Giữ xe chạy thẳng ổn định trong dải làn hẹp 60 cm, không lạng tay lái.',
        steps: [
          'Sau khi thoát hình số 8, căn bánh trước vào chính giữa làn đường thẳng.',
          'Giữ đều ga tốc độ ~12–15 km/h; đi quá chậm dễ rung tay lái.',
          'Mắt nhìn thẳng về cuối đường thẳng để thân xe tự cân bằng.',
        ],
        mistakes: [
          'Bánh xe đè vạch giới hạn hai bên (-5 điểm/lần).',
          'Chống chân hoặc để xe chết máy (-5 điểm/lần).',
        ],
      },
      {
        id: 3,
        shortTitle: 'Bài 3',
        title: 'Bài 3: Đi qua đường có vạch cản (Ziczac)',
        dimensions: 'Chiều dài 18 m • Khoảng cách các vạch cản lệch nhau 1,5 m',
        goal: 'Đánh lái luồn lách nhịp nhàng tránh các vạch cản nhô xen kẽ hai bên làn.',
        steps: [
          'Giữ tốc độ chậm ổn định, mở rộng góc đầu cua trước khi lách qua từng vạch cản.',
          'Mắt luôn nhìn trước 1 nhịp vạch cản kế tiếp để căn thân xe và bánh sau không quệt vạch.',
          'Không bóp phanh trước đột ngột khi đang bẻ lái.',
        ],
        mistakes: [
          'Bánh xe chạm vạch cản hoặc vạch biên (-5 điểm/lần).',
          'Bỏ sót không đi qua vạch cản (truất quyền thi).',
        ],
      },
      {
        id: 4,
        shortTitle: 'Bài 4',
        title: 'Bài 4: Đi qua đường gồ ghề',
        dimensions: 'Chiều dài 15 m • Các gờ cao 5 cm đặt cách đều 1,5 m',
        goal: 'Vượt qua chuỗi gờ mấp mô ổn định, không tắt máy, không chống chân về đích.',
        steps: [
          'Chuyển về số 2 (xe số) để đủ lực kéo leo gờ, không bị đuối máy.',
          'Cầm chắc tay lái nhưng thả lỏng khuỷu tay để hấp thụ xóc tự nhiên.',
          'Giữ đều ga đi thẳng qua hết vạch kết thúc để hệ thống báo ĐẠT.',
        ],
        mistakes: [
          'Để xe chết máy khi leo gờ (-5 điểm/lần).',
          'Chống chân (-5 điểm) hoặc ngã xe (truất quyền thi).',
        ],
      },
    ],
    minus5Rules: MOTO_MINUS5_COMMON,
    disqualifyRules: MOTO_DISQUALIFY_COMMON,
  },

  A: {
    kind: 'moto',
    badge: 'SÁT HẠCH THỰC HÀNH HẠNG A (MÔ TÔ > 125 cm³ / ĐIỆN > 11 kW)',
    heading: '4 Bài thi Sa hình liên hoàn Hạng A & Quy chuẩn chấm điểm',
    rIn: '2,3m',
    rOut: '3,0m',
    laneWidth: '0,7m',
    straightWidth: '0,6 m (60 cm)',
    classTag: 'Hạng A',
    tipTitle: 'Mẹo đi xe côn tay / PKL (>125cc) khi thi Hạng A',
    tips: [
      'Để sẵn số 2 (hoặc số 1 tùy tua máy xe sát hạch) trước khi vào số 8 để máy đủ lực kéo, tránh tắt máy giữa vòng cua.',
      'Luôn rà nhẹ phanh sau kết hợp điều tiết côn thay cho phanh trước khi muốn hãm tốc trong hình số 8 hoặc đường ziczac.',
      'Kẹp nhẹ hai đầu gối vào bình xăng giúp giữ trọng tâm xe nặng cực ổn định khi ôm cua chậm.',
    ],
    exercises: [
      {
        id: 1,
        shortTitle: 'Bài 1',
        title: 'Bài 1: Đi qua hình số 8',
        dimensions: 'Bán kính vòng ngoài 3,0 m • Bán kính vòng trong 2,3 m • Chiều rộng làn 0,7 m',
        goal: 'Điều khiển xe giữ thăng bằng ôm trọn 1,5 vòng hình số 8 liên tục không chạm vạch, không chống chân.',
        steps: [
          'Xuất phát từ vạch chuẩn khi có hiệu lệnh loa, đi vào cửa hình số 8 (ưu tiên số 2 cho xe côn tay êm ga).',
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
        shortTitle: 'Bài 2',
        title: 'Bài 2: Đi qua vạch đường thẳng',
        dimensions: 'Chiều dài 18 m • Chiều rộng làn 0,6 m',
        goal: 'Giữ xe đi thẳng ổn định trong dải làn hẹp 60 cm, không lạng tay lái.',
        steps: [
          'Sau khi thoát khỏi hình số 8, căn bánh trước vào chính giữa làn đường thẳng.',
          'Giữ đều tay ga ở tốc độ vừa phải (~12–15 km/h); đi quá chậm xe nặng dễ bị rung lắc.',
          'Nhìn thẳng về cuối vạch thẳng để thân xe tự cân bằng.',
        ],
        mistakes: [
          'Bánh xe đè vạch giới hạn hai bên (-5 điểm/lần).',
          'Chết máy hoặc chống chân (-5 điểm/lần).',
        ],
      },
      {
        id: 3,
        shortTitle: 'Bài 3',
        title: 'Bài 3: Đi qua đường có vạch cản (Ziczac)',
        dimensions: 'Chiều dài 18 m • Khoảng cách các vạch cản lệch nhau 1,5 m',
        goal: 'Đánh lái luồn lách nhịp nhàng tránh các thanh/vạch cản nhô từ hai phía vào làn.',
        steps: [
          'Đi chậm ổn định bằng số 2, kết hợp rà côn và giữ thăng bằng bằng thân người.',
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
        shortTitle: 'Bài 4',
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
    ],
    minus5Rules: MOTO_MINUS5_COMMON,
    disqualifyRules: MOTO_DISQUALIFY_COMMON,
  },

  B1: {
    kind: 'moto',
    badge: 'SÁT HẠCH THỰC HÀNH HẠNG B1 (MÔ TÔ 3 BÁNH)',
    heading: '4 Bài thi Sa hình Mô tô 3 bánh Hạng B1 & Quy chuẩn chấm điểm',
    rIn: '2,0m',
    rOut: '3,5m',
    laneWidth: '1,5m',
    straightWidth: '1,5 m',
    classTag: 'Hạng B1 (3 bánh)',
    tipTitle: 'Mẹo điều khiển mô tô 3 bánh khi thi Hạng B1',
    tips: [
      'Luôn giảm tốc thật chậm trước khi vào cua; đánh lái gấp ở tốc độ cao dễ làm nhấc bánh phụ hoặc nghiêng thùng xe.',
      'Ước lượng chuẩn bề rộng hai bánh sau (khổ ngang lớn hơn xe 2 bánh) bằng gương chiếu hậu để tránh bánh sau đè vạch trong.',
      'Khi qua đường gồ ghề, giữ vô-lăng / ghi-đông thẳng cân bằng hai bên và đi số thấp đều ga.',
    ],
    exercises: [
      {
        id: 1,
        shortTitle: 'Bài 1',
        title: 'Bài 1: Đi qua hình số 8 / vòng cua chuẩn 3 bánh',
        dimensions: 'Bán kính vòng ngoài 3,5 m • Bán kính vòng trong 2,0 m • Chiều rộng làn 1,5 m',
        goal: 'Điều khiển mô tô 3 bánh ôm trọn vòng cua hình số 8 làn rộng 1,5 m mà không để bánh trước hay 2 bánh sau đè vạch.',
        steps: [
          'Vào số thấp, tiến chậm vào cửa hình số 8 theo đúng hướng mũi tên.',
          'Mở rộng vòng cua phía ngoài để bánh sau phía trong không cắt góc chạm vạch giới hạn trong.',
          'Giữ tốc độ thật đều, không bẻ lái giật cục gây mất ổn định thân xe 3 bánh.',
          'Thoát ra cửa hướng thẳng sang Bài 2.',
        ],
        mistakes: [
          'Bánh trước hoặc một trong hai bánh sau đè vạch giới hạn (-5 điểm/lần).',
          'Để xe chết máy hoặc dừng lâu quá quy định (-5 điểm/lần).',
          'Đi ra ngoài hình hoặc sai trình tự (truất quyền thi).',
        ],
      },
      {
        id: 2,
        shortTitle: 'Bài 2',
        title: 'Bài 2: Đi qua vạch đường thẳng',
        dimensions: 'Chiều dài 18 m • Chiều rộng làn 1,5 m',
        goal: 'Căn thẳng thân xe 3 bánh di chuyển chính giữa dải làn 1,5 m không để bánh sau lệch biên.',
        steps: [
          'Chỉnh thẳng đầu xe ngay trước khi vào vạch bắt đầu.',
          'Quan sát tâm làn phía xa kết hợp liếc hai gương kiểm tra hai bánh sau cách đều hai mép vạch.',
          'Giữ đều ga tốc độ ~10–15 km/h thoát qua cuối vạch.',
        ],
        mistakes: [
          'Bánh sau trái hoặc phải đè vạch biên (-5 điểm/lần).',
          'Để xe chết máy giữa bài (-5 điểm/lần).',
        ],
      },
      {
        id: 3,
        shortTitle: 'Bài 3',
        title: 'Bài 3: Đi qua đường vòng chữ chi (Ziczac)',
        dimensions: 'Chiều dài 18 m • Căn góc mở cua rộng cho khổ xe 3 bánh',
        goal: 'Điều khiển xe luồn qua các vạch cản lệch nhau mà không để bánh sau hoặc thùng xe chạm vạch cản.',
        steps: [
          'Đi số thấp thật chậm, tiến sát phía đối diện trước khi bẻ lái qua từng vạch cản.',
          'Chỉ trả lái sau khi phần thùng/bánh sau đã thoát hẳn khỏi đỉnh vạch cản.',
          'Giữ thao tác đánh lái mượt, không phanh gấp khi đang nghiêng thân xe.',
        ],
        mistakes: [
          'Bánh xe chạm vạch cản hoặc vạch biên (-5 điểm/lần).',
          'Bỏ qua vạch cản hoặc chạy ra ngoài làn (truất quyền thi).',
        ],
      },
      {
        id: 4,
        shortTitle: 'Bài 4',
        title: 'Bài 4: Đi qua đường gồ ghề',
        dimensions: 'Chiều dài 15 m • Các gờ giảm tốc cao 5 cm • Giữ thẳng trục xe',
        goal: 'Đưa cả 3 bánh vượt qua chuỗi gờ mấp mô an toàn, không chết máy, không đổ xe về đích.',
        steps: [
          'Về số 1 hoặc số 2, giữ đều ga để cả hai bánh sau cùng leo gờ vuông góc.',
          'Giữ chắc tay lái thẳng hướng, tránh đánh lái khi bánh đang trên gờ.',
          'Chạy thẳng qua hết vạch kết thúc hoàn thành bài thi.',
        ],
        mistakes: [
          'Chết máy trên gờ giảm tốc (-5 điểm/lần).',
          'Đổ xe hoặc đi chệch khỏi vạch giới hạn (truất quyền thi).',
        ],
      },
    ],
    minus5Rules: [
      'Một trong các bánh xe đè lên vạch giới hạn hình số 8, vạch thẳng hoặc vạch cản.',
      'Để xe bị chết máy trong quá trình thi (mỗi lần -5 điểm).',
      'Không đi đúng tốc độ quy định hoặc vượt thời gian chung (mỗi phút quá giờ -5 điểm).',
    ],
    disqualifyRules: [
      'Đi sai trình tự các bài thi hoặc đi ngược chiều quy định.',
      'Xe đi ra ngoài vạch giới hạn của hình bài thi.',
      'Gây đổ xe hoặc va chạm mất an toàn trong sân sát hạch.',
      'Tổng điểm tụt xuống dưới 80 / 100 điểm.',
    ],
  },
};

const AUTO_EXERCISES: PracticalExercise[] = [
  {
    id: 1,
    shortTitle: 'Xuất phát',
    title: 'Bài 1: Xuất phát',
    dimensions: 'Xuất phát trong 20 giây từ lệnh loa • Quá 30 giây truất quyền',
    goal: 'Chuẩn bị tư thế lái an toàn, bật xi-nhan trái khởi hành êm và tắt xi-nhan đúng thời điểm sau vạch xuất phát.',
    steps: [
      'Thắt dây an toàn, chỉnh ghế, gương chiếu hậu, nhả hoàn toàn phanh tay, vào số 1 (hoặc D với xe số tự động).',
      'Bật đèn xi-nhan trái, chờ loa đọc lệnh "Bắt đầu" thì nhả côn/phanh từ từ cho xe lăn bánh.',
      'Qua vạch xuất phát nghe tiếng "tính toong" báo nhận bài → tắt ngay xi-nhan trái (trong vòng 5 m).',
    ],
    mistakes: [
      'Không thắt dây an toàn hoặc không nhả hết phanh tay (-5 điểm).',
      'Không bật xi-nhan trái khi xuất phát hoặc quá 5 m sau vạch chưa tắt xi-nhan (-5 điểm).',
      'Quá 20 giây chưa qua vạch (-5 điểm); quá 30 giây chưa xuất phát (truất quyền thi).',
    ],
  },
  {
    id: 2,
    shortTitle: 'Nhường người đi bộ',
    title: 'Bài 2: Dừng xe nhường đường cho người đi bộ',
    dimensions: 'Dừng trước vạch dừng ≤ 50 cm • Sai vị trí -5 điểm',
    goal: 'Căn chính xác vị trí mũi xe/bánh trước dừng sát vạch sơn trắng trước lối đi bộ, không non và không quá vạch.',
    steps: [
      'Đi chậm bằng số 1, căn dấu mốc chuẩn của xe (thường là vai ngang cột Stop hoặc gương chiếu hậu ngang vạch mốc).',
      'Đạp hết côn trước rồi rà phanh dừng xe êm ái đúng vị trí quy định.',
      'Nghe tín hiệu báo nhận bài từ xe chip rồi nhả phanh, nhả côn tiếp tục di chuyển sang Bài 3.',
    ],
    mistakes: [
      'Dừng xe chưa tới vạch dừng (> 50 cm) hoặc quá vạch dừng (-5 điểm).',
      'Không dừng xe nhường đường cho người đi bộ (-5 điểm).',
      'Để xe chết máy khi dừng/khởi hành (-5 điểm/lần).',
    ],
  },
  {
    id: 3,
    shortTitle: 'Dừng & Đề-pa ngang dốc',
    title: 'Bài 3: Dừng và khởi hành xe ngang dốc (Đề-pa)',
    dimensions: 'Khởi hành tối đa 30 giây • Tụt dốc > 50 cm hoặc dừng quá vạch: Truất quyền',
    goal: 'Dừng đúng vạch trên dốc và khởi hành vượt dốc không bị tụt quá 50 cm, không chết máy — bài thi dễ rớt nhất.',
    steps: [
      'Cho xe bò chậm lên dốc, căn dừng sớm nhẹ trước vạch 10–20 cm (dừng non chỉ -5đ, dừng quá vạch bị loại ngay!).',
      'Xe số sàn: kéo phanh tay (hoặc giữ phanh chân), nhả côn từ từ tới điểm bắt côn (đầu xe rung nhẹ, vòng tua giảm nhẹ xuống ~800 vòng/phút) rồi giữ nguyên chân côn.',
      'Nhả phanh tay / chuyển chân phanh sang mớm nhẹ ga (tránh quá 4.000 vòng/phút) đưa xe vượt đỉnh dốc êm ái.',
    ],
    mistakes: [
      'Dừng xe quá vạch dừng, tụt dốc quá 50 cm hoặc quá 30 giây không qua dốc (truất quyền thi).',
      'Dừng chưa tới vạch quy định (-5 điểm).',
      'Để xe chết máy (-5 điểm) hoặc động cơ vượt quá 4.000 vòng/phút (-5 điểm).',
    ],
  },
  {
    id: 4,
    shortTitle: 'Vệt bánh xe & Vuông góc',
    title: 'Bài 4: Qua vệt bánh xe và đường hẹp vuông góc',
    dimensions: 'Rộng vệt bánh xe ~35–40 cm • Đè vạch -5 điểm/lần (mỗi 5s -5 điểm)',
    goal: 'Căn chuẩn hai bánh xe bên phải đi lọt qua hàng đinh cảm biến, sau đó đánh lái gọn qua đường hẹp chữ Z.',
    steps: [
      'Đánh lái vào đúng làn hạng xe của mình (B / C / D), chỉnh thân xe song song thật thẳng trước khi vào hàng đinh.',
      'Căn điểm chuẩn trên vô-lăng / kính chắn gió trùng thẳng với tâm vệt bánh xe, giữ nguyên vô-lăng chạy chậm qua hàng đinh.',
      'Sang đường hẹp vuông góc: tiến chậm tới khi gương/vai ngang góc cua thì đánh hết lái (trái rồi phải), trả lái kịp thời tránh bánh sau đè vạch trong.',
    ],
    mistakes: [
      'Bánh xe đè vạch giới hạn hàng đinh hoặc đường vuông góc (-5 điểm/lần; đè liên tục cứ 5s trừ thêm 5 điểm).',
      'Không đi qua vệt bánh xe hoặc đi nhầm làn hạng xe khác (truất quyền thi).',
      'Bánh xe leo lên vỉa hè (truất quyền thi).',
    ],
  },
  {
    id: 5,
    shortTitle: 'Ngã tư đèn tín hiệu',
    title: 'Bài 5: Qua ngã tư có tín hiệu điều khiển giao thông',
    dimensions: 'Qua ngã tư trong 20 giây khi đèn xanh • Vượt đèn đỏ -10 điểm',
    goal: 'Chấp hành nghiêm tín hiệu đèn giao thông, dừng trước vạch vàng và bật đúng xi-nhan khi chuyển hướng.',
    steps: [
      'Quan sát đèn từ xa: nếu đèn xanh còn ≤ 3 giây nên chủ động dừng trước vạch vàng (không đè lên vạch vàng cảm biến).',
      'Khi đèn đỏ còn ~2 giây thì chuẩn bị côn/số; đèn chuyển xanh lập tức di chuyển qua ngã tư trong vòng 20 giây.',
      'Tại các lượt ngã tư có rẽ trái/rẽ phải theo sơ đồ sân: nhớ bật đúng đèn xi-nhan trước khi rẽ và tắt sau khi hết cua.',
    ],
    mistakes: [
      'Vượt đèn đỏ tại ngã tư (-10 điểm).',
      'Dừng xe đè vạch vàng hoặc quá vạch dừng (-5 điểm); quên bật xi-nhan khi rẽ (-5 điểm).',
      'Quá 20 giây đèn xanh chưa qua khỏi ngã tư (-5 điểm); quá 30 giây (truất quyền thi).',
    ],
  },
  {
    id: 6,
    shortTitle: 'Đường vòng chữ S',
    title: 'Bài 6: Đường vòng quanh co (chữ S)',
    dimensions: 'Tốc độ tối đa 24 km/h (B) / 20 km/h (C, D) • Đè vạch -5 điểm/lần',
    goal: 'Áp dụng kỹ thuật "Tiến bám lưng" uốn lượn mềm mại qua đường cong chữ S không để bánh đè vạch.',
    steps: [
      'Đi vào đúng cửa chữ S theo hạng xe, giữ tốc độ thật chậm bằng cách rà côn (số sàn) hoặc rà phanh (số tự động).',
      'Cua cong sang trái: bám sát mép phải ("bám lưng") rồi đánh lái trái dần theo độ cong vạch ngoài.',
      'Chuyển sang cua cong phải: trả thẳng lái giữa khúc chuyển nhịp, bám mép trái rồi đánh lái phải đều tay thoát ra cửa.',
    ],
    mistakes: [
      'Bánh xe đè vạch giới hạn hai bên (-5 điểm mỗi lần chạm, cứ quá 5 giây trừ thêm 5 điểm).',
      'Đi nhầm vào hình chữ S của hạng xe khác hoặc leo vỉa hè (truất quyền thi).',
    ],
  },
  {
    id: 7,
    shortTitle: 'Ghép xe dọc',
    title: 'Bài 7: Ghép xe dọc vào nơi đỗ (Chuồng dọc)',
    dimensions: 'Giới hạn 2 phút • Đè vạch -5 điểm • Quá 2 phút -5 điểm',
    goal: 'Lùi xe lọt gọn vào chuồng dọc, bánh sau qua vạch vàng nhận tín hiệu "tu" và lái xe ra ngoài an toàn.',
    steps: [
      'Cho xe tiến song song cách cửa chuồng 30–40 cm; khi vai ngang giữa chuồng thì đánh hết lái phải tiến chéo tạo góc ~45°.',
      'Dừng xe khi gương trái thấy góc chuồng phía trong trùng dấu mốc, cài số lùi (R) đánh hết lái trái lùi chậm quan sát cả hai gương.',
      'Khi thân xe song song hai bên chuồng, trả thẳng lái lùi thẳng qua vạch vàng nghe tiếng "tu" báo nhận bài.',
      'Cài số 1 tiến thẳng ra; chỉ đánh hết lái phải khi vai người lái đã vượt qua mép cửa chuồng để bánh sau không đè góc.',
    ],
    mistakes: [
      'Bánh xe đè vạch cảm biến thành chuồng (-5 điểm/lần).',
      'Chưa nhận tín hiệu "tu" đã lái ra khỏi chuồng (không hoàn thành bài — truất quyền thi).',
      'Thực hiện quá 2 phút (-5 điểm cho mỗi 2 phút quá giờ).',
    ],
  },
  {
    id: 8,
    shortTitle: 'Tạm dừng đường sắt',
    title: 'Bài 8: Tạm dừng ở chỗ có đường sắt chạy qua',
    dimensions: 'Dừng trước vạch trắng ≤ 50 cm • Đạt chuẩn như Bài 2',
    goal: 'Giảm tốc và dừng xe chính xác trước vạch dừng tại điểm giao cắt đường sắt.',
    steps: [
      'Chạy chậm tiếp cận khu vực đường sắt, quan sát kỹ cột mốc Stop và vạch sơn trắng ngang đường.',
      'Căn đúng điểm mốc vai/gương, đạp côn + phanh dừng hẳn xe trước vạch dừng trong phạm vi 50 cm.',
      'Nghe tín hiệu xác nhận hoàn thành bài trên xe rồi nhả phanh, nhả côn đi tiếp sang Bài 9.',
    ],
    mistakes: [
      'Không dừng xe hoặc dừng chưa tới / vượt quá vạch dừng (-5 điểm).',
      'Để xe chết máy khi khởi hành lại (-5 điểm).',
    ],
  },
  {
    id: 9,
    shortTitle: 'Tăng tốc, đổi số',
    title: 'Bài 9: Thay đổi số trên đường bằng',
    dimensions: 'Trong 25 m đầu: lên số 2 đạt ≥ 24 km/h (B) / ≥ 20 km/h (C, D) • 25 m sau về dưới 20 km/h',
    goal: 'Thể hiện kỹ năng tăng tốc chuyển số cao và giảm tốc về số thấp đúng đoạn quy định trên đường thẳng.',
    steps: [
      'Chỉnh xe thẳng hàng từ đầu đường, đi chậm bằng số 1 (hoặc D) tới biển "Bắt đầu tăng tốc".',
      'Vừa nghe tiếng "tính toong" báo vào bài: đạp ga tăng tốc, với xe số sàn nhanh tay cắt côn lên số 2 và nhả côn đạp ga đạt trên 24 km/h (hạng B) hoặc trên 20 km/h (C/D) trước biển "Tối thiểu 20".',
      'Qua biển "Tối thiểu 20": lập tức buông ga, đạp phanh giảm tốc xuống dưới 20 km/h và về lại số 1 trước biển "Tối đa 20".',
    ],
    mistakes: [
      'Không đạt tốc độ tối thiểu hoặc không lên đúng số trong 25 m đầu (-5 điểm).',
      'Không giảm tốc xuống dưới 20 km/h hoặc không về số 1 trước biển kết thúc (-5 điểm).',
      'Quá tốc độ tối đa trên đoạn đường thường sau khi hết bài (-5 điểm).',
    ],
  },
  {
    id: 10,
    shortTitle: 'Ghép xe ngang',
    title: 'Bài 10: Ghép xe ngang vào nơi đỗ (Chuồng ngang)',
    dimensions: 'Giới hạn 2 phút • Bắt buộc Hạng B (Hạng C1/C/D1/D2/D sân chuẩn thi 10 bài, tham khảo thêm)',
    goal: 'Lùi ghép xe song song lọt vào chuồng đỗ ven đường, bánh xe nằm gọn trong giới hạn và nhận tín hiệu "tu".',
    steps: [
      'Tiến song song cách mép chuồng 30–40 cm, dừng khi đuôi xe/vai ngang mốc cuối chuồng, cài số lùi (R) và đánh hết lái phải.',
      'Lùi chậm quan sát gương trái tới khi thân xe thẳng hướng vào góc trong của chuồng (tạo góc ~45°), trả thẳng lái lùi tiếp.',
      'Khi bánh sau bên trái vừa chạm/gần vạch sơn ngoài (hoặc nghe "tính toong" mốc) thì đánh hết lái trái, lùi chậm quan sát gương phải cho thân xe song song vỉa hè.',
      'Nghe tiếng "tu" báo nhận bài → giữ nguyên lái trái (hoặc bật xi-nhan trái), vào số 1 tiến ra khỏi chuồng an toàn.',
    ],
    mistakes: [
      'Bánh xe đè vạch cảm biến chuồng (-5 điểm/lần).',
      'Lái ra khi chưa nhận tín hiệu hoàn thành bài ghép (truất quyền thi nếu không sửa kịp).',
      'Quá thời gian 2 phút (-5 điểm cho mỗi 2 phút quá giờ).',
    ],
  },
  {
    id: 11,
    shortTitle: 'Kết thúc',
    title: 'Bài 11: Kết thúc',
    dimensions: 'Bật xi-nhan phải khi đi qua vạch kết thúc • Đạt ≥ 80 / 100 điểm',
    goal: 'Giữ xe đi thẳng ổn định, bật đèn xi-nhan phải vượt qua vạch kết thúc để hệ thống chốt điểm ĐẠT.',
    steps: [
      'Sau khi qua ngã tư cuối, giữ thẳng tay lái hướng về cổng "Kết thúc".',
      'Bật đèn xi-nhan phải (có thể giữ nhẹ tay vào cần xi-nhan để tránh cần tự nảy tắt khi chỉnh lái nhẹ).',
      'Chạy đều qua vạch kết thúc chờ loa đọc "Chúc mừng bạn đã thi đạt phần thi lái xe trong hình" rồi đưa xe về khu trả xe.',
    ],
    mistakes: [
      'Quên bật đèn xi-nhan phải hoặc để xi-nhan tự tắt trước khi qua vạch kết thúc (-5 điểm).',
      'Chạy quá tốc độ quy định trên đoạn về đích (-5 điểm).',
      'Đi lệch không qua vạch cảm biến kết thúc (không ghi nhận hoàn thành bài).',
    ],
  },
];

const AUTO_CLASS_META: Record<'B' | 'C1' | 'C' | 'D1' | 'D2' | 'D', AutoClassMeta> = {
  B: {
    badge: 'SÁT HẠCH THỰC HÀNH HẠNG B (Ô TÔ ĐẾN 8 CHỖ / TẢI ≤ 3,5 TẤN)',
    timeLimit: '18 phút',
    speedLimit: '≤ 24 km/h',
    tipTitle: 'Mẹo thực hành sa hình Hạng B (Số sàn & Số tự động)',
    tips: [
      'Hạng B thi đủ 11 bài liên hoàn (gồm cả Ghép dọc và Ghép ngang) trong 18 phút; giữ tốc độ toàn sân ≤ 24 km/h trừ đoạn tăng tốc Bài 9.',
      'Tại Bài 3 (Đề-pa ngang dốc): thà dừng non hơn vạch một chút (-5đ) tuyệt đối không để lố vạch (rớt trực tiếp).',
      'Nếu thi xe số tự động (B tự động): thao tác đơn giản hơn nhiều (không lo chết máy, không phải lên số ở Bài 9 nhưng vẫn phải đạp ga đạt ≥ 24 km/h).',
    ],
  },
  C1: {
    badge: 'SÁT HẠCH THỰC HÀNH HẠNG C1 (Ô TÔ TẢI 3,5 – 7,5 TẤN)',
    timeLimit: '18 phút',
    speedLimit: '≤ 20 km/h',
    tipTitle: 'Mẹo thực hành sa hình Hạng C1 (Xe tải trung)',
    tips: [
      'Xe tải có cabin ngồi ngay trên trục bánh trước nên căn điểm dừng vạch (Bài 2, 3, 8) sớm hơn xe con; luôn kiểm tra gương cầu lồi đầu xe.',
      'Chiều dài cơ sở lớn đòi hỏi mở cua rộng ở Bài 4 (Vuông góc) và Bài 6 (Chữ S) để bánh sau không cắt góc đè vạch trong.',
      'Đa số sân sát hạch hạng C1/C thực hiện 10 bài liên hoàn (không bắt buộc Bài 10 Ghép ngang), nhưng bạn vẫn nên nắm vững quy trình cả 11 bài.',
    ],
  },
  C: {
    badge: 'SÁT HẠCH THỰC HÀNH HẠNG C (Ô TÔ TẢI > 7,5 TẤN)',
    timeLimit: '18 phút',
    speedLimit: '≤ 20 km/h',
    tipTitle: 'Mẹo thực hành sa hình Hạng C (Xe tải nặng)',
    tips: [
      'Hành trình côn và phanh hơi xe tải nặng dài hơn xe con; khi lên dốc Bài 3 cần cảm nhận điểm bắt côn dứt khoát và kiểm soát áp suất hơi phanh.',
      'Quan sát gương cầu lồi đầu xe để căn vạch dừng chính xác trong phạm vi 50 cm và căn bánh phải vào đúng hàng đinh Bài 4.',
      'Giữ tốc độ toàn sân ≤ 20 km/h; tại Bài 9 tăng tốc vượt 20 km/h rồi giảm về dưới 20 km/h trước biển kết thúc.',
    ],
  },
  D1: {
    badge: 'SÁT HẠCH THỰC HÀNH HẠNG D1 (Ô TÔ KHÁCH 9 – 16 CHỖ)',
    timeLimit: '18 phút',
    speedLimit: '≤ 20 km/h',
    tipTitle: 'Mẹo thực hành sa hình Hạng D1 (Xe khách đến 16 chỗ)',
    tips: [
      'Thân xe 16 chỗ dài hơn xe con: khi vào Bài 4 (Vuông góc), Bài 6 (Chữ S) và ra khỏi chuồng Bài 7 luôn tiến sâu thêm 1 nhịp trước khi đánh hết lái.',
      'Tận dụng gương chiếu hậu hai tầng quan sát trực tiếp bánh sau tiếp giáp vạch giới hạn trong chuồng dọc.',
      'Giữ tốc độ toàn bài ≤ 20 km/h (trừ đoạn tăng tốc Bài 9) và kiểm soát phanh êm ái, tránh giật cục.',
    ],
  },
  D2: {
    badge: 'SÁT HẠCH THỰC HÀNH HẠNG D2 (Ô TÔ KHÁCH 17 – 29 CHỖ)',
    timeLimit: '18 phút',
    speedLimit: '≤ 20 km/h',
    tipTitle: 'Mẹo thực hành sa hình Hạng D2 (Xe khách 17 – 29 chỗ)',
    tips: [
      'Chú ý phần đầu xe nhô trước trục lái và đuôi xe văng khi đánh hết lái ở đường hẹp vuông góc và chuồng dọc.',
      'Luôn bám rộng mép ngoài ("tiến bám lưng") trong đường vòng chữ S để trục bánh sau không chèn vạch bên trong.',
      'Chú ý lắng nghe loa xe chip tại 3 điểm dễ xuất hiện tình huống nguy hiểm khẩn cấp (dừng hẳn và bật Hazard trong 3 giây).',
    ],
  },
  D: {
    badge: 'SÁT HẠCH THỰC HÀNH HẠNG D / E (XE > 29 CHỖ & KÉO RƠ-MOÓC)',
    timeLimit: '20 phút',
    speedLimit: '≤ 20 km/h',
    tipTitle: 'Mẹo thực hành sa hình Hạng D / E (Xe khách lớn & đầu kéo)',
    tips: [
      'Với xe > 29 chỗ (Hạng D) thời gian tối đa 20 phút; với hạng kéo rơ-moóc (BE, CE, DE) chú ý kỹ thuật căn góc gập thân xe khi lùi ghép.',
      'Điểm ngồi lái phía trước trục bánh trước: luôn dùng gương chiếu hậu đầu xe để căn vạch dừng và mép vệt bánh xe.',
      'Mở cua thật rộng ở các góc vuông và giữ tốc độ ổn định ≤ 20 km/h, tránh xoay vô-lăng chết tại chỗ quá lâu làm nặng lái.',
    ],
  },
};

const AUTO_MINUS5_RULES = [
  'Không thắt dây an toàn, không nhả hết phanh tay hoặc quên bật/tắt xi-nhan đúng quy định (xuất phát, rẽ ngã tư, kết thúc).',
  'Dừng xe chưa tới hoặc quá vạch dừng ở Bài 2 (Người đi bộ), Bài 5 (Ngã tư), Bài 8 (Đường sắt).',
  'Bánh xe đè vạch giới hạn (hàng đinh, vuông góc, chữ S, ghép chuồng — đè quá 5 giây trừ tiếp 5 điểm).',
  'Để xe bị chết máy (-5đ/lần), vòng tua vượt quá 4.000 vòng/phút (-5đ) hoặc chạy quá tốc độ quy định trên sân (-5đ).',
  'Thực hiện quá 2 phút tại bài Ghép dọc / Ghép ngang (-5đ mỗi 2 phút) hoặc quá tổng thời gian thi (cứ 3 giây quá giờ trừ 1 điểm).',
];

const AUTO_MINUS10_RULES = [
  'Vượt đèn đỏ tại bài Qua ngã tư có tín hiệu điều khiển giao thông (-10 điểm).',
  'Xử lý sai tình huống nguy hiểm khẩn cấp: không dừng xe, không bật đèn Hazard trong 3 giây hoặc tắt đèn trước khi hết còi báo (-10 điểm).',
];

const AUTO_DISQUALIFY_RULES = [
  'Tại Bài 3 (Đề-pa ngang dốc): dừng xe quá vạch dừng, tụt dốc quá 50 cm hoặc quá 30 giây không khởi hành qua dốc.',
  'Quá 30 giây sau lệnh xuất phát chưa qua vạch xuất phát hoặc quá 30 giây đèn xanh chưa qua khỏi ngã tư.',
  'Đi sai trình tự các bài thi, bỏ qua vệt bánh xe, đi nhầm làn hạng xe khác hoặc lái ra khỏi chuồng khi chưa nhận tín hiệu "tu".',
  'Bánh xe leo lên vỉa hè, lái xe gây tai nạn hoặc không chấp hành hiệu lệnh sát hạch viên.',
  'Tổng điểm tụt xuống dưới 80 / 100 điểm.',
];

export function getPracticalSpec(cls: LicenseClass): PracticalSpec {
  if (cls === 'A1' || cls === 'A' || cls === 'B1') {
    return MOTO_SPECS[cls];
  }
  const meta = AUTO_CLASS_META[cls];
  return {
    kind: 'auto',
    badge: meta.badge,
    heading: `11 Bài thi Sa hình Ô tô (${cls === 'D' ? 'Hạng D / E' : `Hạng ${cls}`}) & Quy chuẩn chấm điểm`,
    timeLimit: meta.timeLimit,
    speedLimit: meta.speedLimit,
    tipTitle: meta.tipTitle,
    tips: meta.tips,
    emergencyNote: {
      title: 'Lưu ý: Tình huống nguy hiểm khẩn cấp (xuất hiện ngẫu nhiên 1 lần/bài)',
      tips: [
        'Khi loa xe hú còi khẩn cấp và đèn chữ D trên bảng nhấp nháy: đạp côn + phanh dừng hẳn xe lại.',
        'Bấm ngay nút đèn cảnh báo nguy hiểm (Hazard tam giác đỏ) trong vòng 3 giây kể từ lúc có tín hiệu.',
        'Giữ nguyên xe đứng yên chờ hết còi hú và có tiếng "tu" xác nhận → tắt đèn Hazard rồi mới đi tiếp (sai bị trừ 10 điểm).',
      ],
    },
    exercises: AUTO_EXERCISES,
    minus5Rules: AUTO_MINUS5_RULES,
    minus10Rules: AUTO_MINUS10_RULES,
    disqualifyRules: AUTO_DISQUALIFY_RULES,
  };
}
