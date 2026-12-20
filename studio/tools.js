"use strict";
// Studio tools write ordinary scene records and PNG masks. All exports go through Rattle.
const marked = new Set(),
  shots = [],
  overlay = $("selection"),
  screen = $("preview");
let region = null,
  anchor = null,
  opacity = 100,
  hardness = 85,
  tolerance = 34,
  softEdge = 0,
  combine = "replace",
  snapping = false,
  baseline = "",
  readyURL = "",
  compare = false;
Object.assign(paths, {
  transform:
    "M6 4h12M6 20h12M4 6v12M20 6v12M2 2h4v4H2zM18 2h4v4h-4zM2 18h4v4H2zM18 18h4v4h-4zM9 15l6-6m-5 0h5v5",
  path: "M4 4l12 3 4 9-4 4-9-4zM4 4l7 7M10 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0M14 21l7-7",
  paint: "M9 15L19 3q3-1 2 2L11 17m0 0Q11 22 3 21c3-2 0-9 6-6z",
  smart: "M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10m-5-17 9 5",
  liquify: "M3 7C10-2 14 14 21 5M3 13c7-9 11 7 18-2M3 19c7-9 11 7 18-2",
  gallery:
    "M5 10a6 6 0 1 0 12 0 6 6 0 1 0-12 0M2 15a6 6 0 1 0 12 0 6 6 0 1 0-12 0M10 15a6 6 0 1 0 12 0 6 6 0 1 0-12 0",
  adjust: "M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18v18M15 5v14m3-11v8",
  marquee: "M3 8V4h4m4 0h3m4 0h3v4m0 4v2m0 3v3h-4m-4 0h-3m-4 0H3v-4m0-4v-1",
  lasso:
    "M7 16Q2 14 3 9Q5 3 14 4Q22 4 21 10Q20 17 10 17Q4 18 6 15Q9 12 11 17Q12 22 17 21",
  wand: "M3 20L14 9l2 2L5 22zM15 2v3M5 8h3m11-3 2-2m-2 12 2 2M8 3l2 2",
  picker: "M15 4q4-5 6 0l-5 5m-5-3 7 7M14 9 4 18l-1 4 4-1 10-10",
  clone: "M4 20h16M3 17h18l-2-5h-5c0-3 2-4 2-6a4 4 0 0 0-8 0c0 2 2 3 2 6H5z",
  heal: "M4 14 14 4a4 4 0 0 1 6 6L10 20a4 4 0 0 1-6-6zM8 10l6 6M11 7l6 6",
  eraser: "M3 14 14 3l7 7L10 21H8zM9 8l7 7M10 21h11",
  crop: "M6 2v16h16M2 6h16v16M11 13l9-10",
  soften: "M12 2Q5 11 5 15a7 7 0 0 0 14 0Q19 11 12 2zM9 15q0 2 2 3",
  dodge: "M12 4a5 5 0 1 1-1 0zM9 13l-6 8",
  burn: "M5 11q-3 6 4 10h6q6-1 6-7l-4-9q-3-3-3 1l2 6-5-9q-3-2-2 2l3 7-5-6q-4-1-2 2l4 6-4-3",
  clock: "M3 10a9 9 0 1 1 0 5M3 4v6h6M12 7v5l4 2",
  grid: "M3 3h18v18H3zM9 3v18M15 3v18M3 9h18M3 15h18",
  compare: "M10 4H3v16h7M14 4h7v16h-7M12 2v20",
  lock: "M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3",
  fill: "M4 12l8-8 8 8-8 8zM4 12h16M5 2l7 8M20 17q-4 4 0 5 4-1 0-5",
  set: "M4 4h16v5H4zM4 13h7v7H4zM15 13h5v7h-5z",
  hand: "M5 14V8q0-2 2-1l1 5V4q1-2 3 0v7-9q2-1 3 1v8-7q3-1 3 2v7l2-4q3-1 2 2l-3 8-3 3H9L3 15q-1-3 2-1z",
});
const tools = [
  ["move", tr("Перемещение"), "V"],
  ["hand", tr("Рука"), "H"],
  ["transform", tr("Свободная трансформация"), "F"],
  ["liquify", tr("Пластика"), "U"],
  ["marquee", tr("Прямоугольное выделение"), "M"],
  ["oval", tr("Овальное выделение"), "", "ellipse"],
  ["lasso", tr("Лассо"), "L"],
  ["wand", tr("Волшебная палочка"), "W"],
  ["crop", tr("Кадрирование"), "C"],
  ["picker", tr("Пипетка"), "I"],
  ["brush", tr("Кисть"), "B", "pen"],
  ["eraser", tr("Ластик"), "E"],
  ["clone", tr("Штамп"), "S"],
  ["heal", tr("Восстанавливающая кисть"), "J"],
  ["dodge", tr("Осветлитель"), ""],
  ["burn", tr("Затемнитель"), ""],
  ["soften", tr("Размытие"), ""],
  ["fill", tr("Заливка"), "G"],
  ["path", tr("Перо"), "P"],
  ["addText", tr("Текст"), "T", "text"],
  ["addRect", tr("Прямоугольник"), "R", "rect"],
  ["addEllipse", tr("Эллипс"), "O", "ellipse"],
  ["image", tr("Добавить изображение"), "", "image"],
];
const toolTitle = (t) => tools.find((a) => a[0] === t)?.[1] || t;
const free = ["brush", "clone", "heal", "eraser", "dodge", "burn", "soften"];
const selectTools = ["marquee", "oval", "lasso", "wand"];
function make(tag, parent, txt = "", cls = "") {
  let el = document.createElement(tag);
  el.className = cls;
  el.textContent = txt;
  parent.append(el);
  return el;
}
function btn(parent, title, fn, glyph, id) {
  const el = make("button", parent, glyph ? "" : title);
  el.type = "button";
  el.title = title;
  el.setAttribute("aria-label", title);
  if (id) el.id = id;
  if (glyph) el.append(icon(glyph));
  el.onclick = async (e) => {
    try {
      await fn(e);
    } catch (e) {
      status(e.message, true);
    }
  };
  return el;
}
function toolbutton(parent, id, title, glyph, fn) {
  return btn(parent, title, fn, glyph, id);
}
for (const [id, title, key, glyph] of tools) {
  let el = $(id);
  if (el) $("rail").append(el);
  else el = toolbutton($("rail"), id, title, glyph || id, () => setTool(id));
  el.title = title + (key ? "  (" + key + ")" : "");
  el.setAttribute("aria-label", title);
  if (["marquee", "brush", "addText"].includes(id)) el.classList.add("divider");
}
const topbar = document.querySelector("nav");
const colorInput = make("input", $("rail"));
colorInput.type = "color";
colorInput.value = brushColor;
colorInput.title = tr("Цвет кисти и заливки");
colorInput.id = "foreground";
colorInput.onchange = () => {
  brushColor = colorInput.value;
  controls();
};
const headtool = make("b", topbar, "", "current");
headtool.id = "activeTool";
const quick = make("div", topbar, "", "quick");
toolbutton(
  topbar,
  "newAdjust",
  tr("Корректирующий слой"),
  "adjust",
  adjustLayer,
);
toolbutton(topbar, "toggleGuides", tr("Сетка и привязка"), "grid", () => {
  snapping = !snapping;
  $("guides").hidden = !snapping;
  $("toggleGuides").classList.toggle("active", snapping);
});
toolbutton(
  topbar,
  "compare",
  tr("Сравнить с исходником"),
  "compare",
  toggleCompare,
);
toolbutton(topbar, "history", tr("История и снимки"), "clock", historyDialog);
toolbutton(topbar, "series", tr("Серия макетов"), "set", variantsDialog);
const bank = make("div", $("props").parentElement, "", "scroll");
bank.append($("props"), $("extra"));
const tips = make("div", work, "", "hint");
tips.hidden = true;
const bar = make("div", board, "", "split");
bar.hidden = true;
const wipe = make("input", topbar);
wipe.type = "range";
wipe.value = 50;
wipe.hidden = true;
wipe.id = "wipe";
wipe.oninput = () => {
  bar.style.left = wipe.value + "%";
  $("baseline").style.clipPath = "inset(0 " + (100 - wipe.value) + "% 0 0)";
};
function toggleCompare() {
  if (!baseline) return;
  compare = !compare;
  bar.hidden = wipe.hidden = $("baseline").hidden = !compare;
  $("baseline").src = baseline;
  $("compare").classList.toggle("active", compare);
  wipe.oninput();
  frame();
}
function canvas(w = doc.w, h = doc.h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}
function current() {
  if (!readyURL || readyURL !== url || !map)
    throw Error(tr("Дождитесь рендера"));
  let c = canvas();
  c.getContext("2d").drawImage(screen, 0, 0);
  return c;
}
function resetWorkspace() {
  if (compare) toggleCompare();
  if (baseline) URL.revokeObjectURL(baseline);
  baseline = "";
  readyURL = "";
  shots.length = 0;
  marked.clear();
  anchor = null;
  bank.scrollTop = 0;
  resetSelection();
  $("filterLayers").value = "";
}
function pixelReady() {
  readyURL = url;
  if (!baseline)
    baseline = URL.createObjectURL(new Blob([lastPNG], { type: "image/png" }));
  histogram();
}
function put(c) {
  const f = "pixel-" + crypto.randomUUID() + ".png";
  assets[f] = c.toDataURL("image/png").split(",")[1];
  return f;
}
function patch(c, x, y, name, opts = {}) {
  const row = {
    kind: "image",
    name,
    color: "#FFFFFF",
    x,
    y,
    w: c.width,
    h: c.height,
    options: { file: put(c), ...opts },
  };
  remember();
  doc.rows.push(row);
  sel = doc.rows.length - 1;
  marked.clear();
  refresh();
}
function resetSelection() {
  region = null;
  overlay.hidden = true;
  ctx.clearRect(0, 0, ink.width, ink.height);
}
function selectMask(m) {
  region = m;
  overlay.width = doc.w;
  overlay.height = doc.h;
  overlay.hidden = false;
  const g = overlay.getContext("2d");
  g.drawImage(m, 0, 0);
  g.globalCompositeOperation = "source-in";
  g.fillStyle = "#51beff55";
  g.fillRect(0, 0, m.width, m.height);
  g.globalCompositeOperation = "source-over";
  const a = m.getContext("2d").getImageData(0, 0, m.width, m.height).data,
    W = m.width;
  const edges = g.getImageData(0, 0, m.width, m.height),
    q = edges.data;
  for (let j = 3; j < a.length; j += 4) {
    if (
      a[j] > 127 &&
      (a[j - 4] < 128 ||
        a[j + 4] < 128 ||
        a[j - W * 4] < 128 ||
        a[j + W * 4] < 128 ||
        j < 4 * W ||
        j >= a.length - 4 * W)
    ) {
      q[j - 3] =
        q[j - 2] =
        q[j - 1] =
          ((j >> 2) + Math.floor(j / 4 / W)) % 8 < 4 ? 250 : 10;
      q[j] = 255;
    }
  }
  g.putImageData(edges, 0, 0);
  controls();
}
function regionOp(m, mode = combine) {
  if (region && mode !== "replace") {
    const c = canvas(),
      g = c.getContext("2d");
    g.drawImage(region, 0, 0);
    g.globalCompositeOperation =
      mode === "add"
        ? "source-over"
        : mode === "subtract"
          ? "destination-out"
          : "destination-in";
    g.drawImage(m, 0, 0);
    m = c;
  }
  selectMask(m);
}
function inverse() {
  const m = canvas(),
    g = m.getContext("2d");
  g.fillStyle = "white";
  g.fillRect(0, 0, m.width, m.height);
  if (region) {
    g.globalCompositeOperation = "destination-out";
    g.drawImage(region, 0, 0);
  }
  selectMask(m);
}
function regionBox(m) {
  const w = m.width,
    h = m.height,
    a = m.getContext("2d").getImageData(0, 0, w, h).data;
  let l = w,
    r = -1,
    t = h,
    b = -1;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      if (a[(y * w + x) * 4 + 3]) {
        l = Math.min(l, x);
        r = Math.max(r, x);
        t = Math.min(t, y);
        b = Math.max(b, y);
      }
    }
  if (r < l) throw Error(tr("Пустое выделение"));
  return [l, t, r - l + 1, b - t + 1];
}
function extract(c, name, opts = {}) {
  const [x, y, w, h] = regionBox(c),
    small = canvas(w, h);
  small.getContext("2d").drawImage(c, -x, -y);
  patch(small, x, y, name, opts);
}
function restrict(c, m = region) {
  if (m) {
    const g = c.getContext("2d");
    g.globalCompositeOperation = "destination-in";
    g.drawImage(m, 0, 0);
    g.globalCompositeOperation = "source-over";
  }
  return c;
}
function copyPixels() {
  const c = restrict(current());
  extract(c, tr("Фрагмент"));
  resetSelection();
  choose(sel);
}
function localMask(l, m) {
  if (l.options.quad || l.options.warp || l.options.mesh)
    throw Error(tr("Создайте маску до деформации слоя"));
  const c = canvas(l.w, l.h),
    g = c.getContext("2d");
  g.translate(l.w / 2, l.h / 2);
  g.transform(1, 0, -Number(l.options.skew || 0) / 100, 1, 0, 0);
  g.rotate((-Number(l.options.angle || 0) * Math.PI) / 180);
  g.drawImage(m, -l.x - l.w / 2, -l.y - l.h / 2);
  return c;
}
function applyMask() {
  const l = doc.rows[sel];
  if (!l || l.options.locked === "1" || !region)
    throw Error(tr("Сначала выберите слой и область"));
  const mask = localMask(l, region);
  remember();
  l.options.maskfile = put(mask);
  delete l.options.invertmask;
  delete l.options.mask;
  l.options.feather = softEdge;
  resetSelection();
  choose(sel);
  render();
}
function adjustLayer() {
  const o = {};
  if (region) {
    o.maskfile = put(region);
    o.feather = softEdge;
    resetSelection();
  }
  add("adjust", {
    x: 0,
    y: 0,
    w: doc.w,
    h: doc.h,
    name: tr("Коррекция"),
    options: o,
  });
  bank.scrollTop = 0;
}
function wand(x, y, global) {
  const c = current(),
    g = c.getContext("2d"),
    a = g.getImageData(0, 0, doc.w, doc.h),
    d = a.data,
    W = doc.w,
    H = doc.h;
  const first = (x + y * W) * 4,
    seldata = g.createImageData(W, H),
    q = seldata.data,
    seen = new Uint8Array(W * H),
    stack = new Uint32Array(W * H);
  let n = 0;
  function check(i) {
    if (seen[i]) return;
    seen[i] = 1;
    let j = i * 4;
    if (
      Math.max(
        Math.abs(d[j] - d[first]),
        Math.abs(d[j + 1] - d[first + 1]),
        Math.abs(d[j + 2] - d[first + 2]),
        Math.abs(d[j + 3] - d[first + 3]),
      ) <= tolerance
    ) {
      q[j] = q[j + 1] = q[j + 2] = q[j + 3] = 255;
      stack[n++] = i;
    }
  }
  if (global) {
    for (let i = 0; i < W * H; i++) check(i);
  } else {
    check(first / 4);
    while (n) {
      let i = stack[--n];
      if (i % W) check(i - 1);
      if (i % W < W - 1) check(i + 1);
      if (i >= W) check(i - W);
      if (i < W * (H - 1)) check(i + W);
    }
  }
  g.putImageData(seldata, 0, 0);
  return c;
}
function setTool(t) {
  if (drag?.studio) cancelGesture();
  if (compare) toggleCompare();
  if (["transform", "liquify", "path"].includes(t)) prepareStudio(t);
  tool = t;
  drag = null;
  ctx.clearRect(0, 0, ink.width, ink.height);
  bank.scrollTop = 0;
  controls();
}
function snapLayer(l) {
  const near = (6 * doc.w) / board.clientWidth;
  for (let [k, d] of [
    ["x", "w"],
    ["y", "h"],
  ]) {
    for (let f of [0, 0.5, 1]) {
      let target = Math.round((doc[d] - l[d]) * f);
      if (Math.abs(l[k] - target) < near) {
        l[k] = target;
        break;
      }
    }
  }
}
function cropRect(x, y, w, h) {
  if (!w || !h) return;
  remember();
  for (let l of doc.rows)
    if (drawable(l)) {
      l.x -= x;
      l.y -= y;
    }
  doc.w = w;
  doc.h = h;
  zoom = 0;
  resetSelection();
  choose(-1);
  refresh();
}
function drawPath(g, pts, k) {
  const [a, b] = pts[0],
    [x, y] = pts.at(-1);
  g.beginPath();
  if (k === "oval")
    g.ellipse(
      (a + x) / 2,
      (b + y) / 2,
      Math.abs(a - x) / 2,
      Math.abs(b - y) / 2,
      0,
      0,
      Math.PI * 2,
    );
  else if (k === "lasso") {
    g.moveTo(a, b);
    for (const v of pts) g.lineTo(...v);
    g.closePath();
  } else g.rect(a, b, x - a, y - b);
}
let anyColor = false;
function beginTool(e, x, y) {
  if (e.button !== 0) return;
  x = Math.min(doc.w - 1, Math.max(0, x));
  y = Math.min(doc.h - 1, Math.max(0, y));
  try {
    const op = e.shiftKey ? "add" : e.altKey ? "subtract" : combine;
    if (tool === "picker") {
      const v = current().getContext("2d").getImageData(x, y, 1, 1).data;
      brushColor =
        "#" +
        [...v.slice(0, 3)].map((v) => v.toString(16).padStart(2, "0")).join("");
      colorInput.value = brushColor;
      controls();
      return;
    }
    if (tool === "wand") {
      regionOp(wand(x, y, anyColor), op);
      return;
    }
    if (tool === "fill") {
      const m = region || wand(x, y, false),
        c = canvas(),
        g = c.getContext("2d");
      g.fillStyle = brushColor;
      g.fillRect(0, 0, c.width, c.height);
      extract(restrict(c, m), tr("Заливка"), { opacity });
      return;
    }
    if (tool === "clone" || tool === "heal") {
      if (e.altKey || !anchor) {
        anchor = [x, y];
        status(tr("Источник выбран. Проведите по области ретуши."));
        controls();
        return;
      }
    }
    if (
      tool === "eraser" &&
      (!doc.rows[sel] || doc.rows[sel].options.locked === "1")
    )
      throw Error(tr("Выберите незаблокированный слой"));
    drag = {
      pts: [[x, y]],
      op,
      left: work.scrollLeft,
      top: work.scrollTop,
      cx: e.clientX,
      cy: e.clientY,
    };
    if (free.includes(tool)) {
      const stamp = canvas(brushSize + 2, brushSize + 2),
        g = stamp.getContext("2d"),
        r = brushSize / 2;
      const col = "#ffffff";
      g.fillStyle = col;
      if (hardness < 100) {
        const grad = g.createRadialGradient(
          r + 1,
          r + 1,
          (r * hardness) / 100,
          r + 1,
          r + 1,
          r,
        );
        grad.addColorStop(0, col);
        grad.addColorStop(1, col.slice(0, 7) + "00");
        g.fillStyle = grad;
      }
      g.beginPath();
      g.arc(r + 1, r + 1, r, 0, Math.PI * 2);
      g.fill();
      drag.stamp = stamp;
      dab(x, y);
    }
    board.setPointerCapture(e.pointerId);
  } catch (err) {
    status(err.message, true);
    drag = null;
  }
}
function dab(x, y) {
  const r = brushSize / 2 + 1;
  ctx.drawImage(drag.stamp, x - r, y - r);
}
function continueTool(e) {
  if (!drag) return;
  if (tool === "hand") {
    work.scrollLeft = drag.left + drag.cx - e.clientX;
    work.scrollTop = drag.top + drag.cy - e.clientY;
    return;
  }
  const raw = point(e),
    x = Math.max(0, Math.min(doc.w, raw[0])),
    y = Math.max(0, Math.min(doc.h, raw[1]));
  let [a, b] = drag.pts.at(-1);
  if (x === a && y === b) return;
  drag.pts.push([x, y]);
  if (free.includes(tool)) {
    let n = Math.max(
      1,
      Math.ceil(Math.hypot(a - x, b - y) / Math.max(1, brushSize * 0.1)),
    );
    for (let i = 1; i <= n; i++)
      dab(a + ((x - a) * i) / n, b + ((y - b) * i) / n);
  } else {
    ctx.clearRect(0, 0, doc.w, doc.h);
    ctx.save();
    ctx.lineWidth = (1.5 * doc.w) / board.clientWidth;
    ctx.strokeStyle = "white";
    ctx.fillStyle = "#4098ff33";
    drawPath(ctx, drag.pts, tool);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([6, 6]);
    ctx.strokeStyle = "#121426";
    ctx.stroke();
    ctx.restore();
  }
}
function blurCanvas(c, r) {
  const out = canvas(c.width, c.height),
    g = out.getContext("2d");
  g.filter = "blur(" + r + "px)";
  g.drawImage(c, 0, 0);
  return out;
}
async function retouch(d, mode) {
  const mask = canvas();
  mask.getContext("2d").drawImage(ink, 0, 0);
  restrict(mask);
  if (mode === "eraser") {
    const layer = doc.rows[sel],
      m = localMask(layer, mask),
      old = canvas(layer.w, layer.h),
      g = old.getContext("2d");
    if (layer.options.maskfile) {
      const im = new Image();
      im.src = "data:image/png;base64," + assets[layer.options.maskfile];
      await im.decode();
      g.drawImage(im, 0, 0, layer.w, layer.h);
    } else {
      g.fillStyle = "white";
      g.fillRect(0, 0, layer.w, layer.h);
    }
    if (doc.rows[sel] !== layer) return;
    g.globalCompositeOperation =
      layer.options.invertmask === "1" ? "source-over" : "destination-out";
    g.globalAlpha = opacity / 100;
    g.drawImage(m, 0, 0);
    remember();
    layer.options.maskfile = put(old);
    refresh();
    return;
  }
  const src = current(),
    result = canvas(),
    g = result.getContext("2d");
  if (mode === "clone" || mode === "heal") {
    const dx = d.pts[0][0] - anchor[0],
      dy = d.pts[0][1] - anchor[1];
    g.drawImage(src, dx, dy);
    if (mode === "heal") {
      const r = Math.max(2, brushSize * 0.28),
        [x, y, w, h] = regionBox(mask);
      const pixels = g.getImageData(x, y, w, h),
        a = pixels.data;
      const low = blurCanvas(result, r)
        .getContext("2d")
        .getImageData(x, y, w, h).data;
      const target = blurCanvas(src, r)
        .getContext("2d")
        .getImageData(x, y, w, h).data;
      for (let i = 0; i < a.length; i += 4)
        for (let k = 0; k < 3; k++) a[i + k] += target[i + k] - low[i + k];
      g.putImageData(pixels, x, y);
    }
  } else if (mode === "soften") {
    g.drawImage(blurCanvas(src, Math.max(1, brushSize / 8)), 0, 0);
  } else {
    g.filter = "brightness(" + (mode === "dodge" ? 1.25 : 0.75) + ")";
    g.drawImage(src, 0, 0);
  }
  extract(restrict(result, mask), toolTitle(mode), { opacity });
}
async function finishTool(e) {
  if (!drag) return;
  const d = drag;
  drag = null;
  try {
    if (tool === "hand") return;
    if (free.includes(tool)) {
      await retouch(d, tool);
      return;
    }
    const [x, y] = d.pts[0],
      [a, b] = d.pts.at(-1);
    if (tool === "crop") {
      cropRect(
        Math.min(x, a),
        Math.min(y, b),
        Math.abs(x - a),
        Math.abs(y - b),
      );
      return;
    }
    if (d.pts.length < 2) return;
    const c = canvas(),
      g = c.getContext("2d");
    drawPath(g, d.pts, tool);
    g.fillStyle = "white";
    g.fill();
    regionOp(c, d.op);
  } catch (err) {
    status(err.message, true);
  } finally {
    ctx.clearRect(0, 0, doc.w, doc.h);
  }
}
function selectRow(i, e) {
  if (e.shiftKey && sel >= 0) {
    for (let j = Math.min(i, sel); j <= Math.max(i, sel); j++)
      if (drawable(doc.rows[j])) marked.add(j);
    layers();
  } else if (e.ctrlKey || e.metaKey) {
    if (sel >= 0) marked.add(sel);
    if (marked.has(i)) marked.delete(i);
    else marked.add(i);
    layers();
  } else {
    bank.scrollTop = 0;
    choose(i);
  }
}
function startOf(i) {
  let depth = 0;
  for (let j = i; j >= 0; j--) {
    if (doc.rows[j].kind === "end") depth++;
    if (doc.rows[j].kind === "group" && --depth === 0) return j;
  }
  return -1;
}
function setupRow(i, el) {
  const l = doc.rows[i];
  if (drawable(l)) {
    if (marked.has(i)) el.classList.add("marked");
    if (l.options.mask || l.options.maskfile) el.classList.add("masked");
    if (l.options.locked === "1") el.prepend(icon("lock"));
    el.hidden = !l.name
      .toLowerCase()
      .includes($("filterLayers").value.toLowerCase());
    el.draggable = l.options.locked !== "1";
    el.ondragstart = (e) => e.dataTransfer.setData("text/layer", String(i));
    el.ondragover = (e) => {
      if (e.dataTransfer.types.includes("text/layer")) {
        e.preventDefault();
        el.classList.add("drop");
      }
    };
    el.ondragleave = () => el.classList.remove("drop");
    el.ondrop = (e) => {
      el.classList.remove("drop");
      let src = e.dataTransfer.getData("text/layer");
      if (!src || Number(src) === i || !drawable(doc.rows[Number(src)])) return;
      e.preventDefault();
      remember();
      let [l] = doc.rows.splice(+src, 1);
      doc.rows.splice(i, 0, l);
      choose(i);
      refresh();
    };
  } else if (l.kind === "end") {
    const a = startOf(i);
    let children = doc.rows.slice(a + 1, i).filter(drawable);
    let hidden = children.every((c) => c.options.hidden === "1");
    const b = btn(
      el,
      tr("Видимость группы"),
      () => {
        remember();
        for (let c of children) c.options.hidden = hidden ? "0" : "1";
        refresh();
      },
      hidden ? "off" : "eye",
    );
    b.style.marginLeft = "auto";
    btn(
      el,
      tr("Разгруппировать"),
      () => {
        remember();
        doc.rows.splice(i, 1);
        doc.rows.splice(a, 1);
        choose(-1);
        refresh();
      },
      "minus",
    );
    el.querySelector("span").ondblclick = () => {
      let n = prompt(tr("Имя группы"), l.name);
      if (n?.trim()) {
        remember();
        doc.rows[a].name = n.replace(/[|\n]/g, " ");
        refresh();
      }
    };
  }
}
$("filterLayers").oninput = layers;
$("group").onclick = () => {
  const ids = marked.size ? [...marked] : sel >= 0 ? [sel] : [];
  if (!ids.length) return status(tr("Выберите слои с Shift"), true);
  const a = Math.min(...ids),
    b = Math.max(...ids);
  if (
    doc.rows
      .slice(a, b + 1)
      .some((l, j) => !drawable(l) || ids.indexOf(j + a) < 0)
  )
    return status(tr("Выберите соседние слои одной группы"), true);
  const name = prompt(tr("Имя группы"), tr("Группа"));
  if (!name?.trim()) return;
  remember();
  doc.rows.splice(b + 1, 0, { kind: "end" });
  doc.rows.splice(a, 0, { kind: "group", name: name.replace(/[|\n]/g, " ") });
  choose(-1);
  refresh();
};
function setOption(l, key, v) {
  remember();
  if (v == null) delete l.options[key];
  else l.options[key] = String(v);
  refresh();
}
function fieldset(title, open = false) {
  const box = make("details", $("extra"));
  box.open = open || expanded.has(title);
  make("summary", box, title);
  return make("fieldset", box);
}
const expanded = new Set();
function slider(parent, name, value, min, max, done, id) {
  const line = make("label", parent, "", "full");
  const caption = make("div", line, name);
  const v = make("output", caption, value);
  let s = make("input", line);
  s.type = "range";
  s.min = min;
  s.max = max;
  s.value = value;
  s.oninput = () => (v.textContent = s.value);
  s.onchange = () => done(+s.value);
  if (id) s.id = id;
  return s;
}
function list(parent, name, options, value, fn, id) {
  const line = make("label", parent, name, "full"),
    input = make("select", line);
  for (let [key, txt] of Object.entries(options))
    input.add(new Option(txt, key));
  input.value = value;
  input.onchange = () => fn(input.value);
  if (id) input.id = id;
  return input;
}
const styleKeys =
  "gallery border bordercolor bevel depth shadow blur noise gain sat contrast temp tint hue filter threshold steps low high gamma black white shadows highlights vignette red green blue curve sharp smooth detailradius pixelate".split(
    " ",
  );
let copiedStyle = null;
function copyStyle(l) {
  copiedStyle = Object.fromEntries(
    Object.entries(l.options).filter(([k]) => styleKeys.includes(k)),
  );
  status(tr("Стиль скопирован"));
  controls();
}
function applyStyle(l, style) {
  const targets = marked.size ? [...marked].map((i) => doc.rows[i]) : [l];
  remember();
  for (const row of targets) {
    if (!drawable(row) || row.options.locked === "1") continue;
    for (const k of styleKeys) delete row.options[k];
    for (const [k, v] of Object.entries(style)) {
      if (
        row.kind === "adjust" &&
        ["border", "bordercolor", "bevel", "depth", "shadow"].includes(k)
      )
        continue;
      row.options[k] = v;
    }
  }
  refresh();
}
function layerStyle(l, range) {
  const o = l.options;
  const group = fieldset(tr("Стиль слоя"));
  const swatch = (f, key, title, d) => {
    const line = make("label", f, title, "full");
    const input = make("input", line);
    input.type = "color";
    input.value = (o[key] || d).slice(0, 7);
    input.id = key;
    input.onchange = () => setOption(l, key, input.value);
  };
  if (l.kind !== "adjust") {
    range(group, tr("Внешняя обводка, px"), "border", 0, 0, 80);
    swatch(group, "bordercolor", tr("Цвет обводки"), "#FFFFFF");
    range(group, tr("Тиснение, px"), "bevel", 0, 0, 50);
    range(group, tr("Глубина"), "depth", 75, -200, 200);
    btn(group, tr("Мягкая тень"), () =>
      setOption(l, "shadow", "0 8 18 #070D2266"),
    );
    btn(group, tr("Свечение"), () =>
      setOption(l, "shadow", "0 0 16 " + brushColor.slice(0, 7) + "CC"),
    );
    btn(group, tr("Убрать тень"), () => setOption(l, "shadow", null));
  }
  btn(group, tr("Копировать стиль"), () => copyStyle(l), null, "copyStyle");
  btn(
    group,
    tr("Вставить стиль"),
    () => applyStyle(l, copiedStyle),
    null,
    "pasteStyle",
  ).disabled = !copiedStyle;
  btn(group, tr("Сбросить стиль"), () => applyStyle(l, {}));
  if (l.kind !== "image") return;
  const key = fieldset(tr("Удаление фона по цвету"), !!o.keycolor);
  swatch(key, "keycolor", tr("Цвет фона"), brushColor);
  btn(key, tr("Из пипетки"), () =>
    setOption(l, "keycolor", brushColor.slice(0, 7)),
  );
  btn(
    key,
    tr("Вернуть фон"),
    () => setOption(l, "keycolor", null),
    null,
    "resetKey",
  );
  range(key, tr("Допуск"), "tolerance", 24, 0, 255);
  range(key, tr("Мягкость края"), "softness", 25, 0, 255);
  range(key, tr("Очистка цвета края, %"), "despill", 40, 0, 100);
  make(
    "p",
    key,
    tr("Выберите пипеткой цвет фона на исходном слое и нажмите «Убрать фон»."),
    "wide",
  );
}
function setupPanel() {
  const panel = $("extra");
  panel.replaceChildren();
  quick.replaceChildren();
  headtool.textContent = toolTitle(tool);
  for (let [id] of tools) $(id).classList.toggle("active", tool === id);
  board.style.cursor =
    tool === "hand" ? "grab" : tool === "move" ? "default" : "crosshair";
  const l = doc.rows[sel],
    o = l?.options;
  if (["transform", "liquify", "path"].includes(tool)) return;
  if (region) {
    btn(quick, tr("Маска"), applyMask, null, "applyMask");
    btn(quick, tr("Копия"), copyPixels, null, "copyRegion");
    btn(
      quick,
      tr("Снять"),
      () => {
        resetSelection();
        controls();
      },
      null,
      "deselect",
    );
  }
  if (free.includes(tool) || tool === "fill") {
    const f = fieldset(tr("Параметры"), true);
    slider(f, tr("Непрозрачность, %"), opacity, 1, 100, (v) => (opacity = v));
    if (tool !== "fill")
      slider(f, tr("Жёсткость, %"), hardness, 0, 100, (v) => (hardness = v));
    if (tool === "clone" || tool === "heal") {
      make(
        "p",
        f,
        anchor
          ? tr("Источник ") +
              anchor.join(", ") +
              tr(". Alt + щелчок меняет точку.")
          : tr(
              "Alt + щелчок задаёт источник. Затем проведите по участку ретуши.",
            ),
        "wide",
      );
    }
    if (tool === "eraser")
      make(
        "p",
        f,
        l
          ? tr("Маска слоя «") + l.name + "»"
          : tr("Выберите слой и снова включите ластик."),
        "wide",
      );
    if (tool !== "fill") return;
  }
  if (tool === "picker") {
    let f = fieldset(tr("Цвет образца"), true);
    let sw = make("div", f, "", "wide");
    sw.style.cssText = "height:68px;border-radius:6px;background:" + brushColor;
    let input = make("input", f, "", "wide");
    input.value = brushColor;
    input.readOnly = true;
    input.onclick = () => input.select();
    if (o && o.locked !== "1" && l.kind === "image")
      btn(
        f,
        tr("Убрать фон"),
        () => {
          const v = brushColor.slice(0, 7);
          choose(sel);
          setOption(l, "keycolor", v);
          $("keycolor").scrollIntoView({ block: "center" });
        },
        null,
        "removeColor",
      );
    else if (o && o.locked !== "1" && l.kind !== "adjust")
      btn(f, tr("Цвет слоя"), () => {
        remember();
        l.color = brushColor;
        choose(sel);
        render();
      });
    btn(f, tr("Кисть"), () => setTool("brush"));
    return;
  }
  if (selectTools.includes(tool) || tool === "fill") {
    let f = fieldset(tr("Выделение"), true);
    if (tool !== "fill")
      list(
        f,
        tr("Режим"),
        {
          replace: tr("Новое"),
          add: tr("Объединить"),
          subtract: tr("Вычесть"),
          intersect: tr("Пересечение"),
        },
        combine,
        (v) => (combine = v),
        "combine",
      );
    if (["wand", "fill"].includes(tool))
      slider(
        f,
        tr("Допуск"),
        tolerance,
        0,
        255,
        (v) => (tolerance = v),
        "tolerance",
      );
    if (tool === "wand")
      list(
        f,
        tr("Область"),
        { one: tr("Смежные пиксели"), all: tr("Всё изображение") },
        anyColor ? "all" : "one",
        (v) => (anyColor = v === "all"),
      );
    slider(
      f,
      tr("Растушёвка маски, px"),
      softEdge,
      0,
      90,
      (v) => (softEdge = v),
    );
    btn(f, tr("Инверсия"), inverse, null, "inverse");
    btn(f, tr("Весь холст"), () => {
      resetSelection();
      inverse();
    });
    if (region) {
      btn(f, tr("Коррекция"), adjustLayer);
      btn(f, tr("Кадрировать"), () => cropRect(...regionBox(region)));
    }
    make(
      "p",
      f,
      tool === "fill"
        ? tr("Щелчок заливает выделение или область похожего цвета.")
        : tr(
            "Shift добавляет область, Alt вычитает. Ctrl + J копирует видимые пиксели на новый слой.",
          ),
      "wide",
    );
    return;
  }
  if (tool === "crop" || tool === "hand") {
    make(
      "p",
      panel,
      tool === "crop"
        ? tr(
            "Протяните рамку на холсте. За границей кадра сохраняются исходные слои.",
          )
        : tr("Перемещайте холст при увеличении. Колесо с Ctrl меняет масштаб."),
    );
    return;
  }
  if (!drawable(l)) {
    const f = fieldset(tr("Быстрые действия"), true);
    btn(f, tr("Коррекция"), adjustLayer);
    btn(f, tr("Серия"), variantsDialog);
    btn(f, tr("Снимок"), takeShot);
    btn(f, tr("Объединить"), flatten);
    const h = make(
      "canvas",
      fieldset(tr("Гистограмма"), true),
      "",
      "wide hist",
    );
    h.id = "hist";
    h.width = 256;
    h.height = 70;
    histogram();
    const k = fieldset(tr("Клавиши"), true);
    for (let [a, b] of [
      [tr("Поиск команд"), "Ctrl K"],
      [tr("Группа"), "Ctrl G"],
      [tr("Убрать выделение"), "Ctrl D"],
      [tr("Копия участка"), "Ctrl J"],
      [tr("Трансформация"), "F"],
      [tr("Пластика"), "U"],
      [tr("Перо"), "P"],
      [tr("Сравнение"), "\\"],
    ]) {
      make("span", k, a);
      make("kbd", k, b);
    }
    return;
  }
  const bar = make("div", panel, "", "row actions");
  $("props").prepend(bar);
  btn(
    bar,
    o.locked === "1" ? tr("Отпереть") : tr("Закрепить"),
    () => setOption(l, "locked", o.locked === "1" ? null : "1"),
    "lock",
    "lock",
  ).classList.toggle("active", o.locked === "1");
  if (o.locked === "1") return;
  btn(
    bar,
    o.clip === "1" ? tr("Отвязать") : tr("Обтравка"),
    () => setOption(l, "clip", o.clip === "1" ? null : "1"),
    null,
    "clip",
  ).disabled = !doc.rows.slice(0, sel).some(drawable);
  if (o.maskfile || o.mask)
    btn(
      bar,
      tr("Без маски"),
      () => {
        remember();
        for (let k of ["mask", "maskfile", "feather", "invertmask"])
          delete o[k];
        refresh();
      },
      null,
      "clearMask",
    );
  else
    btn(bar, tr("Свести ↓"), mergeDown, null, "merge").disabled =
      !drawable(doc.rows[sel - 1]) || l.kind === "adjust";
  const color = fieldset(tr("Коррекция цвета"), l.kind === "adjust");
  list(
    color,
    tr("Фильтр"),
    {
      none: tr("Оригинал"),
      mono: tr("Чёрно-белый"),
      sepia: tr("Сепия"),
      negative: tr("Негатив"),
      solar: tr("Соляризация"),
      threshold: tr("Порог"),
      poster: tr("Постеризация"),
      duotone: tr("Дуотон"),
    },
    o.filter || "none",
    (v) => setOption(l, "filter", v),
    "fx",
  );
  const range = (f, s, key, v, min, max) =>
    slider(f, s, o[key] ?? v, min, max, (n) => setOption(l, key, n), key);
  if (o.filter === "duotone")
    for (let [k, d] of [
      ["low", "#17294B"],
      ["high", "#FFCF89"],
    ]) {
      let c = make("input", color);
      c.type = "color";
      c.value = o[k] || d;
      c.onchange = () => setOption(l, k, c.value);
    }
  if (o.filter === "poster") range(color, tr("Градации"), "steps", 5, 2, 64);
  if (["solar", "threshold"].includes(o.filter))
    range(color, tr("Порог"), "threshold", 128, 0, 255);
  for (let [s, k, min, max] of [
    [tr("Температура"), "temp", -100, 100],
    [tr("Оттенок"), "tint", -100, 100],
    [tr("Цветовой тон"), "hue", -180, 180],
    [tr("Тени"), "shadows", -100, 100],
    [tr("Света"), "highlights", -100, 100],
    [tr("Виньетка"), "vignette", -100, 100],
  ])
    range(color, s, k, 0, min, max);
  layerStyle(l, range);
  const levels = fieldset(tr("Кривые и уровни"));
  curveUI(levels, l);
  range(levels, tr("Чёрная точка"), "black", 0, 0, Number(o.white ?? 255) - 1);
  range(levels, tr("Белая точка"), "white", 255, Number(o.black ?? 0) + 1, 255);
  range(levels, tr("Гамма × 100"), "gamma", 100, 10, 400);
  const details = fieldset(tr("Резкость и текстура"));
  range(details, tr("Контурная резкость"), "sharp", 0, 0, 500);
  range(details, tr("Сглаживание"), "smooth", 0, 0, 100);
  range(details, tr("Радиус детали"), "detailradius", 2, 1, 30);
  range(details, tr("Мозаика"), "pixelate", 1, 1, 128);
  const align = fieldset(tr("Расположение"));
  for (let [text, key, factor] of [
    [tr("Слева"), "x", 0],
    [tr("Справа"), "x", 1],
    [tr("Сверху"), "y", 0],
    [tr("Снизу"), "y", 1],
    [tr("По центру X"), "x", 0.5],
    [tr("По центру Y"), "y", 0.5],
  ]) {
    btn(align, text, () => {
      remember();
      let d = key === "x" ? "w" : "h";
      l[key] = Math.round((doc[d] - l[d]) * factor);
      refresh();
    });
  }
  btn(align, tr("Поворот 90°"), () =>
    setOption(l, "angle", (Number(o.angle || 0) + 90) % 360),
  );
  btn(align, tr("Сброс угла"), () => {
    remember();
    delete o.angle;
    delete o.skew;
    refresh();
  });
  if (l.kind === "adjust")
    $("props").insertBefore(color.parentElement, bar.nextSibling);
}
function histogram() {
  const h = $("hist");
  if (!h || !readyURL || !map) return;
  const c = canvas(256, 128),
    g = c.getContext("2d");
  g.drawImage(screen, 0, 0, 256, 128);
  const data = g.getImageData(0, 0, 256, 128).data,
    ctx = h.getContext("2d");
  ctx.clearRect(0, 0, 256, 70);
  ctx.globalCompositeOperation = "screen";
  for (let j = 0; j < 3; j++) {
    let bins = new Uint32Array(256);
    for (let i = 0; i < data.length; i += 4)
      if (data[i + 3]) bins[data[i + j]]++;
    let peak = Math.sqrt(Math.max(1, ...bins));
    ctx.fillStyle = ["#f55a44", "#57c691", "#5580fa"][j];
    for (let x = 0; x < 256; x++)
      ctx.fillRect(x, 70, 1, (-68 * Math.sqrt(bins[x])) / peak);
  }
}
let channel = "curve";
function curveUI(f, l) {
  const c = make("canvas", f, "", "wide curve");
  c.id = "curveEditor";
  c.width = c.height = 256;
  const g = c.getContext("2d");
  let nodes,
    hit = -1;
  function paint() {
    g.clearRect(0, 0, 256, 256);
    g.strokeStyle = "#383a40";
    g.lineWidth = 1;
    for (let i = 0; i <= 256; i += 64) {
      g.beginPath();
      g.moveTo(i, 0);
      g.lineTo(i, 256);
      g.moveTo(0, i);
      g.lineTo(256, i);
      g.stroke();
    }
    g.strokeStyle = {
      curve: "#ff8963",
      red: "#fa6868",
      green: "#5edd90",
      blue: "#638ffa",
    }[channel];
    g.lineWidth = 2.4;
    g.beginPath();
    for (let [x, y] of nodes) g.lineTo(x, 255 - y);
    g.stroke();
    g.fillStyle = "white";
    for (let [x, y] of nodes) {
      g.beginPath();
      g.arc(x, 255 - y, 4, 0, 7);
      g.fill();
    }
  }
  function read() {
    nodes = (l.options[channel] || "0,0 255,255")
      .split(/\s+/)
      .map((s) => s.split(",").map(Number));
    if (nodes[0][0]) nodes.unshift([0, 0]);
    if (nodes.at(-1)[0] !== 255) nodes.push([255, 255]);
    paint();
  }
  list(
    f,
    tr("Канал"),
    {
      curve: "RGB",
      red: tr("Красный"),
      green: tr("Зелёный"),
      blue: tr("Синий"),
    },
    channel,
    (v) => {
      channel = v;
      read();
    },
  );
  const point = (e) => {
    let b = c.getBoundingClientRect();
    return [
      Math.max(
        0,
        Math.min(255, Math.round(((e.clientX - b.left) * 255) / b.width)),
      ),
      255 -
        Math.max(
          0,
          Math.min(255, Math.round(((e.clientY - b.top) * 255) / b.height)),
        ),
    ];
  };
  c.onpointerdown = (e) => {
    let [x, y] = point(e);
    hit = nodes.findIndex((p) => Math.abs(p[0] - x) < 10);
    if (hit < 0) {
      nodes.push([x, y]);
      nodes.sort((a, b) => a[0] - b[0]);
      hit = nodes.findIndex((p) => p[0] === x);
    }
    c.setPointerCapture(e.pointerId);
    c.onpointermove(e);
  };
  c.onpointermove = (e) => {
    if (hit < 0) return;
    let [x, y] = point(e);
    if (hit === 0 || hit === nodes.length - 1) x = nodes[hit][0];
    else
      x = Math.max(nodes[hit - 1][0] + 1, Math.min(nodes[hit + 1][0] - 1, x));
    nodes[hit] = [x, y];
    paint();
  };
  c.onpointerup = () => {
    hit = -1;
    setOption(l, channel, nodes.map((t) => t.join(",")).join(" "));
  };
  read();
  btn(f, tr("Сброс кривой"), () => setOption(l, channel, null)).className =
    "wide";
}
async function openPhoto(file) {
  if (!discard()) return;
  const { data, w, h } = await asset(file);
  if (w > 8192 || h > 8192 || w * h > 16777216)
    throw Error(tr("До 16 Мп и 8192 px по стороне"));
  const f = "original.png";
  loadProject(file.name.replace(/\.[^.]*$/, "") + ".layerpack", {
    scene:
      "canvas|" +
      w +
      " " +
      h +
      "\nimage|" +
      tr("Оригинал") +
      "|0 0 " +
      w +
      " " +
      h +
      "|#FFFFFF|file=" +
      f,
    assets: { [f]: data },
  });
  choose(0);
}
function packedImage(data, name) {
  const file = "render-" + crypto.randomUUID() + ".png";
  assets[file] = data;
  return {
    kind: "image",
    name,
    color: "#FFFFFF",
    x: 0,
    y: 0,
    w: doc.w,
    h: doc.h,
    options: { file },
  };
}
async function pixelsAsLayer(p, name) {
  const blob = await request("png", p);
  return packedImage((await asset(blob)).data, name);
}
async function flatten() {
  const id = revision;
  let l = await pixelsAsLayer(pack(), tr("Сведено"));
  if (id !== revision) return;
  remember();
  doc.rows = [l];
  resetSelection();
  choose(0);
  render();
}
async function mergeDown() {
  const top = doc.rows[sel],
    bottom = doc.rows[sel - 1];
  if (!drawable(top) || !drawable(bottom) || bottom.options.locked === "1")
    throw Error(tr("Нужны два соседних слоя без блокировки"));
  if (
    [top, bottom].some(
      (l) =>
        l.kind === "adjust" ||
        l.options.hidden === "1" ||
        l.options.clip === "1" ||
        (l.options.blend && l.options.blend !== "normal"),
    )
  )
    throw Error(tr("Можно свести два видимых обычных слоя без обтравки"));
  const p = pack({
    w: doc.w,
    h: doc.h,
    rows: [bottom, top],
    objects: doc.objects,
  });
  const joined = await pixelsAsLayer(p, top.name + " + " + bottom.name);
  if (doc.rows[sel] !== top) return;
  remember();
  doc.rows.splice(sel - 1, 2, joined);
  choose(sel - 1);
  render();
}
function takeShot() {
  let name = prompt(tr("Имя снимка"), tr("Снимок ") + (shots.length + 1));
  if (!name) return;
  shots.push({ name, data: snapshot() });
  if (shots.length > 20) shots.shift();
  status(tr("Снимок создан до закрытия проекта"));
  if ($("versions").open) historyDialog();
}
function historyDialog() {
  let log = $("log");
  log.replaceChildren();
  make(
    "p",
    log,
    tr(
      "Снимки хранятся до закрытия проекта. Выберите строку, чтобы вернуться к версии.",
    ),
  );
  for (const shot of [...shots].reverse())
    btn(log, "◆  " + shot.name, () => {
      remember();
      [doc, sel] = JSON.parse(shot.data);
      resetSelection();
      choose(sel);
      refresh();
      $("versions").close();
    });
  make("h4", log, tr("Предыдущие состояния"));
  for (let i = historyBack.length - 1; i >= 0; i--) {
    let [d, n] = JSON.parse(historyBack[i]);
    btn(
      log,
      i +
        1 +
        "    ·    " +
        (d.rows[n]?.name || tr("Холст")) +
        "    /    " +
        d.w +
        " × " +
        d.h +
        "    /    " +
        d.rows.filter(drawable).length +
        tr(" сл."),
      () => {
        while (historyBack.length > i) restore(historyBack, historyNext);
        $("versions").close();
      },
    );
  }
  if (!$("versions").open) $("versions").showModal();
}
$("mark").onclick = takeShot;
$("closeHistory").onclick = () => $("versions").close();
function variantsDialog() {
  let rows = doc.rows.filter((l) => l.kind === "text");
  if (!rows.length) return status(tr("Добавьте текстовый слой"), true);
  const header = rows.map((l) => l.name).join(";"),
    line = rows
      .map((l) =>
        (l.options.text || "").replaceAll("; ", ", ").replaceAll(";", ","),
      )
      .join(";");
  $("data").value =
    header +
    "\n" +
    line +
    "\n" +
    ["AINO", ...line.split(";").slice(1)].join(";");
  $("vstatus").textContent = tr(
    "До 24 вариантов за один запуск. В архиве будут PNG и исходники.",
  );
  $("variants").showModal();
}
$("vclose").onclick = () => $("variants").close();
$("runVariants").onclick = async () => {
  $("runVariants").disabled = true;
  try {
    $("vstatus").textContent = tr("Рендеринг…");
    const zip = await request("variants", { ...pack(), csv: $("data").value });
    download(stem() + "-series.zip", zip);
    $("versions").close();
    $("variants").close();
  } catch (e) {
    $("vstatus").textContent = e.message;
  } finally {
    $("runVariants").disabled = false;
  }
};
function commands() {
  const m = $("matches");
  m.replaceChildren();
  let q = $("query").value.toLowerCase();
  for (let [name, id] of [
    ...tools.map((a) => [a[1] + "   " + a[2], a[0]]),
    [tr("Галерея фильтров"), "gallery"],
    [tr("Смарт-объект"), smartAction],
    [tr("Восстановление проектов"), "drafts"],
    [tr("Создать проект"), "new"],
    [tr("Открыть файл"), "open"],
    [tr("Корректирующий слой"), "newAdjust"],
    [tr("Сравнение с оригиналом"), "compare"],
    [tr("Сетка и привязка"), "toggleGuides"],
    [tr("Группа"), "group"],
    [tr("Серия макетов"), "series"],
    [tr("Снимки и история"), "history"],
    [tr("Объединить всё"), flatten],
    [tr("Сохранить"), "save"],
    [tr("Исходный код"), "source"],
    [tr("Экспорт"), "export"],
    ...doc.rows.flatMap((l, i) =>
      drawable(l) ? [[tr("Слой  /  ") + l.name, () => choose(i)]] : [],
    ),
  ]) {
    if (name.toLowerCase().includes(q))
      btn(m, name, () => {
        $("finder").close();
        if (typeof id === "string") $(id).click();
        else return id();
      });
  }
}
$("query").oninput = commands;
$("query").onkeydown = (e) => {
  if (e.key === "Enter") $("matches").querySelector("button")?.click();
};
$("find").onclick = () => {
  $("query").value = "";
  commands();
  $("finder").showModal();
  $("query").focus();
};
function physicalKey(e) {
  if (/^Key[A-Z]$/.test(e.code)) return e.code.slice(3).toLowerCase();
  return (
    { BracketLeft: "[", BracketRight: "]", Backslash: String.fromCharCode(92) }[
      e.code
    ] || e.key
  );
}
function shortcuts(e) {
  let k = physicalKey(e).toLowerCase(),
    ctrl = e.metaKey || e.ctrlKey;
  let fn;
  if (ctrl) {
    fn = {
      k: () => $("find").click(),
      g: () => $("group").click(),
      j: () => (region ? copyPixels() : $("copy").click()),
      d: () => {
        resetSelection();
        marked.clear();
        controls();
      },
      i: inverse,
      0: () => $("fit").click(),
      1: () => $("native").click(),
    }[k];
  } else if (k === "escape") {
    fn = () => {
      resetSelection();
      if (compare) toggleCompare();
      choose(-1);
    };
  } else if (k === "\\") fn = toggleCompare;
  else if (k === "[" || k === "]")
    fn = () => {
      brushSize = Math.max(1, Math.min(1024, brushSize + (k === "[" ? -2 : 2)));
      controls();
    };
  else {
    const match = tools.find((t) => t[2] && t[2].toLowerCase() === k);
    if (match) fn = () => $(match[0]).click();
  }
  if (!fn) return false;
  e.preventDefault();
  try {
    fn();
  } catch (e) {
    status(e.message, true);
  }
  return true;
}
$("fit").onclick = () => {
  zoom = 0;
  fit();
};
$("native").onclick = () => {
  zoom = 1;
  fit();
};
work.addEventListener(
  "wheel",
  (e) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    $(e.deltaY < 0 ? "plus" : "minus").click();
  },
  { passive: false },
);
work.ondragover = (e) => e.preventDefault();
work.ondrop = (e) => {
  e.preventDefault();
  if (e.dataTransfer.files.length) {
    $("files").files = e.dataTransfer.files;
    $("files").dispatchEvent(new Event("change"));
  }
};
document.onpaste = (e) => {
  if (document.querySelector("dialog[open]")) return;
  let f = e.clipboardData.files[0];
  if (!f || !f.type.startsWith("image/")) return;
  let dt = new DataTransfer();
  dt.items.add(f);
  $("pic").files = dt.files;
  $("pic").dispatchEvent(new Event("change"));
};
