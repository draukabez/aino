"""Language switching, header alignment and portable system-font layers."""

import os, subprocess, sys, tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
with sync_playwright() as pw, tempfile.TemporaryDirectory() as d:
    server = subprocess.Popen(
        [sys.executable, ROOT / "layer.py", "studio", "--no-open", "--lang", "en"],
        text=True,
        stdout=subprocess.PIPE,
        env=dict(os.environ, LAYER_DRAFTS=d),
    )
    try:
        browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM"))
        p = browser.new_page(locale="ru-RU", viewport={"width": 1366, "height": 820})
        p.set_default_timeout(7000)
        errors = []
        p.on("pageerror", lambda e: errors.append(str(e)))
        p.on("dialog", lambda e: e.accept())
        url = server.stdout.readline().strip()
        p.goto(url)

        def ready():
            expect(p.locator("#status")).to_contain_text("RGB")
            p.locator("#preview").evaluate("img=>img.decode()")

        ready()
        expect(p.locator("#language")).to_have_value("en")
        p.click("#addRect")
        ready()
        p.fill("[data-key=name]", "Текст")
        p.press("[data-key=name]", "Tab")
        ready()
        state = p.evaluate("[snapshot(),historyBack.length,dirty]")
        for lang, title in dict(
            en="Open",
            ru="Открыть",
            es="Abrir",
            fr="Ouvrir",
            de="Öffnen",
            pt="Abrir",
            zh="打开",
        ).items():
            p.select_option("#language", lang)
            expect(p.locator("html")).to_have_attribute("lang", lang)
            expect(p.locator("#open")).to_have_text(title)
            assert p.evaluate("[snapshot(),historyBack.length,dirty]") == state
            assert p.evaluate(
                "document.querySelector('header').scrollWidth<=innerWidth"
            )
            img, word = [
                p.locator(css).bounding_box() for css in [".logo img", ".wordmark"]
            ]
            assert (
                abs(img["y"] + img["height"] / 2 - word["y"] - word["height"] / 2) < 1
            )
        p.click("#addText")
        ready()
        expect(p.locator("textarea[data-key=text]")).to_have_value("新文字")
        with p.expect_download() as download:
            p.click("#save")
        project = Path(d) / "type.layerpack"
        download.value.save_as(project)
        subprocess.run(
            [
                sys.executable,
                ROOT / "layer.py",
                "render",
                project,
                Path(d) / "type.png",
            ],
            check=True,
        )
        p.goto(url.split("?")[0])
        ready()
        expect(p.locator("#language")).to_have_value("zh")
        p.locator("#files").set_input_files(project)
        expect(p.locator("#name")).to_have_text(project.name)
        ready()
        assert p.evaluate(
            "doc.rows.at(-1).kind==='text' && doc.rows.at(-1).options.text==='新文字'"
        )
        p.select_option("#language", "en")
        p.click("#brush")
        expect(p.locator(".brushTiles")).to_contain_text("Airbrush")
        assert not errors, errors
        browser.close()
        print("Studio i18n OK")
    finally:
        server.terminate()
        server.wait()
