"""Private per-user recovery files independent of Studio's random port and URL."""

import json
import os
import re
import tempfile
from pathlib import Path


def directory():
    override = os.environ.get("LAYER_DRAFTS")
    return Path(override) if override else Path.home() / ".layer" / "recovery"


def path(key):
    if not isinstance(key, str) or not re.fullmatch("[0-9a-f]{32}", key):
        raise ValueError("Invalid draft id")
    return directory() / (key + ".layerpack")


def recent():
    return sorted(
        (
            p
            for p in directory().glob("*.layerpack")
            if re.fullmatch("[0-9a-f]{32}", p.stem)
        ),
        key=lambda p: p.stat().st_mtime_ns,
        reverse=True,
    )


def listing():
    items = []
    for p in recent():
        try:
            # One small header line so opening the project list never reads all assets.
            with p.open("rb") as f:
                title = json.loads(f.readline(4096).strip().rstrip(b",") + b"}")["name"]
            st = p.stat()
            items.append(
                dict(key=p.stem, name=title, time=st.st_mtime, size=st.st_size)
            )
        except (OSError, ValueError, KeyError):
            continue
    return items


def save(data):
    target = path(data["draft"])
    root = target.parent
    root.mkdir(mode=0o700, parents=True, exist_ok=True)
    name = str(data["name"])[:180]
    header = json.dumps({"name": name}, ensure_ascii=False)[:-1]
    payload = json.dumps(
        {"scene": data["scene"], "assets": data.get("assets", {})},
        ensure_ascii=False,
        separators=(",", ":"),
    )
    with tempfile.NamedTemporaryFile(dir=root, delete=False) as f:
        temp = Path(f.name)
        try:
            f.write((header + ",\n" + payload[1:]).encode("utf-8"))
            f.flush()
            os.fsync(f.fileno())
            f.close()
            os.replace(temp, target)
        finally:
            temp.unlink(missing_ok=True)
    for old in recent()[10:]:
        old.unlink(missing_ok=True)
