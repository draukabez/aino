"""End-to-end Aino Studio 0.3 test using actual pointer gestures and server restart."""

from pathlib import Path
import json, os, subprocess, sys, tempfile
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]


def run(d, pw):
    browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM"))
    p = browser.new_page(
        locale="ru-RU", viewport={"width": 1366, "height": 820}, accept_downloads=True
    )
    p.set_default_timeout(6000)
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))

    def ready():
        expect(p.locator("#status")).to_contain_text("RGB", timeout=6000)
        p.locator("#preview").evaluate("img=>img.decode()")

    def start():
        s = subprocess.Popen(
            [sys.executable, ROOT / "layer.py", "studio", "--no-open"],
            stdout=subprocess.PIPE,
            text=True,
            env=dict(os.environ, LAYER_DRAFTS=str(d / "drafts")),
        )
        p.goto(s.stdout.readline().strip())
        return s

    def xy(x, y):
        box = p.locator("#board").bounding_box()
        return box["x"] + x * box["width"], box["y"] + y * box["height"]

    def drag(x, y, u, v):
        p.mouse.move(*xy(x, y))
        p.mouse.down()
        p.mouse.move(*xy(u, v), steps=6)
        p.mouse.up()

    def save(name):
        with p.expect_download() as dl:
            p.click("#save")
        dl.value.save_as(d / name)
        return (d / name).read_bytes()

    server = start()
    try:
        ready()
        p.click("#path")
        drag(0.3, 0.4, 0.35, 0.3)
        drag(0.55, 0.35, 0.6, 0.4)
        p.mouse.click(*xy(0.45, 0.65))
        p.click("#closePath")
        p.locator("#extra").get_by_text("Заливка", exact=True).click()
        p.click("#finishPath")
        ready()
        assert "path|Контур" in save("path.layer").decode()
        p.click("#transform")
        p.select_option("#cornerMode", "distort")
        handle = p.locator("[data-handle=c0]").bounding_box()
        p.mouse.move(handle["x"] + 4, handle["y"] + 4)
        p.mouse.down()
        p.mouse.move(*xy(0.25, 0.33), steps=4)
        p.mouse.up()
        ready()
        p.select_option("#cornerMode", "mesh")
        pin = p.locator("[data-handle=m12]").bounding_box()
        p.mouse.move(pin["x"] + 4, pin["y"] + 4)
        p.mouse.down()
        p.mouse.move(pin["x"] + 10, pin["y"] + 11, steps=4)
        p.mouse.up()
        ready()
        p.click("#liquify")
        drag(0.44, 0.4, 0.49, 0.42)
        ready()
        p.click("#move")
        p.click("#smart")
        ready()
        p.click("#copy")
        p.click("#smart")
        ready()
        p.click("#addText")
        p.select_option("[data-key=font]", "serif")
        p.fill("[data-key=text]", "Волна")
        p.press("[data-key=text]", "Tab")
        p.fill("[data-key=arc]", "8")
        p.press("[data-key=arc]", "Tab")
        p.click("#applyObject")
        expect(p.locator("#editing")).to_be_hidden()
        ready()
        p.click("#gallery")
        p.click("[data-effect=cyan]")
        p.click("#applyFilter")
        ready()
        p.click("#brush")
        p.get_by_text("Брызги", exact=True).click()
        drag(0.15, 0.55, 0.75, 0.6)
        ready()
        subprocess.run(
            [ROOT / "bin/aino", ROOT / "examples/hello.layer", d / "asset.png"],
            check=True,
        )
        p.locator("#pic").set_input_files(d / "asset.png")
        expect(p.locator("#count")).to_have_text("24")
        ready()
        expect(p.locator("#saveState")).to_have_text("Сохранено локально")
        before = save("full.layerpack")
        src = json.loads(before)["scene"]
        for token in [
            "object|",
            "knots=",
            "closed=1",
            "quad=",
            "mesh=",
            "warp=push",
            "gallery=cyan",
            "paint|",
            "scatter=170",
            "font=serif",
            "text=Волна",
            "arc=8",
        ]:
            assert token in src, token
        assert src.count("smart|") == 2 and src.count("ref=obj-") == 2
        subprocess.run(
            [
                sys.executable,
                ROOT / "layer.py",
                "render",
                d / "full.layerpack",
                d / "img.png",
                d / "img.psd",
            ],
            check=True,
        )
        server.terminate()
        server.wait()
        server = start()
        ready()
        p.click("#drafts")
        p.locator("#draftList").get_by_text("Восстановить", exact=True).first.click()
        expect(p.locator("#count")).to_have_text("24")
        ready()
        assert json.loads(before) == json.loads(save("recovered.layerpack"))
        assert not errors, errors
        print("Studio 0.3 OK")
    except Exception:
        print(errors, p.locator("#status").text_content())
        raise
    finally:
        server.terminate()
        server.wait()
        browser.close()


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as temp, sync_playwright() as pw:
        run(Path(temp), pw)
