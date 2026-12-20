"""Test Studio 0.2 with mouse input, real file dialogs and locally downloaded exports."""

import os, subprocess, sys, tempfile, json, zipfile
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]


def exercise(d, url):
    subprocess.run(
        [ROOT / "bin/aino", ROOT / "examples/hello.layer", d / "photo.png"], check=True
    )
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM"))
        p = browser.new_page(
            locale="ru-RU",
            viewport={"width": 1366, "height": 820},
            accept_downloads=True,
        )
        errors = []
        p.on("pageerror", lambda e: errors.append(e))
        p.set_default_timeout(12000)

        def ready():
            expect(p.locator("#status")).to_contain_text("RGB", timeout=12000)
            p.locator("#preview").evaluate("img=>img.decode()")

        def download(button, file):
            with p.expect_download() as downloaded:
                p.click("#" + button)
            downloaded.value.save_as(d / file)
            return d / file

        def pos(u, v):
            box = p.locator("#board").bounding_box()
            return box["x"] + box["width"] * u, box["y"] + box["height"] * v

        def drag(a, b):
            p.mouse.move(*pos(*a))
            p.mouse.down()
            p.mouse.move(*pos(*b), steps=8)
            p.mouse.up()

        p.goto(url)
        ready()
        p.click("#series")
        p.locator("#data").fill("Altitude;Subtitle\nALTAI;ONE\nURAL;TWO")
        with zipfile.ZipFile(download("runVariants", "output.zip")) as z:
            assert b"text=ALTAI" in z.read("01.layer") and len(z.namelist()) == 4
        p.locator("#files").set_input_files(d / "photo.png")
        expect(p.locator("#count")).to_have_text("1")
        ready()
        p.click("#picker")
        p.mouse.click(*pos(0.08, 0.15))
        p.click("#removeColor")
        ready()
        p.click("#resetKey")
        ready()
        p.get_by_text("Стиль слоя", exact=True).click()
        p.locator("#border").press("ArrowRight")
        ready()
        p.click("#copyStyle")
        expect(p.locator("#pasteStyle")).to_be_enabled()
        p.click("#undo")
        ready()
        p.click("#marquee")
        drag((0.09, 0.1), (0.9, 0.9))
        p.click("#applyMask")
        ready()
        expect(p.locator("#clearMask")).to_be_visible()
        p.click("#newAdjust")
        p.select_option("#fx", "negative")
        ready()
        p.click("#compare")
        expect(p.locator("#wipe")).to_be_visible()
        p.click("#compare")
        p.click("#clone")
        p.mouse.click(*pos(0.3, 0.3))
        drag((0.45, 0.3), (0.5, 0.4))
        expect(p.locator("#count")).to_have_text("3")
        ready()
        p.click("#wand")
        p.mouse.click(*pos(0.5, 0.5))
        p.click("#copyRegion")
        expect(p.locator("#count")).to_have_text("4")
        ready()
        project = download("save", "photo.layerpack")
        data = json.loads(project.read_bytes())
        assert (
            len(data["assets"]) == 4
            and "maskfile=" in data["scene"]
            and "filter=negative" in data["scene"]
        )
        p.select_option("#format", "WebP")
        assert download("export", "out.webp").read_bytes()[8:12] == b"WEBP"
        p.reload()
        ready()
        p.locator("#files").set_input_files(project)
        expect(p.locator("#count")).to_have_text("4")
        ready()
        p.keyboard.press("Control+k")
        p.fill("#query", "Кадрирование")
        p.press("#query", "Enter")
        drag((0.2, 0.2), (0.8, 0.8))
        ready()
        expect(p.locator("#preview")).not_to_have_js_property("naturalWidth", 640)
        assert not errors, errors
        browser.close()
        print("Studio 0.2 OK")


with tempfile.TemporaryDirectory() as name:
    server = subprocess.Popen(
        [sys.executable, ROOT / "layer.py", "studio", "--no-open"],
        env=dict(os.environ, LAYER_DRAFTS=str(Path(name) / "drafts")),
        stdout=subprocess.PIPE,
        text=True,
    )
    try:
        exercise(Path(name), server.stdout.readline().strip())
    finally:
        server.terminate()
        server.wait()
