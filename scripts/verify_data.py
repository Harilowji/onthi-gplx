# -*- coding: utf-8 -*-
"""Bước 1.4: Strict data & visual coverage verification + generate debug/audit_images.html."""

from __future__ import annotations

import html
import json
import re
import sys
from collections import Counter
from pathlib import Path
from typing import Any

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
QUESTIONS_JSON = ROOT / "src" / "data" / "questions.json"
SIGNS_JSON = ROOT / "src" / "data" / "signs.json"
PUBLIC_DIR = ROOT / "public"
AUDIT_HTML = ROOT / "debug" / "audit_images.html"

VISUAL_PHRASES = [
    "hình dưới đây",
    "biển nào",
    "biển báo dưới đây",
    "biển này",
    "hình vẽ",
    "biển 1",
    "như hình",
    "theo hướng mũi tên",
    "thứ tự các xe",
    "vạch dưới đây",
    "vạch kẻ đường nào",
    "trong hình",
    "hiệu lệnh điều khiển của cảnh sát giao thông",
    "trường hợp này xe nào",
    "xe nào đỗ vi phạm",
    "xe nào vi phạm",
    "xe nào được quyền đi trước",
    "xe nào dừng đúng",
    "những hướng nào",
]

JUNK_TEXT_PATTERNS = [
    "TÀI LIỆU 250",
    "TRƯỜNG DẠY LÁI XE",
    "HOCLAIXEMOTO",
    "CÂU LIỆT",
    "CHƯƠNG ",
    "PHÒNG CHÁY, CHỮA CHÁY",
    "HUỐNG GIAO THÔNG",
]


def verify_questions(questions: list[dict[str, Any]]) -> tuple[list[str], list[dict[str, Any]]]:
    errors: list[str] = []

    if len(questions) != 250:
        errors.append(f"Expected 250 questions, got {len(questions)}")

    ids = [q.get("id") for q in questions]
    if ids != list(range(1, 251)):
        missing = sorted(set(range(1, 251)) - set(ids))
        dups = [k for k, v in Counter(ids).items() if v > 1]
        errors.append(f"ID mismatch: missing={missing}, dups={dups}")

    crit_count = sum(1 for q in questions if q.get("isCritical") is True)
    if crit_count != 20:
        errors.append(f"Expected exactly 20 critical questions, got {crit_count}")

    chap_counts = dict(sorted(Counter(q.get("chapterId") for q in questions).items()))
    expected_chaps = {1: 100, 2: 10, 3: 15, 4: 90, 5: 35}
    if chap_counts != expected_chaps:
        errors.append(f"Chapter counts mismatch: got {chap_counts}, expected {expected_chaps}")

    img_questions: list[dict[str, Any]] = []
    for q in questions:
        qid = q["id"]
        opts = q.get("options", [])
        ci = q.get("correctIndex", -1)
        if not (2 <= len(opts) <= 4):
            errors.append(f"Q{qid}: invalid option count {len(opts)}")
        if not (0 <= ci < len(opts)):
            errors.append(f"Q{qid}: invalid correctIndex {ci} for {len(opts)} options")

        qtext = q.get("question", "")
        if len(qtext) < 8:
            errors.append(f"Q{qid}: suspiciously short question text {qtext!r}")

        all_text = " ".join([qtext] + opts)
        for junk in JUNK_TEXT_PATTERNS:
            if junk in all_text:
                errors.append(f"Q{qid}: contains leftover header/marker junk {junk!r}")

        if not q.get("explanation") or len(q["explanation"]) < 15:
            errors.append(f"Q{qid}: missing or short explanation")
        if not q.get("tip"):
            errors.append(f"Q{qid}: missing tip")

        # Visual coverage check
        low_q = qtext.lower()
        needs_img = (q["chapterId"] in (4, 5)) or any(p in low_q for p in VISUAL_PHRASES)
        # Also explicit check for "xe nào" / "vạch kẻ" when referring to a visual case
        if not needs_img and re.search(r"\b(xe nào|vạch kẻ)\b", low_q):
            # Text-only definitions ("Vạch kẻ đường là gì?", "loại xe nào dưới đây", "nơi có vạch kẻ đường", "vạch kẻ phân làn")
            is_text_def = any(
                s in low_q
                for s in [
                    "vạch kẻ đường là gì",
                    "tại nơi có vạch kẻ đường",
                    "có vạch kẻ phân làn đường",
                    "loại xe nào",
                    "các loại xe nào",
                ]
            )
            if not is_text_def:
                needs_img = True

        img_rel = q.get("image")
        if needs_img and not img_rel:
            errors.append(f"Q{qid}: matched visual requirement but missing 'image'")

        if img_rel:
            img_questions.append(q)
            img_path = PUBLIC_DIR / img_rel.lstrip("/")
            if not img_path.exists():
                errors.append(f"Q{qid}: image file missing on disk: {img_path}")
            else:
                sz = img_path.stat().st_size
                if sz <= 2000:
                    errors.append(f"Q{qid}: image file too small ({sz} bytes): {img_path}")
                try:
                    with Image.open(img_path) as im:
                        w, h = im.size
                    if w < 100 or h < 60:
                        errors.append(f"Q{qid}: image dimensions too small ({w}x{h})")
                except Exception as exc:
                    errors.append(f"Q{qid}: unreadable image {img_path}: {exc}")

    return errors, img_questions


def verify_signs(signs: list[dict[str, Any]]) -> list[str]:
    errors: list[str] = []
    if len(signs) < 50:
        errors.append(f"Expected >= 50 signs in library, got {len(signs)}")
    groups = Counter(s.get("group") for s in signs)
    for g in ("P", "W", "R", "I", "S", "V"):
        if groups.get(g, 0) == 0:
            errors.append(f"Sign group {g!r} has 0 entries")

    codes = [s.get("code") for s in signs]
    dups = [k for k, v in Counter(codes).items() if v > 1]
    if dups:
        errors.append(f"Duplicate sign codes: {dups}")

    for s in signs:
        code = s.get("code", "?")
        img_rel = s.get("image", "")
        if not img_rel:
            errors.append(f"Sign {code}: missing image path")
            continue
        p = PUBLIC_DIR / img_rel.lstrip("/")
        if not p.exists():
            errors.append(f"Sign {code}: file missing: {p}")
            continue
        if p.suffix.lower() == ".svg":
            if p.stat().st_size < 150 or "<svg" not in p.read_text(encoding="utf-8"):
                errors.append(f"Sign {code}: invalid SVG {p}")
        else:
            if p.stat().st_size < 700:
                errors.append(f"Sign {code}: PNG too small ({p.stat().st_size} bytes): {p}")
            with Image.open(p) as im:
                if im.width < 40 or im.height < 30:
                    errors.append(f"Sign {code}: PNG dims too small {im.size}")
    return errors


def build_audit_html(img_questions: list[dict[str, Any]], signs: list[dict[str, Any]]) -> None:
    AUDIT_HTML.parent.mkdir(parents=True, exist_ok=True)
    cards = []
    for q in img_questions:
        opts_html = []
        for idx, opt in enumerate(q["options"]):
            cls = "opt correct" if idx == q["correctIndex"] else "opt"
            opts_html.append(f'<div class="{cls}"><b>{idx+1}.</b> {html.escape(opt)}</div>')
        rel_src = "../public/" + q["image"].lstrip("/")
        cards.append(
            f"""
        <div class="card">
          <div class="card-head">
            <span class="qid">Câu {q['id']}</span>
            <span class="chap">Chương {q['chapterId']}</span>
            {'<span class="crit">ĐIỂM LIỆT</span>' if q['isCritical'] else ''}
          </div>
          <div class="qtext">{html.escape(q['question'])}</div>
          <div class="img-box"><img src="{html.escape(rel_src)}" loading="lazy" alt="Q{q['id']}"/></div>
          <div class="opts">{''.join(opts_html)}</div>
          <div class="exp"><b>Giải thích:</b> {html.escape(q['explanation'])}</div>
        </div>"""
        )

    sign_cards = []
    for s in signs:
        rel_src = "../public/" + s["image"].lstrip("/")
        sign_cards.append(
            f"""
        <div class="sign-card">
          <div class="sign-img"><img src="{html.escape(rel_src)}" loading="lazy" alt="{html.escape(s['code'])}"/></div>
          <div class="sign-code">[{html.escape(s['group'])}] {html.escape(s['code'])}</div>
          <div class="sign-name">{html.escape(s['name'])}</div>
        </div>"""
        )

    doc = f"""<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8"/>
  <title>Audit Hình Ảnh 250 Câu Hạng A &amp; Biển Báo ({len(img_questions)} câu có ảnh)</title>
  <style>
    body {{ font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; background: #0b1120; color: #e2e8f0; margin: 0; padding: 24px; }}
    h1, h2 {{ color: #f5c451; margin-top: 0; }}
    .stats {{ background: #151e32; border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; padding: 14px 18px; margin-bottom: 24px; }}
    .grid {{ display: grid; grid-template-columns: repeat(auto-fill, minmax(420px, 1fr)); gap: 16px; margin-bottom: 40px; }}
    .card {{ background: #151e32; border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; padding: 14px; display: flex; flex-direction: column; gap: 10px; }}
    .card-head {{ display: flex; gap: 8px; align-items: center; font-size: 13px; }}
    .qid {{ background: #38bdf8; color: #0b1120; font-weight: 700; padding: 2px 8px; border-radius: 6px; }}
    .chap {{ background: rgba(255,255,255,0.08); padding: 2px 8px; border-radius: 6px; }}
    .crit {{ background: #ef4444; color: #fff; font-weight: 700; padding: 2px 8px; border-radius: 6px; }}
    .qtext {{ font-weight: 600; font-size: 15px; line-height: 1.4; }}
    .img-box {{ background: #ffffff; border-radius: 10px; padding: 10px; text-align: center; }}
    .img-box img {{ max-width: 100%; max-height: 280px; object-fit: contain; }}
    .opts {{ display: flex; flex-direction: column; gap: 4px; font-size: 13px; }}
    .opt {{ padding: 4px 8px; border-radius: 6px; background: rgba(255,255,255,0.04); }}
    .opt.correct {{ background: rgba(34,197,94,0.2); border: 1px solid #22c55e; color: #86efac; }}
    .exp {{ font-size: 12.5px; color: #cbd5e1; border-top: 1px solid rgba(255,255,255,0.08); padding-top: 8px; line-height: 1.4; }}
    .sign-grid {{ display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 12px; }}
    .sign-card {{ background: #151e32; border: 1px solid rgba(255,255,255,0.1); border-radius: 10px; padding: 10px; text-align: center; }}
    .sign-img {{ background: #ffffff; border-radius: 8px; padding: 8px; height: 100px; display: flex; align-items: center; justify-content: center; margin-bottom: 8px; }}
    .sign-img img {{ max-width: 100%; max-height: 92px; object-fit: contain; }}
    .sign-code {{ color: #f5c451; font-weight: 700; font-size: 12px; }}
    .sign-name {{ font-size: 12px; color: #e2e8f0; margin-top: 2px; }}
  </style>
</head>
<body>
  <h1>Audit Hình Ảnh 250 Câu Hỏi GPLX Hạng A (2025)</h1>
  <div class="stats">
    <b>Tổng số câu hỏi có hình minh họa:</b> {len(img_questions)} / 250 câu
    &nbsp;|&nbsp; <b>Tổng số biển báo trong thư viện:</b> {len(signs)} biển (6 nhóm)
  </div>
  <h2>1. Danh sách toàn bộ {len(img_questions)} câu hỏi có hình ảnh</h2>
  <div class="grid">{''.join(cards)}</div>
  <h2>2. Thư viện Biển báo QCVN 41:2024 ({len(signs)} biển)</h2>
  <div class="sign-grid">{''.join(sign_cards)}</div>
</body>
</html>"""
    AUDIT_HTML.write_text(doc, encoding="utf-8")


def main() -> int:
    questions = json.loads(QUESTIONS_JSON.read_text(encoding="utf-8"))
    signs = json.loads(SIGNS_JSON.read_text(encoding="utf-8"))

    q_errors, img_questions = verify_questions(questions)
    s_errors = verify_signs(signs)
    build_audit_html(img_questions, signs)

    print("=== VERIFICATION REPORT ===")
    print(f"Questions total : {len(questions)}")
    print(f"Critical total  : {sum(1 for q in questions if q['isCritical'])}")
    print(f"Chapters        : {dict(sorted(Counter(q['chapterId'] for q in questions).items()))}")
    print(f"Questions w/ img: {len(img_questions)}")
    print(f"Signs total     : {len(signs)} -> {dict(sorted(Counter(s['group'] for s in signs).items()))}")
    print(f"Audit HTML      : {AUDIT_HTML}")

    all_errors = q_errors + s_errors
    if all_errors:
        print(f"\nFAILED ({len(all_errors)} errors):", file=sys.stderr)
        for err in all_errors:
            print(f"  - {err}", file=sys.stderr)
        return 1

    print("\nALL DATA & VISUAL COVERAGE CHECKS PASSED 100%!")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
