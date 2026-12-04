# -*- coding: utf-8 -*-
"""Bước 1.2: Extract 250 Grade A questions + crisp watermark-free spatial-rendered images."""

from __future__ import annotations

import json
import re
import unicodedata
from pathlib import Path
from typing import Any

import pymupdf
from PIL import Image, ImageChops

ROOT = Path(__file__).resolve().parent.parent
RAW_DIR = ROOT / "data" / "raw"
PDF_250 = RAW_DIR / "250_cau_hang_A.pdf"
PDF_600 = RAW_DIR / "600_cau_csgt.pdf"
OUT_IMG_DIR = ROOT / "public" / "images" / "questions"
OUT_RAW_JSON = RAW_DIR / "extracted_raw.json"
OUT_FINAL_JSON = ROOT / "src" / "data" / "questions.json"

WATERMARK_XREF = 110
RENDER_DPI = 240
TRIM_THRESHOLD = 14
PADDING_PX = 14


def norm_text(s: str) -> str:
    s = unicodedata.normalize("NFC", s)
    s = re.sub(r"\s+", " ", s).strip()
    return s


def trim_and_pad_image(pil_img: Image.Image, pad: int = PADDING_PX) -> Image.Image:
    rgb = pil_img.convert("RGB")
    bg = Image.new("RGB", rgb.size, (255, 255, 255))
    diff = ImageChops.difference(rgb, bg)
    # Threshold out near-white compression artifacts
    gray = diff.convert("L").point(lambda p: 255 if p > TRIM_THRESHOLD else 0)
    bbox = gray.getbbox()
    if bbox:
        cropped = rgb.crop(bbox)
    else:
        cropped = rgb
    out = Image.new("RGB", (cropped.width + 2 * pad, cropped.height + 2 * pad), (255, 255, 255))
    out.paste(cropped, (pad, pad))
    return out


def chapter_for_id(qid: int) -> int:
    if qid <= 100:
        return 1
    if qid <= 110:
        return 2
    if qid <= 125:
        return 3
    if qid <= 215:
        return 4
    return 5


def is_header_or_footer_line(txt: str, bbox: tuple[float, float, float, float]) -> bool:
    if not txt:
        return True
    if "TÀI LIỆU 250 CÂU" in txt or "TRƯỜNG DẠY LÁI XE" in txt:
        return True
    if bbox[1] < 48:
        return True
    if bbox[3] > 775 and (txt.isdigit() or "HOCLAIXEMOTO" in txt):
        return True
    if txt.startswith("CHƯƠNG "):
        return True
    if re.match(r"^(HUỐNG GIAO THÔNG|THÔNG ĐƯỜNG BỘ|CỨU HỘ, CỨU NẠN|PHÒNG CHÁY, CHỮA CHÁY VÀ CỨU HỘ, CỨU NẠN)$", txt):
        return True
    return False


def span_is_red_bold(span: dict[str, Any]) -> bool:
    color = span.get("color", 0)
    flags = span.get("flags", 0)
    return color in (0xEE0000, 0xFF0000) and bool(flags & 16)


def parse_250_pdf() -> list[dict[str, Any]]:
    doc = pymupdf.open(PDF_250)

    # First, collect real image rects BEFORE deleting watermark so xrefs match cleanly
    real_imgs_by_page: dict[int, list[tuple[float, float, float, float]]] = {}
    for pno in range(2, len(doc)):
        page = doc[pno]
        imgs = []
        for info in page.get_image_info(xrefs=True):
            if info.get("xref") == WATERMARK_XREF:
                continue
            if info.get("width", 0) <= 5 or info.get("height", 0) <= 5:
                continue
            imgs.append(tuple(info["bbox"]))
        real_imgs_by_page[pno] = imgs

    # Strip the centered page watermark from all pages before rendering any pixmaps
    for pno in range(2, len(doc)):
        try:
            doc[pno].delete_image(WATERMARK_XREF)
        except Exception:
            pass

    # Build ordered stream of text lines + real images
    events: list[tuple] = []
    for pno in range(2, len(doc)):
        page = doc[pno]
        td = page.get_text("dict")
        for b in td.get("blocks", []):
            if b.get("type") != 0:
                continue
            for l in b.get("lines", []):
                spans = l.get("spans", [])
                raw_txt = "".join(s.get("text", "") for s in spans)
                txt = norm_text(raw_txt)
                bbox = tuple(l["bbox"])
                if is_header_or_footer_line(txt, bbox):
                    continue
                events.append(("line", pno, bbox, txt, spans))
        for r in real_imgs_by_page.get(pno, []):
            events.append(("img", pno, r, None, None))

    # Sort by page then top Y (for lines at nearly same Y, sort by X so "1" "2" stay ordered)
    events.sort(key=lambda e: (e[1], round(e[2][1], 1), e[2][0]))

    parsed: list[dict[str, Any]] = []
    cur: dict[str, Any] | None = None

    for ev in events:
        kind, pno, bbox, txt, spans = ev
        if kind == "line":
            m = re.match(r"^Câu\s*(?:hỏi\s*)?(\d+)\s*[:.]\s*(.*)$", txt, re.IGNORECASE)
            if m:
                if cur:
                    parsed.append(cur)
                raw_id = int(m.group(1))
                # Fix PDF typo on p.58 where Q156 was numbered "Câu hỏi 155:"
                if raw_id == 155 and parsed and parsed[-1]["id"] == 155:
                    qid = 156
                else:
                    qid = raw_id

                rest = m.group(2).strip()
                is_crit = bool(re.search(r"\bCÂU\s*LIỆT\b|\bLIỆT\b", rest))
                rest = re.sub(r"\s*\bCÂU\s*LIỆT\b\s*|\s*\bLIỆT\b\s*$", "", rest).strip()
                # Also strip trailing red "CÂU" when "CÂU\nLIỆT" wrapped onto next line (e.g. Q50)
                if re.search(r"\?\s*CÂU$", rest):
                    rest = re.sub(r"\s*CÂU$", "", rest).strip()
                    is_crit = True

                cur = {
                    "id": qid,
                    "start_pno": pno,
                    "start_y": bbox[1],
                    "prompt_lines": [rest] if rest else [],
                    "prompt_bottom_y": bbox[3],
                    "options": [],
                    "opt_red_flags": [],
                    "first_opt_pno": None,
                    "first_opt_y": None,
                    "imgs": [],  # list of (pno, bbox)
                    "between_img_opt_lines": [],  # list of (pno, bbox, txt)
                    "isCritical": is_crit,
                }
            elif cur is not None:
                if re.search(r"\bCÂU\s*LIỆT\b|\bLIỆT\b", txt):
                    cur["isCritical"] = True
                    txt_clean = re.sub(r"\s*\bCÂU\s*LIỆT\b\s*|\s*\bLIỆT\b\s*$", "", txt).strip()
                else:
                    txt_clean = txt

                om = re.match(r"^([1-4])\.\s+(.+)$", txt_clean)
                if om:
                    if cur["first_opt_pno"] is None:
                        cur["first_opt_pno"] = pno
                        cur["first_opt_y"] = bbox[1]
                    # Check red bold in option BODY (ignore leading "N." span so Q72/Q95 quirks don't misfire)
                    body_red = any(
                        span_is_red_bold(s)
                        for s in spans
                        if s.get("text", "").strip() and not re.match(r"^[1-4]\.$", s.get("text", "").strip())
                    )
                    cur["options"].append(om.group(2).strip())
                    cur["opt_red_flags"].append(body_red)
                elif cur["options"]:
                    if txt_clean:
                        cur["options"][-1] = norm_text(cur["options"][-1] + " " + txt_clean)
                        body_red = any(span_is_red_bold(s) for s in spans if s.get("text", "").strip())
                        if body_red:
                            cur["opt_red_flags"][-1] = True
                elif cur["imgs"]:
                    # Text appearing AFTER an image and BEFORE option 1 (e.g., "1", "2" labels on Q153)
                    if txt_clean:
                        cur["between_img_opt_lines"].append((pno, bbox, txt_clean))
                else:
                    if txt_clean:
                        cur["prompt_lines"].append(txt_clean)
                        if pno == cur["start_pno"]:
                            cur["prompt_bottom_y"] = max(cur["prompt_bottom_y"], bbox[3])
        else:
            # Image event
            if cur is not None:
                cur["imgs"].append((pno, bbox))

    if cur:
        parsed.append(cur)

    # Render images for all questions that have images
    OUT_IMG_DIR.mkdir(parents=True, exist_ok=True)
    rendered_count = 0

    for q in parsed:
        qid = q["id"]
        q["question"] = norm_text(" ".join(q["prompt_lines"]))
        red_indices = [i for i, flag in enumerate(q["opt_red_flags"]) if flag]
        if len(red_indices) != 1:
            raise RuntimeError(f"Q{qid} has unexpected red option indices: {red_indices} / {q['options']}")
        q["correctIndex"] = red_indices[0]
        q["chapterId"] = chapter_for_id(qid)

        if q["imgs"]:
            # Group by page (in case multi-page) - here all real images of a Q are on same page
            img_pages = sorted(set(p for p, _ in q["imgs"]))
            if len(img_pages) != 1:
                raise RuntimeError(f"Q{qid} has images spanning pages {img_pages}")
            ipno = img_pages[0]
            page = doc[ipno]

            x0 = min(b[0] for _, b in q["imgs"])
            y0 = min(b[1] for _, b in q["imgs"])
            x1 = max(b[2] for _, b in q["imgs"])
            y1 = max(b[3] for _, b in q["imgs"])

            # Include short caption labels like "1", "2" / "Biển 1" positioned below images & above Option 1
            for lpno, lbbox, ltxt in q["between_img_opt_lines"]:
                if lpno == ipno and len(ltxt) <= 24:
                    x0 = min(x0, lbbox[0])
                    y0 = min(y0, lbbox[1])
                    x1 = max(x1, lbbox[2])
                    y1 = max(y1, lbbox[3])

            # Clamp carefully so we never capture prompt text above or Option 1 text below
            top_bound = 52.0
            if ipno == q["start_pno"]:
                top_bound = max(top_bound, q["prompt_bottom_y"] + 0.4)
            bot_bound = 765.0
            if q["first_opt_pno"] == ipno and q["first_opt_y"] is not None:
                bot_bound = min(bot_bound, q["first_opt_y"] - 0.4)

            clip_rect = pymupdf.Rect(
                max(20.0, x0 - 4.0),
                max(top_bound, y0 - 3.0),
                min(page.rect.width - 20.0, x1 + 4.0),
                min(bot_bound, y1 + 3.0),
            )
            pix = page.get_pixmap(clip=clip_rect, dpi=RENDER_DPI, alpha=False)
            pil_img = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)
            clean_img = trim_and_pad_image(pil_img, pad=PADDING_PX)
            img_file = OUT_IMG_DIR / f"q_{qid}.png"
            clean_img.save(img_file, format="PNG", optimize=True)
            q["image"] = f"/images/questions/q_{qid}.png"
            rendered_count += 1

    print(f"Parsed {len(parsed)} questions from 250 PDF, rendered {rendered_count} images.")
    return parsed


def extract_q229_from_csgt() -> dict[str, Any]:
    """Extract missing Question 229 (corresponds to Q517 in official CSGT 600-question PDF)."""
    csgt = pymupdf.open(PDF_600)
    page = csgt[145]  # Page 146 contains Câu 517
    txt = norm_text(page.get_text("text"))
    if "Câu 517" not in txt or "Xe nào được quyền đi trước" not in txt:
        raise RuntimeError("Unexpected layout on CSGT p.146 for Q517")

    imgs = [im for im in page.get_image_info(xrefs=True) if im.get("xref") == 514]
    if not imgs:
        # fallback: pick lower image on page 146
        all_imgs = sorted(page.get_image_info(xrefs=True), key=lambda im: im["bbox"][1])
        imgs = [all_imgs[-1]]

    rect = pymupdf.Rect(imgs[0]["bbox"])
    pix = page.get_pixmap(clip=rect, dpi=RENDER_DPI, alpha=False)
    pil_img = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)
    clean_img = trim_and_pad_image(pil_img, pad=PADDING_PX)
    img_file = OUT_IMG_DIR / "q_229.png"
    clean_img.save(img_file, format="PNG", optimize=True)

    return {
        "id": 229,
        "chapterId": 5,
        "isCritical": False,
        "question": "Xe nào được quyền đi trước trong trường hợp này?",
        "image": "/images/questions/q_229.png",
        "options": ["Xe con.", "Xe mô tô."],
        "correctIndex": 1,  # 2. Xe mô tô.
    }


def main() -> int:
    parsed = parse_250_pdf()
    existing_ids = {q["id"] for q in parsed}
    if 229 not in existing_ids:
        print("Supplementing missing Q229 from official CSGT 600-question PDF (Câu 517)...")
        parsed.append(extract_q229_from_csgt())

    parsed.sort(key=lambda q: q["id"])
    clean_records = []
    for q in parsed:
        rec: dict[str, Any] = {
            "id": q["id"],
            "chapterId": q["chapterId"],
            "isCritical": bool(q["isCritical"]),
            "question": q["question"],
        }
        if q.get("image"):
            rec["image"] = q["image"]
        rec["options"] = q["options"]
        rec["correctIndex"] = q["correctIndex"]
        clean_records.append(rec)

    OUT_RAW_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUT_RAW_JSON.write_text(json.dumps(clean_records, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Saved raw extracted 250 records -> {OUT_RAW_JSON} (count={len(clean_records)})")

    # Apply rich explanations & tips if module exists
    try:
        from explanations_builder import enrich_questions  # type: ignore

        enriched = enrich_questions(clean_records)
        OUT_FINAL_JSON.parent.mkdir(parents=True, exist_ok=True)
        OUT_FINAL_JSON.write_text(json.dumps(enriched, ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"Saved enriched final questions -> {OUT_FINAL_JSON}")
    except ImportError:
        print("Note: explanations_builder not yet created; only extracted_raw.json written.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
