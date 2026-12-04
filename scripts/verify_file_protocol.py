# -*- coding: utf-8 -*-
"""Verify dist/index.html directly via file:/// protocol in headless Chrome CDP."""

from __future__ import annotations

import base64
import json
import shutil
import subprocess
import time
from pathlib import Path

import requests
import websocket

ROOT = Path(__file__).resolve().parent.parent
DIST_HTML = ROOT / "dist" / "index.html"
FILE_URL = DIST_HTML.as_uri()
CHROME_EXE = Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe")
TMP_PROFILE = ROOT / "debug" / "chrome_file_profile"


class CDP:
    def __init__(self, ws_url: str) -> None:
        self.ws = websocket.create_connection(ws_url, timeout=20)
        self.seq = 0
        self.console_errors: list[str] = []
        self.page_errors: list[str] = []

    def call(self, method: str, params: dict | None = None) -> dict:
        self.seq += 1
        cid = self.seq
        self.ws.send(json.dumps({"id": cid, "method": method, "params": params or {}}))
        while True:
            msg = json.loads(self.ws.recv())
            if msg.get("id") == cid:
                if "error" in msg:
                    raise RuntimeError(f"CDP error {method}: {msg['error']}")
                return msg.get("result", {})
            elif msg.get("method") == "Runtime.exceptionThrown":
                self.page_errors.append(json.dumps(msg.get("params", {})))
            elif msg.get("method") == "Log.entryAdded":
                entry = msg.get("params", {}).get("entry", {})
                if entry.get("level") == "error":
                    self.console_errors.append(entry.get("text", ""))

    def eval(self, expr: str):
        res = self.call("Runtime.evaluate", {"expression": expr, "returnByValue": True, "awaitPromise": True})
        if "exceptionDetails" in res:
            raise RuntimeError(f"JS exception: {res['exceptionDetails']}")
        return res.get("result", {}).get("value")

    def screenshot(self, path: Path) -> None:
        res = self.call("Page.captureScreenshot", {"format": "png"})
        path.write_bytes(base64.b64decode(res["data"]))

    def close(self) -> None:
        self.ws.close()


def main() -> None:
    if TMP_PROFILE.exists():
        shutil.rmtree(TMP_PROFILE, ignore_errors=True)
    TMP_PROFILE.mkdir(parents=True, exist_ok=True)

    proc = subprocess.Popen(
        [
            str(CHROME_EXE),
            "--headless=new",
            "--disable-gpu",
            "--window-size=1440,960",
            "--remote-debugging-port=9231",
            f"--user-data-dir={TMP_PROFILE}",
            FILE_URL,
        ],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    try:
        ws_url = None
        for _ in range(30):
            try:
                targets = requests.get("http://127.0.0.1:9231/json", timeout=2).json()
                page_targets = [t for t in targets if t.get("type") == "page"]
                if page_targets:
                    ws_url = page_targets[0]["webSocketDebuggerUrl"]
                    break
            except Exception:
                time.sleep(0.3)
        assert ws_url, "Failed to attach Chrome CDP"

        cdp = CDP(ws_url)
        cdp.call("Page.enable")
        cdp.call("Runtime.enable")
        cdp.call("Log.enable")
        cdp.call("Emulation.setDeviceMetricsOverride", {"width": 1440, "height": 960, "deviceScaleFactor": 1, "mobile": False})
        time.sleep(1.2)

        def click_btn(substr: str) -> None:
            ok = cdp.eval(
                f"""(() => {{
                  const btns = [...document.querySelectorAll('button')];
                  const b = btns.find(el => el.innerText.includes({json.dumps(substr)}));
                  if (!b) return false;
                  b.click();
                  return true;
                }})()"""
            )
            assert ok, f"Button not found: {substr!r}"
            time.sleep(0.35)

        body = cdp.eval("document.body.innerText")
        assert "250 câu hỏi Ôn thi lý thuyết GPLX" in body, f"Blank or bad root on file://: {body[:200]}"
        print("[FILE:// 1/5] dist/index.html loaded directly via file:/// without blank page.")

        # 1. Học theo chủ đề
        click_btn("Học tập")
        topics_txt = cdp.eval("document.body.innerText")
        for expected in [
            "Tổng hợp câu điểm liệt",
            "Quy định chung và quy tắc GTĐB",
            "Văn hóa, đạo đức và kỹ năng PCCC",
            "Kỹ thuật lái xe",
            "Báo hiệu đường bộ",
            "Sa hình",
        ]:
            assert expected in topics_txt, f"Missing topic {expected!r}"
        cdp.screenshot(ROOT / "debug" / "file_topics.png")
        click_btn("Báo hiệu đường bộ")
        img_ok = cdp.eval("(() => { const i = document.querySelector('main img'); return i && i.complete && i.naturalWidth > 0; })()")
        assert img_ok, "Question image failed to load on file:///"
        print("[FILE:// 2/5] Học theo chủ đề (6 topics + question image) verified.")

        # 2. Biển báo giao thông
        click_btn("Biển báo")
        time.sleep(0.4)
        signs_status = cdp.eval(
            """(() => {
              const imgs = [...document.querySelectorAll('main img')];
              const broken = imgs.filter(i => !i.complete || i.naturalWidth === 0).map(i => i.getAttribute('src'));
              return {total: imgs.length, broken};
            })()"""
        )
        assert signs_status["total"] == 95 and not signs_status["broken"], f"Broken signs on file://: {signs_status}"
        cdp.screenshot(ROOT / "debug" / "file_signs.png")
        print(f"[FILE:// 3/5] Biển báo giao thông ({signs_status['total']} signs, 0 broken) verified.")

        # 3. Thi thử • Hạng A (14 sets)
        click_btn("Thi thử")
        exam_txt = cdp.eval("document.body.innerText")
        assert "Đề ngẫu nhiên" in exam_txt and "Đề số 14" in exam_txt, "Missing Đề số 14!"
        cdp.screenshot(ROOT / "debug" / "file_exam.png")
        print("[FILE:// 4/5] Thi thử • Hạng A (Đề ngẫu nhiên + Đề số 1..14) verified.")

        # 4. Tổng hợp kiến thức + font bar
        click_btn("Kiến thức")
        cs_txt = cdp.eval("document.body.innerText")
        assert "GHI NHỚ NHANH 250 CÂU MÔ TÔ" in cs_txt and "Mốc số phải nhớ" in cs_txt and "Cỡ Mặc định" in cs_txt
        cdp.eval("document.querySelector('button[aria-label=\"Phóng to cỡ chữ\"]').click()")
        time.sleep(0.25)
        cs_txt2 = cdp.eval("document.body.innerText")
        assert "Cỡ Lớn 115%" in cs_txt2, f"Font scale bar failed: {cs_txt2[-200:]}"
        cdp.screenshot(ROOT / "debug" / "file_cheatsheet.png")
        print("[FILE:// 5/5] Tổng hợp kiến thức + Font size control bar verified.")

        # Check runtime errors (ignore external Google Fonts stylesheet failure if offline; verify 0 JS page_errors!)
        assert not cdp.page_errors, f"JS runtime errors on file://: {cdp.page_errors}"
        non_font_console = [e for e in cdp.console_errors if "fonts.googleapis" not in e]
        assert not non_font_console, f"Console errors on file://: {non_font_console}"
        print(f"ALL FILE:/// VERIFICATIONS PASSED! (console_errors={len(non_font_console)}, page_errors=0)")
        cdp.close()
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=5)
        except Exception:
            proc.kill()
        shutil.rmtree(TMP_PROFILE, ignore_errors=True)


if __name__ == "__main__":
    main()
