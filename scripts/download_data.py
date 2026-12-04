# -*- coding: utf-8 -*-
"""Phase 0: Download official 250-question Grade A PDF and official CSGT 600-question reference PDF."""

from __future__ import annotations

import json
import sys
from pathlib import Path
from typing import Any

import requests
import urllib3

urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)

ROOT = Path(__file__).resolve().parent.parent
RAW_DIR = ROOT / "data" / "raw"

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/131.0.0.0 Safari/537.36"
    ),
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,application/pdf,*/*;q=0.8",
    "Accept-Language": "vi-VN,vi;q=0.9,en-US;q=0.8,en;q=0.7",
}

PRIMARY_PDF_URL = "https://hoclaixemoto.com/phan-mem/250-cau-hoi-thi-ly-thuyet-lai-xe-moto-tt.pdf"
CSGT_600_PDF_URL = (
    "https://csgtmedia.bocongan.gov.vn/upload/services/"
    "725823572_600%20c%C3%A2u%20h%E1%BB%8Fi%20d%C3%B9ng%20cho%20s%C3%A1t%20h%E1%BA%A1ch%20GPLX%20c%C6%A1%20gi%E1%BB%9Bi%20%C4%91%C6%B0%E1%BB%9Dng%20b%E1%BB%99.pdf"
)

BACKUP_SOURCES = [
    ("daotaolaixehd", "https://daotaolaixehd.com.vn/bo-de-250-cau-ly-thuyet-thi-lai-xe-may", "ref_daotaolaixehd.html"),
    ("thibanglaixemay", "https://thibanglaixemay.vn/250-cau-hoi-thi-bang-lai-xe/", "ref_thibanglaixemay.html"),
    ("csgt_bocongan", "https://csgt.bocongan.gov.vn/index.php/van-ban/bo-600-cau-hoi-dung-cho-sat-hach-lai-xe-co-gioi-duong-bo", "ref_csgt.html"),
    ("hoangthinh", "https://daylaixehoangthinh.com/250-cau-hoi-thi-bang-lai-xe-may-a1-a/", "ref_hoangthinh.html"),
]


def download_file(url: str, dest: Path, verify_ssl: bool = True, timeout: int = 60) -> dict[str, Any]:
    dest.parent.mkdir(parents=True, exist_ok=True)
    session = requests.Session()
    session.headers.update(HEADERS)
    resp = session.get(url, timeout=timeout, stream=True, allow_redirects=True, verify=verify_ssl)
    status = resp.status_code
    if status != 200:
        return {"ok": False, "url": url, "status": status, "error": f"HTTP {status}"}

    tmp_path = dest.with_suffix(dest.suffix + ".part")
    total_bytes = 0
    with tmp_path.open("wb") as f:
        for chunk in resp.iter_content(chunk_size=65536):
            if chunk:
                f.write(chunk)
                total_bytes += len(chunk)

    tmp_path.replace(dest)
    return {
        "ok": True,
        "url": resp.url,
        "status": status,
        "bytes": total_bytes,
        "path": str(dest),
        "content_type": resp.headers.get("Content-Type", ""),
    }


def fetch_pdf_verified(url: str, dest: Path, min_bytes: int = 1_000_000) -> dict[str, Any]:
    if dest.exists() and dest.stat().st_size > min_bytes and dest.read_bytes()[:4] == b"%PDF":
        return {
            "ok": True,
            "url": url,
            "status": 200,
            "bytes": dest.stat().st_size,
            "path": str(dest),
            "cached": True,
            "is_pdf_magic": True,
            "size_gt_min": True,
        }
    try:
        res = download_file(url, dest, verify_ssl=True, timeout=90)
    except requests.exceptions.SSLError:
        res = download_file(url, dest, verify_ssl=False, timeout=90)
    except Exception as exc:
        res = {"ok": False, "url": url, "error": str(exc)}

    if res.get("ok"):
        head = dest.read_bytes()[:8]
        size = dest.stat().st_size
        is_pdf = head.startswith(b"%PDF")
        size_ok = size > min_bytes
        res["is_pdf_magic"] = is_pdf
        res["size_gt_min"] = size_ok
        if not (is_pdf and size_ok):
            res["ok"] = False
            res["error"] = f"Validation failed: is_pdf={is_pdf}, size={size}"
    return res


def main() -> int:
    RAW_DIR.mkdir(parents=True, exist_ok=True)
    manifest: dict[str, Any] = {"primary_pdf": None, "csgt_600_pdf": None, "backups": {}}

    pdf_path = RAW_DIR / "250_cau_hang_A.pdf"
    print(f"[1/3] Verifying/Downloading primary PDF -> {pdf_path}")
    manifest["primary_pdf"] = fetch_pdf_verified(PRIMARY_PDF_URL, pdf_path)
    print(f"  Primary PDF: {manifest['primary_pdf']}")

    csgt_path = RAW_DIR / "600_cau_csgt.pdf"
    print(f"[2/3] Verifying/Downloading official CSGT 600-question PDF -> {csgt_path}")
    manifest["csgt_600_pdf"] = fetch_pdf_verified(CSGT_600_PDF_URL, csgt_path)
    print(f"  CSGT 600 PDF: {manifest['csgt_600_pdf']}")

    print("[3/3] Verifying/Downloading backup & cross-check sources...")
    for name, url, fname in BACKUP_SOURCES:
        out_path = RAW_DIR / fname
        if out_path.exists() and out_path.stat().st_size > 1000:
            r = {"ok": True, "url": url, "bytes": out_path.stat().st_size, "cached": True}
        else:
            try:
                r = download_file(url, out_path, verify_ssl=True, timeout=30)
            except requests.exceptions.SSLError:
                try:
                    r = download_file(url, out_path, verify_ssl=False, timeout=30)
                except Exception as exc2:
                    r = {"ok": False, "url": url, "error": str(exc2)}
            except Exception as exc:
                r = {"ok": False, "url": url, "error": str(exc)}
        print(f"  [{name}] ok={r.get('ok')} bytes={r.get('bytes', 0)}")
        manifest["backups"][name] = r

    manifest_path = RAW_DIR / "download_manifest.json"
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")

    if not manifest["primary_pdf"].get("ok") or not manifest["csgt_600_pdf"].get("ok"):
        print("ERROR: Required PDF missing or invalid!", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
