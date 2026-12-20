"""Rebuild Studio's icons with Aino. Uses only the bundled engine and stdlib."""

from pathlib import Path
import base64
import struct
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from layer import render


def export():
    scene = (ROOT / "brand/Aino.layer").read_text(encoding="utf-8")
    info, master = render(scene, {}, "png")
    assert info["width"] == info["height"] == 1024
    # Aino samples four adjacent pixels on each half-size pass.
    images = {1024: master}
    for size in (512, 256, 128, 64, 48, 32, 24, 16):
        parent = images[64 if size == 48 else size * 2]
        source = (
            f"canvas|{size} {size}\nimage|Aino|0 0 {size} {size}|#FFFFFF|file=icon.png"
        )
        _, images[size] = render(
            source, {"icon.png": base64.b64encode(parent).decode()}, "png"
        )

    (ROOT / "studio/aino.png").write_bytes(images[128])
    sizes = [16, 24, 32, 48, 64, 128, 256]
    header = bytearray(struct.pack("<HHH", 0, 1, len(sizes)))
    offset = 6 + 16 * len(sizes)
    for n in sizes:
        length = len(images[n])
        header.extend(
            struct.pack("<BBBBHHII", n % 256, n % 256, 0, 0, 1, 32, length, offset)
        )
        offset += length
    (ROOT / "studio/aino.ico").write_bytes(header + b"".join(images[n] for n in sizes))


if __name__ == "__main__":
    export()
