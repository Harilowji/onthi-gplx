# -*- coding: utf-8 -*-
"""Bước 1.3: Build Traffic Signs Library (src/data/signs.json) with crisp real PNG crops + QCVN 41 SVGs."""

from __future__ import annotations

import json
import unicodedata
from pathlib import Path
from typing import Any

import numpy as np
from PIL import Image, ImageChops

ROOT = Path(__file__).resolve().parent.parent
Q_IMG_DIR = ROOT / "public" / "images" / "questions"
OUT_SIGNS_DIR = ROOT / "public" / "images" / "signs"
OUT_JSON = ROOT / "src" / "data" / "signs.json"


def auto_trim_and_pad(im: Image.Image, pad: int = 10, threshold: int = 16) -> Image.Image:
    rgb = im.convert("RGB")
    bg = Image.new("RGB", rgb.size, (255, 255, 255))
    diff = ImageChops.difference(rgb, bg).convert("L").point(lambda p: 255 if p > threshold else 0)
    bb = diff.getbbox()
    if bb:
        rgb = rgb.crop(bb)
    out = Image.new("RGB", (rgb.width + 2 * pad, rgb.height + 2 * pad), (255, 255, 255))
    out.paste(rgb, (pad, pad))
    return out


def split_horizontal_segments(qid: int) -> list[Image.Image]:
    img_path = Q_IMG_DIR / f"q_{qid}.png"
    im = Image.open(img_path).convert("RGB")
    arr = np.array(im)
    mask = arr.min(axis=2) < 235
    upper = mask[: int(mask.shape[0] * 0.72), :]
    col_has_ink = upper.any(axis=0)

    segs: list[tuple[int, int]] = []
    in_seg = False
    s = 0
    for x, v in enumerate(col_has_ink):
        if v and not in_seg:
            in_seg = True
            s = x
        elif not v and in_seg:
            if x - s > 20:
                segs.append((s, x))
            in_seg = False
    if in_seg and len(col_has_ink) - s > 20:
        segs.append((s, len(col_has_ink)))

    crops = []
    for x0, x1 in segs:
        crops.append(im.crop((max(0, x0 - 4), 0, min(im.width, x1 + 4), im.height)))
    return crops


def strip_bottom_text_band(sub: Image.Image) -> Image.Image:
    """Remove trailing 'Biển N' / 'Vạch N' caption band if separated by a horizontal blank gap."""
    arr = np.array(sub.convert("RGB"))
    mask = arr.min(axis=2) < 215
    row_ink = mask.any(axis=1)
    h = sub.height

    # Find lowest non-blank row
    non_blank = np.where(row_ink)[0]
    if len(non_blank) == 0:
        return sub
    last_ink = int(non_blank[-1])

    # Scan upwards from last_ink to ~55% height looking for a blank gap >= 3px
    in_text = True
    gap_start = None
    for y in range(last_ink, int(h * 0.45), -1):
        if not row_ink[y]:
            if in_text:
                gap_start = y
                in_text = False
        else:
            if not in_text and gap_start is not None:
                gap_len = gap_start - y
                text_band_h = last_ink - gap_start
                # A caption line is typically <= 34% of height and separated by >= 3px white gap
                if gap_len >= 3 and text_band_h <= int(h * 0.34):
                    return sub.crop((0, 0, sub.width, y + 2))
                # Otherwise we hit the sign body already
                break
    return sub


def split_top_and_sub_box(sub: Image.Image) -> tuple[Image.Image, Image.Image]:
    """Split a main circular sign on top from an attached rectangular Biển phụ box below."""
    clean_sub = strip_bottom_text_band(sub)
    arr = np.array(clean_sub.convert("RGB"))
    # Detect horizontal black top border of the rectangular Biển phụ box
    dark = arr.max(axis=2) < 95
    h, w = dark.shape
    row_dark_ratio = dark.mean(axis=1)

    rect_top = None
    for y in range(int(h * 0.45), int(h * 0.88)):
        if row_dark_ratio[y] >= 0.42:
            rect_top = y
            break

    if rect_top is not None:
        # Walk upwards from rect_top to strip any narrow mounting pole stem (width < 20% of image)
        top_cut = rect_top
        for y in range(rect_top - 1, int(h * 0.35), -1):
            non_white = (arr[y].min(axis=1) < 235).mean()
            if non_white == 0 or non_white > 0.22:
                # Either blank gap or actual circular sign body reached
                if non_white > 0.22:
                    top_cut = y + 1
                    break
                top_cut = y
        top_img = clean_sub.crop((0, 0, w, max(10, top_cut)))
        bot_img = clean_sub.crop((0, max(0, rect_top - 1), w, h))
        return top_img, bot_img

    cut = int(h * 0.68)
    return clean_sub.crop((0, 0, w, cut)), clean_sub.crop((0, cut, w, h))


# Technical SVG fallbacks strictly for supplementary signs / markings not isolated in PDF
SVG_TEMPLATES: dict[str, str] = {
    "S.502": """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 120">
  <rect width="220" height="120" fill="#ffffff"/>
  <rect x="14" y="18" width="192" height="84" rx="10" fill="#ffffff" stroke="#111827" stroke-width="6"/>
  <text x="110" y="75" text-anchor="middle" font-family="Arial, sans-serif" font-weight="800" font-size="44" fill="#111827">200 m</text>
</svg>""",
    "S.508": """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 120">
  <rect width="220" height="120" fill="#ffffff"/>
  <rect x="14" y="18" width="192" height="84" rx="10" fill="#ffffff" stroke="#111827" stroke-width="6"/>
  <text x="110" y="73" text-anchor="middle" font-family="Arial, sans-serif" font-weight="800" font-size="34" fill="#111827">6:00 - 18:00</text>
</svg>""",
    "V.7.3": """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 140">
  <rect width="240" height="140" fill="#4b5563"/>
  <rect x="20" y="20" width="200" height="16" fill="#ffffff"/>
  <rect x="20" y="48" width="200" height="16" fill="#ffffff"/>
  <rect x="20" y="76" width="200" height="16" fill="#ffffff"/>
  <rect x="20" y="104" width="200" height="16" fill="#ffffff"/>
</svg>""",
    "V.7.1": """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 140">
  <rect width="240" height="140" fill="#4b5563"/>
  <line x1="120" y1="0" x2="120" y2="140" stroke="#facc15" stroke-width="5" stroke-dasharray="16 12"/>
  <rect x="124" y="58" width="116" height="18" fill="#ffffff"/>
</svg>""",
}


# Comprehensive QCVN 41:2024/BGTVT Traffic Sign Catalog (6 groups: P, W, R, I, S, V)
SIGNS_CATALOG: list[dict[str, Any]] = [
    # --- P: BIỂN BÁO CẤM ---
    {
        "code": "P.101",
        "group": "P",
        "name": "Đường cấm",
        "description": "Báo đường cấm tất cả các loại phương tiện (cơ giới và thô sơ) đi lại cả hai hướng, trừ các xe được ưu tiên theo quy định.",
        "src": (139, 1, "strip"),
        "relatedQuestionIds": [139, 140, 141, 142],
    },
    {
        "code": "P.102",
        "group": "P",
        "name": "Cấm đi ngược chiều",
        "description": "Báo đường cấm các loại xe (cơ giới và thô sơ) đi vào theo chiều đặt biển, trừ các xe được ưu tiên theo luật định.",
        "src": (139, 2, "strip"),
        "relatedQuestionIds": [139, 140, 141],
    },
    {
        "code": "P.103a",
        "group": "P",
        "name": "Cấm xe ô tô",
        "description": "Báo đường cấm các loại xe cơ giới kể cả xe máy 3 bánh có thùng đi qua, trừ xe máy 2 bánh, xe gắn máy và các xe ưu tiên theo luật định.",
        "src": (127, 2, "strip"),
        "relatedQuestionIds": [127, 128, 129, 130],
    },
    {
        "code": "P.104",
        "group": "P",
        "name": "Cấm xe mô tô",
        "description": "Báo đường cấm tất cả các loại xe mô tô (hai bánh và ba bánh) đi qua, trừ xe được ưu tiên theo luật định. Không cấm xe gắn máy dưới 50 cm³.",
        "src": (126, 1, "strip"),
        "relatedQuestionIds": [126, 127, 128, 129, 130, 226, 236],
    },
    {
        "code": "P.105",
        "group": "P",
        "name": "Cấm xe ô tô và xe mô tô",
        "description": "Báo đường cấm các loại xe cơ giới và xe mô tô (kể cả mô tô 2 bánh, 3 bánh chở hàng) đi qua, trừ xe gắn máy và xe ưu tiên.",
        "src": (144, 1, "top"),
        "relatedQuestionIds": [144, 145],
    },
    {
        "code": "P.106a",
        "group": "P",
        "name": "Cấm xe ô tô tải",
        "description": "Báo đường cấm các loại xe ô tô tải (trừ xe ưu tiên); biển có hiệu lực cấm đối với cả máy kéo và các xe máy chuyên dùng.",
        "src": (126, 2, "strip"),
        "relatedQuestionIds": [126, 127, 129, 130],
    },
    {
        "code": "P.108",
        "group": "P",
        "name": "Cấm máy kéo",
        "description": "Báo đường cấm các loại xe cơ giới kéo rơ moóc, xe máy kéo bánh hơi/xích đi qua.",
        "src": (126, 3, "strip"),
        "relatedQuestionIds": [126],
    },
    {
        "code": "P.110a",
        "group": "P",
        "name": "Cấm xe đạp",
        "description": "Báo đường cấm xe đạp đi qua. Biển không có giá trị cấm những người dắt xe đạp.",
        "src": (158, 2, "strip"),
        "relatedQuestionIds": [158],
    },
    {
        "code": "P.112",
        "group": "P",
        "name": "Cấm người đi bộ",
        "description": "Báo đường cấm người đi bộ qua lại.",
        "src": (156, 2, "strip"),
        "relatedQuestionIds": [156, 157],
    },
    {
        "code": "P.121",
        "group": "P",
        "name": "Cấm bóp còi",
        "description": "Báo cấm các loại xe cơ giới sử dụng còi (thường đặt gần bệnh viện, trường học, khu dân cư).",
        "src": (146, 1, "top"),
        "relatedQuestionIds": [146, 147],
    },
    {
        "code": "R.122",
        "group": "P",
        "name": "Dừng lại (STOP)",
        "description": "Buộc tất cả các loại xe cơ giới và thô sơ (kể cả xe ưu tiên theo luật định) đều phải dừng lại trước biển hoặc trước vạch dừng, chỉ được đi tiếp khi bảo đảm an toàn.",
        "src": (141, 2, "strip"),
        "relatedQuestionIds": [141, 142, 219],
    },
    {
        "code": "P.123a",
        "group": "P",
        "name": "Cấm rẽ trái",
        "description": "Cấm các loại xe (cơ giới và thô sơ) rẽ sang phía trái tại nơi đường giao nhau, trừ xe ưu tiên. Theo quy chuẩn mới, biển này KHÔNG cấm quay đầu xe.",
        "src": (131, 1, "strip"),
        "relatedQuestionIds": [131, 132, 133, 135, 136, 137, 138],
    },
    {
        "code": "P.123b",
        "group": "P",
        "name": "Cấm rẽ phải",
        "description": "Cấm các loại xe (cơ giới và thô sơ) rẽ sang phía phải tại nơi đường giao nhau, trừ xe ưu tiên. Biển không cấm quay đầu xe.",
        "src": (134, 1, "strip"),
        "relatedQuestionIds": [134],
    },
    {
        "code": "P.124a",
        "group": "P",
        "name": "Cấm quay đầu xe",
        "description": "Cấm các loại xe quay đầu đi theo chiều ngược lại (không cấm rẽ trái), trừ các xe ưu tiên theo luật định.",
        "src": (131, 2, "strip"),
        "relatedQuestionIds": [131, 132, 133],
    },
    {
        "code": "P.124c",
        "group": "P",
        "name": "Cấm rẽ trái và quay đầu xe",
        "description": "Cấm tất cả các loại xe thực hiện rẽ trái và quay đầu xe tại vị trí đặt biển.",
        "src": (135, 2, "strip"),
        "relatedQuestionIds": [135],
    },
    {
        "code": "P.124d",
        "group": "P",
        "name": "Cấm rẽ phải và quay đầu xe",
        "description": "Cấm tất cả các loại xe thực hiện rẽ phải và quay đầu xe tại vị trí đặt biển.",
        "src": (134, 2, "strip"),
        "relatedQuestionIds": [134],
    },
    {
        "code": "P.124e",
        "group": "P",
        "name": "Cấm xe ô tô rẽ trái và quay đầu xe",
        "description": "Chỉ cấm xe ô tô rẽ trái và quay đầu xe; các phương tiện khác như xe mô tô vẫn được phép rẽ trái và quay đầu.",
        "src": (135, 3, "strip"),
        "relatedQuestionIds": [135],
    },
    {
        "code": "P.124f",
        "group": "P",
        "name": "Cấm xe ô tô rẽ phải và quay đầu xe",
        "description": "Chỉ cấm xe ô tô rẽ phải và quay đầu xe; xe mô tô vẫn được phép rẽ phải và quay đầu.",
        "src": (134, 3, "strip"),
        "relatedQuestionIds": [134],
    },
    {
        "code": "P.127",
        "group": "P",
        "name": "Tốc độ tối đa cho phép (50 km/h)",
        "description": "Cấm các loại xe cơ giới chạy với tốc độ vượt quá trị số ghi trên biển (50 km/h), trừ các xe ưu tiên theo luật định.",
        "src": (154, 1, "strip"),
        "relatedQuestionIds": [152, 153, 154],
    },
    {
        "code": "P.127b",
        "group": "P",
        "name": "Tốc độ tối đa cho phép về ban đêm",
        "description": "Quy định tốc độ tối đa cho phép về ban đêm (70 km/h) trong khung giờ ghi trên biển phụ (22:00 - 5:00).",
        "src": (143, 1, "raw"),
        "relatedQuestionIds": [143, 152],
    },
    {
        "code": "P.130",
        "group": "P",
        "name": "Cấm dừng xe và đỗ xe",
        "description": "Báo nơi cấm dừng xe và đỗ xe đối với các loại xe cơ giới kể cả thời gian ngắn (trừ xe ưu tiên theo luật định).",
        "src": (151, 1, "top"),
        "relatedQuestionIds": [151, 227],
    },
    {
        "code": "P.131a",
        "group": "P",
        "name": "Cấm đỗ xe",
        "description": "Báo nơi cấm các loại xe cơ giới đỗ xe (vẫn được phép dừng xe tạm thời để lên xuống người/hàng hóa nếu không cản trở giao thông).",
        "src": (139, 3, "strip"),
        "relatedQuestionIds": [139, 140, 225],
    },
    {
        "code": "P.132",
        "group": "P",
        "name": "Nhường đường cho xe cơ giới đi ngược chiều qua đường hẹp",
        "description": "Đặt trước đoạn đường hẹp hoặc cầu hẹp, buộc xe đi theo hướng mũi tên đỏ phải giảm tốc độ, nhường đường cho xe ngược chiều.",
        "src": (172, 2, "strip"),
        "relatedQuestionIds": [172, 173, 174],
    },
    {
        "code": "DP.133",
        "group": "P",
        "name": "Hết cấm vượt",
        "description": "Báo hết đoạn đường cấm vượt, các xe được phép vượt trở lại khi bảo đảm điều kiện an toàn.",
        "src": (196, 3, "strip"),
        "relatedQuestionIds": [196],
    },
    {
        "code": "DP.134",
        "group": "P",
        "name": "Hết tốc độ tối đa cho phép",
        "description": "Báo hết đoạn đường hạn chế tốc độ tối đa ghi trên biển (50 km/h). Từ đây xe được chạy theo tốc độ tối đa chung quy định.",
        "src": (194, 1, "strip"),
        "relatedQuestionIds": [194, 195, 196, 197],
    },
    {
        "code": "DP.135",
        "group": "P",
        "name": "Hết mọi lệnh cấm",
        "description": "Báo hiệu đồng thời chấm dứt hiệu lực của tất cả các biển báo cấm đặt trước đó (kể cả cấm vượt, cấm tốc độ, cấm còi...).",
        "src": (194, 2, "strip"),
        "relatedQuestionIds": [194, 195, 196, 197],
    },
    # --- W: BIỂN BÁO NGUY HIỂM VÀ CẢNH BÁO ---
    {
        "code": "W.203a",
        "group": "W",
        "name": "Đường bị thu hẹp cả hai bên (Cầu hẹp)",
        "description": "Báo trước sắp đến đoạn đường hoặc cầu bị thu hẹp đột ngột từ cả hai phía, người lái xe cần giảm tốc độ và chú ý quan sát.",
        "src": (181, 2, "strip"),
        "relatedQuestionIds": [181],
    },
    {
        "code": "W.204",
        "group": "W",
        "name": "Đường hai chiều",
        "description": "Báo trước sắp đến đoạn đường vì lý do sửa chữa hoặc tạm thời nên có các dòng xe chạy ngược chiều trên cùng phần đường.",
        "src": (172, 1, "strip"),
        "relatedQuestionIds": [172, 173, 174, 175, 176, 178],
    },
    {
        "code": "W.205a",
        "group": "W",
        "name": "Đường giao nhau (cùng cấp)",
        "description": "Báo trước sắp đến nơi giao nhau cùng mức của các tuyến đường cùng cấp (không có đường nào ưu tiên). Áp dụng quy tắc nhường bên phải.",
        "src": (170, 1, "strip"),
        "relatedQuestionIds": [170, 171, 177, 178],
    },
    {
        "code": "W.207a",
        "group": "W",
        "name": "Giao nhau với đường không ưu tiên",
        "description": "Đặt trên đường ưu tiên, báo trước sắp đến nơi giao cắt với đường nhánh không ưu tiên. Xe gặp biển này được quyền đi trước.",
        "src": (168, 1, "strip"),
        "relatedQuestionIds": [167, 168, 169, 170, 171, 217, 231, 247],
    },
    {
        "code": "W.208",
        "group": "W",
        "name": "Giao nhau với đường ưu tiên",
        "description": "Hình tam giác cân đỉnh quay xuống (tam giác ngược), đặt trên đường nhánh/không ưu tiên để báo phải giảm tốc độ nhường đường cho xe trên đường ưu tiên.",
        "src": (164, 2, "strip"),
        "relatedQuestionIds": [159, 160, 161, 164, 167, 168, 169, 170, 171, 220, 246],
    },
    {
        "code": "W.209",
        "group": "W",
        "name": "Giao nhau có tín hiệu đèn",
        "description": "Báo trước nơi giao nhau có điều khiển giao thông bằng đèn tín hiệu ba màu (thường đặt ngoài đô thị hoặc khuất tầm nhìn).",
        "src": (159, 3, "strip"),
        "relatedQuestionIds": [159, 160, 161],
    },
    {
        "code": "W.210",
        "group": "W",
        "name": "Giao nhau với đường sắt có rào chắn",
        "description": "Báo trước sắp đến chỗ giao nhau giữa đường bộ và đường sắt có rào chắn kín hoặc nửa kín và có nhân viên điều khiển.",
        "src": (159, 1, "strip"),
        "relatedQuestionIds": [159, 160, 161, 162, 163],
    },
    {
        "code": "W.211a",
        "group": "W",
        "name": "Giao nhau với đường sắt không có rào chắn",
        "description": "Báo trước sắp đến chỗ giao cắt đường bộ với đường sắt không có rào chắn và không có người gác; phải dừng lại quan sát hai phía trước khi qua.",
        "src": (163, 2, "strip"),
        "relatedQuestionIds": [163, 164, 249],
    },
    {
        "code": "W.211b",
        "group": "W",
        "name": "Giao nhau với đường tàu điện",
        "description": "Báo trước sắp đến chỗ giao cắt giữa đường bộ và tuyến tàu điện chạy trên ray.",
        "src": (164, 3, "strip"),
        "relatedQuestionIds": [164],
    },
    {
        "code": "W.213",
        "group": "W",
        "name": "Cầu xoay - cầu cất",
        "description": "Báo trước sắp đến cầu có nhịp quay hoặc nâng lên được để tàu thuyền qua lại, phải chú ý tín hiệu và rào chắn.",
        "src": (181, 3, "strip"),
        "relatedQuestionIds": [181],
    },
    {
        "code": "W.214",
        "group": "W",
        "name": "Cầu tạm",
        "description": "Báo trước sắp đến cầu tạm có kết cấu nhẹ, khổ hẹp, cần giảm tốc độ đi thận trọng.",
        "src": (181, 1, "strip"),
        "relatedQuestionIds": [181],
    },
    {
        "code": "W.219",
        "group": "W",
        "name": "Dốc xuống nguy hiểm",
        "description": "Báo trước sắp tới đoạn đường xuống dốc nguy hiểm (đọc từ trái sang phải đi xuống, ghi độ dốc 10%), cần về số thấp và phanh an toàn.",
        "src": (185, 1, "strip"),
        "relatedQuestionIds": [185],
    },
    {
        "code": "W.220",
        "group": "W",
        "name": "Dốc lên nguy hiểm",
        "description": "Báo trước sắp tới đoạn đường lên dốc nguy hiểm (đọc từ trái sang phải đi lên, ghi độ dốc 9%), cần đi số thấp phù hợp.",
        "src": (185, 2, "strip"),
        "relatedQuestionIds": [185],
    },
    {
        "code": "W.221a",
        "group": "W",
        "name": "Đường có ổ gà, lồi lõm",
        "description": "Báo trước đoạn đường có mặt đường không bằng phẳng, lồi lõm, nhiều ổ gà, cần giảm tốc độ để tránh mất lái.",
        "src": (165, 1, "strip"),
        "relatedQuestionIds": [165, 180, 209],
    },
    {
        "code": "W.221b",
        "group": "W",
        "name": "Đường có gồ giảm tốc / lồi lõm",
        "description": "Cảnh báo đoạn đường có gồ giảm tốc hoặc mặt đường gồ ghề cần giảm tốc độ (lưu ý trong câu 186 bộ 250 câu chọn 'Đường có ổ gà, lồi lõm').",
        "src": (186, 1, "strip"),
        "relatedQuestionIds": [186],
    },
    {
        "code": "W.224",
        "group": "W",
        "name": "Đường người đi bộ cắt ngang",
        "description": "Báo trước sắp tới phần đường dành cho người đi bộ sang ngang, người lái xe phải giảm tốc độ và nhường đường cho người đi bộ.",
        "src": (156, 1, "strip"),
        "relatedQuestionIds": [156, 157, 182, 183, 184],
    },
    {
        "code": "W.225",
        "group": "W",
        "name": "Trẻ em",
        "description": "Báo trước gần đến đoạn đường thường có trẻ em đi ngang qua hoặc tụ tập trên đường (trường học, khu vui chơi), cần đi chậm thận trọng.",
        "src": (184, 2, "strip"),
        "relatedQuestionIds": [182, 183, 184],
    },
    {
        "code": "W.226",
        "group": "W",
        "name": "Đường người đi xe đạp cắt ngang",
        "description": "Báo trước sắp tới chỗ thường có người đi xe đạp từ đường nhánh hoặc phần đường dành riêng cắt ngang qua.",
        "src": (158, 3, "strip"),
        "relatedQuestionIds": [158, 184],
    },
    {
        "code": "W.228a",
        "group": "W",
        "name": "Đá lở",
        "description": "Báo trước đoạn đường có hiện tượng đất đá từ trên ta luy dương sụt lở bất ngờ gây nguy hiểm cho người và xe.",
        "src": (187, 1, "strip"),
        "relatedQuestionIds": [187],
    },
    {
        "code": "W.234",
        "group": "W",
        "name": "Giao nhau với đường hai chiều",
        "description": "Đặt trên đường một chiều để báo trước sắp đến nút giao cắt ngang với tuyến đường hai chiều.",
        "src": (175, 2, "strip"),
        "relatedQuestionIds": [175, 177, 178],
    },
    {
        "code": "W.235",
        "group": "W",
        "name": "Đường đôi",
        "description": "Báo trước sắp đến đoạn đường có dải phân cách chia chiều đi và về riêng biệt (dấu hiệu cột phân cách ở đầu trên).",
        "src": (175, 3, "strip"),
        "relatedQuestionIds": [175, 176, 177],
    },
    {
        "code": "W.236",
        "group": "W",
        "name": "Kết thúc đường đôi",
        "description": "Báo trước sắp kết thúc đoạn đường có dải phân cách giữa, chuẩn bị chuyển sang đường hai chiều không dải phân cách (cột phân cách ở phía dưới).",
        "src": (176, 3, "strip"),
        "relatedQuestionIds": [176, 179],
    },
    {
        "code": "W.237a",
        "group": "W",
        "name": "Chú ý chướng ngại vật",
        "description": "Báo trước phía trước có chướng ngại vật trên phần đường xe chạy và chỉ hướng vòng tránh sang hai bên hoặc một bên.",
        "src": (179, 2, "strip"),
        "relatedQuestionIds": [179],
    },
    {
        "code": "W.239",
        "group": "W",
        "name": "Cửa chui",
        "description": "Báo trước sắp đến đường có cổng chắn ngang (cổng chào, cầu vượt đường sắt/đường bộ) hạn chế chiều cao tĩnh không.",
        "src": (165, 2, "strip"),
        "relatedQuestionIds": [165, 180],
    },
    {
        "code": "W.240",
        "group": "W",
        "name": "Đường hầm",
        "description": "Báo trước sắp vào đường hầm chui qua núi hoặc hầm giao thông; phải bật đèn chiếu gần và không dừng đỗ trong hầm.",
        "src": (180, 2, "strip"),
        "relatedQuestionIds": [165, 180],
    },
    {
        "code": "W.242a",
        "group": "W",
        "name": "Nơi đường sắt giao vuông góc với đường bộ không có rào chắn",
        "description": "Đặt sát nơi giao cắt vuông góc giữa đường bộ và đường sắt không có rào chắn để cảnh báo trực tiếp cho người điều khiển phương tiện.",
        "src": (162, 3, "strip"),
        "relatedQuestionIds": [162, 163, 166],
    },
    {
        "code": "W.246a",
        "group": "W",
        "name": "Chú ý chướng ngại vật (đi được hai hướng)",
        "description": "Đặt ở đầu dải phân cách hoặc đảo giao thông, chỉ dẫn người lái xe được phép đi vòng tránh chướng ngại vật về cả hai hướng trái và phải.",
        "src": (212, 2, "strip"),
        "relatedQuestionIds": [212],
    },
    {
        "code": "W.247",
        "group": "W",
        "name": "Chỉ dẫn hướng rẽ đường cong nguy hiểm",
        "description": "Đặt ở đoạn đường cong có bán kính cong nhỏ, tầm nhìn hạn chế để nhắc người lái xe giảm tốc độ và chuẩn bị chuyển hướng.",
        "src": (213, 1, "strip"),
        "relatedQuestionIds": [213],
    },
    # --- R: BIỂN HIỆU LỆNH ---
    {
        "code": "R.301a",
        "group": "R",
        "name": "Hướng đi thẳng phải theo",
        "description": "Đặt trước ngã ba, ngã tư, bắt buộc các xe chỉ được phép đi thẳng (không được rẽ trái, rẽ phải hay quay đầu).",
        "src": (191, 1, "strip"),
        "relatedQuestionIds": [191, 192, 193, 242],
    },
    {
        "code": "R.301b",
        "group": "R",
        "name": "Các xe chỉ được rẽ trái",
        "description": "Đặt sau hoặc trước nơi giao nhau tùy dạng mũi tên, bắt buộc các xe chỉ được phép rẽ trái (không được đi thẳng hay rẽ phải).",
        "src": (198, 1, "strip"),
        "relatedQuestionIds": [198, 199, 200],
    },
    {
        "code": "R.301f",
        "group": "R",
        "name": "Các xe chỉ được đi thẳng và rẽ phải",
        "description": "Đặt trước nơi đường giao nhau, các xe chỉ được phép đi thẳng hoặc rẽ sang bên phải.",
        "src": (199, 3, "strip"),
        "relatedQuestionIds": [199, 200],
    },
    {
        "code": "R.301g",
        "group": "R",
        "name": "Các xe chỉ được đi thẳng và rẽ trái",
        "description": "Đặt trước ngã ba, ngã tư, cho phép các xe đi thẳng, rẽ trái và được phép quay đầu xe đi theo hướng ngược lại.",
        "src": (198, 3, "strip"),
        "relatedQuestionIds": [198],
    },
    {
        "code": "R.301h",
        "group": "R",
        "name": "Các xe chỉ được rẽ trái và rẽ phải",
        "description": "Bắt buộc các xe chỉ được phép rẽ trái hoặc rẽ phải (cấm đi thẳng qua giao lộ).",
        "src": (199, 2, "strip"),
        "relatedQuestionIds": [191, 198, 199, 200],
    },
    {
        "code": "R.303",
        "group": "R",
        "name": "Nơi giao nhau chạy theo vòng xuyến",
        "description": "Bắt buộc các loại xe khi đi qua nút giao phải chạy vòng quanh đảo an toàn theo hướng mũi tên ngược chiều kim đồng hồ và nhường đường cho xe từ bên trái.",
        "src": (206, 1, "strip"),
        "relatedQuestionIds": [206, 224, 232],
    },
    {
        "code": "R.304",
        "group": "R",
        "name": "Đường dành cho xe thô sơ",
        "description": "Báo đường dành riêng cho xe thô sơ (kể cả xe đạp, xe súc vật kéo) và người đi bộ; cấm các xe cơ giới đi vào.",
        "src": (158, 1, "strip"),
        "relatedQuestionIds": [158, 204],
    },
    {
        "code": "R.305",
        "group": "R",
        "name": "Đường dành cho người đi bộ",
        "description": "Báo đường dành riêng cho người đi bộ, tất cả các loại xe cơ giới và thô sơ (kể cả xe đạp) không được phép đi vào.",
        "src": (156, 3, "strip"),
        "relatedQuestionIds": [156, 157, 204],
    },
    {
        "code": "R.306",
        "group": "R",
        "name": "Tốc độ tối thiểu cho phép (60 km/h)",
        "description": "Bắt buộc các xe cơ giới phải chạy với tốc độ không nhỏ hơn trị số ghi trên biển (60 km/h) trong điều kiện giao thông thuận lợi.",
        "src": (155, 1, "strip"),
        "relatedQuestionIds": [153, 155],
    },
    {
        "code": "R.307",
        "group": "R",
        "name": "Hết tốc độ tối thiểu",
        "description": "Báo hết đoạn đường quy định tốc độ tối thiểu cho phép.",
        "src": (194, 3, "strip"),
        "relatedQuestionIds": [194, 195, 197],
    },
    {
        "code": "R.411",
        "group": "R",
        "name": "Hướng đi trên mỗi làn đường phải theo",
        "description": "Chỉ dẫn cho người lái xe biết số lượng làn đường trên mặt đường và hướng đi bắt buộc phải theo trên từng làn đường tương ứng.",
        "src": (190, 1, "strip"),
        "relatedQuestionIds": [190],
    },
    {
        "code": "R.412",
        "group": "R",
        "name": "Làn đường dành riêng cho từng loại xe",
        "description": "Quy định làn đường dành riêng cho từng loại xe (ô tô khách, ô tô con, ô tô tải, mô tô...). Khi gần ngã tư được chuyển làn để rẽ theo hành trình.",
        "src": (211, 1, "strip"),
        "relatedQuestionIds": [189, 211, 238, 239],
    },
    {
        "code": "R.415",
        "group": "R",
        "name": "Biển gộp làn đường theo phương tiện và tốc độ",
        "description": "Quy định đồng thời loại phương tiện được đi và tốc độ tối đa cho phép trên từng làn đường.",
        "src": (188, 2, "strip"),
        "relatedQuestionIds": [188],
    },
    # --- I: BIỂN CHỈ DẪN ---
    {
        "code": "I.401",
        "group": "I",
        "name": "Bắt đầu đường ưu tiên",
        "description": "Biển hình thoi nền vàng viền trắng chỉ dẫn xe đang đi trên tuyến đường được quyền ưu tiên qua các nơi đường giao nhau.",
        "src": (168, 3, "strip"),
        "relatedQuestionIds": [168, 169],
    },
    {
        "code": "I.402",
        "group": "I",
        "name": "Hết đoạn đường ưu tiên",
        "description": "Biển hình thoi có sọc đen gạch chéo báo hiệu hết đoạn đường ưu tiên; từ đây các xe phải tuân theo quy tắc nhường đường thông thường.",
        "src": (167, 3, "strip"),
        "relatedQuestionIds": [167],
    },
    {
        "code": "I.406",
        "group": "I",
        "name": "Được ưu tiên qua đường hẹp",
        "description": "Chỉ dẫn xe đi theo chiều mũi tên trắng được quyền ưu tiên đi qua đoạn đường hẹp hoặc cầu hẹp trước xe ngược chiều.",
        "src": (172, 3, "strip"),
        "relatedQuestionIds": [172, 173, 174],
    },
    {
        "code": "I.407a",
        "group": "I",
        "name": "Đường một chiều",
        "description": "Biển hình vuông nền xanh mũi tên trắng chỉ dẫn tuyến đường chỉ cho phép các phương tiện lưu thông theo một chiều nhất định.",
        "src": (192, 2, "strip"),
        "relatedQuestionIds": [192, 193],
    },
    {
        "code": "I.409",
        "group": "I",
        "name": "Chỗ quay xe",
        "description": "Chỉ dẫn vị trí trên đường được phép quay đầu xe đi theo hướng ngược lại.",
        "src": (136, 2, "strip"),
        "relatedQuestionIds": [136, 137],
    },
    {
        "code": "I.423a",
        "group": "I",
        "name": "Đường người đi bộ sang ngang",
        "description": "Chỉ dẫn nơi bắt đầu vạch kẻ đường dành cho người đi bộ qua đường, nhắc lái xe chú ý nhường đường.",
        "src": (183, 2, "strip"),
        "relatedQuestionIds": [183],
    },
    {
        "code": "I.424a",
        "group": "I",
        "name": "Cầu vượt qua đường cho người đi bộ",
        "description": "Chỉ dẫn cho người đi bộ sử dụng cầu vượt trên cao để sang đường an toàn (hình người bước lên bậc thang).",
        "src": (202, 1, "strip"),
        "relatedQuestionIds": [202, 203],
    },
    {
        "code": "I.424b",
        "group": "I",
        "name": "Hầm chui qua đường cho người đi bộ",
        "description": "Chỉ dẫn cho người đi bộ sử dụng hầm chui bên dưới mặt đường để sang đường an toàn (hình người bước xuống bậc thang).",
        "src": (202, 2, "strip"),
        "relatedQuestionIds": [202, 203],
    },
    {
        "code": "I.436",
        "group": "I",
        "name": "Trạm Cảnh sát giao thông",
        "description": "Chỉ dẫn phía trước có trạm kiểm soát của Cảnh sát giao thông; người lái xe phải giảm tốc độ an toàn và không được vượt qua khu vực này.",
        "src": (205, 1, "strip"),
        "relatedQuestionIds": [205],
    },
    {
        "code": "I.437",
        "group": "I",
        "name": "Nơi đỗ xe dành cho người khuyết tật",
        "description": "Chỉ dẫn khu vực hoặc vị trí đỗ xe ưu tiên dành riêng cho xe của người khuyết tật.",
        "src": (204, 2, "strip"),
        "relatedQuestionIds": [204],
    },
    {
        "code": "I.440",
        "group": "I",
        "name": "Cầu vượt liên thông",
        "description": "Chỉ dẫn sắp đến nút giao cầu vượt liên thông cho phép các phương tiện chuyển hướng sang các tuyến đường khác nhau không giao cắt đồng mức.",
        "src": (207, 1, "strip"),
        "relatedQuestionIds": [207, 208],
    },
    {
        "code": "I.444",
        "group": "I",
        "name": "Làn đường cứu nạn (làn thoát xe khẩn cấp)",
        "description": "Chỉ dẫn khoảng cách đến làn đường cứu nạn (nền sỏi/dốc ngược có ô bàn cờ đỏ trắng) giúp xe mất phanh trên đường đèo dốc thoát hiểm.",
        "src": (210, 1, "strip"),
        "relatedQuestionIds": [210],
    },
    # --- S: BIỂN PHỤ ---
    {
        "code": "S.501",
        "group": "S",
        "name": "Phạm vi tác dụng của biển",
        "description": "Đặt bên dưới biển chính (có mũi tên hai bên con số mét), chỉ chiều dài đoạn đường mà biển chính có hiệu lực kể từ vị trí đặt biển.",
        "src": (146, 1, "bottom"),
        "relatedQuestionIds": [146, 147],
    },
    {
        "code": "S.502",
        "group": "S",
        "name": "Khoảng cách đến đối tượng báo hiệu",
        "description": "Đặt dưới biển chính (không có mũi tên hai bên), chỉ khoảng cách thực tế tính từ vị trí đặt biển đến nơi bắt đầu hiệu lực hoặc đối tượng nguy hiểm.",
        "svg": "S.502",
        "relatedQuestionIds": [],
    },
    {
        "code": "S.503a",
        "group": "S",
        "name": "Hướng tác dụng của biển (sang phải)",
        "description": "Chỉ dẫn hướng tác dụng của biển chính (thường đi cùng biển cấm dừng/đỗ) nằm về phía bên phải tính từ vị trí đặt biển.",
        "src": (151, 1, "bottom"),
        "relatedQuestionIds": [151],
    },
    {
        "code": "S.503d",
        "group": "S",
        "name": "Hướng tác dụng cả hai bên (trái và phải)",
        "description": "Đặt dưới biển chính để chỉ hiệu lực của biển áp dụng cho cả hướng rẽ bên trái và bên phải.",
        "src": (144, 1, "bottom"),
        "relatedQuestionIds": [144, 145],
    },
    {
        "code": "S.505a",
        "group": "S",
        "name": "Loại xe chịu hiệu lực (Xe ô tô con)",
        "description": "Quy định biển báo chính phía trên chỉ áp dụng hiệu lực đối với loại xe ô tô con được vẽ trên biển phụ.",
        "src": (148, 1, "bottom"),
        "relatedQuestionIds": [148, 149, 150],
    },
    {
        "code": "S.505b",
        "group": "S",
        "name": "Loại xe chịu hiệu lực (Xe mô tô)",
        "description": "Quy định biển báo chính phía trên chỉ áp dụng hiệu lực đối với xe mô tô hai bánh.",
        "src": (148, 2, "bottom"),
        "relatedQuestionIds": [148, 149, 150],
    },
    {
        "code": "S.505c",
        "group": "S",
        "name": "Loại xe chịu hiệu lực (Xe ô tô tải)",
        "description": "Quy định biển báo chính phía trên chỉ áp dụng hiệu lực đối với xe ô tô tải.",
        "src": (148, 3, "bottom"),
        "relatedQuestionIds": [148, 149, 150],
    },
    {
        "code": "S.508",
        "group": "S",
        "name": "Biểu thị thời gian hiệu lực",
        "description": "Quy định khung giờ cụ thể trong ngày mà biển báo chính (cấm đỗ, cấm rẽ, cấm xe tải...) có hiệu lực thi hành.",
        "svg": "S.508",
        "relatedQuestionIds": [201],
    },
    # --- V: VẠCH KẺ ĐƯỜNG ---
    {
        "code": "V.1.1",
        "group": "V",
        "name": "Vạch đơn nét đứt phân chia làn đường",
        "description": "Vạch nét đứt cho phép các phương tiện cắt qua, chuyển làn hoặc vượt xe khi bảo đảm điều kiện an toàn.",
        "src": (215, 1, "strip"),
        "relatedQuestionIds": [215],
    },
    {
        "code": "V.1.2",
        "group": "V",
        "name": "Vạch tim đường nét liền (màu vàng)",
        "description": "Vạch đơn màu vàng nét liền phân chia hai chiều xe chạy ngược nhau; xe tuyệt đối không được lấn làn, không được đè lên vạch.",
        "src": (215, 2, "strip"),
        "relatedQuestionIds": [215, 241],
    },
    {
        "code": "V.2.2",
        "group": "V",
        "name": "Vạch đơn nét liền phân làn cùng chiều (màu trắng)",
        "description": "Vạch màu trắng nét liền dùng phân chia các làn xe chạy cùng chiều; các xe không được phép chuyển làn hoặc đè lên vạch.",
        "src": (215, 3, "strip"),
        "relatedQuestionIds": [215],
    },
    {
        "code": "V.9.3a",
        "group": "V",
        "name": "Mũi tên chỉ hướng đi thẳng và rẽ phải",
        "description": "Kẻ trên mặt đường của làn ngoài cùng bên phải, cho phép xe đi thẳng hoặc rẽ phải khi qua nút giao.",
        "src": (214, 3, "strip"),
        "relatedQuestionIds": [214],
    },
    {
        "code": "V.9.3b",
        "group": "V",
        "name": "Mũi tên chỉ hướng đi thẳng và rẽ trái",
        "description": "Kẻ trên mặt đường của làn bên trái, cho phép xe đi thẳng hoặc rẽ trái (hoặc quay đầu nếu được phép).",
        "src": (214, 2, "strip"),
        "relatedQuestionIds": [214],
    },
    {
        "code": "V.9.3c",
        "group": "V",
        "name": "Mũi tên chỉ hướng rẽ phải",
        "description": "Kẻ trên mặt đường, quy định xe đi trên làn này bắt buộc phải rẽ phải tại nút giao phía trước.",
        "src": (214, 1, "strip"),
        "relatedQuestionIds": [214],
    },
    {
        "code": "V.7.3",
        "group": "V",
        "name": "Vạch đi bộ qua đường",
        "description": "Các vạch trắng song song kẻ ngang phần đường xe chạy để báo nơi người đi bộ được phép qua đường; lái xe phải giảm tốc nhường đường và không được đỗ xe đè lên vạch.",
        "svg": "V.7.3",
        "relatedQuestionIds": [27, 228],
    },
    {
        "code": "V.7.1",
        "group": "V",
        "name": "Vạch dừng xe",
        "description": "Vạch trắng nét liền kẻ ngang chiều rộng làn xe trước nút giao đèn tín hiệu hoặc đường ngang đường sắt; khi có hiệu lệnh dừng, bánh xe không được vượt qua vạch này.",
        "svg": "V.7.1",
        "relatedQuestionIds": [33, 76, 77],
    },
]


def main() -> int:
    OUT_SIGNS_DIR.mkdir(parents=True, exist_ok=True)
    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)

    seg_cache: dict[int, list[Image.Image]] = {}
    records: list[dict[str, Any]] = []

    for item in SIGNS_CATALOG:
        code = item["code"]
        safe_code = code.replace(".", "_")

        if "src" in item:
            qid, seg_idx, mode = item["src"]
            if qid not in seg_cache:
                seg_cache[qid] = split_horizontal_segments(qid)
            segs = seg_cache[qid]
            if seg_idx > len(segs):
                raise RuntimeError(f"Sign {code}: seg_idx {seg_idx} out of range for Q{qid} (got {len(segs)})")
            crop = segs[seg_idx - 1]
            if mode == "strip":
                crop = strip_bottom_text_band(crop)
            elif mode == "top":
                crop, _ = split_top_and_sub_box(crop)
            elif mode == "bottom":
                _, crop = split_top_and_sub_box(crop)
            # Clean trim and add uniform 10px padding
            clean = auto_trim_and_pad(crop, pad=10)
            out_file = OUT_SIGNS_DIR / f"{safe_code}.png"
            clean.save(out_file, format="PNG", optimize=True)
            img_url = f"/images/signs/{safe_code}.png"
        elif "svg" in item:
            svg_code = item["svg"]
            svg_content = SVG_TEMPLATES[svg_code]
            out_file = OUT_SIGNS_DIR / f"{safe_code}.svg"
            out_file.write_text(svg_content, encoding="utf-8")
            img_url = f"/images/signs/{safe_code}.svg"
        else:
            raise RuntimeError(f"Sign {code} missing image source")

        records.append({
            "code": unicodedata.normalize("NFC", code),
            "group": item["group"],
            "name": unicodedata.normalize("NFC", item["name"]),
            "description": unicodedata.normalize("NFC", item["description"]),
            "image": img_url,
            "relatedQuestionIds": item.get("relatedQuestionIds", []),
        })

    OUT_JSON.write_text(json.dumps(records, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Generated {len(records)} signs -> {OUT_JSON}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
