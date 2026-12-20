"""Optional end-to-end UI test with Playwright and local Chromium."""

import os, subprocess, sys, tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]


def exercise(d, url):
    subprocess.run(
        [ROOT / "bin/aino", ROOT / "examples/hello.layer", d / "photo.png"], check=True
    )
    subprocess.run(
        [ROOT / "bin/aino", ROOT / "examples/cover.layer", d / "cover.psd"], check=True
    )
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM"))
        p = b.new_page(
            locale="ru-RU",
            viewport={"width": 1366, "height": 820},
            accept_downloads=True,
        )
        errors = []
        p.on("pageerror", lambda e: errors.append(e))
        p.set_default_timeout(12000)
        p.goto(url)
        expect(p.locator("#preview")).to_have_js_property("naturalWidth", 1200)
        # A click through transparent terrain must reach the sun.
        box = p.locator("#board").bounding_box()
        x = box["x"] + box["width"] * 0.75
        y = box["y"] + box["height"] * 0.40
        p.mouse.click(x, y)
        expect(p.locator('[data-key="name"]')).to_have_value("Sun")
        p.mouse.move(x, y)
        p.mouse.down()
        p.mouse.move(x + 18, y + 18)
        p.mouse.up()
        assert int(p.locator('[data-key="x"]').input_value()) > 662
        p.locator("#undo").click()
        p.locator("#addText").click()
        p.locator('[data-key="text"]').fill("Слои")
        p.locator('[data-key="text"]').press("Tab")
        for action in ["copy", "delete", "undo", "redo", "brush"]:
            p.locator("#" + action).click()
        p.mouse.move(510, 450)
        p.mouse.down()
        p.mouse.move(610, 550, steps=6)
        p.mouse.up()
        p.locator("#pic").set_input_files(d / "photo.png")
        expect(p.locator("#count")).to_have_text("23")
        for btn in ["save", "export"]:
            with p.expect_download() as download:
                p.locator("#" + btn).click()
            file = download.value
            file.save_as(d / file.suggested_filename)
        p.reload()
        p.locator("#files").set_input_files(d / "altitude.layerpack")
        expect(p.locator("#count")).to_have_text("23")
        for fmt in ["PNG", "JPEG"]:
            p.select_option("#format", fmt)
            with p.expect_download() as down:
                p.locator("#export").click()
            assert down.value.suggested_filename.endswith(fmt.lower())
        p.locator("#files").set_input_files(d / "cover.psd")
        expect(p.locator("#count")).to_have_text("9")
        assert not errors, errors
        b.close()
        print("Studio OK")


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
