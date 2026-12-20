<div align="center">
  <img src="studio/aino.png" width="82" height="82" alt="Aino">
  <h1>Aino</h1>
  <p><strong>Photoshop-style editing in a 1.38 MB Rattle engine.</strong></p>
  <p>Paint in your browser. Edit the same scene with an AI agent. Export a layered PSD.</p>
  <p><a href="https://github.com/draukabez/aino/releases/latest"><strong>Download Aino</strong></a> &nbsp; · &nbsp; <a href="#quick-start">Quick start</a> &nbsp; · &nbsp; <a href="docs/MCP.md">Connect MCP</a> &nbsp; · &nbsp; <a href="docs/FORMAT.md">Scene format</a></p>
</div>

https://github.com/user-attachments/assets/a9e7612f-575f-4767-9f2c-00cd119123fd

<p align="center"><a href="https://github.com/draukabez/aino/releases/download/v0.3.2/Aino-From-Scratch-EN.mp4"><strong>▶ Full demo · 1:35 · 1080p</strong></a> &nbsp; · &nbsp; <a href="https://github.com/draukabez/aino/releases/download/v0.3.2/Aino-From-Scratch.zip">Get the photos, projects and command replay</a></p>

Aino stores a composition as plain text. Change the light on a single layer, review the edit in a diff, then render the whole scene again. The same local engine powers the command line, Studio and the Model Context Protocol server.

**1,378,136 bytes** is the size of the standalone Linux renderer. Studio adds a browser interface and a Python bridge. The renderer runs without Python. No cloud account, GPU or model is required.

## Quick start

Use **Linux x86-64 with AVX2** or **Windows with WSL2**. Download the [release package](https://github.com/draukabez/aino/releases/latest) and open its extracted directory, or clone the repository.

```bash
git clone https://github.com/draukabez/aino.git
cd aino
sha256sum -c SHA256SUMS
chmod +x bin/aino bin/layer build.sh
bin/aino examples/altitude.layer poster.png poster.psd
```

For Studio, run the following command with Python 3.10 or later. The server uses the standard library and opens a local browser tab.

```bash
python3 layer.py studio --lang en
```

On Windows, run the commands inside WSL2 or double-click `Start-Windows.cmd` with a WSL2 Linux distribution and Python already installed. Open [Tide](examples/tide.layer) and press **Ctrl+K** to find a tool. Save a **.layerpack** to keep source and images together.

## Three edits, two inputs each

Each edit starts with one photograph and a single AI-generated object or surface. The original lighting in each insert stays visible. Aino builds the masks, additional shadows and highlights during the edit.

### 01 &nbsp; Puppy → Ginger cat

![Before and after. A black puppy on a lawn becomes a ginger cat with grass in front of its paws.](media/cat.jpg)

First, rebuild the empty lawn from two masked areas of the original photo. Paint the shadow before placing the cat. Clip a green tint to the lower fur and bring individual grass blades back over the paws. **8 layers.**

### 02 &nbsp; Orange → Pomegranate

![The upper orange in a basket of fruit is replaced with a pomegranate.](media/fruit.jpg)

Paint contact shade on the lime, set the direction of the cast shadow and use two Screen strokes for reflected light. **6 layers.** Photo adapted from [Frtpsk.jpg](https://commons.wikimedia.org/wiki/File:Frtpsk.jpg) by Soundharya Jaisankar, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

### 03 &nbsp; Latte → Lemon tea

![Latte art and lemon tea in the same white cup on a wooden table.](media/tea.jpg)

Keep the original cup and saucer. Fit the tea with a feathered ellipse, bend its reflection with Liquify and soften a dark ring against the inside of the cup. **5 layers.**

[View a full-size frame](media/studio.jpg)

The film pairs an accelerated, automated Studio recording with a replay of actual MCP commands. The client reran the recorded brush coordinates in separate sessions. **All three final PNG pairs matched pixel for pixel** after decoding. The [demo kit](https://github.com/draukabez/aino/releases/download/v0.3.2/Aino-From-Scratch.zip) includes the normal-speed recordings, editable projects, six photos and verification hashes. [Photo credits](media/CREDITS.txt)

## Give your agent a canvas

Merge this entry into your MCP client's configuration. Replace both paths with absolute paths on the server machine.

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

> Use Aino to make a sunset poster. Keep the sky, sun, mountains and headline on separate layers. Check the scene, render a PNG and layered PSD, then give me the editable source.

The agent calls `layer_guide` for syntax, `layer_check` to validate and `layer_render` to write the files. Each render gets a new directory. Include PNG assets to receive a portable layerpack too.

[Step-by-step MCP guide](docs/MCP.md) · [Windows configuration](docs/mcp-windows.json) · [Python replay client](tools/replay_mcp.py)

## Inside the editor

| Task | Tools |
| --- | --- |
| Select and composite | Lasso, color key, clipping, feathered masks, 19 blend modes |
| Paint and retouch | Pressure-sensitive brushes, clone, heal, dodge and burn |
| Reshape | Bézier paths, perspective, nine-pin meshes, four Liquify modes |
| Grade and light | Curves, levels, adjustment layers, filter stacks, shadows and glows |
| Set type | Manrope and Source Serif 4, kerning, tracking, curved text |
| Ship variants | CSV batches, PNG, JPEG, WebP and layered RGB8 PSD |

## How fast is a render?

| Scene | Median time |
| --- | ---: |
| [Hello](examples/hello.layer) | 51.6 ms |
| [Cover](examples/cover.layer) | 383.9 ms |
| [Afterglow](examples/afterglow.layer) | 428.9 ms |
| [Tide](examples/tide.layer) | 519.1 ms |
| [Altitude](examples/altitude.layer) | 660.8 ms |

One Linux test environment with an Intel Xeon Platinum 8573C. Each sample starts a new process and writes both PNG and PSD. Medians use five measured runs after one warm-up per scene. Run `python3 tools/bench.py` to measure your machine.

## Source and limits

The [Rattle engine](src/) handles scene parsing, drawing, effects and PNG/PSD I/O. [Studio](studio/) uses HTML, CSS and JavaScript. [layer.py](layer.py) connects the engine to Studio, MCP and batch rendering. [Build from source and run the tests](docs/ENGINE.md#build-from-source).

Keep the native scene for editing. PSD export rasterizes text, paths and effects, and import supports a subset of RGB8 PSD. Aino is an independent experimental editor. This build uses Rattle's `--unproved` mode. Work with trusted inputs and keep Studio on loopback.

[MIT license](LICENSE) · [Font licenses](fonts/) · [Runtime notices](licenses/) · [Media credits](media/CREDITS.txt)
