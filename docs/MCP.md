# Connect an agent to Aino

The agent writes a scene. Aino checks it and renders files locally. You can reopen the result in Studio and keep editing. No model or API key is bundled.

## 1. Check the renderer

Use x86-64 Linux with AVX2, or a WSL2 Linux shell on Windows. The bridge needs Python 3.10 or later. Run these commands in the extracted project directory.

```bash
sha256sum -c SHA256SUMS
chmod +x bin/aino
bin/aino --version
python3 --version
```

## 2. Add the stdio server

For clients that use `mcpServers`, merge the following entry into the existing configuration. Replace both paths with absolute paths and restart the client. Pick an output directory where the client can read the results.

```json
{
  "mcpServers": {
    "aino": {
      "command": "python3",
      "args": ["/absolute/path/to/aino/layer.py", "mcp", "--out", "/absolute/path/to/aino/out"]
    }
  }
}
```

[Linux config](mcp-linux.json) · [Windows config for WSL2](mcp-windows.json)

On Windows, the example assumes the project is in `C:\Aino` and Python runs inside the default WSL2 distribution. If your client has separate command and arguments fields, enter each argument separately in the listed order. Keep the server on stdio.

## 3. Make a first image

Try this prompt in your connected client.

> Use Aino to design a 1200 × 800 travel poster. Put an orange sun behind three mountain ridges and set “NORTH” in cream near the top. Keep each ridge, the sun and the type on separate layers. Call layer_guide, validate the scene, then render it. Return the editable scene, PNG preview and layered PSD.

For a reproducible check, call `layer_guide` with `{}`. Then call `layer_check` and `layer_render` with the same JSON below.

```json
{"scene":"canvas|640 360\nrect|Paper|0 0 640 360|#14252E\nellipse|Sun|208 68 224 224|#FF7147\ntext|Title|0 140 640 88|#FFFFFF|size=56|align=center|text=AINO"}
```

Look for a new `design-*` directory under the output path. Open `design.layer` in Studio, inspect `design.png` or send `design.psd` to a raster editor. Ask the agent to change just the Sun color to `#69E4C0` and render again. Each call writes a fresh directory.

## 4. Work with photos

For image layers such as `image|Photo|0 0 640 360|#FFFFFF|file=photo.png`, pass an `assets` object mapping each PNG filename to its standard base64 data, without the data URL prefix. Include it in both calls. The server accepts up to 256 assets and 48 MiB of base64 in total. It also writes a portable `design.layerpack` when assets are provided.

For large projects, keep the image bytes out of chat. Download and unpack the [demo kit](https://github.com/draukabez/aino/releases/download/v0.3.2/Aino-From-Scratch.zip). Pass the path to one of the files in Projects to the optional local Python client.

```bash
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install 'mcp>=1.12,<2'
python3 tools/replay_mcp.py /path/to/Projects/cat.layerpack --out out
```

This last command renders a saved project. To reconstruct every edit from two inputs, follow the Replay instructions in the demo kit instead. The kit includes a small interactive client that translates brush coordinates and other commands into Aino scenes.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| The client lists no tools | Confirm the absolute path and Python version, then restart the client. |
| Permission denied | Run `chmod +x bin/aino` in the project directory. |
| Illegal instruction | Check that the Linux CPU exposes AVX2. |
| A photo fails validation | Use a simple PNG filename and raw base64. See the [format guide](FORMAT.md) for accepted names and color modes. |

Use trusted input only. Keep Studio on loopback. Aino writes files on the machine where the server runs.
