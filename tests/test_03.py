"""Public rendering and disk recovery contracts for Aino 0.3."""

from pathlib import Path
import io, json, os, sys, tempfile, unittest
from unittest.mock import patch
from PIL import Image
from psd_tools import PSDImage

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
import drafts, layer


class Studio03(unittest.TestCase):
    def draw(self, body, size="64 64"):
        _, buf = layer.render(f"canvas|{size}\n{body}", {}, "png")
        return Image.open(io.BytesIO(buf)).convert("RGBA")

    def test_curve_handles(self):
        path = "path|a|0 0 64 64|#FFAA00|brush=4|knots=5,50,5,50,5,2 59,50,59,2,59,50"
        self.assertEqual(self.draw(path).getpixel((32, 14)), (255, 170, 0, 255))
        self.assertEqual(self.draw(path).getpixel((32, 35))[3], 0)
        self.assertEqual(
            self.draw(path + "|closed=1|fill=#00FF00").getpixel((32, 35)),
            (0, 255, 0, 255),
        )

    def test_pressure_and_repeatable_brush(self):
        s = "paint|ink|0 0 64 64|#445566|brush=14|samples=10,30,10 52,30,100"
        im = self.draw(s)
        self.assertEqual(im.getpixel((10, 34))[3], 0)
        self.assertGreater(im.getpixel((51, 34))[3], 150)
        opt = s + "|scatter=70|jitter=85|tilt=35|roundness=60"
        self.assertEqual(self.draw(opt).tobytes(), self.draw(opt).tobytes())
        self.assertNotEqual(
            self.draw(opt).tobytes(), self.draw(opt + "|seed=4").tobytes()
        )

    def test_linked_layers_pick_and_psd(self):
        scene = """canvas|64 64
object|a|12 12
rect|base|0 0 12 12|#FF0000
rect|bar|0 0 5 12|#00FF00
endobject
smart|left|0 0 12 12|#FFFFFF|ref=a
smart|right|32 0 24 24|#FFFFFF|ref=a"""
        info, raw = layer.render(scene, {}, "preview")
        self.assertEqual(info["layers"], 2)
        self.assertEqual(int.from_bytes(raw[64:66], "little"), 2)
        _, buf = layer.render(scene, {}, "psd")
        psd = PSDImage.open(io.BytesIO(buf))
        self.assertEqual(len(psd), 2)
        self.assertEqual(psd.topil().getpixel((34, 13))[:3], (0, 255, 0))
        changed = self.draw(scene.split("\n", 1)[1].replace("#00FF00", "#0000FF"))
        self.assertEqual(changed.getpixel((2, 6)), changed.getpixel((34, 13)))
        self.assertEqual(changed.getpixel((2, 6))[:3], (0, 0, 255))

    def test_quad_and_mask(self):
        s = "rect|r|0 0 32 32|#FF8800|mask=rect 0 0 16 32"
        self.assertEqual(
            self.draw(s + "|quad=0 0 32 0 32 32 0 32").tobytes(), self.draw(s).tobytes()
        )
        im = self.draw(s + "|quad=10 10 54 10 64 56 0 56")
        self.assertEqual(im.getpixel((20, 30)), (255, 136, 0, 255))
        self.assertEqual(im.getpixel((43, 30))[3], 0)
        self.assertEqual(im.getpixel((5, 11))[3], 0)

    def test_mesh(self):
        s = "rect|r|0 0 64 64|#FF8800|mask=rect 28 28 8 8"
        neutral = s + "|mesh=" + "0,0 " * 9
        self.assertEqual(self.draw(s).tobytes(), self.draw(neutral).tobytes())
        moved = self.draw(s + "|mesh=" + "0,0 " * 4 + "8,0 " + "0,0 " * 4)
        self.assertEqual(moved.getpixel((40, 32)), (255, 136, 0, 255))
        self.assertEqual(moved.getpixel((32, 32))[3], 0)

    def test_liquify(self):
        s = "rect|a|0 0 64 64|#000000|to=#FFFFFF|axis=x"
        base = self.draw(s)
        for mode in ["push", "grow", "pinch", "twirl"]:
            out = self.draw(s + "|warp=" + mode + ":32,32,20,10,0,95")
            self.assertNotEqual(base.tobytes(), out.tobytes())
            self.assertEqual(out.getpixel((1, 1)), base.getpixel((1, 1)))
        self.assertLess(
            self.draw(s + "|warp=push:32,32,20,10,0,95").getpixel((32, 32))[0], 100
        )

    def test_stack_order_and_intensity(self):
        s = "rect|r|0 0 64 64|#22334480"
        self.assertEqual(
            self.draw(s).tobytes(), self.draw(s + "|gallery=chrome:0").tobytes()
        )
        im = self.draw(s + "|gallery=amber:50")
        self.assertEqual(im.getpixel((20, 20)), (54, 55, 51, 128))
        self.assertNotEqual(
            self.draw(s + "|gallery=amber:100 noir:100").tobytes(),
            self.draw(s + "|gallery=noir:100 amber:100").tobytes(),
        )

    def test_text(self):
        s = "text|Тест|0 0 240 80|#FF0000|text=АБ В|size=29"
        base = self.draw(s, "240 80")
        for extra in [
            "font=serif",
            "kern=1,-4",
            "wordspace=15",
            "align=justify",
            "valign=top",
            "arc=14",
            "slant=28",
            "decoration=underline",
            "stretch=120",
            "baseline=-4",
        ]:
            self.assertNotEqual(
                self.draw(s + "|" + extra, "240 80").tobytes(), base.tobytes(), extra
            )

    def test_invalid(self):
        row = "rect|x|0 0 64 64|#FF0000"
        for s in [
            "object|a|4 4\n" + row,
            "smart|x|0 0 2 2|#000000|ref=no",
            "object|a|1 1\nobject|b|1 1\n" + row,
            row + "|quad=0 0 50 50 10 50 60 0",
            row + "|warp=push:0,1,0,1,2,1",
            row + "|mesh=0,0",
            row + "|gallery=noir:111",
            "path|p|0 0 8 8|#FFFFFF|knots=0,1",
            "paint|p|0 0 8 8|#00FFFF|samples=2,3,200",
        ]:
            with self.assertRaises(ValueError, msg=s):
                self.draw(s)

    def test_disk_drafts(self):
        with tempfile.TemporaryDirectory() as d, patch.dict(os.environ, LAYER_DRAFTS=d):
            for i in range(11):
                key = f"{i:032x}"
                data = dict(
                    name="Проект",
                    draft=key,
                    scene="canvas|2 2",
                    assets={"a.png": "AA=="},
                )
                drafts.save(data)
                os.utime(drafts.path(key), (i + 1, i + 1))
            self.assertEqual(len(drafts.listing()), 10)
            self.assertEqual(drafts.listing()[0]["key"], key)
            with patch("drafts.os.replace", side_effect=OSError):
                with self.assertRaises(OSError):
                    drafts.save(dict(data, scene="changed"))
            self.assertEqual(
                json.loads(drafts.path(key).read_bytes())["scene"], data["scene"]
            )
            with self.assertRaises(ValueError):
                drafts.path("../secret")


if __name__ == "__main__":
    unittest.main()
