"""Measure end-to-end cold process launches, not compiler or Studio time."""

from pathlib import Path
import tempfile, time, subprocess, statistics

root = Path(__file__).resolve().parents[1]
exe = root / "bin/aino"
print("Engine bytes", exe.stat().st_size)
with tempfile.TemporaryDirectory() as d:
    for s in sorted((root / "examples").glob("*.layer")):
        samples = []
        for i in range(6):
            start = time.perf_counter()
            subprocess.run(
                [exe, s, Path(d) / "frame.png", Path(d) / "frame.psd"],
                check=True,
                stdout=subprocess.DEVNULL,
            )
            if i:
                samples.append(1000 * (time.perf_counter() - start))
        print(s.name, "ms (median, 5 runs)", round(statistics.median(samples), 1))
