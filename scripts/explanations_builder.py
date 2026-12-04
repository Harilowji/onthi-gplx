# -*- coding: utf-8 -*-
"""Rich, law-accurate explanations (Luật TTATGTĐB 36/2024/QH15 & QCVN 41:2024/BGTVT), quick tips, and imageAlt for all 250 Grade A questions."""

from __future__ import annotations

from typing import Any

# Explicit detailed explanations & tips keyed by Question ID (1..250)
CUSTOM_META: dict[int, dict[str, str]] = {
    # --- CHƯƠNG I (1..100) ---
    1: {
        "explanation": "Theo Luật TTATGTĐB 2024, 'Phần đường xe chạy' là phần của đường bộ được sử dụng cho phương tiện giao thông đường bộ đi lại (không bao gồm lề đường).",
        "tip": "Hỏi 'dùng cho phương tiện đi lại' -> chọn 'Phần đường xe chạy'.",
    },
    2: {
        "explanation": "Làn đường là một phần của phần đường xe chạy được chia theo chiều dọc của đường và phải có đủ chiều rộng cho xe chạy an toàn.",
        "tip": "Từ khóa nhận diện: có cụm 'đủ chiều rộng cho xe chạy an toàn'.",
    },
    3: {
        "explanation": "Khổ giới hạn của đường bộ là khoảng trống có kích thước giới hạn về CẢ chiều rộng VÀ chiều cao (kể cả hàng hóa xếp trên xe) để xe đi qua an toàn.",
        "tip": "Khổ giới hạn gồm đủ cả 'chiều rộng' và 'chiều cao' (đáp án dài, đầy đủ nhất).",
    },
    4: {
        "explanation": "Dải phân cách (cố định hoặc di động) dùng để phân chia phần đường xe chạy thành hai chiều riêng biệt hoặc tách làn xe cơ giới với xe thô sơ/nhiều loại xe trên cùng một chiều.",
        "tip": "Dải phân cách để 'phân chia phần đường xe chạy' hai chiều hoặc tách cơ giới/thô sơ.",
    },
    5: {
        "explanation": "Vạch kẻ đường là dạng báo hiệu giao thông trên mặt đường để chỉ sự phân chia làn đường, vị trí, hướng đi hoặc vị trí dừng lại.",
        "tip": "Vạch kẻ đường -> 'vạch chỉ sự phân chia làn đường, vị trí hoặc hướng đi, vị trí dừng lại'.",
    },
    6: {
        "explanation": "Người điều khiển phương tiện tham gia giao thông đường bộ gồm: người điều khiển xe cơ giới, xe thô sơ và xe máy chuyên dùng.",
        "tip": "Cảnh sát giao thông là 'người điều khiển giao thông', không phải 'người điều khiển phương tiện'.",
    },
    7: {
        "explanation": "Theo luật, thuật ngữ 'Người lái xe' chỉ dùng cho người điều khiển xe cơ giới (xe mô tô, ô tô...), không áp dụng cho người đi xe thô sơ.",
        "tip": "Người lái xe = người điều khiển xe CƠ GIỚI.",
    },
    8: {
        "explanation": "Luật TTATGTĐB 2024 xếp xe ô tô, rơ moóc/sơ mi rơ moóc, xe chở người/hàng 4 bánh gắn động cơ, xe mô tô, xe gắn máy vào nhóm xe cơ giới; xe máy chuyên dùng và xe đạp điện tách riêng.",
        "tip": "Loại trừ đáp án có 'xe đạp điện / xe máy chuyên dùng' -> chọn ý 2.",
    },
    9: {
        "explanation": "Xe thô sơ gồm xe đạp, xe đạp máy, xe đạp điện, xe xích lô, xe lăn dùng cho người khuyết tật và xe vật nuôi kéo.",
        "tip": "Luật 2024 xếp xe đạp điện vào nhóm xe thô sơ; xe gắn máy thuộc xe cơ giới.",
    },
    10: {
        "explanation": "Phương tiện giao thông đường bộ bao gồm cả phương tiện giao thông cơ giới đường bộ lẫn phương tiện thô sơ và xe máy chuyên dùng.",
        "tip": "Đủ cả cơ giới + thô sơ + xe máy chuyên dùng -> chọn 'Cả hai ý trên'.",
    },
    11: {
        "explanation": "Người tham gia giao thông đường bộ gồm người điều khiển, người được chở trên phương tiện, người dẫn dắt vật nuôi và người đi bộ trên đường bộ.",
        "tip": "Bao gồm tất cả mọi đối tượng lưu thông trên đường -> chọn 'Cả hai ý trên'.",
    },
    12: {
        "explanation": "Người điều khiển phương tiện gồm cả người điều khiển xe cơ giới, xe thô sơ và người điều khiển xe máy chuyên dùng.",
        "tip": "Đầy đủ cả 3 loại phương tiện -> chọn 'Cả hai ý trên'.",
    },
    13: {
        "explanation": "Người điều khiển giao thông là Cảnh sát giao thông và người được giao nhiệm vụ hướng dẫn giao thông trên đường bộ.",
        "tip": "Điều khiển GIAO THÔNG (phân luồng) = CSGT và người hướng dẫn giao thông.",
    },
    14: {
        "explanation": "[Câu điểm liệt] Hành vi rải vật sắc nhọn, đổ chất gây trơn trượt trên đường bộ gây nguy hiểm trực tiếp cho người đi đường nên bị nghiêm cấm tuyệt đối.",
        "tip": "Xe đạp vẫn được đi trên quốc lộ bình thường (trừ cao tốc) -> chọn ý 2.",
    },
    15: {
        "explanation": "[Câu điểm liệt] Xe cơ giới, xe máy chuyên dùng không có chứng nhận đăng kiểm an toàn kỹ thuật hoặc đã hết niên hạn sử dụng đều bị cấm tham gia giao thông.",
        "tip": "Cả không đăng kiểm và hết niên hạn đều bị cấm -> 'Cả hai ý trên'.",
    },
    16: {
        "explanation": "[Câu điểm liệt] Tổ chức đua xe chỉ được phép thực hiện khi được cơ quan nhà nước có thẩm quyền cấp phép (đua xe trái phép bị nghiêm cấm).",
        "tip": "Chỉ hợp pháp khi 'Được cơ quan có thẩm quyền cấp phép'.",
    },
    17: {
        "explanation": "[Câu điểm liệt] Tùy mức độ nghiêm trọng và hậu quả, hành vi đua xe trái phép có thể bị xử phạt vi phạm hành chính hoặc truy cứu trách nhiệm hình sự.",
        "tip": "Đua xe trái phép -> 'xử lý hành chính hoặc xử lý hình sự'.",
    },
    18: {
        "explanation": "[Câu điểm liệt] Luật TTATGTĐB 2024 nghiêm cấm tuyệt đối hành vi điều khiển phương tiện tham gia giao thông mà trong máu hoặc hơi thở có nồng độ cồn (mức 0 tuyệt đối).",
        "tip": "Đã uống rượu bia = 'Bị nghiêm cấm' tuyệt đối, không có ngoại lệ mức nhẹ.",
    },
    19: {
        "explanation": "[Câu điểm liệt] Luật Phòng chống tác hại của rượu, bia cấm người điều khiển xe (ô tô, mô tô, xe đạp, xe gắn máy) sử dụng rượu bia khi lái xe; người ngồi sau không thuộc đối tượng điều khiển.",
        "tip": "Chỉ cấm 'Người điều khiển', không cấm 'Người được chở'.",
    },
    20: {
        "explanation": "[Câu điểm liệt] Nghiêm cấm giao xe cho người chưa đủ tuổi, người không có GPLX hoặc người có GPLX nhưng đã bị trừ hết 12 điểm.",
        "tip": "Cả 3 trường hợp giao xe sai quy định đều bị cấm -> 'Cả ba ý trên'.",
    },
    21: {
        "explanation": "[Câu điểm liệt] Lạng lách, đánh võng, rú ga liên tục và hành vi chống đối/không chấp hành hiệu lệnh của người thi hành công vụ đều bị nghiêm cấm.",
        "tip": "Hành vi nguy hiểm & chống người thi hành công vụ -> 'Cả hai ý trên'.",
    },
    22: {
        "explanation": "Nghiêm cấm tự ý cải tạo trái phép, tua/can thiệp đồng hồ công-tơ-mét, cắt hàn đục sửa số khung, số máy của xe cơ giới.",
        "tip": "Cải tạo phục vụ quốc phòng an ninh là hợp pháp; cải tạo trái phép bị cấm -> ý 2.",
    },
    23: {
        "explanation": "[Câu điểm liệt] Lắp đặt thiết bị âm thanh/ánh sáng gây mất ATGT và hành vi cản trở giao thông, ném vật thể vào người/xe đang chạy đều bị nghiêm cấm.",
        "tip": "Cả hai hành vi gây nguy hiểm đều bị cấm -> 'Cả hai ý trên'.",
    },
    24: {
        "explanation": "Việc sản xuất, sử dụng, mua, bán trái phép biển số xe bị nghiêm cấm hoàn toàn theo Luật TTATGTĐB 2024.",
        "tip": "Hành vi làm giả/mua bán biển số trái phép -> 'Bị nghiêm cấm'.",
    },
    25: {
        "explanation": "Hành vi lạng lách, đánh võng, rú ga liên tục khi lái xe bị nghiêm cấm tuyệt đối.",
        "tip": "Chọn ngay hành vi nguy hiểm 'Lạng lách, đánh võng, rú ga liên tục'.",
    },
    26: {
        "explanation": "Theo QCVN 41:2024/BGTVT, hệ thống báo hiệu đường bộ gồm 5 nhóm biển: Biển báo cấm, Biển báo nguy hiểm, Biển hiệu lệnh, Biển chỉ dẫn và Biển phụ.",
        "tip": "Nhớ '5 nhóm biển': Cấm - Nguy hiểm - Hiệu lệnh - Chỉ dẫn - Phụ.",
    },
    27: {
        "explanation": "Tại nơi có vạch kẻ hoặc có người đi bộ, xe lăn của người khuyết tật qua đường, người lái xe phải quan sát, giảm tốc độ HOẶC dừng lại để bảo đảm an toàn.",
        "tip": "Chọn đáp án có đủ 'Quan sát, giảm tốc độ hoặc dừng lại'.",
    },
    28: {
        "explanation": "Khi đường hẹp/đèo dốc, qua cầu cống hẹp/đường ngầm/hầm, hoặc trời mưa sương mù đường trơn trượt, người lái xe đều phải quan sát, giảm tốc hoặc dừng lại.",
        "tip": "Cả 3 tình huống đều cần giảm tốc để an toàn -> 'Cả ba ý trên'.",
    },
    29: {
        "imageAlt": "Cảnh sát giao thông đứng trên bục điều khiển giơ hai tay dang ngang",
        "explanation": "Hiệu lệnh CSGT giơ hai tay dang ngang: phía trước và phía sau CSGT phải dừng lại; phía bên phải và bên trái CSGT được đi tất cả các hướng.",
        "tip": "Dang ngang: Trước & Sau DỪNG, Phải & Trái ĐI mọi hướng.",
    },
    30: {
        "imageAlt": "Cảnh sát giao thông đứng trên bục điều khiển giơ tay thẳng đứng lên trên",
        "explanation": "Hiệu lệnh CSGT giơ tay thẳng đứng: tất cả các hướng đều phải dừng lại, trừ những xe đã đi vào bên trong khu vực giao nhau được phép đi tiếp.",
        "tip": "Giơ thẳng đứng: TẤT CẢ DỪNG (trừ xe đã lỡ vào trong ngã tư).",
    },
    31: {
        "explanation": "Thứ tự hiệu lực báo hiệu: Hiệu lệnh người điều khiển giao thông (CSGT) cao nhất > Tín hiệu đèn > Biển báo > Vạch kẻ đường.",
        "tip": "Luôn chấp hành 'Hiệu lệnh của người điều khiển giao thông' trước tiên.",
    },
    32: {
        "explanation": "Khi cùng một vị trí có cả biển cố định và biển tạm thời có ý nghĩa khác nhau, phải chấp hành biển báo hiệu tạm thời (điều chỉnh theo tình huống thực tế mới).",
        "tip": "Biển TẠM THỜI ưu tiên hơn biển cố định.",
    },
    33: {
        "explanation": "Đèn vàng sáng phải dừng lại trước vạch dừng (trừ khi đã đi trên/qua vạch dừng); đèn vàng nhấp nháy được đi nhưng phải giảm tốc quan sát, nhường người đi bộ.",
        "tip": "Chọn đáp án mô tả đầy đủ cả đèn vàng thường và đèn vàng nhấp nháy (ý 1).",
    },
    34: {
        "explanation": "Người lái xe tuyệt đối không được chạy vượt quá tốc độ tối đa cho phép trong mọi hoàn cảnh (kể cả ban đêm hay đường vắng).",
        "tip": "Nguyên tắc cứng: 'Không vượt quá tốc độ tối đa cho phép'.",
    },
    35: {
        "explanation": "Theo quy tắc giao thông, phương tiện di chuyển với tốc độ thấp hơn phải đi về bên phải theo chiều đi của mình để nhường làn trái cho xe nhanh hơn.",
        "tip": "Đi chậm đi bên PHẢI theo chiều đi của mình.",
    },
    36: {
        "explanation": "Theo quy định phân làn trên một chiều đường có nhiều loại xe, xe cơ giới và xe máy chuyên dùng đi làn bên trái; xe thô sơ đi làn bên phải.",
        "tip": "Xe cơ giới chạy nhanh hơn đi làn bên TRÁI.",
    },
    37: {
        "explanation": "Khi xe sau xin vượt và đủ điều kiện an toàn, xe phía trước phải giảm tốc độ, xi-nhan phải và đi sát lề phải để nhường đường.",
        "tip": "Nhường xe sau xin vượt: giảm tốc, xi-nhan phải, nép phải.",
    },
    38: {
        "explanation": "Vượt xe là tình huống trên đường mỗi chiều chỉ có 1 làn xe cơ giới, xe sau di chuyển sang bên trái để vượt lên trước xe phía trước.",
        "tip": "Đường 1 làn cơ giới mỗi chiều -> vượt sang trái (ý 1); nhiều làn là chuyển làn.",
    },
    39: {
        "explanation": "[Câu điểm liệt] Tuyệt đối không được vượt xe trên cầu hẹp có một làn đường, đường cong có tầm nhìn bị hạn chế.",
        "tip": "Cầu hẹp, đường cong khuất tầm nhìn -> 'Không được phép vượt'.",
    },
    40: {
        "explanation": "[Câu điểm liệt] Khi muốn vượt xe phía trước, người lái xe mô tô phải báo hiệu nhấp nháy bằng đèn chiếu sáng phía trước hoặc còi (không bấm còi/rú ga liên tục).",
        "tip": "Chọn 'nhấp nháy đèn hoặc còi', tránh các từ 'liên tục'.",
    },
    41: {
        "explanation": "Trong khu đông dân cư, khu vực bệnh viện, chỉ được dùng còi từ 05 giờ đến 22 giờ (cấm bóp còi từ 22h đến 5h sáng hôm sau).",
        "tip": "Khung giờ ĐƯỢC dùng còi: 05h - 22h.",
    },
    42: {
        "explanation": "Trong khu đông dân cư có hệ thống chiếu sáng đang hoạt động, chỉ được bật đèn chiếu gần (đèn cốt) để tránh làm chói mắt xe ngược chiều.",
        "tip": "Đô thị có đèn đường -> chỉ bật đèn chiếu GẦN (đèn cốt).",
    },
    43: {
        "explanation": "[Câu điểm liệt] Luật TTATGTĐB 2024 nghiêm cấm người đang lái xe dùng tay cầm và sử dụng điện thoại hoặc thiết bị điện tử khác.",
        "tip": "Dùng tay cầm điện thoại khi lái xe -> BỊ CẤM.",
    },
    44: {
        "explanation": "[Câu điểm liệt] Không được vượt xe trên cầu hẹp 1 làn đường, nơi đường giao nhau, đường ngang đường sắt hoặc khi gặp xe ưu tiên.",
        "tip": "Cầu hẹp 1 làn, giao cắt đường sắt, gặp xe ưu tiên -> không được vượt (ý 1).",
    },
    45: {
        "explanation": "Cấm quay đầu tại phần đường người đi bộ qua đường, trên cầu/đầu cầu/gầm cầu vượt, đường ngang đường sắt, đường hẹp/dốc, đường cao tốc, trong hầm, đường một chiều.",
        "tip": "Tất cả các vị trí nguy hiểm trên đều cấm quay đầu -> 'Cả hai ý trên'.",
    },
    46: {
        "explanation": "Trước khi chuyển hướng: phải quan sát an toàn phía sau, giảm tốc độ, bật tín hiệu rẽ và chuyển dần sang làn gần nhất với hướng rẽ.",
        "tip": "Đủ các bước an toàn -> 'Cả ba ý trên'.",
    },
    47: {
        "explanation": "Phải bật đèn tín hiệu báo rẽ TRƯỚC khi thay đổi làn đường để các phương tiện xung quanh kịp nhận biết và nhường/tránh.",
        "tip": "Bật xi-nhan TRƯỚC khi chuyển làn.",
    },
    48: {
        "explanation": "Cấm dừng, đỗ xe trên miệng cống thoát nước, miệng hầm điện thoại/điện cao thế, chỗ lấy nước chữa cháy và trong phạm vi an toàn đường sắt.",
        "tip": "Cả hai nhóm vị trí đều cấm dừng đỗ -> 'Cả hai ý trên'.",
    },
    49: {
        "explanation": "[Câu điểm liệt] Người lái xe mô tô hai bánh, ba bánh, xe gắn máy tuyệt đối không được phép kéo hoặc đẩy phương tiện khác.",
        "tip": "Xe máy kéo/đẩy xe khác -> 'Không được phép'.",
    },
    50: {
        "explanation": "[Câu điểm liệt] Cấm buông cả hai tay, đứng/nằm điều khiển xe, hoặc dùng chân chống/vật khác quệt xuống đường khi xe đang chạy.",
        "tip": "Buông hai tay, đứng nằm trên xe, quệt chân chống -> hành vi cấm (ý 1).",
    },
    51: {
        "explanation": "[Câu điểm liệt] Không được buông cả hai tay, kéo/đẩy xe khác, hoặc dùng chân chống/vật khác quệt xuống đường khi xe đang chạy.",
        "tip": "Chọn nhóm hành vi nguy hiểm 'buông hai tay, kéo đẩy, quệt chân chống' (ý 1).",
    },
    52: {
        "explanation": "Người ngồi sau trên xe mô tô, xe gắn máy không được mang vác vật cồng kềnh và không được bám, kéo, đẩy phương tiện khác.",
        "tip": "Người NGỒI SAU vẫn có thể cầm điện thoại (chỉ người lái bị cấm) -> 'Ý 1 và ý 2'.",
    },
    53: {
        "explanation": "Người ngồi trên xe mô tô, xe gắn máy tuyệt đối không được bám, kéo hoặc đẩy các phương tiện khác trong mọi tình huống.",
        "tip": "Bám/kéo/đẩy phương tiện khác -> 'Không được phép'.",
    },
    54: {
        "explanation": "[Câu điểm liệt] Cả người lái và người được chở trên xe mô tô/xe gắn máy đều bắt buộc đội mũ bảo hiểm đạt chuẩn và cài quai đúng quy cách.",
        "tip": "Cả người lái lẫn người ngồi sau đều phải đội mũ VÀ cài quai (ý 1).",
    },
    55: {
        "explanation": "Luật 2024: Xe mô tô 2 bánh, xe gắn máy chỉ được chở 1 người, trừ trường hợp chở tối đa 2 người khi: chở người bệnh đi cấp cứu, áp giải tội phạm, chở trẻ em dưới 12 tuổi hoặc người già yếu/khuyết tật.",
        "tip": "Luật mới nâng tuổi trẻ em được kẹp 3 lên 'dưới 12 tuổi' (chọn ý 1).",
    },
    56: {
        "explanation": "[Câu điểm liệt] Cả 3 nhóm hành vi (dàn hàng ngang/buông tay, kéo đẩy/chở cồng kềnh, ngồi một bên/quay lưng/bịt mắt/quệt chân chống) đều bị cấm.",
        "tip": "Tất cả hành vi mất an toàn khi đi xe máy -> 'Cả ba ý trên'.",
    },
    57: {
        "explanation": "[Câu điểm liệt] Cấm đi dàn hàng ngang, đi vào phần đường người đi bộ, sử dụng ô hoặc thiết bị âm thanh (trừ máy trợ thính).",
        "tip": "Dàn hàng ngang + đi vỉa hè + dùng ô/tai nghe -> 'Cả hai ý trên'.",
    },
    58: {
        "explanation": "[Câu điểm liệt] Người đi xe máy không được phép đi xe dàn hàng ngang hoặc đi vào phần đường dành cho người đi bộ.",
        "tip": "Chọn hành vi sai: 'Đi xe dàn hàng ngang, đi xe vào phần đường dành cho người đi bộ' (ý 2).",
    },
    59: {
        "explanation": "Người được chở trên xe mô tô, xe gắn máy không được sử dụng ô (dù) khi tham gia giao thông vì gây cản gió và che khuất tầm nhìn.",
        "tip": "Ngồi sau xe máy che ô -> 'Không được sử dụng'.",
    },
    60: {
        "explanation": "Người ngồi trên xe mô tô không được kéo theo người đang điều khiển xe đạp hoặc phương tiện khác.",
        "tip": "Kéo xe đạp khi đi xe máy -> 'Không được phép'.",
    },
    61: {
        "explanation": "Khi người ngồi sau không đội mũ bảo hiểm hoặc không cài quai đúng quy cách (trừ trường hợp miễn trừ), xử phạt CẢ người điều khiển lẫn người được chở.",
        "tip": "Lỗi người ngồi sau không đội mũ -> phạt CẢ HAI người (ý 4).",
    },
    62: {
        "explanation": "Phải luôn đội mũ bảo hiểm đạt quy chuẩn và cài quai đúng quy cách; không sử dụng ô, điện thoại di động hay thiết bị âm thanh (trừ thiết bị trợ thính).",
        "tip": "Đội mũ mọi lúc khi lái xe, không dùng ô/điện thoại -> ý 1.",
    },
    63: {
        "explanation": "Khi xuống phà: xe cơ giới và xe máy chuyên dùng xuống trước; xe thô sơ và người đi bộ xuống sau (ngược lại với thứ tự lên phà).",
        "tip": "XUỐNG phà: Cơ giới trước, Thô sơ + Người đi bộ sau.",
    },
    64: {
        "explanation": "Từ 22 giờ đêm đến 05 giờ sáng hôm sau trong đô thị/khu đông dân cư, khi xin vượt chỉ được báo hiệu bằng ĐÈN (cấm bấm còi).",
        "tip": "22h - 05h sáng: 'Chỉ được báo hiệu bằng đèn'.",
    },
    65: {
        "explanation": "Khi có xe sau xin vượt và đủ điều kiện an toàn, phải giảm tốc độ, bật xi-nhan phải và đi sát lề phải để xe sau vượt qua an toàn.",
        "tip": "Giảm tốc độ + xi-nhan phải + đi sát lề phải (ý 2).",
    },
    66: {
        "explanation": "Trên đường không có dải phân cách giữa, khi tránh xe ngược chiều phải giảm tốc độ và đi về bên phải theo chiều xe chạy của mình.",
        "tip": "Tránh xe ngược chiều: giảm tốc và đi về bên PHẢI.",
    },
    67: {
        "explanation": "Quy tắc nhường khi tránh xe ngược chiều: xe gần chỗ tránh vào tránh trước; xe xuống dốc nhường xe lên dốc; xe có chướng ngại vật nhường xe không có chướng ngại vật.",
        "tip": "Xuống nhường lên, vướng nhường thoáng, gần chỗ tránh vào trước -> 'Cả ba ý trên'.",
    },
    68: {
        "explanation": "Trên đường cong tầm nhìn bị hạn chế phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn, tuyệt đối không lấn làn hay vượt ẩu.",
        "tip": "Đường cong khuất tầm nhìn -> 'Quan sát, giảm tốc độ hoặc dừng lại' (ý 1).",
    },
    69: {
        "explanation": "Xe đi trên đường không ưu tiên, đường nhánh phải nhường đường cho xe đi trên đường ưu tiên hoặc đường chính từ BẤT KỲ hướng nào tới.",
        "tip": "Đường nhánh nhường đường ưu tiên 'từ bất kỳ hướng nào tới'.",
    },
    70: {
        "explanation": "Tại ngã tư CÓ biển báo đi theo vòng xuyến: phải nhường đường cho xe đi đến từ bên TRÁI (xe đã ở trong vòng xoay).",
        "tip": "CÓ vòng xuyến -> nhường bên TRÁI.",
    },
    71: {
        "explanation": "Tại ngã tư KHÔNG có biển báo đi theo vòng xuyến: phải nhường đường cho xe đi đến từ bên PHẢI.",
        "tip": "KHÔNG vòng xuyến -> nhường bên PHẢI.",
    },
    72: {
        "explanation": "Thứ tự các loại xe ưu tiên theo Luật 2024: Xe chữa cháy đi làm nhiệm vụ > Xe quân sự/công an/kiểm sát khẩn cấp > Đoàn xe có CSGT dẫn đường > Xe cứu thương cấp cứu > Xe hộ đê, cứu nạn cứu hộ, khắc phục thiên tai > Đoàn xe tang.",
        "tip": "Xe ưu tiên phải đang 'làm nhiệm vụ/có tín hiệu ưu tiên' (ý 1 ghi 'không có tín hiệu' là sai).",
    },
    73: {
        "explanation": "Khi có tín hiệu của xe ưu tiên, mọi người và phương tiện phải nhanh chóng giảm tốc độ, đi sát lề phải hoặc dừng lại nhường đường.",
        "tip": "Luôn giảm tốc, nép lề PHẢI hoặc dừng lại nhường xe ưu tiên (ý 1).",
    },
    74: {
        "explanation": "Xe CSGT KHÔNG phát tín hiệu ưu tiên thì lưu thông như xe bình thường, người lái xe được phép vượt khi bảo đảm điều kiện an toàn.",
        "tip": "Xe ưu tiên KHÔNG phát tín hiệu -> 'Được vượt khi bảo đảm an toàn'.",
    },
    75: {
        "explanation": "Xe cứu thương ĐANG phát tín hiệu ưu tiên là xe được quyền ưu tiên tuyệt đối, không được vượt trong mọi trường hợp.",
        "tip": "ĐANG phát tín hiệu ưu tiên -> 'Không được vượt'.",
    },
    76: {
        "explanation": "Qua đường ngang đường sắt không người gác/rào chắn: phải dừng lại bên phải trước vạch dừng, quan sát hai phía, chỉ khi không có tàu mới được đi qua.",
        "tip": "Dừng bên phải trước vạch dừng + quan sát hai phía (ý 1).",
    },
    77: {
        "explanation": "Khi có hiệu lệnh gác chắn, đèn đỏ nhấp nháy, chuông kêu hoặc chắn đang đóng tại đường ngang, phải dừng lại bên phải đường trước vạch dừng xe.",
        "tip": "Dừng về bên PHẢI trước vạch dừng xe (ý 3).",
    },
    78: {
        "explanation": "Cả hiệu lệnh nhân viên gác chắn, đèn đỏ/chuông kêu, và cần chắn đang dịch chuyển/đã đóng đều là tín hiệu buộc phải dừng lại trước đường ngang.",
        "tip": "Gặp bất kỳ dấu hiệu nào trên đều phải dừng -> 'Cả ba ý trên'.",
    },
    79: {
        "explanation": "Trong hầm đường bộ: bật đèn chiếu gần (đèn cốt), cấm dừng đỗ/quay đầu/lùi xe; nếu gặp sự cố phải đưa vào điểm dừng khẩn cấp, bật đèn cảnh báo và đặt biển báo.",
        "tip": "Trong hầm: bật đèn CHIẾU GẦN (đèn cốt) và KHÔNG dừng đỗ bừa bãi (ý 1).",
    },
    80: {
        "explanation": "Phải quan sát, giảm tốc độ hoặc dừng lại khi gặp báo hiệu nguy hiểm, tầm nhìn hạn chế, cầu cống hẹp, vật nuôi trên đường hoặc điểm dừng xe có khách lên xuống.",
        "tip": "Tất cả các tình huống tiềm ẩn rủi ro -> 'Cả ba ý trên'.",
    },
    81: {
        "explanation": "Chỉ được phép vượt bên phải khi xe phía trước có tín hiệu rẽ trái/đang rẽ trái hoặc xe chuyên dùng đang làm việc trên đường mà không thể vượt bên trái.",
        "tip": "Vượt phải chỉ khi xe trước RẼ TRÁI hoặc xe chuyên dùng đang thi công (ý 1).",
    },
    82: {
        "explanation": "Khi có xe xin vượt và đủ an toàn, xe mô tô phải giảm tốc, xi-nhan phải, đi sát lề phải đến khi xe sau vượt qua, không gây cản trở.",
        "tip": "Giảm tốc + xi-nhan phải + đi sát lề phải (ý 1).",
    },
    83: {
        "explanation": "Đường cao tốc cấm người đi bộ, xe thô sơ, xe gắn máy, xe mô tô, xe chở người/hàng 4 bánh gắn động cơ và xe máy chuyên dùng tốc độ thấp hơn tốc độ tối thiểu.",
        "tip": "Xe mô tô, xe gắn máy, xe thô sơ, người đi bộ KHÔNG được đi trên cao tốc (ý 1).",
    },
    84: {
        "explanation": "Người đủ 18 tuổi trở lên được cấp GPLX hạng A1 (mô tô đến 125 cm³), hạng A và hạng B (ô tô đến 8 chỗ/tải đến 3.500 kg).",
        "tip": "Đủ 18 tuổi được thi bằng A1, A, B.",
    },
    85: {
        "explanation": "Theo Luật TTATGTĐB 2024, người từ đủ 16 tuổi đến dưới 18 tuổi chỉ được điều khiển xe gắn máy (dung tích xi-lanh dưới 50 cm³ hoặc công suất điện đến 4 kW).",
        "tip": "16 đến dưới 18 tuổi -> chỉ được lái 'Xe gắn máy'.",
    },
    86: {
        "explanation": "Theo Luật 2024, GPLX hạng A1 chỉ được điều khiển xe mô tô hai bánh đến 125 cm³ (hoặc công suất điện đến 11 kW), KHÔNG được phép điều khiển xe mô tô ba bánh.",
        "tip": "Hạng A1 không được lái 'Xe mô tô ba bánh' (muốn lái xe 3 bánh phải có hạng B1 mới).",
    },
    87: {
        "explanation": "Từ 01/01/2025, người có GPLX hạng A1 được phép điều khiển xe mô tô hai bánh có dung tích xi-lanh đến 125 cm³ hoặc động cơ điện công suất đến 11 kW.",
        "tip": "Hạng A1 mới (từ 2025): đến 125 cm³ / 11 kW (ý 1).",
    },
    88: {
        "explanation": "GPLX hạng A mới (thay thế A2 cũ) cho phép điều khiển xe mô tô hai bánh có dung tích xi-lanh TRÊN 125 cm³ (hoặc > 11 kW) và tất cả các loại xe quy định cho hạng A1.",
        "tip": "Hạng A chạy được CẢ hai loại (<=125 cm³ và >125 cm³) -> 'Cả hai ý trên'.",
    },
    89: {
        "explanation": "Người lái xe phải đủ tuổi, đủ sức khỏe và có GPLX đang còn điểm, còn hiệu lực phù hợp loại xe; không bắt buộc phải là chủ đứng tên đăng ký xe.",
        "tip": "Không cần đứng tên chính chủ đăng ký xe -> chọn ý 1.",
    },
    90: {
        "explanation": "Khi lái xe cần mang: Đăng ký xe (hoặc bản sao chứng thực kèm giấy xác nhận ngân hàng nếu thế chấp), GPLX, chứng nhận kiểm định (nếu có), bảo hiểm TNDS bắt buộc (hoặc xuất trình qua VNeID).",
        "tip": "Đầy đủ giấy tờ xe hoặc tích hợp định danh điện tử -> 'Cả ba ý trên'.",
    },
    91: {
        "explanation": "Theo quy định mới về 12 điểm GPLX, nếu chưa bị trừ hết 12 điểm và không bị trừ điểm thêm trong thời hạn 12 tháng từ ngày bị trừ điểm gần nhất, GPLX được phục hồi đủ 12 điểm.",
        "tip": "Chưa trừ hết điểm: sau 12 tháng không vi phạm -> tự phục hồi 12 điểm.",
    },
    92: {
        "explanation": "Nếu bị trừ hết 12 điểm, sau thời hạn ít nhất 06 tháng kể từ ngày bị trừ hết điểm, phải tham gia kiểm tra kiến thức pháp luật TTATGTĐB đạt yêu cầu mới được phục hồi đủ 12 điểm.",
        "tip": "Trừ HẾT 12 điểm -> chờ ít nhất 06 tháng + thi lại kiến thức luật (ý 2).",
    },
    93: {
        "explanation": "Chủ xe đứng tên trên đăng ký xe nếu chuyển nhượng xe mà chưa làm thủ tục thu hồi đăng ký, biển số thì vẫn phải tiếp tục chịu trách nhiệm của chủ xe.",
        "tip": "Chưa thu hồi biển số khi bán xe -> 'Tiếp tục chịu trách nhiệm của chủ xe'.",
    },
    94: {
        "explanation": "Trong khu vực đông dân cư, đường đôi hoặc đường một chiều có từ 2 làn xe cơ giới trở lên: tốc độ tối đa cho phép với xe mô tô 2 bánh là 60 km/h.",
        "tip": "Đông dân cư + đường đôi/có dải phân cách -> tối đa 60 km/h.",
    },
    95: {
        "explanation": "Trong khu vực đông dân cư, đường 2 chiều không có dải phân cách hoặc đường 1 chiều có 1 làn xe cơ giới: tốc độ tối đa là 50 km/h.",
        "tip": "Đông dân cư + đường 2 chiều (1 làn) -> tối đa 50 km/h.",
    },
    96: {
        "explanation": "Ngoài khu vực đông dân cư, đường đôi/1 chiều >= 2 làn: xe buýt, ô tô đầu kéo sơ mi rơ moóc, xe mô tô, ô tô chuyên dùng chạy tối đa 70 km/h (ô tô con 90, >28 chỗ/tải >3.5T 80).",
        "tip": "Mức 70 km/h ngoài dân cư (đường đôi) có 'Xe mô tô, xe buýt' (ý 3).",
    },
    97: {
        "explanation": "Ngoài khu vực đông dân cư, đường 2 chiều/1 chiều 1 làn: xe buýt, ô tô đầu kéo sơ mi rơ moóc, xe mô tô, ô tô chuyên dùng chạy tối đa 60 km/h (ô tô con 80, >28 chỗ/tải >3.5T 70).",
        "tip": "Mức 60 km/h ngoài dân cư (đường 2 chiều) có 'Xe mô tô, xe buýt' (ý 3).",
    },
    98: {
        "explanation": "Khi gặp biển báo nguy hiểm và cảnh báo trên đường, người lái xe phải giảm tốc độ đến mức cần thiết, chú ý quan sát để phòng ngừa tai nạn.",
        "tip": "Giảm tốc phòng ngừa khi gặp 'Biển báo nguy hiểm và cảnh báo' (ý 1).",
    },
    99: {
        "explanation": "Khi gặp xe buýt đang dừng đón/trả khách, cần quan sát, giảm tốc độ khi đi qua hoặc dừng lại nếu có hành khách qua đường để bảo đảm an toàn.",
        "tip": "Không vượt ẩu khi xe buýt dừng -> chọn ý 2.",
    },
    100: {
        "explanation": "Khi vận chuyển hành khách/hàng hóa bằng xe mô tô/gắn máy: phải kiểm tra an toàn xe, mang đủ giấy tờ, chằng buộc hàng gọn và không chở quá số người/tải trọng/khổ giới hạn.",
        "tip": "Kiểm tra xe + giấy tờ + xếp hàng an toàn -> 'Cả hai ý trên'.",
    },
    # --- CHƯƠNG II (101..110) ---
    101: {
        "explanation": "Người có văn hóa giao thông là người luôn tuân thủ pháp luật TTATGT, biết nhường nhịn và sẵn sàng giúp đỡ người khác.",
        "tip": "Tuân thủ luật + nhường nhịn + giúp đỡ -> ý 1.",
    },
    102: {
        "explanation": "Văn hóa giao thông thể hiện qua cả hai yếu tố: hiểu biết và chấp hành luật giao thông, có trách nhiệm cộng đồng VÀ tôn trọng, nhường nhịn, ứng xử có văn hóa.",
        "tip": "Đầy đủ ý thức pháp luật + ứng xử văn minh -> 'Cả hai ý trên'.",
    },
    103: {
        "explanation": "Các hành vi đi sai làn, phóng nhanh, vượt ẩu, vượt đèn đỏ, đi vào đường cấm vừa là thiếu văn hóa giao thông vừa vi phạm pháp luật TTATGT.",
        "tip": "Chọn đáp án đầy đủ cả 'thiếu văn hóa giao thông' VÀ 'vi phạm pháp luật' (ý 1).",
    },
    104: {
        "explanation": "Người lái xe có văn hóa giao thông phải hiểu biết và nghiêm chỉnh chấp hành luật, có trách nhiệm cộng đồng, tôn trọng và nhường nhịn người cùng tham gia giao thông.",
        "tip": "Chấp hành luật + tôn trọng nhường nhịn -> ý 1.",
    },
    105: {
        "explanation": "Đi xe mô tô có văn hóa giao thông là đi bên phải theo chiều đi, đúng phần đường/làn đường và đội mũ bảo hiểm đúng quy chuẩn, cài quai đúng quy cách.",
        "tip": "Đúng phần đường + đội mũ cài quai đúng quy cách (ý 1).",
    },
    106: {
        "explanation": "Ứng xử có văn hóa giao thông là đi đúng phần đường, làn đường, dừng đỗ đúng nơi quy định và tuyệt đối 'Đã uống rượu, bia thì không lái xe'.",
        "tip": "Chọn ý có 'đã uống rượu, bia thì không lái xe' (ý 1).",
    },
    107: {
        "explanation": "Sử dụng còi có văn hóa là chỉ bấm còi khi thật sự cần thiết, không bấm liên tục hoặc kéo dài, bảo đảm âm lượng đúng quy định.",
        "tip": "Chỉ bấm còi khi thật sự cần thiết -> ý 1.",
    },
    108: {
        "explanation": "Người gây TNGT hoặc liên quan phải dừng xe, cảnh báo, giữ nguyên hiện trường, cấp cứu người bị nạn, báo Công an/y tế, ở lại hiện trường (trừ trường hợp đi cấp cứu hoặc bị đe dọa tính mạng) và khai báo trung thực.",
        "tip": "Cả 3 trách nhiệm đạo đức và pháp lý -> 'Cả ba ý trên'.",
    },
    109: {
        "explanation": "Người có mặt tại hiện trường TNGT có trách nhiệm giúp đỡ cứu chữa người bị nạn, báo cơ quan chức năng, bảo vệ hiện trường và tài sản người bị nạn.",
        "tip": "Không được quay phim rồi bỏ đi -> chọn ý 1.",
    },
    110: {
        "explanation": "Khi đường hai chiều bị ùn tắc, người có văn hóa giao thông kiên nhẫn tuân thủ đèn/CSGT, giữ đúng phần đường bên phải, tuyệt đối không leo vỉa hè hay lấn làn ngược chiều.",
        "tip": "Không leo lề, không lấn làn -> chọn ý 3.",
    },
    # --- CHƯƠNG III (111..125) ---
    111: {
        "explanation": "Khi chạy xe tay ga xuống dốc dài, giữ tay ga ở mức phù hợp (để tận dụng lực hãm của bộ ly hợp/động cơ) và phối hợp cả phanh trước và phanh sau; tuyệt đối không tắt máy hay thả trôi.",
        "tip": "Xuống dốc KHÔNG tắt máy -> giữ ga phù hợp + phanh trước & sau (ý 1).",
    },
    112: {
        "explanation": "Khi vào đường vòng: quan sát chướng ngại vật, báo hiệu còi/đèn, giảm tốc độ, về số thấp và ôm cua phù hợp bán kính cong (không tăng tốc khi đang vào cua).",
        "tip": "Vào đường vòng: GIẢM tốc + về số thấp (ý 1).",
    },
    113: {
        "explanation": "Khi qua đường sắt: có chuông/rào chắn phải dừng đúng khoảng cách an toàn; khi an toàn được qua thì về số thấp, ga đều và không sang số giữa đường ray để tránh chết máy.",
        "tip": "Cả quy tắc dừng chờ và quy tắc vượt an toàn -> 'Cả hai ý trên'.",
    },
    114: {
        "explanation": "Xăng sinh học (như E5, E10) và khí sinh học giúp đốt cháy sạch hơn, giảm khí thải độc hại ra môi trường so với xăng khoáng và dầu diesel truyền thống.",
        "tip": "Từ khóa bảo vệ môi trường: 'Xăng sinh học và khí sinh học'.",
    },
    115: {
        "explanation": "Tiết kiệm nhiên liệu bằng cách bảo dưỡng định kỳ, lên lộ trình hợp lý, giữ áp suất lốp đúng chuẩn và chạy tốc độ ổn định phù hợp.",
        "tip": "Cả bảo dưỡng/lộ trình lẫn lốp/tốc độ -> 'Cả hai ý trên'.",
    },
    116: {
        "explanation": "Khi sương mù/mưa to hạn chế tầm nhìn: giảm tốc độ, giữ khoảng cách an toàn với xe trước, bật đèn sương mù và đèn chiếu gần (không bật pha gây phản xạ chói).",
        "tip": "Mưa mù: Giảm tốc + giữ khoảng cách + đèn sương mù & chiếu gần (ý 2).",
    },
    117: {
        "explanation": "Khi bị đèn pha xe ngược chiều làm chói mắt: giảm tốc độ, giữ vững tay lái và nhìn chếch sang lề đường bên phải để định hướng, không bật pha đấu lại.",
        "tip": "Bị chói mắt -> nhìn chếch sang LỀ ĐƯỜNG BÊN PHẢI (ý 1).",
    },
    118: {
        "explanation": "Hiệu quả phanh cao nhất khi lái xe mô tô đạt được bằng cách giảm hết ga và bóp/đạp đồng thời cả phanh trước lẫn phanh sau.",
        "tip": "Phanh an toàn nhất: giảm hết ga + phanh đồng thời TRƯỚC và SAU (ý 3).",
    },
    119: {
        "explanation": "Khi cần gọi điện/nhắn tin, phải giảm tốc độ và dừng xe gọn gàng ở nơi được phép dừng đỗ rồi mới sử dụng điện thoại.",
        "tip": "Dừng xe nơi cho phép rồi mới nghe/nhắn tin (ý 2).",
    },
    120: {
        "explanation": "Với xe mô tô tay ga, thói quen CHỈ sử dụng phanh trước rất dễ làm trượt/khóa bánh trước khi đường trơn hoặc vào cua, gây ngã xe nguy hiểm.",
        "tip": "Thói quen gây tai nạn: 'Chỉ sử dụng phanh trước' (ý 3).",
    },
    121: {
        "explanation": "Khi quay đầu xe mô tô: chỉ quay ở nơi được phép, bật xi-nhan, giảm tốc độ và quan sát nhường đường cho xe từ phía trước, hai bên (đặc biệt bên phải).",
        "tip": "Đủ các thao tác quay đầu an toàn -> 'Cả ba ý trên'.",
    },
    122: {
        "explanation": "Tay ga xe mô tô 2 bánh điều tiết lượng nhiên liệu/công suất động cơ để xe chạy tiến và điều chỉnh tốc độ (xe máy không có số lùi bằng tay ga).",
        "tip": "Tay ga KHÔNG dùng để chạy lùi -> 'Ý 1 và ý 2'.",
    },
    123: {
        "explanation": "Gương chiếu hậu dùng để quan sát an toàn phía SAU của cả bên trái và bên phải trước khi chuyển hướng hoặc vượt xe.",
        "tip": "Gương chiếu hậu soi 'phía SAU cả bên trái và bên phải' (ý 3).",
    },
    124: {
        "explanation": "Thao tác điều khiển tay ga an toàn trên xe mô tô: tăng ga từ từ (tránh bốc đầu/mất kiểm soát) và giảm ga thật nhanh (khi gặp tình huống cần giảm tốc/phanh).",
        "tip": "Nhớ quy tắc: 'Tăng từ từ, giảm thật nhanh' (ý 3).",
    },
    125: {
        "explanation": "Trên đường xấu, nhỏ hẹp: đi tốc độ thấp, nhìn trước 5-10 m để chủ động tránh ổ gà, hạn chế bóp phanh trước tránh trượt bánh lái và giữ thẳng trọng tâm thân xe.",
        "tip": "Đủ cả 3 kỹ năng giữ thăng bằng đường xấu -> 'Cả ba ý trên'.",
    },
    # --- CHƯƠNG IV: BÁO HIỆU ĐƯỜNG BỘ (126..215) ---
    126: {
        "imageAlt": "Ba biển báo cấm: Biển 1 cấm xe mô tô, Biển 2 cấm ô tô tải, Biển 3 cấm máy kéo",
        "explanation": "Biển 1 (P.104) cấm xe mô tô; Biển 2 (P.106a) cấm ô tô tải (hiệu lực cấm cả máy kéo và xe máy chuyên dùng); Biển 3 (P.108) cấm máy kéo/xe kéo rơ moóc. Vì vậy cả Biển 2 và Biển 3 đều cấm máy kéo.",
        "tip": "Biển cấm ô tô tải (P.106a) cũng cấm luôn máy kéo -> chọn Biển 2 và 3.",
    },
    127: {
        "imageAlt": "Biển 1 cấm xe mô tô, Biển 2 cấm ô tô, Biển 3 cấm ô tô tải",
        "explanation": "Xe mô tô ba bánh (nhất là loại chở hàng/lam) bị cấm bởi Biển 1 (P.104 - cấm xe mô tô) và Biển 2 (P.103a - cấm ô tô, cũng cấm xe 3 bánh có động cơ); Biển 3 chỉ cấm ô tô tải.",
        "tip": "Cấm mô tô 3 bánh: chọn Biển 1 (cấm mô tô) và Biển 2 (cấm ô tô).",
    },
    128: {
        "imageAlt": "Biển 1 cấm xe mô tô, Biển 2 cấm xe ô tô",
        "explanation": "Biển 1 (P.104) cấm xe mô tô (trên 50cc), Biển 2 (P.103a) cấm xe ô tô. Cả hai biển này đều KHÔNG cấm xe gắn máy (dưới 50cc) nên xe gắn máy được đi vào.",
        "tip": "Biển cấm mô tô/ô tô KHÔNG cấm xe gắn máy -> 'Cả hai biển'.",
    },
    129: {
        "imageAlt": "Biển 1 cấm xe mô tô, Biển 2 cấm ô tô, Biển 3 cấm ô tô tải",
        "explanation": "Biển 1 (P.104) vẽ hình người lái mô tô hai bánh bị gạch chéo đỏ -> báo hiệu cấm xe mô tô đi vào.",
        "tip": "Biển có hình xe máy bị gạch đỏ là Biển 1.",
    },
    130: {
        "imageAlt": "Biển 1 cấm xe mô tô, Biển 2 cấm ô tô, Biển 3 cấm ô tô tải",
        "explanation": "Biển 1 (P.104) cấm xe mô tô. Biển 2 (P.103a - cấm ô tô) và Biển 3 (P.106a - cấm tải) không cấm xe mô tô hai bánh.",
        "tip": "Không cấm mô tô 2 bánh -> Biển 2 và Biển 3.",
    },
    131: {
        "imageAlt": "Biển 1 cấm rẽ trái, Biển 2 cấm quay đầu xe",
        "explanation": "Biển 1 (P.123a) là biển cấm rẽ trái; Biển 2 (P.124a) vẽ mũi tên vòng ngược bị gạch chéo là biển 'Cấm quay đầu xe' (vẫn được rẽ trái).",
        "tip": "Theo QCVN 41:2024, Biển 1 chỉ cấm rẽ trái, Biển 2 mới cấm quay đầu.",
    },
    132: {
        "imageAlt": "Biển 1 cấm rẽ trái, Biển 2 cấm quay đầu xe",
        "explanation": "Biển 1 (P.123a) mũi tên rẽ trái bị gạch chéo là biển cấm rẽ trái. Biển 2 (P.124a) chỉ cấm quay đầu, không cấm rẽ trái.",
        "tip": "Cấm rẽ trái là Biển 1.",
    },
    133: {
        "imageAlt": "Biển 1 cấm rẽ trái, Biển 2 cấm quay đầu xe",
        "explanation": "Biển 1 cấm rẽ trái; Biển 2 (P.124a) chỉ cấm quay đầu xe nên khi gặp Biển 2 xe vẫn được phép rẽ trái.",
        "tip": "Cấm quay đầu không cấm rẽ trái -> Biển 2.",
    },
    134: {
        "imageAlt": "Biển 1 cấm rẽ phải, Biển 2 cấm rẽ phải và quay đầu, Biển 3 cấm ô tô rẽ phải và quay đầu",
        "explanation": "Biển 1 (P.123b) cấm tất cả các phương tiện rẽ phải; Biển 2 (P.124d) cấm tất cả các phương tiện rẽ phải và quay đầu; Biển 3 (P.124f) chỉ cấm xe Ô TÔ rẽ phải và quay đầu (không cấm mọi phương tiện).",
        "tip": "Cấm 'các phương tiện' (không có hình ô tô nhỏ ở trên) -> Biển 1 và Biển 2.",
    },
    135: {
        "imageAlt": "Biển 1 cấm rẽ trái, Biển 2 cấm rẽ trái và quay đầu, Biển 3 cấm ô tô rẽ trái và quay đầu",
        "explanation": "Biển 1 (P.123a) cấm mọi phương tiện rẽ trái; Biển 2 (P.124c) cấm mọi phương tiện rẽ trái và quay đầu; Biển 3 (P.124e) chỉ áp dụng riêng cho xe ô tô.",
        "tip": "Biển 3 chỉ cấm ô tô -> chọn Biển 1 và Biển 2.",
    },
    136: {
        "imageAlt": "Biển 1 cấm rẽ trái, Biển 2 biển chỉ dẫn khu vực quay đầu xe",
        "explanation": "Biển 1 (P.123a) cấm rẽ trái; Biển 2 (I.409) là biển chỉ dẫn 'Chỗ quay xe', không cấm rẽ trái tại nút giao nếu không có biển cấm.",
        "tip": "Biển xanh I.409 là chỗ quay xe (được rẽ trái) -> Biển 2.",
    },
    137: {
        "imageAlt": "Biển 1 cấm rẽ trái, Biển 2 biển chỉ dẫn chỗ quay xe",
        "explanation": "Biển 1 (P.123a) chỉ cấm rẽ trái, KHÔNG cấm quay đầu theo quy định mới; Biển 2 (I.409) chỉ dẫn chỗ được phép quay đầu xe. Do đó cả hai biển đều không cấm quay đầu.",
        "tip": "Biển cấm rẽ trái (không có vòng quay đầu gạch chéo) không cấm quay đầu -> 'Cả hai biển'.",
    },
    138: {
        "imageAlt": "Biển 1 cấm rẽ trái, Biển 2 biển hiệu lệnh chỉ được rẽ trái",
        "explanation": "Biển 1 (P.123a) cấm rẽ trái nhưng vẫn cho phép quay đầu; Biển 2 (R.301e) bắt buộc rẽ trái (không được quay đầu/đi thẳng).",
        "tip": "Được quay đầu nhưng cấm rẽ trái -> Biển 1 (P.123a).",
    },
    139: {
        "imageAlt": "Biển 1 đường cấm, Biển 2 cấm đi ngược chiều, Biển 3 cấm đỗ xe",
        "explanation": "Biển 1 (P.101) là 'Đường cấm'; Biển 2 (P.102) nền đỏ có gạch trắng ngang giữa là biển 'Cấm đi ngược chiều'; Biển 3 (P.131a) là 'Cấm đỗ xe'.",
        "tip": "Đỏ nguyên vòng có thanh ngang trắng = Cấm đi ngược chiều (Biển 2).",
    },
    140: {
        "imageAlt": "Biển 1 đường cấm, Biển 2 cấm đi ngược chiều, Biển 3 cấm đỗ xe",
        "explanation": "Biển 1 (P.101 - Đường cấm) và Biển 2 (P.102 - Cấm đi ngược chiều) đều cấm các phương tiện đi vào. Biển 3 chỉ cấm đỗ xe.",
        "tip": "Cả Đường cấm (Biển 1) và Cấm ngược chiều (Biển 2) đều không được đi vào.",
    },
    141: {
        "imageAlt": "Biển 1 đường cấm, Biển 2 biển STOP, Biển 3 cấm đi ngược chiều",
        "explanation": "Biển 2 (R.122 / P.122) hình bát giác đỏ chữ STOP buộc MỌI loại xe kể cả xe ưu tiên theo luật định đều phải dừng lại trước biển/vạch dừng.",
        "tip": "Thấy chữ STOP -> mọi xe (kể cả ưu tiên) phải dừng -> Biển 2.",
    },
    142: {
        "imageAlt": "Biển 1 đường cấm, Biển 2 biển STOP",
        "explanation": "Biển 1 (P.101) là biển 'Đường cấm' — cấm tất cả các loại xe cơ giới và thô sơ đi lại cả hai hướng (trừ xe ưu tiên theo luật định).",
        "tip": "Biển tròn trắng viền đỏ trống trơn = Đường cấm (Biển 1).",
    },
    143: {
        "imageAlt": "Biển P.127b nền đen ghi ĐÊM 70 và biển phụ 22:00 - 5:00",
        "explanation": "Biển P.127b quy định tốc độ tối đa cho phép về ban đêm là 70 km/h trong khung giờ ghi trên biển phụ (22:00 - 5:00).",
        "tip": "Biển nền đen có chữ 'ĐÊM 70' = Tốc độ TỐI ĐA về ban đêm.",
    },
    144: {
        "imageAlt": "Biển cấm xe ô tô và xe mô tô kèm biển phụ hướng tác dụng ngang hai bên",
        "explanation": "Biển P.105 cấm cả xe ô tô và xe mô tô đi qua (bao gồm cả xe mô tô hai bánh và mô tô ba bánh chở hàng, trừ xe gắn máy).",
        "tip": "Cấm ô tô & mô tô -> có hiệu lực với mô tô 2 bánh và 3 bánh -> 'Có'.",
    },
    145: {
        "imageAlt": "Biển cấm ô tô và mô tô kèm biển phụ mũi tên hai hướng trái và phải",
        "explanation": "Biển chính P.105 (cấm ô tô và mô tô) kết hợp biển phụ S.503d (mũi tên chỉ hai hướng trái & phải) nghĩa là cấm các loại xe cơ giới và xe mô tô rẽ về bên trái và bên phải.",
        "tip": "Nhìn biển phụ mũi tên 2 bên trái/phải -> chọn 'đi về bên trái và bên phải' (ý 2).",
    },
    146: {
        "imageAlt": "Biển P.121 cấm bóp còi kèm biển phụ S.501 ghi 500m có mũi tên hai bên",
        "explanation": "Biển phụ S.501 (có hai mũi tên hai bên chữ 500m) chỉ chiều dài đoạn đường áp dụng hiệu lực biển cấm (tức cấm bấm còi suốt 500m tính từ nơi đặt biển).",
        "tip": "Có 2 mũi tên dọc hai bên số mét = CHIỀU DÀI đoạn đường tác dụng.",
    },
    147: {
        "imageAlt": "Biển P.121 cấm bóp còi kèm biển phụ chiều dài 500m",
        "explanation": "Trong suốt chiều dài 500 m tính từ vị trí đặt biển cấm còi + biển phụ S.501, người lái xe không được phép bấm còi.",
        "tip": "Biển cấm còi hiệu lực 500m -> 'Không được phép'.",
    },
    148: {
        "imageAlt": "Biển P.101 kèm 3 biển phụ: ô tô con, xe mô tô, ô tô tải",
        "explanation": "Biển 1 (chỉ cấm ô tô con) và Biển 3 (chỉ cấm ô tô tải) không cấm xe mô tô 2 bánh; Biển 2 có hình xe mô tô ở biển phụ nên cấm xe mô tô.",
        "tip": "Biển phụ vẽ xe nào thì cấm xe đó -> mô tô được đi Biển 1 và Biển 3.",
    },
    149: {
        "imageAlt": "Biển P.101 kèm 3 biển phụ: ô tô con, xe mô tô, ô tô tải",
        "explanation": "Biển 2 đặt biển phụ hình xe mô tô bên dưới biển tròn viền đỏ nên chỉ cấm xe mô tô hai bánh đi vào.",
        "tip": "Biển phụ vẽ xe mô tô ở giữa -> Biển 2.",
    },
    150: {
        "imageAlt": "Biển báo cấm kèm biển phụ ô tô con, mô tô, ô tô tải",
        "explanation": "Biển báo cấm (tròn trắng viền đỏ) đặt kết hợp biển phụ hình loại xe nào thì hiệu lực là cấm các loại xe ghi ở biển phụ đi vào.",
        "tip": "Vẽ xe nào dưới biển phụ -> cấm loại xe đó (ý 1).",
    },
    151: {
        "imageAlt": "Biển P.130 cấm dừng và đỗ xe kèm biển phụ mũi tên chỉ sang phải",
        "explanation": "Biển P.130 (nền xanh gạch chéo chữ X đỏ) là Cấm dừng và đỗ xe; biển phụ mũi tên chỉ sang phải (S.503a) quy định phạm vi cấm nằm về hướng bên phải biển.",
        "tip": "Gạch chữ X = Cấm DỪNG & ĐỖ; mũi tên sang phải = hướng bên phải (ý 2).",
    },
    152: {
        "imageAlt": "Biển 1 nền đen ĐÊM 70 (22:00-5:00), Biển 2 biển cấm tốc độ tối đa 50",
        "explanation": "Biển 1 (P.127b) có chữ ĐÊM 70 và khung giờ 22:00 - 5:00 là biển Tốc độ tối đa cho phép về ban đêm; Biển 2 (P.127) là biển tốc độ tối đa chung.",
        "tip": "Biển nền đen ghi 'ĐÊM' -> Biển 1.",
    },
    153: {
        "imageAlt": "Biển 1 xanh ghi 60 (tốc độ tối thiểu), Biển 2 đỏ ghi 50 (tốc độ tối đa)",
        "explanation": "Biển 1 (R.306 - tròn xanh chữ trắng) quy định tốc độ TỐI THIỂU; Biển 2 (P.127 - tròn trắng viền đỏ) hạn chế tốc độ TỐI ĐA không được vượt quá 50 km/h.",
        "tip": "Không vượt quá (tối đa) = biển viền ĐỎ (Biển 2).",
    },
    154: {
        "imageAlt": "Biển P.127 viền đỏ số 50 đen",
        "explanation": "Biển P.127 (biển báo cấm) có số 50 quy định tốc độ tối đa các xe cơ giới được phép chạy là 50 km/h.",
        "tip": "Viền ĐỎ = Cấm chạy quá -> Tốc độ tối đa (ý 1).",
    },
    155: {
        "imageAlt": "Biển R.306 tròn xanh số 60 trắng",
        "explanation": "Biển R.306 (biển hiệu lệnh, nền xanh số trắng 60) báo hiệu tốc độ TỐI THIỂU cho phép các xe cơ giới chạy (không được chạy chậm hơn 60 km/h).",
        "tip": "Nền XANH số trắng = Tốc độ TỐI THIỂU (ý 2).",
    },
    156: {
        "imageAlt": "Biển 1 tam giác vàng người đi bộ, Biển 2 cấm người đi bộ, Biển 3 hiệu lệnh đường dành cho người đi bộ",
        "explanation": "Biển 1 (W.224 - tam giác vàng viền đỏ) cảnh báo đường người đi bộ cắt ngang -> người lái xe phải giảm tốc và nhường đường cho người đi bộ. Biển 2 cấm người đi bộ; Biển 3 đường dành riêng cho người đi bộ.",
        "tip": "Phải nhường người đi bộ cắt ngang = biển nguy hiểm tam giác vàng (Biển 1).",
    },
    157: {
        "imageAlt": "Biển 1 cảnh báo người đi bộ, Biển 2 cấm người đi bộ, Biển 3 đường dành cho người đi bộ",
        "explanation": "Biển 3 (R.305 - hình tròn xanh vẽ người đi bộ) là biển hiệu lệnh chỉ đường dành riêng cho người đi bộ, các loại xe không được đi vào.",
        "tip": "Đường dành cho người đi bộ = Biển tròn xanh R.305 (Biển 3).",
    },
    158: {
        "imageAlt": "Biển 1 hiệu lệnh đường xe thô sơ, Biển 2 cấm xe đạp, Biển 3 cảnh báo xe đạp",
        "explanation": "Biển 1 (R.304 - tròn xanh vẽ xe đạp và xe súc vật kéo) báo hiệu đường dành cho xe thô sơ. Biển 2 cấm xe đạp; Biển 3 cảnh báo đường có người đi xe đạp cắt ngang.",
        "tip": "Tròn xanh = hiệu lệnh đường dành cho xe thô sơ (Biển 1).",
    },
    159: {
        "imageAlt": "Biển 1 giao đường sắt có rào chắn, Biển 2 giao đường ưu tiên, Biển 3 giao có đèn tín hiệu",
        "explanation": "Cả 3 biển đều thuộc nhóm biển báo nguy hiểm báo trước sắp đến chỗ giao nhau nguy hiểm (đường sắt có rào chắn, giao đường ưu tiên, giao có đèn tín hiệu).",
        "tip": "Đều là biển tam giác vàng cảnh báo chỗ giao nhau -> 'Cả ba biển'.",
    },
    160: {
        "imageAlt": "Biển 1 hàng rào đường sắt, Biển 2 nhường đường ưu tiên, Biển 3 đèn tín hiệu",
        "explanation": "Biển 1 (W.210) vẽ hình hàng rào chắn ngang trong tam giác vàng là biển 'Giao nhau với đường sắt có rào chắn'.",
        "tip": "Có hình hàng rào chắn = Biển 1.",
    },
    161: {
        "imageAlt": "Biển 1 đường sắt có rào chắn, Biển 2 giao đường ưu tiên, Biển 3 giao có tín hiệu đèn",
        "explanation": "Biển 3 (W.209) vẽ cột đèn 3 màu đỏ-vàng-xanh trong tam giác vàng báo hiệu 'Giao nhau có tín hiệu đèn'.",
        "tip": "Có cột đèn 3 màu = Biển 3.",
    },
    162: {
        "imageAlt": "Biển 1 giao đường sắt có rào chắn, Biển 2 giao đường 2 chiều, Biển 3 giao đường sắt không rào chắn (chữ X)",
        "explanation": "Biển 1 (W.210 - đường sắt có rào chắn) và Biển 3 (W.242a - nơi đường sắt giao vuông góc không rào chắn) đều cảnh báo giao nhau với đường sắt. Biển 2 là giao với đường hai chiều.",
        "tip": "Biển 1 (rào chắn) + Biển 3 (chữ X) = giao nhau với đường sắt.",
    },
    163: {
        "imageAlt": "Biển 1 giao đường sắt có rào chắn, Biển 2 giao đường sắt không rào chắn (đầu tàu), Biển 3 chữ X vuông góc đường sắt",
        "explanation": "Biển 1 có rào chắn; Biển 2 (W.211a - hình đầu tàu hỏa) và Biển 3 (W.242a - chữ X) đều báo hiệu đường bộ giao nhau với đường sắt KHÔNG có rào chắn.",
        "tip": "Đầu tàu (Biển 2) và chữ X (Biển 3) = giao đường sắt KHÔNG rào chắn.",
    },
    164: {
        "imageAlt": "Biển 1 đầu tàu hỏa (đường sắt), Biển 2 giao đường ưu tiên, Biển 3 giao đường tàu điện",
        "explanation": "Biển 1 (W.211a) vẽ đầu máy xe lửa có ống khói là 'Giao nhau với đường sắt không có rào chắn'; Biển 3 (W.211b) là giao nhau với tàu điện (xe điện bánh sắt trên phố).",
        "tip": "Đầu tàu hơi nước (Biển 1) = đường sắt; toa tàu điện (Biển 3) = tàu điện.",
    },
    165: {
        "imageAlt": "Biển 1 cầu vồng/đường lồi, Biển 2 cửa chui, Biển 3 đường hầm",
        "explanation": "Biển 1 (W.219/W.221a - mặt đường lồi) là đường gồ ghề; Biển 2 (W.239) hình khung vòm vuông góc đen hai bên là 'Cửa chui'; Biển 3 (W.240) hình vòm cung tròn có đường sọc là 'Đường hầm'.",
        "tip": "Cửa chui góc cạnh (Biển 2), Đường hầm vòm tròn (Biển 3).",
    },
    166: {
        "imageAlt": "Hai biển hình chữ X: Biển 1 (1 cặp chữ X), Biển 2 (chữ X kép 2 thanh dưới)",
        "explanation": "Biển W.242a (1 chữ X) và W.242b (chữ X kép - nhiều đường sắt) dùng để chỉ nơi đường sắt giao VUÔNG GÓC với đường bộ không có rào chắn.",
        "tip": "Biển chữ X đặt sát đường sắt -> giao VUÔNG GÓC không rào chắn (ý 1).",
    },
    167: {
        "imageAlt": "Biển 1 giao với đường không ưu tiên, Biển 2 giao đường ưu tiên, Biển 3 hết đường ưu tiên",
        "explanation": "Biển 3 (I.402) hình thoi vàng viền trắng có vạch đen gạch chéo là biển 'Hết đoạn đường ưu tiên'.",
        "tip": "Hình thoi bị gạch chéo = Hết đoạn đường ưu tiên (Biển 3).",
    },
    168: {
        "imageAlt": "Biển 1 giao với đường không ưu tiên, Biển 2 giao đường ưu tiên, Biển 3 bắt đầu đường ưu tiên",
        "explanation": "Biển 1 (W.207a - đường nhánh nhỏ cắt ngang đường to) và Biển 3 (I.401 - hình thoi vàng, Bắt đầu đường ưu tiên) chỉ dẫn xe đang đi trên đường được quyền ưu tiên.",
        "tip": "Tam giác ngược (Biển 2) phải nhường -> Biển 1 và Biển 3 được ưu tiên.",
    },
    169: {
        "imageAlt": "Biển 1 giao đường không ưu tiên, Biển 2 giao đường ưu tiên, Biển 3 bắt đầu đường ưu tiên",
        "explanation": "Biển 1 (W.207a) vẽ mũi tên thẳng to cắt ngang vạch nhỏ là biển 'Giao nhau với đường không ưu tiên'.",
        "tip": "Mũi tên to đâm thẳng trong tam giác vàng = Biển 1.",
    },
    170: {
        "imageAlt": "Biển 1 giao đường cùng cấp, Biển 2 giao đường không ưu tiên, Biển 3 tam giác ngược giao với đường ưu tiên",
        "explanation": "Biển 3 (W.208) là biển tam giác cân đỉnh chúc xuống dưới (tam giác ngược) báo hiệu 'Giao nhau với đường ưu tiên' (phải nhường đường).",
        "tip": "Tam giác lộn ngược duy nhất trong bộ biển = Giao với đường ưu tiên (Biển 3).",
    },
    171: {
        "imageAlt": "Biển 1 dấu cộng đều, Biển 2 giao đường không ưu tiên, Biển 3 tam giác ngược",
        "explanation": "Biển 1 (W.205a) vẽ hai nét cắt nhau có kích thước bằng nhau (dấu +) báo hiệu giao nhau của các tuyến đường cùng cấp.",
        "tip": "Dấu cộng (+) hai nét bằng nhau = đường cùng cấp (Biển 1).",
    },
    172: {
        "imageAlt": "Biển 1 hai mũi tên ngược chiều trong tam giác, Biển 2 nhường đường qua đường hẹp, Biển 3 ưu tiên qua đường hẹp",
        "explanation": "Biển 1 (W.204) hai mũi tên đen ngược chiều song song trong tam giác vàng báo hiệu 'Đường hai chiều'. Biển 2 và 3 áp dụng cho đoạn đường hẹp.",
        "tip": "Tam giác vàng có 2 mũi tên lên-xuống = Đường hai chiều (Biển 1).",
    },
    173: {
        "imageAlt": "Biển 1 đường hai chiều, Biển 2 nhường đường qua đường hẹp, Biển 3 được ưu tiên qua đường hẹp",
        "explanation": "Biển 2 (P.133) là biển tròn viền đỏ (nhóm biển cấm): mũi tên màu ĐỎ hướng đi tới là chiều phải giảm tốc và nhường đường cho xe ngược chiều qua đường hẹp.",
        "tip": "Biển tròn viền đỏ mũi tên đỏ hướng mình = phải NHƯỜNG (Biển 2).",
    },
    174: {
        "imageAlt": "Biển 1 đường hai chiều, Biển 2 nhường đường hẹp, Biển 3 ưu tiên qua đường hẹp",
        "explanation": "Biển 3 (I.406) hình chữ nhật xanh (biển chỉ dẫn): mũi tên TRẮNG to hướng đi tới, mũi tên đỏ hướng ngược lại -> chỉ dẫn 'Được ưu tiên qua đường hẹp'.",
        "tip": "Chữ nhật XANH = chỉ dẫn được ƯU TIÊN qua đường hẹp (Biển 3).",
    },
    175: {
        "imageAlt": "Biển 1 đường 2 chiều, Biển 2 giao đường 2 chiều, Biển 3 bắt đầu đường đôi",
        "explanation": "Biển 3 (W.235) vẽ hai mũi tên đi hai bên và có dải phân cách đen ở đầu trên -> báo hiệu sắp đến đoạn 'Đường đôi' (có dải phân cách giữa).",
        "tip": "Đầu dải phân cách ở TRÊN (hai mũi tên tách ra/đi vào đoạn đôi) = Đường đôi (Biển 3).",
    },
    176: {
        "imageAlt": "Biển 1 đường 2 chiều, Biển 2 bắt đầu đường đôi, Biển 3 kết thúc đường đôi",
        "explanation": "Biển 3 (W.236) vẽ cục dải phân cách ở phía DƯỚI (báo hiệu sắp hết đoạn có dải phân cách, nhập về đường thường) là 'Kết thúc đường đôi'.",
        "tip": "Nhớ nhanh: cục phân cách ở TRÊN = Bắt đầu đường đôi; ở DƯỚI = Kết thúc đường đôi (Biển 3).",
    },
    177: {
        "imageAlt": "Biển 1 hai mũi tên ngang ngược chiều, Biển 2 bắt đầu đường đôi, Biển 3 giao đường cùng cấp",
        "explanation": "Biển 1 (W.234) vẽ hai mũi tên nằm ngang ngược chiều nhau báo hiệu sắp 'Giao nhau với đường hai chiều'.",
        "tip": "Hai mũi tên nằm NGANG ngược chiều = Giao với đường hai chiều (Biển 1).",
    },
    178: {
        "imageAlt": "Biển 1 đường hai chiều, Biển 2 giao với đường hai chiều, Biển 3 đường cùng cấp",
        "explanation": "Biển 2 (W.234) có 2 mũi tên nằm ngang ngược chiều báo hiệu giao nhau với đường hai chiều; Biển 1 (W.204) là báo hiệu đang đi trên đường hai chiều.",
        "tip": "Giao VỚI đường hai chiều (cắt ngang) = mũi tên nằm NGANG (Biển 2).",
    },
    179: {
        "imageAlt": "Biển 1 kết thúc đường đôi, Biển 2 chú ý chướng ngại vật phía trước (chẽ 2 bên), Biển 3 chú ý chướng ngại vật bên trái",
        "explanation": "Biển 2 (W.237a) và Biển 3 (W.237b/c) vẽ hình chướng ngại vật màu đen có mũi tên vòng tránh sang hai bên hoặc một bên là biển 'Chú ý chướng ngại vật'. Biển 1 là Kết thúc đường đôi.",
        "tip": "Mũi tên vòng tránh cục chướng ngại vật giữa/bên đường = Biển 2 và Biển 3.",
    },
    180: {
        "imageAlt": "Biển 1 cửa chui, Biển 2 đường hầm, Biển 3 đường gồ ghề",
        "explanation": "Biển 2 (W.240) hình vòm hầm có đường kẻ sọc sâu vào trong báo hiệu sắp tới 'Đường hầm'. Biển 1 là Cửa chui; Biển 3 là Đường lồi lõm.",
        "tip": "Đường hầm có hình vòm sâu vào tối = Biển 2.",
    },
    181: {
        "imageAlt": "Biển 1 cầu tạm, Biển 2 cầu hẹp, Biển 3 cầu xoay - cầu cất",
        "explanation": "Biển 1 (W.214) là Cầu tạm (hoặc cầu vòm/giàn hẹp tùy mẫu), Biển 2 (W.212) vẽ phần đường thắt hẹp hai bên chính là biển 'Cầu hẹp', Biển 3 (W.213) là 'Cầu xoay - cầu cất'.",
        "tip": "Hai vạch thắt hẹp vào ở giữa = Biển 2 ('Cầu hẹp').",
    },
    182: {
        "imageAlt": "Biển 1 người đi bộ qua đường, Biển 2 trẻ em",
        "explanation": "Biển 2 (W.225) vẽ hai em nhỏ chạy qua đường là biển 'Trẻ em', nhắc người lái xe đi chậm thận trọng đề phòng trẻ em xuất hiện bất ngờ.",
        "tip": "Hai em bé nắm tay nhau = Biển 2.",
    },
    183: {
        "imageAlt": "Biển 1 cảnh báo người đi bộ cắt ngang, Biển 2 chỉ dẫn nơi bắt đầu đường người đi bộ qua đường, Biển 3 trẻ em",
        "explanation": "Biển 1 là biển cảnh báo nguy hiểm, Biển 3 là cảnh báo trẻ em; Biển 2 (I.423a/b - hình vuông xanh) mới là biển chỉ dẫn nơi có vạch/đoạn đường người đi bộ sang ngang.",
        "tip": "Chỉ dẫn = hình vuông/chữ nhật nền XANH (Biển 2).",
    },
    184: {
        "imageAlt": "Biển 1 người đi bộ, Biển 2 trẻ em, Biển 3 người đi xe đạp",
        "explanation": "Biển 2 (W.225) vẽ hình hai trẻ em đang chạy cảnh báo gần đến đoạn đường thường có trẻ em (trường học, khu vui chơi) đi ngang qua.",
        "tip": "Hình hai em nhỏ = Biển 2.",
    },
    185: {
        "imageAlt": "Biển 1 dốc xuống 10%, Biển 2 dốc lên 9%",
        "explanation": "Đọc biển dốc từ TRÁI sang PHẢI: Biển 1 (W.219) mặt dốc nghiêng đi XUỐNG (10%) là 'Dốc xuống nguy hiểm'; Biển 2 (W.220) nghiêng đi LÊN (9%) là 'Dốc lên nguy hiểm'.",
        "tip": "Nhìn từ trái qua phải: đi XUỐNG là dốc xuống (Biển 1).",
    },
    186: {
        "imageAlt": "Biển W.221b tam giác vàng vẽ gồ giảm tốc trên mặt đường",
        "explanation": "Biển W.221b trong nhóm báo hiệu đường gồ ghề, ổ gà, lồi lõm cảnh báo mặt đường phía trước có ổ gà, lồi lõm gây xóc nảy, người lái xe cần giảm tốc độ.",
        "tip": "Câu 186 theo bộ đáp án chính thức chọn 'Báo hiệu đường có ổ gà, lồi lõm' (ý 1).",
    },
    187: {
        "imageAlt": "Biển 1 đá lở bên phải, Biển 2 đá lở bên trái (W.228a/b)",
        "explanation": "Biển W.228a/b vẽ hình ta luy có đất đá rơi xuống báo trước đoạn đường có hiện tượng đất đá từ trên ta luy dương sụt lở bất ngờ gây nguy hiểm.",
        "tip": "Hình vách núi có đá rơi xuống = 'đất đá sụt lở bất ngờ' (ý 1).",
    },
    188: {
        "imageAlt": "Biển 1 tốc độ tối đa trên từng làn 80-60-50, Biển 2 phân làn kèm tốc độ tối đa 60-50-50",
        "explanation": "Cả Biển 1 (R.412f/R.415 - quy định tốc độ tối đa theo làn) và Biển 2 (kết hợp phân làn phương tiện và tốc độ 60-50-50) đều bắt buộc tuân thủ tốc độ tối đa trên từng làn.",
        "tip": "Cả 2 biển đều ghi số tốc độ trên từng làn -> 'Cả hai biển'.",
    },
    189: {
        "imageAlt": "Biển 1 R.412b/c làn đường dành cho ô tô và mô tô, Biển 2 kết thúc đường dành cho ô tô và mô tô",
        "explanation": "Biển 1 (nền xanh hình ô tô và xe mô tô) là biển bắt đầu đoạn đường/làn đường chỉ dành cho ô tô và mô tô, các phương tiện khác không được đi vào.",
        "tip": "Biển KHÔNG có gạch chéo đỏ là biển bắt đầu hiệu lực (Biển 1).",
    },
    190: {
        "imageAlt": "Biển R.411 nền xanh chia 3 làn: trái rẽ trái, giữa đi thẳng, phải rẽ phải",
        "explanation": "Biển R.411 ('Hướng đi trên mỗi làn đường phải theo') báo hiệu cho người lái xe biết số lượng làn đường và hướng đi quy định trên từng làn.",
        "tip": "Biển xanh có nhiều mũi tên chia làn bởi vạch đứt = R.411 (ý 2).",
    },
    191: {
        "imageAlt": "Biển 1 R.301a đi thẳng phải theo, Biển 2 R.301h hướng đi phải theo rẽ trái hoặc phải",
        "explanation": "Biển 1 (R.301a) bắt buộc đi thẳng; Biển 2 (R.301h) theo quy chuẩn đặt sau nơi đường giao nhau, không dùng để cho phép rẽ khi đặt trước ngã ba, ngã tư. Vì vậy cả hai biển đều không phù hợp -> đáp án đúng là 'Không biển nào'.",
        "tip": "Nhớ đáp án chính thức câu 191 trong bộ 250 câu là 'Không biển nào' (ý 3).",
    },
    192: {
        "imageAlt": "Biển 1 tròn xanh mũi tên đi thẳng (R.301a), Biển 2 vuông xanh mũi tên trắng (I.407a)",
        "explanation": "Biển 1 (R.301a - hình tròn xanh) là biển hiệu lệnh 'Hướng đi thẳng phải theo'; Biển 2 (I.407a - hình vuông xanh) là biển chỉ dẫn 'Đường một chiều'.",
        "tip": "Tròn = Hiệu lệnh 'Hướng đi thẳng phải theo' (Biển 1); Vuông = Chỉ dẫn 'Đường một chiều'.",
    },
    193: {
        "imageAlt": "Biển 1 tròn xanh đi thẳng (R.301a), Biển 2 vuông xanh đường một chiều (I.407a)",
        "explanation": "Biển 2 (I.407a - hình vuông nền xanh mũi tên trắng chỉ lên) là biển chỉ dẫn 'Đường một chiều'. Biển 1 (tròn) là Hướng đi thẳng phải theo.",
        "tip": "Hình VUÔNG xanh = Đường một chiều (Biển 2).",
    },
    194: {
        "imageAlt": "Biển 1 hết hạn chế tốc độ tối đa 50, Biển 2 hết mọi lệnh cấm, Biển 3 hết tốc độ tối thiểu 60",
        "explanation": "Biển 1 (DP.134) số 50 bị 3 gạch xiên đen là 'Hết tốc độ tối đa cho phép'; Biển 2 (DP.135) là 'Hết mọi lệnh cấm'; Biển 3 (R.307) là 'Hết tốc độ tối thiểu'.",
        "tip": "Số 50 có vạch chéo ĐEN = Hết tốc độ tối đa (Biển 1).",
    },
    195: {
        "imageAlt": "Biển 1 hết tối đa 50, Biển 2 hết mọi lệnh cấm, Biển 3 hết tối thiểu 60",
        "explanation": "Biển 3 (R.307) nền xanh số 60 có gạch chéo ĐỎ là biển 'Hết tốc độ tối thiểu'.",
        "tip": "Nền xanh gạch chéo ĐỎ = Hết tốc độ tối thiểu (Biển 3).",
    },
    196: {
        "imageAlt": "Biển 1 hết tối đa 50, Biển 2 hết mọi lệnh cấm, Biển 3 hết cấm vượt",
        "explanation": "Biển 2 (DP.135 - Hết mọi lệnh cấm, bao gồm cả hết cấm vượt) và Biển 3 (DP.133 - hai ô tô bị gạch chéo, Hết cấm vượt) đều có giá trị báo hiệu hết cấm vượt.",
        "tip": "Cả Biển 2 (hết mọi lệnh cấm) và Biển 3 (hết cấm vượt) đều hết cấm vượt!",
    },
    197: {
        "imageAlt": "Biển 1 hết tối đa 50, Biển 2 hết mọi lệnh cấm, Biển 3 hết tối thiểu 60",
        "explanation": "Biển 2 (DP.135) hình tròn trắng viền xanh có 3 sọc đen chéo không chứa chữ số nào là biển 'Hết mọi lệnh cấm'.",
        "tip": "Tròn trắng trống có 3 gạch xiên đen = Hết mọi lệnh cấm (Biển 2).",
    },
    198: {
        "imageAlt": "Biển 1 R.301b chỉ rẽ trái, Biển 2 R.301h rẽ trái/phải, Biển 3 R.301g đi thẳng và rẽ trái",
        "explanation": "Theo QCVN 41: Biển 1 và 2 đặt trước ngã tư không cho phép quay đầu, riêng Biển 3 (R.301g - mũi tên đi thẳng và rẽ trái) đặt trước ngã ba/ngã tư cho phép xe đi thẳng, rẽ trái và quay đầu xe đi theo hướng ngược lại.",
        "tip": "Biển 3 (đi thẳng + rẽ trái) cho phép quay đầu xe.",
    },
    199: {
        "imageAlt": "Biển 1 R.301b chỉ rẽ trái, Biển 2 R.301h rẽ trái hoặc phải, Biển 3 R.301f đi thẳng hoặc rẽ phải",
        "explanation": "Biển 1 (R.301b) bắt buộc chỉ được rẽ trái -> KHÔNG cho phép rẽ phải. Biển 2 và Biển 3 đều có nhánh mũi tên rẽ phải.",
        "tip": "Chỉ có nhánh rẽ trái = không cho rẽ phải (Biển 1).",
    },
    200: {
        "imageAlt": "Biển 1 R.301b chỉ rẽ trái, Biển 2 R.301h rẽ trái/phải, Biển 3 R.301f đi thẳng/rẽ phải",
        "explanation": "Biển 1 (chỉ rẽ trái) và Biển 2 (chỉ rẽ trái hoặc rẽ phải) đều không có mũi tên đi thẳng -> không được đi thẳng, phải rẽ sang hướng khác. Biển 3 có mũi tên đi thẳng.",
        "tip": "Không có mũi tên hướng thẳng -> Biển 1 và Biển 2.",
    },
    201: {
        "imageAlt": "Biển 1 hết cấm đỗ theo giờ trong khu vực, Biển 2 hết cấm đỗ khu vực, Biển 3 hết khu vực đỗ xe",
        "explanation": "Biển 1 (S.508 / DP.131a khu vực) có chữ ZONE, hình cấm đỗ xe kèm giờ 6:00 - 18:00 bị gạch chéo đen -> chỉ dẫn hết hiệu lực cấm đỗ xe theo giờ trong khu vực.",
        "tip": "Biển số 1 có khung giờ '6:00 - 18:00' -> hết cấm đỗ xe theo giờ (ý 1).",
    },
    202: {
        "imageAlt": "Biển 1 cầu vượt qua đường (người đi lên cầu thang), Biển 2 hầm chui (người đi xuống cầu thang)",
        "explanation": "Biển 1 (I.424a) vẽ người bước LÊN bậc thang là 'Cầu vượt qua đường cho người đi bộ'; Biển 2 (I.424b) vẽ người bước XUỐNG bậc thang là 'Hầm chui qua đường'.",
        "tip": "Bước LÊN = Cầu vượt (Biển 1); bước XUỐNG = Hầm chui.",
    },
    203: {
        "imageAlt": "Biển 1 cầu vượt qua đường, Biển 2 hầm chui qua đường",
        "explanation": "Biển 2 (I.424b) vẽ hình người đi bộ bước XUỐNG bậc thang chỉ dẫn sử dụng hầm chui qua đường.",
        "tip": "Bước XUỐNG bậc thang = Hầm chui (Biển 2).",
    },
    204: {
        "imageAlt": "Biển 1 đường dành xe thô sơ, Biển 2 nơi đỗ xe người khuyết tật, Biển 3 đường người đi bộ",
        "explanation": "Biển 2 (I.437 / P người khuyết tật) vẽ biểu tượng xe lăn màu trắng trên nền xanh chỉ dẫn 'Nơi đỗ xe dành cho người khuyết tật'.",
        "tip": "Biểu tượng xe lăn = Biển 2.",
    },
    205: {
        "imageAlt": "Biển I.436 ghi chữ CSGT POLICE nền xanh",
        "explanation": "Biển I.436 ('Trạm Cảnh sát giao thông') báo trước sắp đến trạm kiểm soát CSGT; người lái xe phải giảm tốc độ đến mức an toàn và không được vượt khi đi qua khu vực này.",
        "tip": "Qua trạm CSGT: giảm tốc độ và KHÔNG được vượt (ý 3).",
    },
    206: {
        "imageAlt": "Biển R.303 tròn xanh 3 mũi tên xoay vòng (Nơi giao nhau chạy theo vòng xuyến)",
        "explanation": "Biển R.303 (biển hiệu lệnh) bắt buộc mọi loại xe phải chạy vòng quanh đảo an toàn theo hướng mũi tên khi đi qua nút giao.",
        "tip": "Biển hiệu lệnh R.303 -> 'Bắt buộc' (ý 1).",
    },
    207: {
        "imageAlt": "Biển 1 & Biển 3 chỉ hướng Quốc lộ 1 - Hà Nội/Hòa Lạc, Biển 2 cầu vượt liên thông (cùng Biển 3 trên nút giao)",
        "explanation": "Biển 1 và Biển 3 (I.412/I.414/I.440 - hình chữ nhật xanh chỉ dẫn nút giao cầu vượt liên thông, có nhánh tách Quốc lộ 1 - Hà Nội / Quốc lộ 6 / Hòa Lạc) báo hiệu cầu vượt liên thông.",
        "tip": "Biển chữ nhật xanh ghi tên tuyến đường Quốc lộ có nhánh rẽ = Cầu vượt liên thông (Biển 1 và Biển 3).",
    },
    208: {
        "imageAlt": "Biển 1 chữ nhật xanh Quốc lộ 1 - Hà Nội - QL 6, Biển 2 & 3 vòng tròn cầu vượt",
        "explanation": "Biển số 1 (hình chữ nhật xanh ghi 'QUỐC LỘ 1 - HÀ NỘI - QUỐC LỘ 6') là biển chỉ dẫn báo hiệu 'Cầu vượt liên thông'.",
        "tip": "Biển 1 báo hiệu 'Cầu vượt liên thông' (ý 3).",
    },
    209: {
        "imageAlt": "Biển 1 & Biển 2 tròn xanh mũi tên vòng xuống cầu vượt, Biển 3 đường lồi lõm",
        "explanation": "Biển 1 và Biển 2 (R.403/I.410 - tròn xanh vẽ mũi tên đi thẳng và vòng qua cầu vượt) báo hiệu 'Tuyến đường cầu vượt cắt qua'. Biển 3 là đường gồ ghề.",
        "tip": "Hình tròn xanh có nhánh vòng cầu vượt = Biển 1 và Biển 2.",
    },
    210: {
        "imageAlt": "Biển I.444 chỉ dẫn làn đường cứu nạn 300m nền xanh có vạch đỏ trắng",
        "explanation": "Biển nền xanh có nhánh rẽ kèm ô bàn cờ đỏ-trắng và ghi '300 m' là biển chỉ dẫn khoảng cách đến làn đường cứu nạn (làn thoát xe khẩn cấp cho xe mất phanh trên đèo dốc).",
        "tip": "Ô bàn cờ đỏ-trắng trên nhánh rẽ = Làn đường cứu nạn (ý 1).",
    },
    211: {
        "imageAlt": "Biển R.412 phân làn xe buýt, ô tô con, xe tải, xe mô tô",
        "explanation": "Trên đoạn đường có biển làn đường dành riêng cho từng loại xe, khi đến gần nơi đường bộ giao nhau các phương tiện ĐƯỢC phép chuyển sang làn khác để đi theo hành trình mong muốn (rẽ trái/phải).",
        "tip": "Đến gần ngã tư được chuyển làn để rẽ -> 'Được phép chuyển sang làn khác' (ý 1).",
    },
    212: {
        "imageAlt": "Biển 1 mũi tên đen nền vàng chỉ 1 hướng (phải), Biển 2 sọc đen vàng chéo",
        "explanation": "Biển 1 (W.246b / S.507) chỉ dẫn đi một hướng sang phải; Biển 2 (W.246a - các sọc chữ V hướng lên) chỉ dẫn chướng ngại vật ở giữa, người lái xe được phép đi vòng qua CẢ HAI hướng trái và phải.",
        "tip": "Sọc chữ V hướng lên = đi được cả 2 bên (Biển 2).",
    },
    213: {
        "imageAlt": "Biển mũi tên đen nền vàng W.247 / chỉ dẫn hướng rẽ đường cong nguy hiểm",
        "explanation": "Biển mũi tên đen lớn trên nền vàng là biển chỉ dẫn hướng rẽ, đặt ở đoạn đường cong có bán kính cong nhỏ để nhắc người lái xe chuẩn bị chuyển hướng.",
        "tip": "Mũi tên đen nền vàng lớn = Chỉ dẫn hướng rẽ đường cong gấp (ý 2).",
    },
    214: {
        "imageAlt": "Ba vạch mũi tên chỉ hướng: Vạch 1 rẽ phải, Vạch 2 đi thẳng & rẽ trái, Vạch 3 đi thẳng & rẽ phải",
        "explanation": "Vạch 1 chỉ dẫn rẽ phải; Vạch 2 chỉ dẫn đi thẳng và rẽ trái; Vạch 3 có mũi tên thẳng kèm nhánh rẽ sang phải -> cho phép đi thẳng và rẽ phải.",
        "tip": "Nhìn hướng mũi tên Vạch 3 chỉ thẳng và rẽ PHẢI.",
    },
    215: {
        "imageAlt": "Vạch 1 trắng nét đứt, Vạch 2 vàng nét liền, Vạch 3 trắng nét liền",
        "explanation": "Vạch MÀU VÀNG là vạch phân chia hai chiều xe chạy ngược nhau (vạch tim đường); Vạch 2 màu vàng nét liền cấm xe lấn làn, cấm đè lên vạch.",
        "tip": "Phân chia 2 chiều xe = vạch VÀNG; không được đè = nét LIỀN -> Vạch 2.",
    },
    # --- CHƯƠNG V: SA HÌNH (216..250) ---
    216: {
        "imageAlt": "Ngã tư có đèn phân làn: xe con rẽ phải đèn xanh; xe tải, xe khách, mô tô đi sai đèn/làn",
        "explanation": "Xe con đi đúng làn bên phải, hướng rẽ phải và đèn tín hiệu màu xanh. Xe tải đi thẳng khi đèn đỏ, xe khách và xe mô tô cũng vi phạm tín hiệu đèn/làn đường.",
        "tip": "Chỉ xe con rẽ phải đúng đèn xanh.",
    },
    217: {
        "imageAlt": "Ngã tư có biển đường ưu tiên: xe tải đã chớm vào ngã tư, mô tô đi trên đường ưu tiên",
        "explanation": "Bước 1 (Nhất chớm): Xe tải đã vào trong giao lộ đi trước. Bước 2 (Tam đường): Xe mô tô đi trên đường ưu tiên (có biển W.207) đi tiếp. Bước 3 (Tứ hướng): Xe khách đi thẳng trước xe con rẽ trái.",
        "tip": "Thứ tự: Xe tải (đã vào giao lộ) -> Xe mô tô (đường ưu tiên) -> Xe khách (đi thẳng) -> Xe con (rẽ trái).",
    },
    218: {
        "imageAlt": "Ngã tư đồng cấp không đèn/biển: mô tô, xe con, xe tải",
        "explanation": "Ngã tư đồng cấp không vòng xuyến -> xét quy tắc 'bên phải không vướng': Xe mô tô bên phải trống đi trước -> tiếp đến xe con bên phải trống -> cuối cùng là xe tải.",
        "tip": "Ngã tư đồng cấp: bên phải xe nào trống xe đó đi trước (Mô tô -> Xe con -> Xe tải).",
    },
    219: {
        "imageAlt": "Ngã tư xe mô tô gặp biển STOP đỏ, xe con đi hướng không có biển dừng",
        "explanation": "Xe mô tô gặp biển P.122 (STOP) bắt buộc phải dừng lại nhường đường nên xe con được quyền đi trước.",
        "tip": "Xe nào gặp biển STOP phải nhường -> Xe con đi trước.",
    },
    220: {
        "imageAlt": "Giao lộ có xe mô tô trên đường ưu tiên và xe cứu thương đang làm nhiệm vụ",
        "explanation": "Áp dụng 'Nhì ưu': Xe cứu thương đang phát tín hiệu ưu tiên đi làm nhiệm vụ cấp cứu luôn được quyền đi trước xe mô tô.",
        "tip": "Xe ưu tiên (Cứu thương) luôn đi trước mọi xe (trừ xe đã chớm vào giao lộ).",
    },
    221: {
        "imageAlt": "Ngã tư có đèn tín hiệu: hướng xe con và xe khách đèn xanh, hướng xe mô tô đèn đỏ",
        "explanation": "Hướng của xe con và xe khách đang bật đèn xanh nên được phép đi; hướng xe mô tô đèn đỏ phải dừng lại.",
        "tip": "Nhìn đèn xanh phía dưới bên trái -> Xe con và xe khách được đi.",
    },
    222: {
        "imageAlt": "Ngã tư đèn phân hướng: làn rẽ trái đèn đỏ, làn đi thẳng và rẽ phải đèn xanh",
        "explanation": "Đèn mũi tên chỉ đi thẳng và rẽ phải màu xanh (làn của xe con và xe tải); đèn rẽ trái màu đỏ (làn của xe khách và xe mô tô). Do đó xe con và xe tải đi đúng.",
        "tip": "Nhìn màu đèn theo từng mũi tên -> Xe con, xe tải đèn xanh.",
    },
    223: {
        "imageAlt": "Ngã tư có đèn phân hướng: xe con đi đúng, xe khách/xe tải/mô tô đi sai mũi tên đèn",
        "explanation": "Xe con rẽ phải đúng hướng mũi tên đèn xanh; còn xe khách, xe tải và xe mô tô đều đi sai hướng mũi tên hoặc vượt đèn đỏ.",
        "tip": "Chỉ xe con đúng -> 3 xe còn lại (Xe khách, xe tải, xe mô tô) vi phạm.",
    },
    224: {
        "imageAlt": "Vòng xuyến có 4 xe: mô tô, tải, khách, con",
        "explanation": "Theo quy tắc 'nhường bên trái' tại vòng xuyến: Xe mô tô có đường bên trái thông thoáng (đã/sắp thoát) đi trước, lần lượt đến xe tải -> xe khách -> xe con.",
        "tip": "Vòng xuyến: nhớ thứ tự 'Mô tô -> Tải -> Khách -> Con' (ý 3).",
    },
    225: {
        "imageAlt": "Đoạn đường đặt biển P.131a cấm đỗ xe: xe con và mô tô trước biển, xe tải sau biển",
        "explanation": "Biển P.131a (Cấm đỗ xe) có hiệu lực từ vị trí đặt biển trở về phía sau (theo hướng đi). Xe tải đỗ phía sau biển nên vi phạm; xe con và mô tô đỗ trước biển không vi phạm.",
        "tip": "Biển cấm không có biển phụ -> có hiệu lực PHÍA SAU biển -> Xe tải vi phạm.",
    },
    226: {
        "imageAlt": "Ngã tư xe gắn máy: hướng 2 và 3 đặt biển P.104 cấm xe mô tô",
        "explanation": "Biển P.104 là biển 'Cấm xe mô tô' (không cấm xe gắn máy dưới 50cc). Vì vậy xe gắn máy được phép đi cả ba hướng 1, 2 và 3.",
        "tip": "Cẩn thận câu chữ: 'Xe GẮN MÁY' được đi cả 3 hướng!",
    },
    227: {
        "imageAlt": "Biển cấm dừng và đỗ xe kèm biển phụ mũi tên hai chiều (trước và sau biển)",
        "explanation": "Biển P.130 (Cấm dừng và đỗ xe) gắn biển phụ S.503c có mũi tên chỉ cả phía trước và phía sau mặt biển, nên cả xe tải (trước biển) và xe mô tô (sau biển) đều vi phạm.",
        "tip": "Thấy mũi tên 2 chiều dưới biển cấm dừng/đỗ -> Cả hai xe vi phạm.",
    },
    228: {
        "imageAlt": "Xe tải đỗ bên trái (ngược chiều), xe con và mô tô đỗ đè vạch người đi bộ qua đường",
        "explanation": "Xe tải đỗ bên trái ngược chiều đường; xe con và xe mô tô đỗ đè lên vạch trắng dành cho người đi bộ qua đường. Vậy cả ba xe đều vi phạm.",
        "tip": "Đỗ ngược chiều + đè vạch đi bộ -> Cả ba xe vi phạm.",
    },
    229: {
        "imageAlt": "Ngã tư đèn tín hiệu: xe mô tô đèn xanh rẽ phải, xe con đèn xanh rẽ trái",
        "explanation": "Cả xe mô tô và xe con đều gặp đèn xanh. Theo quy tắc ưu tiên hướng rẽ tại nơi giao nhau đồng cấp: xe rẽ phải (xe mô tô) được đi trước xe rẽ trái (xe con).",
        "tip": "Cùng đèn xanh: Rẽ phải -> Đi thẳng -> Rẽ trái (Xe mô tô đi trước).",
    },
    230: {
        "imageAlt": "Giao lộ có biển ưu tiên: xe mô tô + xe đạp trên đường ưu tiên, xe con A đi thẳng, xe con B rẽ trái",
        "explanation": "Xe mô tô + xe đạp đang đi trên đường ưu tiên nên đi trước. Giữa hai xe trên đường không ưu tiên: xe con (A) đi thẳng đi trước xe con (B) rẽ trái.",
        "tip": "Đường ưu tiên đi trước (Mô tô + Xe đạp) -> Xe con (A) đi thẳng -> Xe con (B) rẽ trái.",
    },
    231: {
        "imageAlt": "Ngã tư có biển đường ưu tiên (mô tô) và biển tam giác ngược nhường đường (xe con)",
        "explanation": "Xe mô tô đi trên đường có biển báo hiệu đường ưu tiên (giao với đường không ưu tiên); xe con gặp biển tam giác ngược phải nhường đường -> Xe mô tô được đi trước.",
        "tip": "Mô tô trên đường ưu tiên -> Xe mô tô đi trước.",
    },
    232: {
        "imageAlt": "Vòng xuyến giữa ngã tư: xe khách và mô tô đi vòng bên phải, xe con đi ngược chiều bên trái",
        "explanation": "Tại nơi giao nhau có đảo an toàn vòng xuyến, phải chạy vòng bên phải theo chiều ngược kim đồng hồ. Xe con rẽ trái đi tắt ngược chiều vòng xuyến nên vi phạm.",
        "tip": "Cắt ngang ngược chiều vòng xuyến -> Xe con vi phạm.",
    },
    233: {
        "imageAlt": "CSGT đứng giữa ngã tư giơ tay thẳng đứng; xe tải trắng đã ở giữa ngã tư",
        "explanation": "Khi CSGT giơ tay thẳng đứng, tất cả các xe ở mọi hướng phải dừng lại trước vạch dừng, trừ những xe đã lỡ đi vào trong khu vực ngã tư được phép tiếp tục đi.",
        "tip": "CSGT giơ tay thẳng đứng -> Tất cả dừng (trừ xe đã ở trong ngã tư).",
    },
    234: {
        "imageAlt": "CSGT dang ngang hai tay; mô tô bên trái, xe tải bên phải, xe con phía trước",
        "explanation": "CSGT dang ngang hai tay: xe ở phía tay phải và tay trái (xe mô tô và xe tải) được phép đi; xe ở phía trước và phía sau (xe con) phải dừng lại.",
        "tip": "CSGT dang ngang tay -> bên phải & trái (Mô tô, Xe tải) được đi.",
    },
    235: {
        "imageAlt": "Ngã tư đèn tín hiệu: tất cả xe đều đi đúng làn và đúng hướng đèn xanh",
        "explanation": "Quan sát hướng mũi tên và đèn tín hiệu ở các làn: xe khách, xe tải, xe con và xe mô tô đều di chuyển đúng làn và đúng tín hiệu đèn xanh cho phép.",
        "tip": "Không xe nào đi sai làn hay vượt đèn đỏ -> 'Tất cả các loại xe trên'.",
    },
    236: {
        "imageAlt": "Xe mô tô trước ngã tư: hướng 2 đặt biển cấm xe mô tô, hướng 1 và 3 không cấm",
        "explanation": "Biển P.104 cấm xe mô tô đặt tại hướng 2. Các hướng 1 và 3 không có biển cấm xe mô tô nên xe mô tô được đi hướng 1 và 3.",
        "tip": "Xe MÔ TÔ tránh hướng 2 có biển cấm mô tô -> đi Hướng 1 và 3.",
    },
    237: {
        "imageAlt": "Ngã tư có xe quân sự ưu tiên, xe công an ưu tiên, xe con và xe mô tô",
        "explanation": "Theo thứ tự xe ưu tiên Luật định: Hỏa -> Quân sự -> Công an -> Cứu thương. Do đó xe quân sự đi đầu tiên, tiếp đến xe công an, cuối cùng là xe con + xe mô tô.",
        "tip": "Nhớ thần chú 'Hỏa - Quân - Công - Thương' -> Quân sự trước Công an (ý 2).",
    },
    238: {
        "imageAlt": "Đường nhiều làn có biển R.412 phân làn ô tô (trái) và xe máy (phải)",
        "explanation": "Biển phân làn quy định 2 làn trái cho ô tô, làn phải cho mô tô/xe máy: Xe con (E) đi vào làn mô tô và xe mô tô (C) đi vào làn ô tô nên vi phạm.",
        "tip": "Soi chữ cái trên từng xe sai làn: E (xe con trong làn xe máy) và C (mô tô trong làn ô tô).",
    },
    239: {
        "imageAlt": "Đường phân làn: 2 làn trái ô tô, 2 làn phải mô tô/xe đạp",
        "explanation": "Quan sát biển phân làn: Xe con (E) đi vào làn dành cho xe mô tô và xe mô tô (D) đi vào làn dành cho xe ô tô -> xe con (E) và xe mô tô (D) vi phạm.",
        "tip": "Nhìn xe đi nhầm làn: Xe con (E) + Xe mô tô (D) -> ý 3.",
    },
    240: {
        "imageAlt": "Ngã tư đèn tín hiệu: xe con và xe tải ở hướng đèn đỏ, xe khách và mô tô đèn xanh",
        "explanation": "Hướng của xe con và xe tải đang gặp tín hiệu đèn đỏ nên bắt buộc phải dừng lại trước vạch dừng.",
        "tip": "Đọc kỹ câu hỏi: hỏi xe 'phải dừng lại' (đèn đỏ) -> Xe con, xe tải.",
    },
    241: {
        "imageAlt": "Góc nhìn người lái ô tô: phía trước là ngã tư có biển nhường đường và xe mô tô đang tới",
        "explanation": "Phía trước là nơi đường giao nhau và có vạch kẻ liền, đồng thời có xe mô tô phía trước -> tuyệt đối không được vượt.",
        "tip": "Tại nơi đường giao nhau / tầm nhìn hạn chế -> 'Không được vượt'.",
    },
    242: {
        "imageAlt": "Góc nhìn từ làn đường có biển chỉ đi thẳng, phía trước có đèn tín hiệu và xe mô tô rẽ trái, ô tô con rẽ sai",
        "explanation": "Theo biển hiệu lệnh đi thẳng phải theo (R.301a) và tín hiệu đèn, cả xe mô tô và xe ô tô con đều thực hiện hướng đi sai quy định -> Cả hai xe vi phạm.",
        "tip": "Cả 2 xe đều rẽ trái/sai hiệu lệnh đi thẳng -> 'Cả hai xe'.",
    },
    243: {
        "imageAlt": "Ngã tư có đèn theo mũi tên: xe con đi đúng mũi tên xanh, xe tải rẽ trái khi làn đó đèn đỏ/sai mũi tên",
        "explanation": "Xe con đi đúng làn và hướng mũi tên xanh. Xe tải đi không đúng hướng mũi tên cho phép theo đèn tín hiệu -> Xe tải vi phạm.",
        "tip": "Xe tải đi sai đèn mũi tên -> Xe tải vi phạm.",
    },
    244: {
        "imageAlt": "Ngã tư đèn mũi tên: xe con đúng, xe khách và xe tải vi phạm",
        "explanation": "Xe con đi đúng hướng mũi tên đèn xanh; xe khách và xe tải đi sai hướng mũi tên/vượt đèn đỏ -> Xe khách, xe tải vi phạm.",
        "tip": "Xe con đúng, còn lại Khách & Tải vi phạm -> ý 3.",
    },
    245: {
        "imageAlt": "Ngã tư đèn phân hướng: xe khách và xe mô tô đi đúng hướng mũi tên xanh",
        "explanation": "Xe khách rẽ trái ở làn đèn mũi tên xanh và xe mô tô rẽ phải đúng đèn xanh. Xe tải và xe con đi sai hướng đèn/làn.",
        "tip": "Khách rẽ trái xanh + Mô tô rẽ phải xanh -> Xe khách, xe mô tô.",
    },
    246: {
        "imageAlt": "Góc nhìn người lái: xe của bạn gặp biển tam giác ngược nhường đường cho đường ưu tiên",
        "explanation": "Xe của bạn gặp biển W.208 (nhường đường ưu tiên) nên đi sau cùng. Trên đường ưu tiên, xe mô tô đi thẳng đi trước xe con rẽ trái -> Thứ tự: Xe mô tô, xe con, xe của bạn.",
        "tip": "Có biển tam giác ngược -> xe của bạn đi CUỐI CÙNG (ý 3).",
    },
    247: {
        "imageAlt": "Góc nhìn người lái: xe của bạn đi trên đường ưu tiên, xe con từ phải tới trên đường ưu tiên",
        "explanation": "Cả xe con và xe của bạn đều trên đường ưu tiên (nhưng xe con ở bên phải xe của bạn theo hướng đường ưu tiên nên đi trước); xe mô tô trên đường nhánh nhường -> Xe con, xe của bạn, xe mô tô.",
        "tip": "Xe con bên phải đường ưu tiên -> Xe của bạn -> Xe mô tô (ý 2).",
    },
    248: {
        "imageAlt": "Góc nhìn người lái đang bật xi-nhan rẽ trái/phải, phía trước bên phải có xe đạp và mô tô",
        "explanation": "Xe đạp đang đi gần nhất và bên phải hướng chuyển; tiếp theo là xe mô tô bên phải tới; xe của bạn rẽ trái/nhường bên phải nên đi sau cùng -> Xe đạp, xe mô tô, xe của bạn.",
        "tip": "Xe của bạn rẽ trái đi cuối cùng -> 'Xe đạp, xe mô tô, xe của bạn' (ý 3).",
    },
    249: {
        "imageAlt": "Đường sắt không rào chắn: xe con dừng cách ray 6m, xe mô tô dừng cách ray 3m",
        "explanation": "Khi dừng chờ tàu hỏa tại đường ngang không rào chắn, phải dừng cách ray ngoài cùng tối thiểu 5 m. Xe con dừng cách ray 6 m (đúng), xe mô tô chỉ cách 3 m (sai).",
        "tip": "Cách ray đường sắt tối thiểu 5m -> Xe con (6m) dừng đúng.",
    },
    250: {
        "imageAlt": "Xe container rẽ phải trên đường, phía sau là xe con xanh và xe máy",
        "explanation": "Xe đầu kéo rơ moóc dài khi rẽ phải có góc quét rộng (vùng mù lớn và đuôi/thân xe ép vào lề phải). Xe con và xe máy phía sau phải giảm tốc độ chờ xe container rẽ xong mới đi tiếp.",
        "tip": "Tuyệt đối không luồn vào bên phải hoặc tạt đầu xe container đang rẽ -> ý 2.",
    },
}


def enrich_questions(records: list[dict[str, Any]]) -> list[dict[str, Any]]:
    enriched: list[dict[str, Any]] = []
    for rec in records:
        qid = rec["id"]
        meta = CUSTOM_META.get(qid)
        if not meta:
            raise KeyError(f"Missing explanation/tip metadata for Q{qid}")
        item = dict(rec)
        if meta.get("imageAlt") and item.get("image"):
            item["imageAlt"] = meta["imageAlt"]
        elif item.get("image") and not item.get("imageAlt"):
            item["imageAlt"] = f"Hình minh họa câu hỏi {qid}"
        item["explanation"] = meta["explanation"]
        item["tip"] = meta["tip"]
        enriched.append(item)
    return enriched
