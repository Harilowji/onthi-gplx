# -*- coding: utf-8 -*-
"""
Extract all 600 official CSGT 2025 questions, correct answers (from PDF underlines),
chapter IDs (1..6), 60 critical questions, and high-DPI spatial-rendered images
from data/raw/600_cau_csgt.pdf -> src/data/questions_600.json & public/images/questions_600/.
"""
from __future__ import annotations

import json
import re
import unicodedata
from pathlib import Path
from typing import Any

import pymupdf
from PIL import Image, ImageChops

ROOT = Path(__file__).resolve().parent.parent
PDF_PATH = ROOT / "data" / "raw" / "600_cau_csgt.pdf"
OLD_250_PATH = ROOT / "src" / "data" / "questions.json"
OUT_JSON = ROOT / "src" / "data" / "questions_600.json"
OUT_IMG_DIR = ROOT / "public" / "images" / "questions_600"

CRITICAL_600_IDS = {
    19, 20, 21, 22, 23, 24, 25, 26, 27, 28,
    30, 32, 34, 35,
    47, 48, 52, 53, 55, 58,
    63, 64, 65, 66, 67, 68, 70, 71, 72, 73, 74,
    85, 86, 87, 88, 89, 90, 91, 92, 93,
    97, 98, 102, 117,
    163, 165, 167,
    197, 198, 206, 215, 226, 234,
    245, 246, 252, 253, 254, 255, 260,
}

Q_RE = re.compile(r"^Câu\s+(\d+)\s*[.:]\s*(.*)$")
OPT_RE = re.compile(r"^([1-4])\.\s*(.*)$")
PAGE_NUM_RE = re.compile(r"^\d{1,3}$")
CAPTION_RE = re.compile(r"^(Biển|Hình|Xe|Làn|Đèn|Hướng)\s*\d*[A-Za-z]?$", re.I)


def get_chapter_id(qid: int) -> int:
    if qid <= 180:
        return 1
    if qid <= 205:
        return 2
    if qid <= 263:
        return 3
    if qid <= 300:
        return 4
    if qid <= 485:
        return 5
    return 6


def norm_text(s: str) -> str:
    s = unicodedata.normalize("NFC", s).lower().strip()
    s = re.sub(r"[\s\.,;:!\?\"'“”\(\)\-]+", " ", s)
    return s.strip()


def trim_and_pad(img: Image.Image, pad: int = 12) -> Image.Image:
    rgb = img.convert("RGB")
    bg = Image.new("RGB", rgb.size, (255, 255, 255))
    diff = ImageChops.difference(rgb, bg)
    bbox = diff.getbbox()
    if bbox:
        rgb = rgb.crop(bbox)
    out = Image.new("RGB", (rgb.width + 2 * pad, rgb.height + 2 * pad), (255, 255, 255))
    out.paste(rgb, (pad, pad))
    return out


def is_black_underline(dr: dict[str, Any]) -> bool:
    rect = dr.get("rect")
    if not rect:
        return False
    w = rect.x1 - rect.x0
    h = rect.y1 - rect.y0
    if h > 2.5 or w < 12:
        return False
    fill = dr.get("fill")
    color = dr.get("color")
    if fill and isinstance(fill, (tuple, list)) and len(fill) >= 3 and max(fill[:3]) < 0.35:
        return True
    if color and isinstance(color, (tuple, list)) and len(color) >= 3 and max(color[:3]) < 0.35:
        return True
    return False


def collect_lines(doc: pymupdf.Document) -> list[dict[str, Any]]:
    lines: list[dict[str, Any]] = []
    for pno in range(4, len(doc)):  # pages 5..188
        page = doc[pno]
        underlines = [dr["rect"] for dr in page.get_drawings() if is_black_underline(dr)]
        d = page.get_text("dict")
        for b in d["blocks"]:
            if "lines" not in b:
                continue
            for l in b["lines"]:
                text = "".join(s["text"] for s in l["spans"]).strip()
                if not text:
                    continue
                bbox = pymupdf.Rect(l["bbox"])
                # Ignore footer page numbers at top/bottom
                if PAGE_NUM_RE.match(text) and (bbox.y0 < 60 or bbox.y1 > 775):
                    continue
                if text.startswith("CHƯƠNG "):
                    continue
                has_underline = any(
                    (bbox.y1 - 2 <= u.y0 <= bbox.y1 + 5) and (min(bbox.x1, u.x1) - max(bbox.x0, u.x0) > 10)
                    for u in underlines
                )
                lines.append({
                    "page": pno,
                    "text": text,
                    "bbox": bbox,
                    "underlined": has_underline,
                })
    return lines


def extract_question_image(
    doc: pymupdf.Document,
    pno_start: int,
    y_start: float,
    pno_end: int,
    y_end: float,
    qid: int,
) -> str | None:
    """Render visual region between question title and first option."""
    pages_to_scan = list(range(pno_start, pno_end + 1))
    clips: list[Image.Image] = []

    for pno in pages_to_scan:
        page = doc[pno]
        top = y_start if pno == pno_start else 50.0
        bot = y_end if pno == pno_end else 790.0
        if bot <= top + 8:
            continue

        band = pymupdf.Rect(40, top, page.rect.width - 40, bot)
        # Collect image rects inside band
        rects: list[pymupdf.Rect] = []
        for img in page.get_images(full=True):
            xref = img[0]
            for r in page.get_image_rects(xref):
                if r.intersects(band) and r.width > 12 and r.height > 12:
                    rects.append(r)

        # Collect vector drawings inside band (excluding thin underlines and white fill text boxes)
        for dr in page.get_drawings():
            r = dr.get("rect")
            if not r or not r.intersects(band):
                continue
            if is_black_underline(dr):
                continue
            fill = dr.get("fill")
            color = dr.get("color")
            # Ignore pure white background boxes with no stroke
            if fill == (1.0, 1.0, 1.0) and color is None:
                continue
            if r.width > 8 and r.height > 8:
                rects.append(r)

        if not rects:
            continue

        union = rects[0]
        for r in rects[1:]:
            union |= r

        # Expand slightly to include short caption labels ("Biển 1", "Biển 2", etc.) near union
        expanded = pymupdf.Rect(
            max(40, union.x0 - 25),
            max(top, union.y0 - 10),
            min(page.rect.width - 40, union.x1 + 25),
            min(bot, union.y1 + 24),
        )
        d = page.get_text("dict")
        for b in d["blocks"]:
            for l in b.get("lines", []):
                txt = "".join(s["text"] for s in l["spans"]).strip()
                lb = pymupdf.Rect(l["bbox"])
                if lb.intersects(expanded) and (CAPTION_RE.match(txt) or len(txt) <= 18):
                    # Only include if not starting with Câu or option number
                    if not Q_RE.match(txt) and not OPT_RE.match(txt) and not PAGE_NUM_RE.match(txt):
                        union |= lb

        clip = pymupdf.Rect(
            max(30, union.x0 - 8),
            max(top - 2, union.y0 - 6),
            min(page.rect.width - 30, union.x1 + 8),
            min(bot, union.y1 + 6),
        )
        if clip.width < 20 or clip.height < 20:
            continue

        pix = page.get_pixmap(clip=clip, dpi=220, alpha=False)
        im = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)
        clips.append(trim_and_pad(im, pad=10))

    if not clips:
        return None

    if len(clips) == 1:
        final_im = clips[0]
    else:
        w = max(c.width for c in clips)
        h = sum(c.height for c in clips)
        final_im = Image.new("RGB", (w, h), (255, 255, 255))
        y = 0
        for c in clips:
            final_im.paste(c, ((w - c.width) // 2, y))
            y += c.height

    OUT_IMG_DIR.mkdir(parents=True, exist_ok=True)
    out_path = OUT_IMG_DIR / f"q_{qid}.png"
    if not out_path.exists():
        final_im.save(out_path, format="PNG", optimize=True)
    return f"./images/questions_600/q_{qid}.png"


def generate_explanation(q: dict[str, Any]) -> tuple[str, str]:
    ans = q["options"][q["correctIndex"]]
    if q["isCritical"]:
        tip = "Câu điểm liệt: ưu tiên an toàn tuyệt đối, nghiêm cấm hành vi gây nguy hiểm."
    elif q["chapterId"] == 5:
        tip = "Quan sát kỹ hình dáng, màu sắc và ý nghĩa nhóm biển báo (Cấm / Nguy hiểm / Hiệu lệnh / Chỉ dẫn)."
    elif q["chapterId"] == 6:
        tip = "Áp dụng thứ tự: Nhất chớm – Nhì ưu – Tam đường – Tứ hướng (bên phải trống / rẽ phải – đi thẳng – rẽ trái)."
    else:
        tip = "Đọc kỹ từ khóa trong câu hỏi và đối chiếu quy định Luật TTATGTĐB 2024."
    expl = f"Đáp án đúng là phương án {q['correctIndex'] + 1}: \"{ans}\"."
    return expl, tip


def main() -> None:
    doc = pymupdf.open(PDF_PATH)
    lines = collect_lines(doc)

    # Load existing 250 questions for explanation/tip & Hang A matching
    old_250: list[dict[str, Any]] = []
    if OLD_250_PATH.exists():
        old_250 = json.loads(OLD_250_PATH.read_text(encoding="utf-8"))
    old_by_norm = {norm_text(item["question"]): item for item in old_250}

    # Segment into raw questions
    q_blocks: list[dict[str, Any]] = []
    cur: dict[str, Any] | None = None

    for ln in lines:
        m = Q_RE.match(ln["text"])
        if m:
            qid = int(m.group(1))
            if 1 <= qid <= 600:
                if cur is not None:
                    q_blocks.append(cur)
                cur = {
                    "id": qid,
                    "title_lines": [(ln, m.group(2))],
                    "opt_lines": [],
                    "in_options": False,
                }
                continue
        if cur is None:
            continue
        om = OPT_RE.match(ln["text"])
        if om:
            cur["in_options"] = True
            cur["opt_lines"].append((int(om.group(1)), ln, om.group(2)))
        elif cur["in_options"]:
            cur["opt_lines"].append((None, ln, ln["text"]))
        else:
            cur["title_lines"].append((ln, ln["text"]))

    if cur is not None:
        q_blocks.append(cur)

    print(f"Parsed blocks: {len(q_blocks)}")

    results: list[dict[str, Any]] = []
    missing_ans = []
    matched_250 = 0

    for blk in q_blocks:
        qid = blk["id"]
        q_text = " ".join(t for _, t in blk["title_lines"] if t).strip()
        q_text = re.sub(r"\s+", " ", q_text)

        # Group options 1..4
        options: list[str] = []
        opt_underlined: list[bool] = []
        for num, ln, txt in blk["opt_lines"]:
            if num is not None:
                options.append(txt.strip())
                opt_underlined.append(ln["underlined"])
            elif options:
                options[-1] = re.sub(r"\s+", " ", f"{options[-1]} {txt}").strip()
                if ln["underlined"]:
                    opt_underlined[-1] = True

        correct_idx = next((i for i, u in enumerate(opt_underlined) if u), -1)
        if correct_idx < 0:
            missing_ans.append(qid)
            correct_idx = 0

        # Image region: from last title line y1 to first option line y0
        last_title_ln = blk["title_lines"][-1][0]
        first_opt_ln = blk["opt_lines"][0][1] if blk["opt_lines"] else last_title_ln
        img_path = extract_question_image(
            doc,
            last_title_ln["page"],
            last_title_ln["bbox"].y1 + 1,
            first_opt_ln["page"],
            first_opt_ln["bbox"].y0 - 1,
            qid,
        )

        ch_id = get_chapter_id(qid)
        is_crit = qid in CRITICAL_600_IDS

        old_match = old_by_norm.get(norm_text(q_text))
        in_hang_a = old_match is not None
        if old_match:
            matched_250 += 1
            explanation = old_match.get("explanation", "")
            tip = old_match.get("tip", "")
        else:
            explanation, tip = generate_explanation({
                "id": qid,
                "chapterId": ch_id,
                "isCritical": is_crit,
                "options": options,
                "correctIndex": correct_idx,
            })

        item: dict[str, Any] = {
            "id": qid,
            "chapterId": ch_id,
            "isCritical": is_crit,
            "inHangA": in_hang_a,
            "question": q_text,
            "options": options,
            "correctIndex": correct_idx,
            "explanation": explanation,
            "tip": tip,
        }
        if img_path:
            item["image"] = img_path
            item["imageAlt"] = f"Hình minh họa câu {qid}"
        results.append(item)

    results.sort(key=lambda x: x["id"])
    OUT_JSON.write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding="utf-8")

    print(f"Saved {len(results)} questions to {OUT_JSON}")
    print(f"Critical count: {sum(1 for r in results if r['isCritical'])}")
    print(f"Matched Hang A (250): {matched_250}")
    print(f"With image: {sum(1 for r in results if 'image' in r)}")
    print(f"Missing answer underlines: {missing_ans}")


if __name__ == "__main__":
    main()
