"use strict";
const $ = (id) => document.getElementById(id);
const paths = {
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  folder: "M3 19V5h7l2 3h9v11z",
  save: "M4 4h13l3 3v13H4z M8 4v6h8V4 M8 20v-6h8v6",
  export: "M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5",
  copy: "M8 8h12v12H8z M4 16V4h12",
  trash: "M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3m-5 4v7m4-7v7",
  up: "M6 14l6-6 6 6",
  down: "M6 10l6 6 6-6",
  undo: "M4 10h10q6 0 6 6v2 M9 5l-5 5 5 5",
  redo: "M20 10H10q-6 0-6 6v2 M15 5l5 5-5 5",
  move: "M4 3l16 10-7 1-3 7z",
  pen: "M4 16l12-12q4-3 5 2L8 20l-5 1z M14 6l4 4",
  text: "M5 8V5h14v3 M12 5v15m-4 0h8",
  rect: "M4 5h16v14H4z",
  ellipse: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0",
  image: "M3 4h18v16H3z M4 17l6-6 5 5 3-3 3 3M15 8h1v1h-1z",
  code: "M8 6l-6 6 6 6m8-12 6 6-6 6M14 4l-4 16",
  canvas: "M6 2v16h16M2 6h16v16",
  eye: "M2 12Q12 -2 22 12Q12 26 2 12 M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  off: "M3 3l18 18M2 12Q5 7 7 7M10 5Q17 5 22 12l-3 4M5 15q5 6 11 3",
  polygon: "M12 3l10 17H2z",
  stroke: "M2 15Q7 1 12 12T22 9",
};
function icon(k) {
  let s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  for (const [a, v] of Object.entries({
    width: 17,
    height: 17,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": 1.7,
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
  }))
    s.setAttribute(a, v);
  let p = document.createElementNS(s.namespaceURI, "path");
  p.setAttribute("d", paths[k]);
  s.append(p);
  return s;
}
document
  .querySelectorAll("[data-i]")
  .forEach((b) => b.prepend(icon(b.dataset.i)));
let doc,
  sel = -1,
  assets = {},
  historyBack = [],
  historyNext = [],
  revision = 0,
  zoom = 0,
  tool = "move",
  drag = null,
  brushColor = "#FF6D36",
  brushSize = 12,
  dirty = false;
const board = $("board"),
  box = $("box"),
  work = $("work"),
  ink = $("ink"),
  ctx = ink.getContext("2d");
const fields = ["x", "y", "w", "h"];
const drawable = (l) => l && l.kind !== "group" && l.kind !== "end";
function parse(s) {
  let lines = s
    .split(/\r?\n/)
    .map((x) => x.trim())
    .filter((x) => x && !x.startsWith("//"));
  let [w, h] = lines.shift().split("|")[1].trim().split(/\s+/).map(Number);
  const objects = {};
  let rows = [];
  for (let i = 0; i < lines.length; i++) {
    const [kind, key, dims] = lines[i].split("|").map((x) => x.trim());
    if (kind !== "object") {
      rows.push(lines[i]);
      continue;
    }
    const end = lines.indexOf("endobject", i + 1);
    if (end < 0) throw Error(tr("Нет endobject"));
    Object.defineProperty(objects, key, {
      enumerable: true,
      writable: true,
      configurable: true,
      value: parse(["canvas|" + dims, ...lines.slice(i + 1, end)].join("\n")),
    });
    i = end;
  }
  return {
    w,
    h,
    objects,
    rows: rows.map((v) => {
      const [kind, name, coords, color, ...extra] = v
        .split("|")
        .map((x) => x.trim());
      if (kind === "group" || kind === "end") return { kind, name };
      const [x, y, w, h] = coords.split(/\s+/).map(Number);
      const options = Object.fromEntries(
        extra.map((q) => [
          q.slice(0, q.indexOf("=")),
          q.slice(q.indexOf("=") + 1),
        ]),
      );
      if (
        kind === "image" &&
        options.text &&
        /^aino-type-[a-f0-9-]{36}\.png$/.test(options.file)
      ) {
        delete options.file;
        return { kind: "text", name, x, y, w, h, color, options };
      }
      return { kind, name, x, y, w, h, color, options };
    }),
  };
}
function source(doc = windowDoc(), files = null) {
  return (
    [
      "canvas|" + doc.w + " " + doc.h,
      ...masters(doc).map(
        ([id, obj]) =>
          source(obj, files).replace(/^canvas\|/, "object|" + id + "|") +
          "endobject",
      ),
      ...doc.rows.map((l) => {
        if (!drawable(l)) return l.kind === "end" ? "end" : "group|" + l.name;
        if (files && l.kind === "text" && needsSystemFont(l.options.text || ""))
          l = systemType(l, files);
        return [
          l.kind,
          l.name,
          fields.map((k) => l[k]).join(" "),
          l.color,
          ...Object.entries(l.options).map(([k, v]) => k + "=" + v),
        ].join("|");
      }),
    ].join("\n") + "\n"
  );
}
function windowDoc() {
  return doc;
}
function masters(d) {
  const ids = new Set(
    d.rows.filter((l) => l.kind === "smart").map((l) => l.options.ref),
  );
  return Object.entries(d.objects || {}).filter(([id]) => ids.has(id));
}
function pack(doc = windowDoc()) {
  const used = Object.create(null);
  for (let l of [...doc.rows, ...masters(doc).flatMap(([, m]) => m.rows)]) {
    for (let f of [l.options?.file, l.options?.maskfile]) {
      if (f && Object.hasOwn(assets, f)) used[f] = assets[f];
    }
  }
  return { scene: source(doc, used), assets: used };
}
function snapshot() {
  return JSON.stringify([doc, sel]);
}
function remember(state = snapshot()) {
  historyBack.push(state);
  if (historyBack.length > 80) historyBack.shift();
  historyNext = [];
  dirty = true;
}
function restore(a, b) {
  if (!a.length) return;
  b.push(snapshot());
  [doc, sel] = JSON.parse(a.pop());
  resetSelection();
  marked.clear();
  tool = "move";
  dirty = true;
  refresh();
}
$("undo").onclick = () => restore(historyBack, historyNext);
$("redo").onclick = () => restore(historyNext, historyBack);
function status(text, bad = false) {
  $("status").textContent = text;
  $("status").title = text;
  $("status").style.color = bad ? "#ff8b6a" : "";
}
async function request(fmt, body = pack(), id = revision) {
  const r = await fetch(fmt, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!r.ok) throw Error(localError(await r.text()));
  if (body.draft && id === revision) draftStatus(r.headers.get("X-Draft"));
  return r.blob();
}
let lastPNG = null;
let url = "",
  timer,
  map = null;
function render() {
  map = null;
  let id = ++revision;
  clearTimeout(timer);
  status(tr("Рендеринг…"));
  timer = setTimeout(async () => {
    try {
      const data = pack();
      if (dirty && !parentScene) {
        data.draft = draftId;
        data.name = $("name").textContent;
        draftStatus("writing");
      }
      const all = await request("preview", data, id);
      if (id !== revision) return;
      const n = 2 * doc.w * doc.h;
      const len = new DataView(
        await all.slice(n, n + 4).arrayBuffer(),
      ).getUint32(0, true);
      const blob = all.slice(n + 4 + len, all.size, "image/png");
      let ids = new Uint16Array(await all.slice(0, n).arrayBuffer());
      if (id !== revision) return;
      map = ids;
      if (sheetURL) URL.revokeObjectURL(sheetURL);
      sheetURL = URL.createObjectURL(
        all.slice(n + 4, n + 4 + len, "image/png"),
      );
      $("stack").style.setProperty("--sheet", 'url("' + sheetURL + '")');
      if (url) URL.revokeObjectURL(url);
      lastPNG = blob;
      url = URL.createObjectURL(blob);
      $("preview").onload = () => {
        if (id === revision) pixelReady();
      };
      $("preview").src = url;
      status(doc.w + " × " + doc.h + " px    ·    RGB / 8    ·    Rattle");
    } catch (e) {
      if (id === revision) {
        status(e.message, true);
        if (dirty && !parentScene) draftStatus("failed");
      }
    }
  }, 60);
}
function fit() {
  let z =
    zoom ||
    Math.min((work.clientWidth - 90) / doc.w, (work.clientHeight - 85) / doc.h);
  board.style.width = doc.w * z + "px";
  board.style.height = doc.h * z + "px";
  $("zoom").textContent = Math.round(z * 100) + "%";
  if (ink.width !== doc.w || ink.height !== doc.h) {
    ink.width = doc.w;
    ink.height = doc.h;
  }
  frame();
}
function frame() {
  const l = doc.rows[sel];
  drawHandles();
  box.hidden =
    !!l?.options?.quad ||
    !drawable(l) ||
    tool !== "move" ||
    l.options.hidden === "1" ||
    l.kind === "adjust";
  if (!box.hidden)
    Object.assign(box.style, {
      transform:
        "rotate(" +
        (Number(l.options.angle) || 0) +
        "deg) skewX(" +
        Math.atan((Number(l.options.skew) || 0) / 100) +
        "rad)",
      left: (l.x / doc.w) * 100 + "%",
      top: (l.y / doc.h) * 100 + "%",
      width: (l.w / doc.w) * 100 + "%",
      height: (l.h / doc.h) * 100 + "%",
    });
}
function layers() {
  const stack = $("stack");
  stack.replaceChildren();
  let depth = 0,
    groups = [];
  for (let i = 0; i < doc.rows.length; i++) {
    let l = doc.rows[i];
    if (l.kind === "group") groups.push(i);
    if (l.kind === "end") {
      let start = groups.pop();
      l.name = doc.rows[start].name;
    }
  }
  for (let i = doc.rows.length - 1; i >= 0; i--) {
    let l = doc.rows[i],
      el = document.createElement("div"),
      label = document.createElement("span");
    label.textContent = l.name;
    label.title = l.name;
    if (l.kind === "group") {
      depth--;
      continue;
    }
    el.style.paddingLeft = 8 + depth * 12 + "px";
    if (l.kind === "end") {
      depth++;
      el.className = "folder";
      el.append(icon("folder"), label);
    } else {
      let off = l.options.hidden === "1";
      el.className =
        "entry" + (sel === i ? " selected" : "") + (off ? " off" : "");
      let b = document.createElement("button");
      b.title = off ? tr("Показать") : tr("Скрыть");
      b.append(icon(off ? "off" : "eye"));
      b.onclick = (e) => {
        e.stopPropagation();
        remember();
        l.options.hidden = off ? "0" : "1";
        refresh();
      };
      let thumb = make("div", el, "", "thumb");
      thumb.style.backgroundPosition = "center " + -i * 22 + "px";
      el.prepend(b);
      el.append(label, icon(l.kind));
      el.onclick = (e) => {
        if (e.detail === 2 && l.kind === "smart") return editObject(i);
        if (e.detail === 2 && l.kind === "path") return editPath(i);
        selectRow(i, e);
      };
    }
    setupRow(i, el);
    stack.append(el);
  }
  $("count").textContent = doc.rows.filter(drawable).length;
  for (const k of ["copy", "delete", "up", "down"]) $(k).disabled = sel < 0;
  $("up").disabled = !drawable(doc.rows[sel + 1]) || sel < 0;
  $("down").disabled = !drawable(doc.rows[sel - 1]) || sel < 0;
  $("undo").disabled = !historyBack.length;
  $("redo").disabled = !historyNext.length;
}
function choose(index) {
  sel = index;
  marked.clear();
  tool = "move";
  drag = null;
  controls();
}
function controls() {
  for (const item of bank.querySelectorAll("details")) {
    const key = item.querySelector("summary").textContent;
    if (item.open) expanded.add(key);
    else expanded.delete(key);
  }
  const scroll = bank.scrollTop;
  $("brush").classList.toggle("active", tool === "brush");
  $("move").classList.toggle("active", tool === "move");
  board.style.cursor = tool === "brush" ? "crosshair" : "default";
  layers();
  props();
  setupPanel();
  studioPanel();
  bank.scrollTop = scroll;
  frame();
}
function refresh() {
  controls();
  fit();
  render();
}
function props() {
  const el = $("props");
  el.replaceChildren();
  let fs;
  function section(title) {
    fs = document.createElement("fieldset");
    let h = document.createElement("h4");
    h.textContent = title;
    fs.append(h);
    el.append(fs);
  }
  function field(name, obj, key, def, items, full = false) {
    let label = document.createElement("label");
    label.textContent = name;
    label.className = full ? "full" : "";
    let value = obj[key] ?? def;
    let input = document.createElement(
      key === "text" ? "textarea" : Array.isArray(items) ? "select" : "input",
    );
    if (Array.isArray(items))
      for (const choice of items)
        input.add(new Option(optionName(choice, key), choice));
    else if (key !== "text") input.type = items || "text";
    input.value =
      key === "text" ? String(value).replaceAll("\\n", "\n") : value;
    input.dataset.key = key;
    function change() {
      let v =
        input.type === "number"
          ? Math.round(Number(input.value))
          : input.value.replace(/[|\r\n]/g, "").trim();
      if (input.type === "number" && !Number.isFinite(v)) return;
      if (key === "text")
        v = input.value.replaceAll("|", " ").replaceAll("\n", "\\n");
      if (key === "name" && !v) {
        input.value = value;
        return;
      }
      if (l?.options?.locked === "1" && tool === "move") return;
      if (obj === doc || key === "w" || key === "h")
        v = Math.max(1, Math.min(v, 8192));
      if (input.type === "number") {
        const bounds = {
          size: [1, obj === brush ? 1024 : 2048],
          stretch: [10, 500],
          slant: [-100, 100],
          leading: [50, 600],
          arc: [-8192, 8192],
          spacing: [-100, 500],
          baseline: [-8192, 8192],
          wordspace: [-100, 500],
          brush: [l?.kind === "path" ? 0 : 1, 1024],
          opacity: [0, 100],
          angle: [-3600, 3600],
          skew: [-200, 200],
        };
        if (bounds[key]) v = clamp(v, ...bounds[key]);
        input.value = v;
      }
      if (obj === brush) {
        obj[key] = v;
        brushColor = brush.color;
        colorInput.value = brushColor.slice(0, 7);
        brushSize = Math.max(1, Math.min(1024, brush.size));
        return;
      }
      remember();
      if (v === "" && obj === l?.options) delete obj[key];
      else obj[key] = v;
      refresh();
    }
    input.onchange = change;
    if (items === "color") {
      const row = document.createElement("div");
      row.className = "row";
      let text = document.createElement("input");
      text.value = value;
      input.value = value.slice(0, 7);
      input.onchange = () => {
        text.value = input.value + value.slice(7);
        text.onchange();
      };
      text.onchange = () => {
        if (!/^#[\da-f]{6}([\da-f]{2})?$/i.test(text.value)) {
          text.value = value;
          return;
        }
        if (obj === brush) {
          brushColor = text.value;
          colorInput.value = brushColor.slice(0, 7);
          brush.color = brushColor;
          return;
        }
        remember();
        obj[key] = text.value;
        refresh();
      };
      row.append(input, text);
      label.append(row);
    } else label.append(input);
    fs.append(label);
  }
  let l = doc.rows[sel];
  let brush = { color: brushColor, size: brushSize };
  if (
    ["brush", "clone", "heal", "eraser", "dodge", "burn", "soften"].includes(
      tool,
    )
  ) {
    section(toolTitle(tool));
    if (tool === "brush") field(tr("Цвет"), brush, "color", "", "color", true);
    field(tr("Диаметр, px"), brush, "size", 12, "number", true);
    return;
  }
  if (tool !== "move") return;
  if (!drawable(l)) {
    section(tr("Размер холста"));
    field(tr("Ширина"), doc, "w", 0, "number");
    field(tr("Высота"), doc, "h", 0, "number");
    return;
  }
  let o = l.options;
  section(tr("Слой"));
  field(tr("Название"), l, "name", "", "text", true);
  if (l.kind === "text") {
    field(tr("Текст"), o, "text", "", "text", true);
    field(tr("Размер"), o, "size", 32, "number");
    field(tr("Интервал"), o, "spacing", 0, "number");
    field(tr("Межстрочный, %"), o, "leading", 145, "number", true);
    field(tr("Гарнитура"), o, "font", "manrope", ["manrope", "serif"]);
    field(tr("Начертание"), o, "weight", "bold", ["bold", "regular"]);
    field(tr("По краю"), o, "align", "left", [
      "left",
      "center",
      "right",
      "justify",
    ]);
    field(tr("По вертикали"), o, "valign", "center", [
      "top",
      "center",
      "bottom",
    ]);
    field(tr("Наклон, %"), o, "slant", 0, "number");
    field(tr("Ширина, %"), o, "stretch", 100, "number");
    field(tr("Между словами"), o, "wordspace", 0, "number");
    field(tr("Базовая линия"), o, "baseline", 0, "number");
    field(tr("Изгиб, px"), o, "arc", 0, "number");
    field(tr("Линия"), o, "decoration", "none", [
      "none",
      "underline",
      "strike",
    ]);
    field(
      tr("Кернинг · позиция,сдвиг (1,-3 4,2)"),
      o,
      "kern",
      "",
      "text",
      true,
    );
  }
  if (l.kind !== "adjust") {
    section(tr("Положение и размер"));
    fields.forEach((k, i) =>
      field(["X", "Y", tr("Ширина"), tr("Высота")][i], l, k, 0, "number"),
    );
    field(tr("Поворот, °"), o, "angle", 0, "number");
    field(tr("Наклон, %"), o, "skew", 0, "number");
  }
  section(tr("Оформление"));
  if (!["smart", "image", "adjust"].includes(l.kind))
    field(tr("Цвет"), l, "color", "", "color", true);
  if (["rect", "ellipse"].includes(l.kind)) {
    field(tr("Градиент до  ·  #RRGGBB"), o, "to", "", "text", true);
    field(tr("Направление"), o, "axis", "y", ["y", "x", "diagonal", "radial"]);
    field(tr("Обводка"), o, "ring", 0, "number");
    if (l.kind === "rect")
      field(tr("Скругление"), o, "radius", 0, "number", true);
  }
  if (["stroke", "path", "paint"].includes(l.kind))
    field(tr("Кисть"), o, "brush", 5, "number", true);
  field(tr("Непрозр., %"), o, "opacity", 100, "number");
  field(tr("Наложение"), o, "blend", "normal", [
    "normal",
    "multiply",
    "screen",
    "overlay",
    "darken",
    "lighten",
    "difference",
    "hardlight",
    "add",
    "subtract",
    "softlight",
    "exclusion",
    "dodge",
    "burn",
    "linearburn",
    "linearlight",
    "pinlight",
    "hardmix",
    "divide",
  ]);
  section(tr("Эффекты"));
  field(tr("Размытие"), o, "blur", 0, "number");
  field(tr("Зерно"), o, "noise", 0, "number");
  field(tr("Яркость"), o, "gain", 0, "number");
  field(tr("Контраст"), o, "contrast", 100, "number");
  field(tr("Насыщенность"), o, "sat", 100, "number");
  if (l.kind !== "adjust")
    field(tr("Отразить"), o, "flip", "none", ["none", "x", "y"]);
  if (l.kind !== "adjust")
    field(tr("Тень  ·  X Y радиус #RRGGBBAA"), o, "shadow", "", "text", true);
  field(tr("Маска  ·  ellipse X Y W H"), o, "mask", "", "text", true);
  if (o.mask || o.maskfile) {
    field(tr("Растушёвка"), o, "feather", 0, "number");
    field(tr("Инверсия"), o, "invertmask", "0", ["0", "1"]);
  }
  if (o.locked === "1")
    el.querySelectorAll("input,textarea,select").forEach(
      (i) => (i.disabled = true),
    );
}
function add(kind, overrides = {}) {
  remember();
  let w = Math.min(doc.w, Math.round(doc.w * 0.4) || 1),
    h = Math.min(doc.h, Math.round(doc.h * 0.25) || 1);
  let l = {
    kind,
    x: Math.round((doc.w - w) / 2),
    y: Math.round((doc.h - h) / 2),
    w,
    h,
    color: "#FF7147",
    name: {
      text: tr("Текст"),
      rect: tr("Прямоугольник"),
      ellipse: tr("Эллипс"),
      stroke: tr("Кисть"),
      image: tr("Изображение"),
    }[kind],
    options: {},
  };
  if (kind === "text") {
    l.color = "#FFFFFF";
    l.options = {
      text: tr("Новый текст"),
      size: Math.max(1, Math.round(Math.min(w / 12, h / 2))),
      align: "center",
    };
  }
  if (kind === "rect" || kind === "ellipse") l.color = brushColor;
  marked.clear();
  doc.rows.push(Object.assign(l, overrides));
  sel = doc.rows.length - 1;
  if (!["stroke", "paint", "path"].includes(kind)) tool = "move";
  refresh();
  $("stack").scrollTop = 0;
}
$("addRect").onclick = () => add("rect");
$("addText").onclick = () => add("text");
$("addEllipse").onclick = () => add("ellipse");
$("brush").onclick = () => {
  setTool("brush");
};
$("move").onclick = () => choose(sel);
$("canvas").onclick = () => choose(-1);
$("copy").onclick = () => {
  if (sel < 0) return;
  remember();
  const l = structuredClone(doc.rows[sel]);
  l.name += " 2";
  l.x += 16;
  l.y += 16;
  doc.rows.splice(++sel, 0, l);
  refresh();
};
$("delete").onclick = () => {
  if (
    sel < 0 ||
    doc.rows[sel].options.locked === "1" ||
    doc.rows.filter(drawable).length <= 1
  )
    return;
  remember();
  doc.rows.splice(sel, 1);
  sel = -1;
  refresh();
};
for (const [id, k] of [
  ["up", 1],
  ["down", -1],
])
  $(id).onclick = () => {
    if (sel < 0 || !drawable(doc.rows[sel + k])) return;
    remember();
    let [l] = doc.rows.splice(sel, 1);
    sel += k;
    doc.rows.splice(sel, 0, l);
    refresh();
  };
for (const [id, k] of [
  ["minus", 0.8],
  ["plus", 1.25],
])
  $(id).onclick = () => {
    zoom = Math.min(6, Math.max(0.03, (board.clientWidth / doc.w) * k));
    fit();
  };
$("zoom").onclick = () => {
  zoom = 0;
  fit();
};
function point(e) {
  let r = board.getBoundingClientRect();
  return [
    Math.round(((e.clientX - r.left) * doc.w) / r.width),
    Math.round(((e.clientY - r.top) * doc.h) / r.height),
  ];
}
board.onpointerdown = (e) => {
  if (e.button !== 0 || compare) return;
  const [x, y] = point(e);
  if (startStudio(e, x, y)) return;
  if (tool !== "move") {
    beginTool(e, x, y);
    return;
  }
  if (e.target !== box || e.altKey) {
    let i =
      map && x >= 0 && y >= 0 && x < doc.w && y < doc.h
        ? map[y * doc.w + x] - 1
        : doc.rows.findLastIndex(
            (l) =>
              drawable(l) &&
              l.options.hidden !== "1" &&
              x >= l.x &&
              x < l.x + l.w &&
              y >= l.y &&
              y < l.y + l.h,
          );
    choose(i);
  }
  if (
    sel < 0 ||
    doc.rows[sel].options.locked === "1" ||
    doc.rows[sel].kind === "adjust"
  )
    return;
  const l = doc.rows[sel];
  const mx = new DOMMatrix(
    getComputedStyle(box).transform === "none"
      ? undefined
      : getComputedStyle(box).transform,
  );
  const corner = mx.transformPoint(new DOMPoint(l.w / 2, l.h / 2));
  const resize =
    !l.options.quad &&
    Math.hypot(
      ((x - l.x - l.w / 2 - corner.x) * board.clientWidth) / doc.w,
      ((y - l.y - l.h / 2 - corner.y) * board.clientHeight) / doc.h,
    ) < 13;
  drag = {
    x,
    y,
    ox: l.x,
    oy: l.y,
    ow: l.w,
    oh: l.h,
    resize,
    inverse: mx.inverse(),
    start: snapshot(),
  };
  board.setPointerCapture(e.pointerId);
};
board.onpointermove = (e) => {
  if (moveStudio(e)) return;
  if (tool !== "move") {
    continueTool(e);
    return;
  }
  if (!drag) return;
  let [x, y] = point(e);
  let l = doc.rows[sel];
  if (drag.resize) {
    const delta = drag.inverse.transformPoint(
      new DOMPoint(x - drag.x, y - drag.y),
    );
    l.w = Math.max(1, Math.min(8192, Math.round(drag.ow + delta.x)));
    l.h = Math.max(
      1,
      Math.min(
        8192,
        e.shiftKey
          ? Math.round((l.w * drag.oh) / drag.ow)
          : Math.round(drag.oh + delta.y),
      ),
    );
    l.x = Math.round(drag.ox + (drag.ow - l.w + x - drag.x) / 2);
    l.y = Math.round(drag.oy + (drag.oh - l.h + y - drag.y) / 2);
  } else {
    l.x = drag.ox + x - drag.x;
    l.y = drag.oy + y - drag.y;
    if (snapping && !e.altKey) snapLayer(l);
  }
  frame();
};
board.onpointerup = board.onpointercancel = (e) => {
  if (finishStudio(e)) return;
  if (tool !== "move") {
    finishTool(e);
    return;
  }
  if (!drag) return;
  if (drag.start !== snapshot()) {
    remember(drag.start);
    refresh();
  }
  drag = null;
};
function download(name, blob) {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
const stem = () => $("name").textContent.replace(/\.(layerpack|layer)$/i, "");
$("save").onclick = () => {
  let p = pack(),
    embed = Object.keys(p.assets).length > 0;
  download(
    stem() + (embed ? ".layerpack" : ".layer"),
    new Blob([embed ? JSON.stringify(p) : p.scene], {
      type: "text/plain;charset=utf-8",
    }),
  );
  dirty = false;
};
$("export").onclick = async () => {
  let fmt = $("format").value.toLowerCase();
  $("export").disabled = true;
  try {
    let blob = await request(["webp", "jpeg"].includes(fmt) ? "png" : fmt);
    if (fmt === "jpeg" || fmt === "webp") {
      const img = await createImageBitmap(blob),
        c = document.createElement("canvas");
      c.width = img.width;
      c.height = img.height;
      const g = c.getContext("2d");
      g.fillStyle = "white";
      if (fmt === "jpeg") g.fillRect(0, 0, c.width, c.height);
      g.drawImage(img, 0, 0);
      img.close();
      blob = await new Promise((r) => c.toBlob(r, "image/" + fmt, 0.95));
    }
    download(stem() + "." + fmt, blob);
    status(tr("Готово   ·   ") + fmt.toUpperCase());
  } catch (e) {
    status(e.message, true);
  } finally {
    $("export").disabled = false;
  }
};
function loadProject(name, p) {
  draftId = crypto.randomUUID().replaceAll("-", "");
  drag = null;
  doc = parse(p.scene);
  resetWorkspace();
  assets = p.assets || {};
  sel = -1;
  zoom = 0;
  tool = "move";
  historyBack = [];
  historyNext = [];
  dirty = false;
  $("name").textContent = name;
  draftStatus("ready");
  refresh();
}
function discard() {
  if (parentScene) {
    status(tr("Сначала завершите редактирование смарт-объекта"), true);
    return false;
  }
  return !dirty || confirm(tr("Закрыть текущий проект без сохранения?"));
}
$("new").onclick = () => {
  if (!discard()) return;
  let size = prompt(tr("Ширина и высота в пикселях"), "1200 800");
  if (!size) return;
  let [w, h] = size.trim().split(/\s+/).map(Number);
  if (
    !Number.isInteger(w) ||
    !Number.isInteger(h) ||
    Math.min(w, h) < 1 ||
    Math.max(w, h) > 8192 ||
    w * h > 16777216
  )
    return status(tr("Недопустимый размер"), true);
  loadProject("design.layer", {
    scene:
      "canvas|" +
      w +
      " " +
      h +
      "\nrect|" +
      tr("Фон") +
      "|0 0 " +
      w +
      " " +
      h +
      "|#FFFFFF",
  });
};
async function asset(file) {
  const img = await createImageBitmap(file);
  if (img.width * img.height > 20000000) throw Error(tr("До 20 Мп"));
  const c = document.createElement("canvas");
  c.width = img.width;
  c.height = img.height;
  c.getContext("2d").drawImage(img, 0, 0);
  img.close();
  return {
    data: c.toDataURL("image/png").split(",")[1],
    w: c.width,
    h: c.height,
  };
}
$("open").onclick = () => $("files").click();
$("files").onchange = async (e) => {
  try {
    let files = [...e.target.files];
    e.target.value = "";
    const f = files.find((x) => /\.(layer(pack)?|psd)$/i.test(x.name));
    if (!f && files[0]?.type.startsWith("image/")) {
      await openPhoto(files[0]);
      return;
    }
    if (!f || !discard()) return;
    if (/\.psd$/i.test(f.name)) {
      status(tr("Импорт PSD…"));
      let r = await fetch("import", {
        method: "POST",
        headers: { "Content-Type": "application/octet-stream" },
        body: f,
      });
      if (!r.ok) throw Error(localError(await r.text()));
      let project = await r.json();
      await request("png", project);
      loadProject(f.name.slice(0, -4) + ".layerpack", project);
      return;
    }
    let text = await f.text();
    let p = /\.layerpack$/i.test(f.name)
      ? JSON.parse(text)
      : { scene: text, assets: {} };
    for (let a of files)
      if (/\.png$/i.test(a.name)) p.assets[a.name] = (await asset(a)).data;
    await request("png", p);
    loadProject(f.name, p);
  } catch (e) {
    status(e.message, true);
  }
};
$("image").onclick = () => $("pic").click();
$("pic").onchange = async (e) => {
  try {
    let file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    let { data, w, h } = await asset(file);
    let name = "asset-" + crypto.randomUUID() + ".png";
    assets[name] = data;
    let scale = Math.min(1, doc.w / w, doc.h / h);
    w = Math.max(1, Math.round(w * scale));
    h = Math.max(1, Math.round(h * scale));
    add("image", {
      name: file.name.replace(/[|\n\r]/g, "").slice(0, 60) || tr("Фото"),
      w,
      h,
      x: Math.round((doc.w - w) / 2),
      y: Math.round((doc.h - h) / 2),
      options: { file: name },
    });
  } catch (e) {
    status(e.message, true);
  }
};
$("source").onclick = () => {
  $("code").value = source();
  $("err").textContent = "";
  $("modal").showModal();
};
$("cancel").onclick = () => $("modal").close();
$("apply").onclick = async () => {
  try {
    let scene = $("code").value;
    const next = parse(scene);
    const portable = pack(next);
    const systemGlyphs = Object.keys(portable.assets).some((name) =>
      name.startsWith("aino-type-"),
    );
    await request(
      "png",
      systemGlyphs ? portable : { scene, assets: portable.assets },
    );
    remember();
    doc = next;
    sel = -1;
    $("modal").close();
    refresh();
  } catch (e) {
    $("err").textContent = e.message;
  }
};
document.onkeydown = (e) => {
  if (
    document.querySelector("dialog[open]") ||
    ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName) ||
    !doc
  )
    return;
  if (drag?.studio) {
    if (e.key === "Escape") cancelGesture();
    e.preventDefault();
    return;
  }
  if (parentScene && (e.ctrlKey || e.metaKey) && e.code === "KeyS") {
    e.preventDefault();
    finishObject(true);
    return;
  }
  if (studioKeys(e) || shortcuts(e)) return;
  if (
    sel >= 0 &&
    doc.rows[sel].options.locked !== "1" &&
    e.key.startsWith("Arrow")
  ) {
    e.preventDefault();
    remember();
    const l = doc.rows[sel],
      n = e.shiftKey ? 10 : 1;
    l.x += (e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0) * n;
    l.y += (e.key === "ArrowUp" ? -1 : e.key === "ArrowDown" ? 1 : 0) * n;
    refresh();
    return;
  }
  let action =
    e.ctrlKey || e.metaKey
      ? {
          s: "save",
          z: e.shiftKey ? "redo" : "undo",
          y: "redo",

          o: "open",
        }[physicalKey(e).toLowerCase()]
      : {
          Delete: "delete",
          b: "brush",
          v: "move",
          t: "addText",
          r: "addRect",
          o: "addEllipse",
          Escape: "canvas",
        }[physicalKey(e)];
  if (action) {
    e.preventDefault();
    $(action).click();
  }
};
window.onbeforeunload = (e) => {
  if (dirty || parentScene?.dirty) {
    e.preventDefault();
    e.returnValue = "";
  }
};
window.onresize = () => {
  if (doc) fit();
};
window.addEventListener("DOMContentLoaded", () =>
  fetch("demo")
    .then((r) => r.text())
    .then((s) => loadProject("altitude.layer", { scene: s }))
    .catch((e) => status(e.message, true)),
);
