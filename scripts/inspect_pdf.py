# -*- coding: utf-8 -*-
"""Bước 1.1: Inspect PDF layout, text styles, headers/footers, images, vector drawings, and backup HTMLs."""

from __future__ import annotations

import json
import re
import unicodedata
from collections import Counter
from pathlib import Path

import pymupdf
from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parent.parent
RAW_DIR = ROOT / "data" / "raw"
DEBUG_DIR = ROOT / "debug"
PDF_PATH = RAW_DIR / "250_cau_hang_A.pdf"


def inspect_pdf() -> None:
    DEBUG_DIR.mkdir(parents=True, exist_ok=True)
    doc = pymupdf.open(PDF_PATH)
    num_pages = len(doc)
    print(f"PDF pages: {num_pages}, Page 0: {doc[0].rect.width:.1f}x{doc[0].rect.height:.1f}")

    xref_pages: Counter[int] = Counter()
    draw_bboxes: Counter[tuple[float, float, float, float]] = Counter()
    top_lines: Counter[tuple[float, str]] = Counter()
    bottom_lines: Counter[tuple[float, str]] = Counter()
    q_headers: list[tuple[int, int, float, str]] = []
    special_lines: list[tuple[int, float, str]] = []
    label_lines: list[tuple[int, float, str]] = []
    non_watermark_img_pages: list[tuple[int, list[dict]]] = []

    for pno, page in enumerate(doc):
        h = page.rect.height
        page_imgs = []
        for info in page.get_image_info(xrefs=True):
            xref = info.get("xref")
            xref_pages[xref] += 1
            page_imgs.append({
                "xref": xref,
                "bbox": [round(v, 1) for v in info["bbox"]],
                "size": [info["width"], info["height"]],
            })
        non_watermark_img_pages.append((pno + 1, page_imgs))

        for d in page.get_drawings():
            r = tuple(round(v, 1) for v in d["rect"])
            draw_bboxes[r] += 1

        td = page.get_text("dict")
        for b in td.get("blocks", []):
            if b.get("type") != 0:
                continue
            for l in b.get("lines", []):
                bbox = l["bbox"]
                spans = l.get("spans", [])
                txt = unicodedata.normalize("NFC", "".join(s.get("text", "") for s in spans)).strip()
                if not txt:
                    continue
                if bbox[1] < 60:
                    top_lines[(round(bbox[1], 1), txt)] += 1
                if bbox[3] > h - 65:
                    bottom_lines[(round(bbox[1], 1), txt)] += 1

                low = txt.lower()
                if (
                    "chương" in low
                    or "điểm liệt" in low
                    or "liệt" in low
                    or "nghiêm trọng" in low
                    or "đáp án" in low
                    or "*" in txt
                    or "(câu" in low
                ):
                    special_lines.append((pno + 1, round(bbox[1], 1), txt))

                m = re.match(r"^Câu\s*(?:hỏi\s*)?(\d+)\s*[:.]", txt, re.IGNORECASE)
                if m:
                    q_headers.append((int(m.group(1)), pno + 1, round(bbox[1], 1), txt[:90]))

                if re.match(r"^(Biển|Hình)\s*\d", txt, re.IGNORECASE) or "biển 1" in low or "biển 2" in low:
                    if not re.match(r"^[1-4]\.", txt):
                        label_lines.append((pno + 1, round(bbox[1], 1), txt))

    repeated_xrefs = {x for x, c in xref_pages.items() if c > 2}
    print(f"Repeated image xrefs (>2 pages): {[(x, xref_pages[x]) for x in repeated_xrefs]}")
    print(f"Repeated drawing rects (>5 pages): {[(r, c) for r, c in draw_bboxes.most_common(12) if c > 5]}")

    unique_ids = sorted(set(q[0] for q in q_headers))
    missing_ids = sorted(set(range(1, 251)) - set(unique_ids))
    dup_ids = [qid for qid, c in Counter(q[0] for q in q_headers).items() if c > 1]
    print(f"Question headers: total={len(q_headers)}, unique={len(unique_ids)}, missing={missing_ids}, dups={dup_ids}")

    print("\nSpecial lines (CHƯƠNG / điểm liệt / * / đáp án):")
    for item in special_lines:
        print(f"  p.{item[0]:3d} y={item[1]:5.1f}: {item[2]}")

    print(f"\nNon-option label lines containing Biển/Hình: {len(label_lines)}")
    for item in label_lines[:20]:
        print(f"  p.{item[0]:3d} y={item[1]:5.1f}: {item[2]}")

    # Inspect pages that have images OTHER than repeated_xrefs
    real_img_count = 0
    pages_with_real_imgs = []
    for pno, imgs in non_watermark_img_pages:
        real = [im for im in imgs if im["xref"] not in repeated_xrefs]
        if real:
            real_img_count += len(real)
            pages_with_real_imgs.append((pno, real))
    print(f"\nReal images (excluding repeated watermarks): {real_img_count} images across {len(pages_with_real_imgs)} pages")
    for pno, real in pages_with_real_imgs[:10]:
        print(f"  p.{pno}: {real}")

    # Inspect drawings that are NOT repeated header/footer lines
    repeated_draw_rects = {r for r, c in draw_bboxes.items() if c > 5}
    non_rep_draw_pages = []
    for pno, page in enumerate(doc):
        non_rep = []
        for d in page.get_drawings():
            r = tuple(round(v, 1) for v in d["rect"])
            if r not in repeated_draw_rects:
                non_rep.append(r)
        if non_rep:
            non_rep_draw_pages.append((pno + 1, len(non_rep), non_rep[:3]))
    print(f"\nPages with non-repeated vector drawings: {len(non_rep_draw_pages)}")
    for item in non_rep_draw_pages[:15]:
        print(f"  p.{item[0]}: cnt={item[1]} sample={item[2]}")

    # Write full JSON inspection summary
    summary = {
        "num_pages": num_pages,
        "repeated_xrefs": {str(x): xref_pages[x] for x in repeated_xrefs},
        "repeated_draw_rects": [list(r) for r in repeated_draw_rects],
        "question_headers_count": len(q_headers),
        "missing_ids": missing_ids,
        "dup_ids": dup_ids,
        "special_lines": special_lines,
        "real_image_count": real_img_count,
        "pages_with_real_imgs_count": len(pages_with_real_imgs),
        "non_rep_draw_pages": non_rep_draw_pages,
    }
    (DEBUG_DIR / "pdf_structure.json").write_text(
        json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(f"\nSaved structure summary to {DEBUG_DIR / 'pdf_structure.json'}")


if __name__ == "__main__":
    inspect_pdf()
