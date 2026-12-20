"""Rebuild the embedded Manrope outlines from the upstream variable TTF (fontTools)."""

import sys
import struct
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
from fontTools.varLib.instancer import instantiateVariableFont


class Outline(BasePen):
    def __init__(self, glyphs):
        super().__init__(glyphs)
        self.paths = []

    def _moveTo(self, p):
        self.paths.append([p])

    def _lineTo(self, p):
        self.paths[-1].append(p)

    def _qCurveToOne(self, b, c):
        a = self.paths[-1][-1]
        for j in range(1, 7):
            t = j / 6
            self._lineTo(
                tuple(
                    (1 - t) ** 2 * x + 2 * t * (1 - t) * y + t * t * z
                    for x, y, z in zip(a, b, c)
                )
            )


def pack(weight):
    f = instantiateVariableFont(TTFont(sys.argv[1]), {"wght": weight})
    gs = f.getGlyphSet()
    cap = f["OS/2"].sCapHeight
    data = bytearray()
    for ch, key in sorted(f.getBestCmap().items()):
        if not (
            32 <= ch <= 126
            or 0xA0 <= ch <= 0x17F
            or 0x400 <= ch <= 0x45F
            or ch in map(ord, "Ёё№–—«»…•°×₽€©→")
        ):
            continue
        p = Outline(gs)
        gs[key].draw(p)
        payload = bytearray()
        for path in p.paths:
            payload += struct.pack("<H", len(path))
            for x, y in path:
                payload += struct.pack(
                    "<hh", round(x * 1024 / cap), round(1024 - y * 1024 / cap)
                )
        data += (
            struct.pack("<HHH", ch, round(gs[key].width * 1024 / cap), len(payload))
            + payload
        )
    return data


serif = "--serif" in sys.argv
with open("src/serif.rt" if serif else "src/fontdata.rt", "w", encoding="utf-8") as out:
    print(
        "// Source Serif 4 outlines, SIL OFL 1.1. See fonts/SourceSerif-OFL.txt."
        if serif
        else "// Manrope outlines, SIL OFL 1.1. See fonts/OFL.txt and tools/font.py.",
        file=out,
    )
    for name, w in [("REGULAR", 450), ("BOLD", 800)]:
        data = pack(w)
        print(
            "pub const "
            + name
            + ': &[u8] = b"'
            + "".join("\\x%02x" % i for i in data)
            + '";',
            file=out,
        )
