"""Integration suite. Uses a separate PSD implementation and the shipped executable."""

import json, tempfile, subprocess, sys, unittest, random
from pathlib import Path
from PIL import Image, ImageChops
from psd_tools import PSDImage

ROOT = Path(__file__).resolve().parents[1]
ENGINE = ROOT / "bin/aino"
APP = ROOT / "layer.py"
SAMPLE = ROOT / "examples/cover.layer"
HELLO = ROOT / "examples/hello.layer"


class LayerTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.d = Path(temp.name)
        self.src = self.d / "in.layer"
        self.png = self.d / "test.png"
        self.psd = self.d / "test.psd"

    def call(self, *args, ok=True):
        result = subprocess.run([str(x) for x in args], capture_output=True, timeout=45)
        if ok:
            self.assertEqual(result.returncode, 0, result.stderr)
        else:
            self.assertEqual(result.returncode, 1)
            self.assertIn(b"aino:", result.stderr)
        return result.stdout

    def draw(self, text):
        self.src.write_text(text, encoding="utf-8")
        return json.loads(self.call(ENGINE, self.src, self.png, self.psd))

    def test_psd_structure_and_recomposite(self):
        self.call(ENGINE, SAMPLE, self.png, self.psd)
        p = PSDImage.open(self.psd)
        self.assertEqual(p[1].name, "Орбита")
        self.assertTrue(p[1].is_group())
        self.assertTrue(p[1][3].has_mask())
        self.assertEqual(p[1][0].blend_mode.value, b"scrn")
        with Image.open(self.png) as a:
            self.assertEqual(a.tobytes(), p.topil().convert("RGBA").tobytes())
            diff = ImageChops.difference(a, p.composite(force=True).convert("RGBA"))
            self.assertLessEqual(max(x[1] for x in diff.getextrema()), 2)

    def test_import(self):
        self.call(ENGINE, SAMPLE, self.png, self.psd)
        self.call(ENGINE, "--unpack", self.psd, self.d)
        self.call(ENGINE, self.d / "import.layer", self.d / "again.png")
        self.assertEqual(self.png.read_bytes(), (self.d / "again.png").read_bytes())

    def test_transparency_and_unicode(self):
        info = self.draw(
            "canvas|9 7\nrect|🟠 Рыжий|-1 -1 5 5|#F0823480\nrect|Hidden|0 0 9 7|#00FF00|hidden=1"
        )
        self.assertEqual(info, dict(width=9, height=7, layers=2))
        p = PSDImage.open(self.psd)
        self.assertEqual(p[0].name, "🟠 Рыжий")
        self.assertFalse(p[1].visible)
        with Image.open(self.png) as im:
            self.assertEqual(im.getpixel((0, 0)), (240, 130, 52, 128))
            self.assertEqual(im.getpixel((4, 4))[3], 0)

    def test_png_filters(self):
        rng = random.Random(67)
        for mode in ("RGBA", "LA", "RGB", "L"):
            for level in (0, 1, 6, 9):
                size = (160, 103)
                data = rng.randbytes(160 * 103 * len(mode))
                im = Image.frombytes(mode, size, data)
                im.save(self.d / "sample.png", compress_level=level)
                self.draw("canvas|160 103\nimage|A|0 0 160 103|#FFFFFF|file=sample.png")
                with Image.open(self.png) as out:
                    expected = im.convert("RGBA")
                    self.assertEqual(
                        out.getchannel("A").tobytes(),
                        expected.getchannel("A").tobytes(),
                    )
                    for matte in ("black", "white"):
                        bg = Image.new("RGBA", size, matte)
                        self.assertEqual(
                            Image.alpha_composite(bg, out).tobytes(),
                            Image.alpha_composite(bg, expected).tobytes(),
                        )

    def test_blending(self):
        expected = {
            "normal": 192,
            "multiply": 48,
            "screen": 208,
            "overlay": 96,
            "darken": 64,
            "lighten": 192,
            "difference": 128,
            "hardlight": 161,
            "add": 255,
            "subtract": 0,
        }
        for mode, v in expected.items():
            self.draw(
                "canvas|2 2\nrect|A|0 0 2 2|#404040\nrect|B|0 0 2 2|#C0C0C0|blend="
                + mode
            )
            with Image.open(self.png) as im:
                self.assertLessEqual(abs(im.getpixel((0, 0))[0] - v), 1)

    def test_rejects_bad_scenes(self):
        for text in [
            "canvas|0 0",
            "canvas|99999 1",
            "canvas|12 12\nend",
            "canvas|10 10\nrect|A|0 0 10 1|#ZZZZZZ",
            "canvas|1 1\nimage|A|0 0 1 1|#ffffff|file=../x.png",
            "canvas|1 1\nrect|B|0 0 1 1|#000000|typo=2",
        ]:
            self.src.write_text(text, encoding="utf-8")
            self.call(ENGINE, "--check", self.src, ok=False)

    def test_mcp(self):
        messages = [
            ("initialize", {}),
            ("tools/list", {}),
            ("tools/call", {"name": "layer_guide"}),
            (
                "tools/call",
                {
                    "name": "layer_check",
                    "arguments": {"scene": HELLO.read_text(encoding="utf-8")},
                },
            ),
            (
                "tools/call",
                {
                    "name": "layer_render",
                    "arguments": {"scene": HELLO.read_text(encoding="utf-8")},
                },
            ),
        ]
        lines = "".join(
            json.dumps(dict(jsonrpc="2.0", id=i, method=m, params=p)) + "\n"
            for i, (m, p) in enumerate(messages)
        )
        proc = subprocess.run(
            [sys.executable, APP, "mcp", "--out", self.d],
            input=lines,
            text=True,
            capture_output=True,
            timeout=30,
            check=True,
        )
        ans = [json.loads(line)["result"] for line in proc.stdout.splitlines()]
        self.assertEqual(len(ans), 5)
        for item in ans:
            self.assertFalse(item.get("isError"), item)
        self.assertEqual(len(ans[1]["tools"]), 3)
        self.assertEqual(len(list(self.d.rglob("*.psd"))), 1)

    def test_batch_and_jpeg(self):
        self.call(sys.executable, APP, "batch", ROOT / "examples", "--out", self.d)
        self.assertEqual(
            len(list(self.d.glob("*.psd"))),
            len(list((ROOT / "examples").glob("*.layer"))),
        )
        self.call(sys.executable, APP, "convert", HELLO, self.d / "hello.jpg")
        with Image.open(self.d / "hello.jpg") as im:
            self.assertEqual(im.format, "JPEG")
        self.src.write_text("canvas|80 45\nimage|A|0 0 80 45|#FFFFFF|file=hello.jpg")
        self.call(sys.executable, APP, "convert", self.src, self.png)


if __name__ == "__main__":
    unittest.main(verbosity=2)
