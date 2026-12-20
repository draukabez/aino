#!/usr/bin/env python3
"""Local Studio, MCP stdio and optional JPEG bridge. Rendering always runs in Aino."""

from pathlib import Path
import drafts
import struct, zlib, io, zipfile, csv
import argparse, base64, json, os, re, secrets, subprocess, sys, tempfile, threading, webbrowser
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent
ENGINE = ROOT / "bin" / "aino"
ASSET = re.compile(r"[A-Za-z0-9_-][A-Za-z0-9_.-]{0,99}\.png")
DEMO = ROOT / "examples" / "altitude.layer"


def invoke(scene, outputs, check=False):
    cmd = (
        [str(ENGINE)]
        + (["--check"] if check else [])
        + [str(scene)]
        + [str(x) for x in outputs]
    )
    run = subprocess.run(cmd, capture_output=True, timeout=60)
    if run.returncode:
        raise ValueError(
            run.stderr.decode("utf-8", "replace")[:1000]
            or f"Engine exit {run.returncode}"
        )
    return json.loads(run.stdout)


def compact(data):
    """Recompress the single stored IDAT created by this engine for Studio transfer."""
    n = int.from_bytes(data[33:37], "big")
    payload = zlib.compress(zlib.decompress(data[41 : 41 + n]), 2)
    chunk = b"IDAT" + payload
    return (
        data[:33]
        + struct.pack(">I", len(payload))
        + chunk
        + struct.pack(">I", zlib.crc32(chunk))
        + data[45 + n :]
    )


def unpack(buf):
    with tempfile.TemporaryDirectory() as name:
        d = Path(name)
        src = d / "input.psd"
        src.write_bytes(buf)
        run = subprocess.run(
            [str(ENGINE), "--unpack", str(src), str(d)], capture_output=True, timeout=60
        )
        if run.returncode:
            raise ValueError(
                run.stderr.decode("utf-8", "replace")[:1000] or "PSD import failed"
            )
        files = {
            x.name: base64.b64encode(compact(x.read_bytes())).decode()
            for x in d.glob("pixel-*.png")
        }
        return dict(
            scene=(d / "import.layer").read_text(encoding="utf-8"), assets=files
        )


def render(scene, assets, fmt):
    if (
        fmt not in ("png", "psd", "check", "preview")
        or not isinstance(scene, str)
        or len(scene) > 1000000
    ):
        raise ValueError("Invalid request")
    if not isinstance(assets, dict) or len(assets) > 256:
        raise ValueError("Invalid assets")
    with tempfile.TemporaryDirectory(prefix="layer-") as name:
        d = Path(name)
        for key, data in assets.items():
            if not ASSET.fullmatch(key) or key == "result.png":
                raise ValueError("Invalid asset filename")
            (d / key).write_bytes(base64.b64decode(data, validate=True))
        inp = d / "scene.layer"
        inp.write_text(scene, encoding="utf-8")
        if fmt == "preview":
            hit = d / "result.pick"
            out = d / "result.png"
            thumb = d / "result.thumb"
            info = invoke(inp, [out, hit, thumb])
            strip = compact(thumb.read_bytes())
            return info, hit.read_bytes() + struct.pack(
                "<I", len(strip)
            ) + strip + compact(out.read_bytes())
        out = d / ("result." + fmt)
        info = invoke(inp, [] if fmt == "check" else [out], fmt == "check")
        return info, (
            compact(out.read_bytes())
            if fmt == "png"
            else out.read_bytes()
            if fmt != "check"
            else b""
        )


def variants(data):
    """Expand named text records and keep the archive local to this request."""
    rows = list(csv.reader(io.StringIO(data["csv"]), delimiter=";"))
    if not 2 <= len(rows) <= 25:
        raise ValueError("Нужно от 1 до 24 макетов")
    scene = data["scene"]
    parsed = [line.split("|") for line in scene.splitlines()]
    names = [v[1] for v in parsed if v[0] == "text"]
    if (
        not rows[0]
        or len(set(rows[0])) != len(rows[0])
        or any(names.count(n) != 1 for n in rows[0])
    ):
        raise ValueError(
            "Заголовки должны точно совпадать с уникальными именами текстовых слоёв"
        )
    out = io.BytesIO()
    with zipfile.ZipFile(
        out, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=2
    ) as z:
        for i, row in enumerate(rows[1:], 1):
            if len(row) != len(rows[0]) or any(
                any(c in v for c in "|\r\n") for v in row
            ):
                raise ValueError(f"Проверьте строку {i + 1}")
            values = dict(zip(rows[0], row))
            lines = []
            for items in parsed:
                if items[0] == "text" and items[1] in values:
                    items = [t for t in items if not t.startswith("text=")] + [
                        "text=" + values[items[1]]
                    ]
                lines.append("|".join(items))
            text = "\n".join(lines)
            info, png = render(text, data["assets"], "png")
            filename = f"{i:02}.png"
            if filename in data["assets"]:
                filename = f"variant-{i:02}.png"
                while filename in data["assets"]:
                    filename = "_" + filename
            z.writestr(filename, png)
            z.writestr(f"{i:02}.layer", text)
            if out.tell() > 200 * 1024 * 1024:
                raise ValueError("Серия больше 200 МБ")
        for key, b64 in data["assets"].items():
            if not ASSET.fullmatch(key):
                raise ValueError("Invalid asset")
            z.writestr(key, base64.b64decode(b64, validate=True))
    return out.getvalue()


def serve(port, launch, lang=None):
    prefix = "/" + secrets.token_urlsafe(18) + "/"

    class Handler(BaseHTTPRequestHandler):
        def log_message(self, *args):
            pass

        def reply(self, code, kind, data, saved=None):
            self.send_response(code)
            if saved is not None:
                self.send_header("X-Draft", "ok" if saved else "failed")
            self.send_header("Content-Type", kind)
            self.send_header("Content-Length", str(len(data)))
            self.send_header("Cache-Control", "no-store")
            self.send_header("X-Content-Type-Options", "nosniff")
            self.send_header("Referrer-Policy", "no-referrer")
            self.send_header(
                "Content-Security-Policy",
                "default-src 'self'; img-src 'self' blob: data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'",
            )
            self.end_headers()
            try:
                self.wfile.write(data)
            except (BrokenPipeError, ConnectionResetError):
                pass

        def do_GET(self):
            path = urlsplit(self.path).path
            if path == prefix + "drafts":
                return self.reply(
                    200, "application/json", json.dumps(drafts.listing()).encode()
                )
            routes = {
                "aino.png": ("aino.png", "image/png"),
                "aino.ico": ("aino.ico", "image/x-icon"),
                "i18n.js": ("i18n.js", "text/javascript; charset=utf-8"),
                "studio.js": ("studio.js", "text/javascript; charset=utf-8"),
                "canvas.js": ("canvas.js", "text/javascript; charset=utf-8"),
                "": ("index.html", "text/html; charset=utf-8"),
                "tools.js": ("tools.js", "text/javascript; charset=utf-8"),
                "app.js": ("app.js", "text/javascript; charset=utf-8"),
                "style.css": ("style.css", "text/css; charset=utf-8"),
            }
            if path == prefix + "demo":
                return self.reply(200, "text/plain; charset=utf-8", DEMO.read_bytes())
            key = path[len(prefix) :]
            if not path.startswith(prefix) or key not in routes:
                return self.send_error(404)
            file, kind = routes[key]
            self.reply(200, kind, (ROOT / "studio" / file).read_bytes())

        def do_POST(self):
            if (
                self.path
                not in (
                    prefix + "png",
                    prefix + "psd",
                    prefix + "preview",
                    prefix + "recover",
                    prefix + "forget",
                    prefix + "variants",
                    prefix + "import",
                )
                or self.headers.get("Origin") not in (None, origin)
                or self.headers.get_content_type()
                != (
                    "application/octet-stream"
                    if self.path == prefix + "import"
                    else "application/json"
                )
            ):
                return self.send_error(403)
            try:
                n = int(self.headers.get("Content-Length", 0))
                if not 0 < n <= 48 * 1024 * 1024:
                    raise ValueError("Request exceeds 48 MiB")
                if self.path == prefix + "import":
                    return self.reply(
                        200,
                        "application/json",
                        json.dumps(unpack(self.rfile.read(n))).encode(),
                    )
                data = json.loads(self.rfile.read(n))
                fmt = self.path.split("/")[-1]
                if fmt in ("recover", "forget"):
                    project = drafts.path(data["key"])
                    if fmt == "forget":
                        project.unlink(missing_ok=True)
                        return self.reply(200, "application/json", b"{}")
                    return self.reply(200, "application/json", project.read_bytes())
                if fmt == "variants":
                    return self.reply(200, "application/zip", variants(data))
                _, raw = render(data["scene"], data.get("assets", {}), fmt)
                saved = None
                if fmt == "preview" and data.get("draft"):
                    try:
                        drafts.save(data)
                        saved = True
                    except (OSError, ValueError, KeyError):
                        saved = False
                self.reply(
                    200,
                    "image/png" if fmt == "png" else "application/octet-stream",
                    raw,
                    saved,
                )
            except Exception as e:
                self.reply(400, "text/plain; charset=utf-8", str(e).encode())

    with HTTPServer(("127.0.0.1", port), Handler) as server:
        origin = "http://127.0.0.1:" + str(server.server_port)
        url = origin + prefix + ("?lang=" + lang if lang else "")
        print(url, flush=True)
        if launch:

            def open_browser():
                if os.environ.get("WSL_DISTRO_NAME"):
                    try:
                        subprocess.Popen(["explorer.exe", url])
                        return
                    except OSError:
                        pass
                webbrowser.open(url)

            threading.Timer(0.3, open_browser).start()
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


def mcp(folder):
    folder = folder.resolve()
    folder.mkdir(exist_ok=True, parents=True)
    spec = {
        "type": "object",
        "properties": {
            "scene": {
                "type": "string",
                "description": "Aino scene source, bottom to top. Call layer_guide first.",
            },
            "assets": {
                "type": "object",
                "description": "Optional PNG filename to raw base64 mapping for image and mask layers. Max 256 files, 48 MiB encoded. design.png and result.png are reserved.",
                "additionalProperties": {"type": "string"},
            },
        },
        "required": ["scene"],
        "additionalProperties": False,
    }
    tools = [
        {
            "name": "layer_guide",
            "description": "Read syntax and working sample for Aino.",
            "inputSchema": {"type": "object", "properties": {}},
        },
        {
            "name": "layer_check",
            "description": "Validate and render in memory without saving.",
            "inputSchema": spec,
        },
        {
            "name": "layer_render",
            "description": "Write a layered PSD, PNG and matching source in a fresh output folder.",
            "inputSchema": spec,
        },
    ]

    def answer(method, p):
        if method == "initialize":
            v = p.get("protocolVersion")
            return {
                "protocolVersion": (
                    v
                    if v in ["2024-11-05", "2025-03-26", "2025-06-18", "2025-11-25"]
                    else "2025-06-18"
                ),
                "capabilities": {"tools": {}},
                "serverInfo": {"name": "aino", "version": "0.3.2"},
            }
        if method == "ping":
            return {}
        if method == "tools/list":
            return {"tools": tools}
        if method != "tools/call":
            return None
        name = p["name"]
        if name == "layer_guide":
            text = (ROOT / "docs" / "FORMAT.md").read_text(encoding="utf-8")
        elif name in ("layer_check", "layer_render"):
            scene = p["arguments"]["scene"]
            if not isinstance(scene, str) or len(scene) > 1000000:
                raise ValueError("Invalid scene")
            assets = p["arguments"].get("assets", {})
            if not isinstance(assets, dict) or len(assets) > 256:
                raise ValueError("Invalid assets")
            total = 0
            for key, value in assets.items():
                if not ASSET.fullmatch(key) or key.lower() in (
                    "design.png",
                    "result.png",
                ):
                    raise ValueError("Invalid asset filename")
                if not isinstance(value, str):
                    raise ValueError("Expected a base64 string")
                total += len(value)
                if total > 48 * 1024 * 1024:
                    raise ValueError("Assets exceed 48 MiB")
                if not base64.b64decode(value, validate=True).startswith(
                    b"\x89PNG\r\n\x1a\n"
                ):
                    raise ValueError("Expected PNG data")
            if name == "layer_check":
                text = json.dumps(render(scene, assets, "check")[0])
            else:
                d = Path(tempfile.mkdtemp(dir=folder, prefix="design-"))
                inp = d / "design.layer"
                inp.write_text(scene, encoding="utf-8")
                out = [d / "design.png", d / "design.psd"]
                for key, value in assets.items():
                    (d / key).write_bytes(base64.b64decode(value, validate=True))
                info = invoke(inp, out)
                if assets:
                    project = d / "design.layerpack"
                    project.write_text(
                        json.dumps(
                            dict(scene=scene, assets=assets), ensure_ascii=False
                        ),
                        encoding="utf-8",
                    )
                    out.append(project)
                text = json.dumps(
                    dict(info, files=list(map(str, [inp] + out))), ensure_ascii=False
                )
        else:
            raise ValueError("Unknown tool")
        return {"content": [{"type": "text", "text": text}]}

    for line in sys.stdin:
        reply = {"jsonrpc": "2.0", "id": None}
        try:
            req = json.loads(line)
            if "id" not in req:
                continue
            reply["id"] = req["id"]
            result = answer(req["method"], req.get("params", {}))
            if result is None:
                reply["error"] = {"code": -32601, "message": "Method not found"}
            else:
                reply["result"] = result
        except Exception as e:
            reply["result"] = {
                "isError": True,
                "content": [{"type": "text", "text": str(e)}],
            }
        print(json.dumps(reply), flush=True)


def convert(scene, output):
    from PIL import Image, ImageOps

    if output.suffix.lower() not in (".jpg", ".jpeg", ".png", ".psd"):
        raise ValueError("Expected .jpg .png or .psd")
    with tempfile.TemporaryDirectory() as name:
        d = Path(name)

        def normalize(m):
            file = m[1].strip()
            if not re.fullmatch(r"[\w.-]+\.(?:png|jpe?g|webp)", file, re.I):
                raise ValueError("Expected an adjacent image")
            path = d / (secrets.token_hex(8) + ".png")
            with Image.open(scene.parent / file) as im:
                ImageOps.exif_transpose(im).convert("RGBA").save(path)
            return "|file=" + path.name

        src = d / "input.layer"
        src.write_text(
            re.sub(r"\|file=([^|\n]+)", normalize, scene.read_text(encoding="utf-8")),
            encoding="utf-8",
        )
        target = d / ("render.psd" if output.suffix.lower() == ".psd" else "render.png")
        print(invoke(src, [target]))
        if output.suffix.lower() in (".jpg", ".jpeg"):
            with Image.open(target) as im:
                bg = Image.new("RGB", im.size, "white")
                bg.paste(im, mask=im.getchannel("A"))
                bg.save(output, quality=95, subsampling=0)
        else:
            output.write_bytes(target.read_bytes())


if __name__ == "__main__":
    args = argparse.ArgumentParser()
    sub = args.add_subparsers(dest="command", required=True)
    ui = sub.add_parser("studio")
    ui.add_argument("--port", type=int, default=0)
    ui.add_argument("--lang", choices=["en", "ru", "es", "de", "fr", "pt", "zh"])
    ui.add_argument("--no-open", action="store_true")
    agent = sub.add_parser("mcp")
    agent.add_argument("--out", type=Path, default=Path.cwd() / "layer-output")
    bridge = sub.add_parser("convert")
    bridge.add_argument("scene", type=Path)
    bridge.add_argument("output", type=Path)
    packed = sub.add_parser("render", help="Render a Studio .layerpack as PNG or PSD")
    packed.add_argument("project", type=Path)
    packed.add_argument("outputs", nargs="+", type=Path)
    batch = sub.add_parser("batch")
    batch.add_argument("folder", type=Path)
    batch.add_argument("--out", type=Path, required=True)
    a = args.parse_args()
    if a.command == "render":
        try:
            project = json.loads(a.project.read_bytes())
            if any(
                path.suffix.lower() not in (".psd", ".png")
                or path.resolve() == a.project.resolve()
                for path in a.outputs
            ):
                raise ValueError("Choose .png or .psd outputs")
            for path in a.outputs:
                info, content = render(
                    project["scene"], project.get("assets", {}), path.suffix.lower()[1:]
                )
                path.write_bytes(content)
                print(path, info)
        except (ValueError, KeyError, TypeError, OSError) as exc:
            raise SystemExit(str(exc))
    if a.command == "batch":
        items = sorted(a.folder.glob("*.layer"))
        if not items:
            raise SystemExit("No .layer files")
        a.out.mkdir(parents=True, exist_ok=True)
        for src in items:
            print(
                src.name,
                invoke(src, [a.out / (src.stem + ".png"), a.out / (src.stem + ".psd")]),
            )
    if a.command == "studio":
        serve(a.port, not a.no_open, a.lang)
    if a.command == "mcp":
        mcp(a.out)
    if a.command == "convert":
        convert(a.scene, a.output)
