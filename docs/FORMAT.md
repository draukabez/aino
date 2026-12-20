# Aino scene format 0.3

UTF-8, one command per line, bottom layer first. Separate fields with the vertical bar. No quotes, embedded vertical bars or multiline values. Empty lines and lines starting with // are ignored. Canvas coordinates are integer pixels measured from the top left. Shapes, masks and effect settings are editable in the source. Photoshop receives raster layers.

```text
canvas|800 500
rect|Paper|0 0 800 500|#19182D|to=#5540B5|axis=diagonal
group|Card
rect|Surface|100 100 600 300|#FFFFF8|radius=28|shadow=0 12 20 #00000066
text|Headline|110 160 580 120|#1D1930|size=64|align=center|text=Hello
ellipse|Dot|380 307 40 40|#FF7147
end
```

Layer syntax is `kind|name|x y width height|#RRGGBB|key=value|key=value`. Optional alpha uses #RRGGBBAA. Group names use `group|Name`, closed by `end`. Groups are pass-through and can nest five levels.

- rect and ellipse accept to=#RRGGBBAA, axis=x/y/diagonal/radial, ring=width. Rectangles support radius=px.
- text requires text=Hello. size=32 means cap height. Use weight=bold or regular, spacing=0 and align=left/center/right. Manrope Latin and Cyrillic. Allow room in the box for accents and descenders. Text outside the box clips.
- polygon and stroke use points=10,10 80,40 20,80 in layer-local pixels. Strokes accept brush=5. Up to 2048 points. Width and height clip the points.
- image requires file=photo.png. Keep a local 8-bit RGB, gray or RGBA non-interlaced PNG beside the scene. The image scales to fit the exact box. Keep the color field as #FFFFFF. For MCP, attach PNG bytes using the assets argument.
- Common options include opacity=0..100, hidden=0/1, flip=x/y/none, gain=-255..255, sat=0..300, contrast=0..300, noise=0..128, blur=0..200, shadow=dx dy radius #RRGGBBAA, mask=ellipse x y w h or mask=rect x y w h. Use a zero-offset shadow for glow. Mask coordinates are local.
- blend=normal, multiply, screen, overlay, darken, lighten, difference, hardlight, add, subtract, softlight, exclusion, dodge, burn, linearburn, linearlight, pinlight, hardmix or divide.
- Canvas dimensions 1..8192 with a 16,777,216 pixel limit, up to 256 records, 64 million layer pixels including padding. Keep text short (512 glyphs maximum). The Studio limits requests to 48 MiB.

For MCP, call layer_check before layer_render. Pass the whole source as the scene argument. For image and mask inputs, also pass `assets` as a JSON object mapping adjacent names such as `photo.png` to standard base64 strings without a data URL prefix. Include the same assets in both calls. Use ASCII letters, numbers, underscores, dots or hyphens, starting with a letter, digit, hyphen or underscore, up to 100 characters before the lowercase .png extension. Paths, design.png and result.png are forbidden. Maximum 256 files and 48 MiB of base64. Render returns paths to the scene, PNG, PSD and, for scenes with supplied assets, a Studio layerpack. There is no network asset loader. To change only the headline, edit text= on its existing row.

## 0.2 options

- Use `adjust|Grade|0 0 800 500|#FFFFFF|temp=10|contrast=115` to grade the visible result so far. Mask and opacity control the contribution. Aino preserves the underlying alpha. PSD stores a rendered layer.
- Use `angle=30` for clockwise degrees, `skew=20` for horizontal shear in percent before rotation, `clip=1` for the preceding layer's opacity and shape. `locked=1` is an editor flag.
- A literal backslash followed by n in a text value starts a new line. `leading=145` specifies the line step as a percentage of the type size.
- `mask=polygon 0,0 100,0 50,80` uses local coordinates. `maskfile=mask.png` scales a PNG mask to the layer, using red times alpha. `feather=0..200` and `invertmask=1` apply after mask multiplication.
- `keycolor=#00FF00|tolerance=24|softness=25|despill=40` removes nearby RGB colours before grading. Tolerance and softness are 0..255, edge colour cleanup is 0..100. Use the original ungraded colour.
- `border=4|bordercolor=#FFFFFF|bevel=3|depth=75` adds an outer stroke and relief. Stroke width is 0..200 px. Bevel radius is 0..100 px, depth is -200..200.
- Levels use `black=0|white=255|gamma=100`. Black must be below white. Gamma is in hundredths, 10..400. Curves use sorted 8-bit points, for example `curve=0,0 96,115 255,255|blue=0,5 255,252`. Channel names are red, green and blue.
- temp, tint, shadows, highlights and vignette accept -100..100. hue is -360..360 degrees. sharp is 0..500, smooth 0..100, detailradius 1..30 px and pixelate 1..512 px.
- filter accepts none, mono, sepia, negative, solar, threshold, poster or duotone. Solar and threshold use threshold=0..255. Poster uses steps=2..128. Duotone uses low and high RGB colours.

## 0.3 scene commands

These run in the native binary, including in CLI, batch and MCP workflows. Use integer parameters. See examples/tide.layer for a complete scene.

```text
canvas|320 200
object|mark|100 100
ellipse|Base|0 0 100 100|#146B69
path|Arc|0 0 100 100|#FFFFFF|brush=4|knots=16,58,16,58,42,18 84,58,58,18,84,58
endobject
smart|Copy A|20 20 100 100|#FFFFFF|ref=mark
smart|Copy B|170 20 120 120|#FFFFFF|ref=mark|gallery=film:60 amber:30
paint|Ink|0 0 320 200|#DF5341|brush=18|samples=40,140,20 130,152,100 260,142,40
```

- Define a master using `object|id|w h`, scene rows, then `endobject`. Define it before its first use. Unique ids, up to 128 masters, no nested masters. Instances reference the same rendered content. Master canvas pixels and its layer pixels count against the project budget. Instances count as one layer each. Definitions are excluded from the layer pick map and PSD export.
- A `path` has 2..1024 knots. Each tuple holds x,y,inX,inY,outX,outY in layer-local pixels. Use the same coordinates for a point and both controls to make a corner. Set closed=1 for the last-to-first cubic. The optional fill=#RRGGBBAA closes the interior. brush=0..1024 sets outline width in pixels. The layer colour sets the stroke.
- A `paint` layer uses samples=x,y,pressure with 1..8192 space-separated samples. Pressure 0..100 affects radius and flow. brush=1..1024, hardness=0..100, flow=1..100, interval=1..300 percent of diameter, scatter=0..300, jitter=0..100, roundness=1..100, tilt=-360..360 degrees, seed=0..2147483647. Stamps use a deterministic generator. The working limit is 150 million estimated stamp pixels per layer.
- Geometry operates on pixels and masks together. Order is local warp, mesh, quad, skew and rotation. `warp=push:40,40,30,8,2,60 grow:50,50,24,0,0,45` specifies ordered dabs as mode:x,y,radius,dx,dy,power. Modes are push, pinch, grow, twirl. Radius 1..2048, power -100..100. Only push uses dx and dy. Limit 2048 dabs and 80 million affected bounding-box pixels per layer.
- `mesh=0,0 0,0 0,0 0,0 8,-3 0,0 0,0 0,0 0,0` moves the centre pin. Specify nine x,y offsets from a regular 5 by 5 grid in row order, excluding its fixed perimeter. Folded triangles are rejected.
- `quad=0 0 100 15 90 100 5 95` maps the original top left, top right, bottom right and bottom left to four local points. The resulting quadrilateral must be clockwise and convex. Effect padding is projected outside it.
- `gallery=film:60 amber:30` applies filters from left to right with each strength 0..100. Up to 12 stages containing chrome, film, frost, amber, ink, sketch, emboss, split, print, cyan, noir or fade. The stack runs after primary grading.
- Text adds font=manrope/serif, slant=-100..100 and stretch=10..500 in percent, baseline and arc in pixels (-8192..8192), wordspace=-100..500, valign=top/center/bottom, align=justify, decoration=none/underline/strike and per-line `kern=1,-3 4,2` (position 1..511, pixel adjustment before the zero-based character). Source Serif 4 and Manrope contain selected Latin, Cyrillic and punctuation glyphs.
