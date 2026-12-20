"""Photo input via MCP stdio and native Latin extensions."""

import base64, json, subprocess, sys, tempfile, unittest
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]


class PhotoTests(unittest.TestCase):
    def test_assets(self):
        with tempfile.TemporaryDirectory() as d:
            png = Path(d) / "input.png"
            Image.new("RGB", (20, 20), (70, 115, 99)).save(png)
            data = base64.b64encode(png.read_bytes()).decode()
            scene = "canvas|20 20\nimage|Photo|0 0 20 20|#FFFFFF|file=input.png"

            def call(name, file="input.png", content=data):
                return (
                    json.dumps(
                        dict(
                            jsonrpc="2.0",
                            method="tools/call",
                            id=1,
                            params=dict(
                                name=name,
                                arguments=dict(scene=scene, assets={file: content}),
                            ),
                        )
                    )
                    + "\n"
                )

            messages = (
                call("layer_check")
                + call("layer_render")
                + call("layer_render", "../input.png")
                + call("layer_render", "design.png")
                + call("layer_check", content="AAAA")
            )
            run = subprocess.run(
                [sys.executable, ROOT / "layer.py", "mcp", "--out", d],
                input=messages,
                text=True,
                capture_output=True,
                check=True,
            )
            replies = [json.loads(line)["result"] for line in run.stdout.splitlines()]
            self.assertEqual(
                [bool(x.get("isError")) for x in replies],
                [False, False, True, True, True],
            )
            _, result, _, project = json.loads(replies[1]["content"][0]["text"])[
                "files"
            ]
            self.assertEqual(
                json.loads(Path(project).read_text())["assets"]["input.png"], data
            )
            with Image.open(result) as image:
                self.assertEqual(image.getpixel((1, 1))[:3], (70, 115, 99))

    def test_accents(self):
        with tempfile.TemporaryDirectory() as d:
            scene = Path(d) / "type.layer"
            for font in ["serif", "manrope"]:
                scene.write_text(
                    "canvas|1200 100\ntext|Title|0 0 1200 100|#FFFFFF|font="
                    + font
                    + "|text=Été Straße coração Año Привет",
                    encoding="utf-8",
                )
                subprocess.run([ROOT / "bin/aino", "--check", scene], check=True)
