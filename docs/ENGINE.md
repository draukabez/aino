# Engine, Studio and build notes

Aino takes its name from Akseli Gallen-Kallela’s 1891 triptych *The Aino Myth*. We drew the [icon](../brand/Aino.layer) in Aino Studio. Open it to edit the Bézier curves, gradients and clipping masks. Run `python3 tools/icons.py` from the project root to rebuild the PNG and multi-size ICO with the bundled Aino renderer.

Upgrading from Layer? The renderer is now `bin/aino`. The `bin/layer` launcher, `layer.py` bridge, existing project extensions, recovery folder and MCP tool names remain available.

## Languages

Run `python3 layer.py studio --lang en` for the English demo. Studio offers English, Russian, Spanish, French, German, Portuguese and Simplified Chinese. Use the language selector in the top bar at any time. The launch flag overrides your saved preference, followed by browser language and an English fallback. The setting is stored locally in a cookie on 127.0.0.1.

The native fonts cover Cyrillic, common accented Latin letters and selected punctuation. Studio uses browser fonts for other scripts and includes the rendered text in the layerpack. Reopen the project in Studio to edit the text. Install fonts for the intended script on the editing computer. Browser-shaped text supports basic alignment, spacing, scale and slant. Custom kerning, arc, justification and CSV substitutions require the native fonts.

## New in 0.3

- Rattle now renders cubic Bézier paths, pressure-sensitive procedural brushes, shared subscenes, four liquify modes, a nine-pin mesh and projective transforms. The 12 new filters support ordered, adjustable stacks. The text renderer adds Source Serif 4, per-position kerning, justification, slant, baseline, arc and decorations.
- Open [Tide](../examples/tide.layer) for a layered example. In Studio use P for the pen, B for brush presets, F for transform and mesh, U for liquify, T for type, V for layer properties. Use Ctrl+K to find a tool or layer.
- Studio writes up to 10 local recovery files in `~/.layer/recovery` (override with `LAYER_DRAFTS`). The most recent valid preview of each edited document replaces its previous draft. Drafts contain the referenced assets. Commit smart-object edits before closing and use Ctrl+S to keep a permanent copy.
- Retain the native source or layerpack for editing. A PSD contains rasterized instances, not editable Photoshop smart objects. The native format accepts a single level of embedded smart objects.

## Features from 0.2

- Select by shape, lasso or connected colour. Clip, feather, transform and erase via masks. Key a solid background with adjustable edge cleanup.
- Clone, heal, paint, dodge, burn and soften with local patches. Grade a non-destructive adjustment layer with master and channel curves, levels, colour and detail controls.
- Copy styles across layers. Try outlines, shadow, glow and bevel in [Afterglow](../examples/afterglow.layer). Search commands and layers with Ctrl+K. Keep snapshots in memory during the session.
- Open the default Altitude poster, use Ctrl+K to find “Batch designs” and paste [this CSV](../examples/series.csv) to export editable variants. Up to 24 designs per ZIP.
- Render a saved project directly with `python3 layer.py render project.layerpack image.png design.psd`.


## Run

Extract the complete package. Use Linux x86-64 with AVX2 or WSL2. The shipped executable needs no Python runtime. Studio and MCP use Python 3.10+ and its standard library.

```bash
chmod +x bin/aino build.sh
bin/aino examples/altitude.layer poster.png poster.psd
python3 layer.py studio
```

On Windows, install a WSL2 Linux distribution with Python 3.10+ and launch Start-Windows.cmd. The editor saves .layer sources or self-contained .layerpack JSON with embedded images. PNG, JPEG, WebP and PSD exports are separate from the source.

## Architecture and limits

- src/ contains the Rattle engine. It parses scenes, renders Manrope outlines, shapes, images and brush paths, applies effects and 19 blend modes, and reads and writes PNG and a subset of PSD.
- PSD v1 export uses raster RGB8 layers with PackBits channels, Unicode names, masks, groups and a merged preview. Source text, paths and effects stay parametric in the scene. The importer accepts a subset of RAW and RLE RGB8 files and bakes masks into alpha. Adjustment layers export as rendered pixels. Partially transparent composites may differ after recomposition. Keep the original file. Unsupported Photoshop features can be rejected or lost. No claim of full round-trip fidelity.
- Native PNG input supports non-interlaced 8-bit RGB, RGBA, grayscale and gray-alpha. The CLI writes stored DEFLATE blocks. Studio recompresses PNG data via Python zlib. Browser codecs handle JPEG and WebP. Optional CLI JPEG conversion uses Pillow.
- layer.py bridges the engine to Studio, MCP and batch rendering. studio/ contains vanilla HTML, JS and CSS. No remote fonts, accounts or AI service required.
- The release build uses --unproved. Rattle is a research preview. The contracts in src/kernel.rt have not been formally checked. Treat all input as trusted. Keep Studio on loopback. Use a new directory for --unpack and dedicated output paths.

## Build from source

The CLI uses the Rust dialect of Rattle in .rt files and a separate explicit Rattle contract module. It is compiled by Rattle itself. The compiler is not included. The build was tested with [Anthropic Rattle](https://github.com/anthropics/rattle) at 3237c1496bb7566637d2bacf51c67d8c984d4e56 using the [Decryptu prebuilt](https://github.com/Decryptu/rattle-prebuilt) compiler with SHA-256 f33002fbf311d44a0c1d4df229dbcbed5bdb06e401a992fb12f615fdc35747e0. To bootstrap from source follow the upstream instructions for that revision. Set RATTLE_HOME to the directory that holds both build/rattle and library.

```bash
export RATTLE_HOME=/absolute/path/to/rattle/rattle
bash build.sh release
bin/aino --version
```

The script compiles the library crates directly with the compiler and uses -O3 --whole-program for release. GNU strip is optional. No Bazel registry access is needed for this step. Font outlines are already included. To regenerate them install fonttools and run `python3 tools/font.py /path/to/Manrope-variable.ttf` using [Manrope](https://github.com/google/fonts/tree/main/ofl/manrope).

For the additional outlines, use [Source Serif 4](https://github.com/google/fonts/tree/main/ofl/sourceserif4) and `python3 tools/font.py "/path/to/SourceSerif4[opsz,wght].ttf" --serif`.

## Tests and measurements

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r tests/requirements.txt
python3 -m unittest discover -s tests
python3 tools/bench.py
pip install playwright
python3 -m playwright install chromium
python3 tests/studio.py
python3 tests/studio_pro.py
python3 tests/studio_03.py
python3 tests/studio_i18n.py
```

Each UI test also accepts CHROMIUM as an executable path. The engine suite uses Pillow and psd-tools to inspect output independently. It covers Unicode, transparency, PNG decoding, PSD recomposition and import, blending, invalid scenes, MCP stdio, batch and JPEG. Tested on Linux, without Adobe software. The benchmark measures five process launches per scene after one warm-up, including PNG and PSD writes.

## MCP stdio

[Complete setup and first render](MCP.md)

Use absolute paths and merge this entry into your client configuration.

```json
{"mcpServers":{"aino":{"command":"python3","args":["/path/to/Aino/layer.py","mcp","--out","/path/to/output"]}}}
```

Call `layer_guide`, then `layer_check` and `layer_render` with a scene string. Include an optional `assets` map for PNG inputs. Aino writes a new directory with editable source, PNG, layered PSD and, when assets are supplied, a portable layerpack. For WSL see docs/mcp-windows.json.

Replay a Studio project via the official Python MCP client with `python3 -m pip install "mcp>=1.12,<2"` and `python3 tools/replay_mcp.py project.layerpack`. The client reads image data locally. Some chat clients limit tool message sizes, so use the script for large photographs. The server renders the given edits. An external agent or the person writing the scene chooses layers, masks and effects.

## Licensing

Original Layer and Aino code is provided under MIT. Embedded Manrope and Source Serif 4 outlines retain SIL OFL 1.1 in fonts/OFL.txt and fonts/SourceSerif-OFL.txt. Rattle and runtime notices are in licenses/. This is an independent experimental project.
