"""Public rendering API and independent inspection of 0.2 output."""

import io, json, sys, subprocess, tempfile, unittest, zipfile
from pathlib import Path
from PIL import Image
from psd_tools import PSDImage

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
import layer


class Pro(unittest.TestCase):
    def draw(self, body, size="16 16", assets=None):
        info, raw = layer.render("canvas|" + size + "\n" + body, assets or {}, "png")
        with Image.open(io.BytesIO(raw)) as im:
            self.assertEqual(im.size, (info["width"], info["height"]))
            return im.convert("RGBA")

    def test_border_bevel(self):
        im = self.draw("rect|a|5 5 6 6|#888888|border=2|bordercolor=#FF5500|bevel=2")
        self.assertEqual(im.getpixel((3, 7)), (255, 85, 0, 255))
        self.assertEqual(im.getpixel((2, 7))[3], 0)
        self.assertGreater(im.getpixel((5, 5))[0], im.getpixel((10, 10))[0])

    def test_chroma_key(self):
        row = "rect|a|0 0 16 16|#00FF00|keycolor=#00FF00|tolerance=10|softness=40"
        self.assertEqual(self.draw(row).getpixel((4, 4))[3], 0)
        self.assertEqual(
            self.draw(row.replace("#00FF00", "#1EFF00", 1)).getpixel((4, 4))[3], 127
        )
        self.assertEqual(
            self.draw(row.replace("#00FF00", "#FF0000", 1)).getpixel((4, 4)),
            (255, 0, 0, 255),
        )

    def test_transform(self):
        row = "rect|Tile|4 6 8 4|#FF2200"
        self.assertEqual(self.draw(row + "|angle=90").getbbox(), (6, 4, 10, 12))
        self.assertEqual(
            self.draw(row + "|angle=360").tobytes(), self.draw(row).tobytes()
        )
        self.assertGreater(self.draw(row + "|skew=80").getbbox()[2], 12)

    def test_adjustment(self):
        for n in (16, 128):
            im = self.draw(
                f"rect|base|0 0 16 16|#{n:02x}408080\nadjust|negative|0 0 16 16|#FFFFFF|filter=negative|mask=rect 0 0 8 16"
            )
            self.assertEqual(im.getpixel((4, 4)), (255 - n, 191, 127, 128))
            self.assertEqual(im.getpixel((12, 4)), (n, 64, 128, 128))

    def test_channel(self):
        im = self.draw("rect|a|0 0 16 16|#800040|red=0,0 128,16 255,255")
        self.assertEqual(im.getpixel((8, 8)), (16, 0, 64, 255))
        with self.assertRaises(ValueError):
            self.draw("rect|a|0 0 16 16|#FF0000|white=4|black=12")

    def test_clip_polygon_and_feather(self):
        base = "rect|a|0 0 16 16|#FF0000|mask=polygon 0,0 8,0 8,16 0,16"
        im = self.draw(base + "\nrect|b|0 0 16 16|#00FF00|clip=1")
        self.assertEqual(im.getpixel((3, 4)), (0, 255, 0, 255))
        self.assertEqual(im.getpixel((13, 4))[3], 0)
        im = self.draw(base + "|feather=2|invertmask=1")
        self.assertTrue(0 < im.getpixel((7, 6))[3] < 255)
        self.assertGreater(im.getpixel((14, 6))[3], im.getpixel((2, 6))[3])

    def test_mask_asset(self):
        _, mask = layer.render("canvas|16 16\nellipse|a|0 0 16 16|#FFFFFF", {}, "png")
        im = self.draw(
            "rect|a|0 0 16 16|#FF0000|maskfile=m.png",
            assets={"m.png": layer.base64.b64encode(mask).decode()},
        )
        self.assertEqual(im.getpixel((0, 0))[3], 0)
        self.assertEqual(im.getpixel((8, 8))[3], 255)

    def test_modes_psd(self):
        names = "normal multiply screen overlay darken lighten difference hardlight add subtract softlight exclusion dodge burn linearburn linearlight pinlight hardmix divide".split()
        scene = "canvas|3 3\n" + "\n".join(
            f"rect|{m}|0 0 3 3|#80A0C0|blend={m}" for m in names
        )
        _, psd = layer.render(scene, {}, "psd")
        layers = PSDImage.open(io.BytesIO(psd))
        self.assertEqual(len(set(l.blend_mode.value for l in layers)), 19)
        self.assertEqual(
            self.draw(
                "rect|a|0 0 16 16|#FFFFFF\nrect|b|0 0 16 16|#112233|blend=exclusion"
            ).getpixel((4, 4)),
            (238, 221, 204, 255),
        )

    def test_multiline(self):
        row = r"text|title|0 0 150 100|#FFFFFF|text=Слой\nДва|size=24|leading=180"
        im = self.draw(row, "150 100")
        self.assertTrue(im.crop((0, 0, 150, 38)).getbbox())
        self.assertTrue(im.crop((0, 42, 150, 100)).getbbox())

    def test_series(self):
        data = dict(
            scene=layer.DEMO.read_text(encoding="utf-8"),
            assets={},
            csv="Altitude;Subtitle\nALTAI;ONE\nURAL;TWO",
        )
        with zipfile.ZipFile(io.BytesIO(layer.variants(data))) as z:
            self.assertIn(b"text=URAL", z.read("02.layer"))
            self.assertNotEqual(z.read("01.png"), z.read("02.png"))
        with self.assertRaises(ValueError):
            layer.variants(dict(data, csv="unknown\na"))

    def test_pack_cli(self):
        with tempfile.TemporaryDirectory() as d:
            p = Path(d) / "doc.layerpack"
            p.write_text(
                json.dumps(
                    dict(
                        scene="canvas|16 16\nrect|Example|0 0 16 16|#131313|filter=negative",
                        assets={},
                    )
                )
            )
            subprocess.run(
                [
                    sys.executable,
                    ROOT / "layer.py",
                    "render",
                    p,
                    p.with_suffix(".png"),
                    p.with_suffix(".psd"),
                ],
                check=True,
                capture_output=True,
            )
            self.assertEqual(
                PSDImage.open(p.with_suffix(".psd")).topil().getpixel((5, 5))[:3],
                (236, 236, 236),
            )


if __name__ == "__main__":
    unittest.main()
