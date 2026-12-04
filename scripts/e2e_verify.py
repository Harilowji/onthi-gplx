# -*- coding: utf-8 -*-
"""Phase 5: Real HTTP + Headless Chrome CDP End-to-End Verification."""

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
BASE_URL = "http://127.0.0.1:5173"
CHROME_EXE = Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe")
TMP_PROFILE = ROOT / "debug" / "chrome_e2e_profile"

QUESTIONS = json.loads((ROOT / "src" / "data" / "questions.json").read_text(encoding="utf-8"))
SIGNS = json.loads((ROOT / "src" / "data" / "signs.json").read_text(encoding="utf-8"))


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


def check_all_http_assets() -> None:
    r = requests.get(BASE_URL, timeout=10)
    assert r.status_code == 200, f"Root returned {r.status_code}"

    q_imgs = [q["image"] for q in QUESTIONS if q.get("image")]
    for rel in q_imgs:
        resp = requests.get(BASE_URL + rel, timeout=10)
        assert resp.status_code == 200 and len(resp.content) > 2000, f"Bad question img {rel}"

    for s in SIGNS:
        rel = s["image"]
        resp = requests.get(BASE_URL + rel, timeout=10)
        assert resp.status_code == 200 and len(resp.content) > 150, f"Bad sign img {rel}"

    print(f"[HTTP CHECK] Root 200 OK; {len(q_imgs)} question PNGs 200 OK; {len(SIGNS)} sign assets 200 OK.")


def run_browser_e2e() -> None:
    if TMP_PROFILE.exists():
        shutil.rmtree(TMP_PROFILE, ignore_errors=True)
    TMP_PROFILE.mkdir(parents=True, exist_ok=True)

    proc = subprocess.Popen(
        [
            str(CHROME_EXE),
            "--headless=new",
            "--disable-gpu",
            "--window-size=1440,960",
            "--remote-debugging-port=9229",
            f"--user-data-dir={TMP_PROFILE}",
            BASE_URL,
        ],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    try:
        # Wait for CDP endpoint
        ws_url = None
        for _ in range(30):
            try:
                targets = requests.get("http://127.0.0.1:9229/json", timeout=2).json()
                page_targets = [t for t in targets if t.get("type") == "page"]
                if page_targets:
                    ws_url = page_targets[0]["webSocketDebuggerUrl"]
                    break
            except Exception:
                time.sleep(0.3)
        assert ws_url, "Failed to attach to headless Chrome CDP"

        cdp = CDP(ws_url)
        cdp.call("Page.enable")
        cdp.call("Runtime.enable")
        cdp.call("Log.enable")
        cdp.call("Emulation.setDeviceMetricsOverride", {"width": 1440, "height": 960, "deviceScaleFactor": 1, "mobile": False})
        time.sleep(1.0)

        # Clear any prior localStorage
        cdp.eval("localStorage.clear()")
        cdp.call("Page.reload", {"ignoreCache": True})
        time.sleep(1.0)

        # 1. Verify Dashboard
        dash_text = cdp.eval("document.body.innerText")
        assert "250 câu hỏi Ôn thi lý thuyết GPLX" in dash_text
        assert "HẠNG A" in dash_text
        cdp.screenshot(ROOT / "debug" / "shot_dashboard.png")
        print("[E2E 1/7] Dashboard loaded cleanly.")

        # Helper to click button containing text
        def click_button(substr: str) -> None:
            ok = cdp.eval(
                f"""(() => {{
                  const btns = [...document.querySelectorAll('button')];
                  const b = btns.find(el => el.innerText.includes({json.dumps(substr)}));
                  if (!b) return false;
                  b.click();
                  return true;
                }})()"""
            )
            assert ok, f"Could not find button with text {substr!r}"
            time.sleep(0.35)

        # 2. Study Mode -> Check 10 Ch4 (Biển báo) & 10 Ch5 (Sa hình) images + Lightbox
        click_button("Học tập")
        click_button("Ch.4: Biển báo đường bộ")
        ch4_checked = []
        for step in range(12):
            info = cdp.eval(
                """(() => {
                  const img = document.querySelector('main img');
                  const h2 = document.querySelector('main h2')?.innerText || '';
                  return img ? {src: img.getAttribute('src'), complete: img.complete, nw: img.naturalWidth, nh: img.naturalHeight, q: h2.slice(0,40)} : null;
                })()"""
            )
            assert info and info["complete"] and info["nw"] > 0, f"Ch4 image broken at step {step}: {info}"
            ch4_checked.append(info["src"])
            if step == 0:
                cdp.screenshot(ROOT / "debug" / "shot_study_ch4.png")
                # Click image to open Lightbox
                cdp.eval("document.querySelector('main img').closest('button').click()")
                time.sleep(0.35)
                lb_open = cdp.eval("!!document.querySelector('[role=\"dialog\"]')")
                assert lb_open, "Lightbox did not open!"
                cdp.screenshot(ROOT / "debug" / "shot_lightbox.png")
                # Close Lightbox via button
                click_button("Đóng (Esc / Z)")
            click_button("Câu tiếp")
        print(f"[E2E 2/7] Checked {len(ch4_checked)} Ch.4 sign images (all naturalWidth > 0) + Lightbox zoom.")

        # Check 10 Ch.5 (Sa hình) images
        click_button("Ch.5: Giải thế sa hình")
        ch5_checked = []
        for step in range(11):
            info = cdp.eval(
                """(() => {
                  const img = document.querySelector('main img');
                  return img ? {src: img.getAttribute('src'), complete: img.complete, nw: img.naturalWidth} : null;
                })()"""
            )
            assert info and info["complete"] and info["nw"] > 0, f"Ch5 image broken at step {step}: {info}"
            ch5_checked.append(info["src"])
            if step < 10:
                click_button("Câu tiếp")
        print(f"[E2E 3/7] Checked {len(ch5_checked)} Ch.5 sa hình images (all naturalWidth > 0).")

        # 3. Test Đang sai badge + F5 persistence
        click_button("Ch.1: Quy tắc giao thông")
        # Q1 correctIndex is 1 (option 2), click option 1 (index 0 -> WRONG!)
        cdp.eval(
            """(() => {
              const optBtns = [...document.querySelectorAll('main button')].filter(b => b.innerText.includes('Phần mặt đường và lề đường'));
              optBtns[0].click();
            })()"""
        )
        time.sleep(0.25)
        click_button("Trang chủ")
        badge_val = cdp.eval("document.querySelector('[data-testid=\"current-wrong-badge\"]')?.innerText")
        assert badge_val == "1", f"Expected Đang sai badge = '1', got {badge_val!r}"

        # Reload page (F5) and confirm persistence
        cdp.call("Page.reload", {"ignoreCache": True})
        time.sleep(0.9)
        badge_after_f5 = cdp.eval("document.querySelector('[data-testid=\"current-wrong-badge\"]')?.innerText")
        assert badge_after_f5 == "1", f"Expected Đang sai badge = '1' after F5, got {badge_after_f5!r}"

        # Go into Đang sai and answer Q1 correctly -> badge disappears
        click_button("Đang sai")
        cdp.eval(
            """(() => {
              const optBtns = [...document.querySelectorAll('main button')].filter(b => b.innerText.includes('Phần đường xe chạy'));
              optBtns[0].click();
            })()"""
        )
        time.sleep(0.25)
        click_button("Trang chủ")
        badge_cleared = cdp.eval("document.querySelector('[data-testid=\"current-wrong-badge\"]')")
        assert badge_cleared is None, "Expected Đang sai badge to disappear after answering right!"
        print("[E2E 4/7] Verified Đang sai live badge & F5 persistence.")

        # 4. Traffic Signs Library: verify ALL 95 sign images load cleanly (scroll to trigger lazy images)
        click_button("Biển báo")
        time.sleep(0.4)
        cdp.eval("window.scrollTo(0, document.body.scrollHeight)")
        time.sleep(0.5)
        cdp.eval("window.scrollTo(0, 0)")
        time.sleep(0.4)
        signs_status = cdp.eval(
            """(() => {
              const imgs = [...document.querySelectorAll('main img')];
              const broken = imgs.filter(i => !i.complete || i.naturalWidth === 0).map(i => i.getAttribute('src'));
              return {total: imgs.length, broken};
            })()"""
        )
        assert signs_status["total"] == len(SIGNS) and not signs_status["broken"], f"Signs broken: {signs_status}"
        cdp.screenshot(ROOT / "debug" / "shot_signs.png")
        print(f"[E2E 5/7] Verified all {signs_status['total']} traffic signs rendered (0 broken).")

        # 5. Mock Exam: Answer 24 RIGHT and 1 CRITICAL WRONG -> must say KHÔNG ĐẠT (SAI CÂU ĐIỂM LIỆT)
        click_button("Trang chủ")
        click_button("Thi thử")
        click_button("Đề số 1")
        time.sleep(0.35)
        # Iterate through all 25 questions in Đề số 1 using Question Grid buttons & questions.json map
        q_map = {q["id"]: q for q in QUESTIONS}
        # Read the active question IDs from the Question Grid or solve each of the 25 questions sequentially
        failed_one_crit = False
        for idx in range(25):
            q_num_text = cdp.eval(
                "([...document.querySelectorAll('main span')].find(s => /^Câu\\s+\\d+/.test(s.innerText))?.innerText) || ''"
            )
            import re
            m = re.search(r"Câu\s+(\d+)", q_num_text)
            assert m, f"Could not parse Câu ID from {q_num_text!r}"
            qid = int(m.group(1))
            qobj = q_map[qid]
            if qobj["isCritical"] and not failed_one_crit:
                # Choose wrong option!
                pick_idx = (qobj["correctIndex"] + 1) % len(qobj["options"])
                failed_one_crit = True
            else:
                pick_idx = qobj["correctIndex"]
            pick_text = qobj["options"][pick_idx]
            picked = cdp.eval(
                f"""(() => {{
                  const btns = [...document.querySelectorAll('main button')];
                  const b = btns.find(el => el.innerText.includes({json.dumps(pick_text)}));
                  if (!b) return false;
                  b.click();
                  return true;
                }})()"""
            )
            assert picked, f"Failed to click option on Q{qid}"
            if idx < 24:
                click_button("Câu tiếp")
        click_button("Nộp bài")
        click_button("Nộp bài ngay")
        time.sleep(0.4)
        verdict = cdp.eval("document.querySelector('[data-testid=\"exam-verdict\"]')?.innerText || ''")
        assert "KHÔNG ĐẠT" in verdict and "LIỆT" in verdict, f"Expected KHÔNG ĐẠT (SAI CÂU ĐIỂM LIỆT), got {verdict!r}"
        cdp.screenshot(ROOT / "debug" / "shot_exam_result.png")
        print(f"[E2E 6/7] Verified Mock Exam critical-failure rule: {verdict!r} (24/25 right, 1 critical wrong).")

        # 6. Practical Sa hình + CheatSheet + Analytics check
        click_button("Trang chủ")
        click_button("Sa hình")
        time.sleep(0.3)
        svg_ok = cdp.eval("document.querySelectorAll('main svg').length > 0")
        assert svg_ok, "Practical Sa hình SVG missing!"
        cdp.screenshot(ROOT / "debug" / "shot_practical.png")

        click_button("Kiến thức")
        time.sleep(0.3)
        click_button("Thống kê")
        time.sleep(0.4)
        assert not cdp.console_errors and not cdp.page_errors, f"Errors detected: {cdp.console_errors} {cdp.page_errors}"
        print("[E2E 7/7] Verified Sa hình, Tổng hợp kiến thức, Thống kê (0 console/page errors).")

        # Clear test data from localStorage so app starts clean for the user
        cdp.eval("localStorage.clear()")
        cdp.close()
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=5)
        except Exception:
            proc.kill()
        shutil.rmtree(TMP_PROFILE, ignore_errors=True)


if __name__ == "__main__":
    check_all_http_assets()
    run_browser_e2e()
    print("\nALL PHASE 5 E2E VERIFICATIONS PASSED 100%!")
