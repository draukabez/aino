"use strict";
// Canvas gestures edit scene parameters. Only the temporary overlay uses Canvas 2D.
const handles = $("handles");
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const plus = (a, b) => [a[0] + b[0], a[1] + b[1]],
  minus = (a, b) => [a[0] - b[0], a[1] - b[1]];
const times = (a, k) => a.map((x) => x * k),
  mid = (a, b) => times(plus(a, b), 0.5);
const rotatePt = ([x, y], a) => [
  x * Math.cos(a) - y * Math.sin(a),
  y * Math.cos(a) + x * Math.sin(a),
];
const cross = ([x, y], [a, b]) => x * b - y * a;
const scaled = () => doc.w / board.getBoundingClientRect().width;
let pen = null,
  activeNode = -1,
  cornerMode = "scale";
let liquid = { mode: "push", radius: 94, power: 60 };
const presets = {
  Тушь: [14, 100, 100, 10, 0, 0, 100, 0],
  Аэрограф: [86, 0, 14, 9, 0, 0, 100, 0],
  Каллиграфия: [52, 94, 100, 5, 0, 0, 23, -35],
  Брызги: [18, 92, 95, 34, 170, 75, 90, 0],
  Мел: [36, 68, 35, 10, 16, 45, 75, 25],
};
const params = [
  "size",
  "hardness",
  "flow",
  "interval",
  "scatter",
  "jitter",
  "roundness",
  "tilt",
];
let dynamics = {
    flow: 100,
    interval: 12,
    scatter: 0,
    jitter: 0,
    roundness: 100,
    tilt: 0,
  },
  pressure = true,
  smoothing = 20;
function prepareStudio(t) {
  if (t === "transform") cornerMode = "scale";
  if (t === "path") {
    pen = {
      nodes: [],
      index: -1,
      closed: false,
      fill: false,
      stroke: true,
      color: brushColor,
      fillColor: brushColor,
      width: brushSize,
    };
    activeNode = -1;
  }
}
function editPath(index) {
  const l = doc.rows[index];
  if (!editable(l)) return;
  if (
    l.options.quad ||
    l.options.mesh ||
    l.options.warp ||
    +l.options.angle ||
    +l.options.skew ||
    ["x", "y"].includes(l.options.flip)
  ) {
    status(
      tr(
        "Для правки узлов сбросьте деформацию и отражение либо редактируйте оригинал смарт-объекта",
      ),
      true,
    );
    return;
  }
  choose(index);
  setTool("path");
  pen = {
    nodes: l.options.knots
      .split(/\s+/)
      .map((s) => s.split(",").map((n, i) => +n + (i % 2 ? l.y : l.x))),
    index,
    closed: +l.options.closed === 1,
    fill: !!l.options.fill,
    stroke: +l.options.brush !== 0,
    width: +l.options.brush || 4,
    color: l.color,
    fillColor: l.options.fill || l.color,
  };
  activeNode = pen.nodes.length - 1;
  controls();
}
function updatePath() {
  if (!pen || pen.nodes.length < 2) return;
  const nodes = pen.nodes;
  const w = pen.stroke ? pen.width : 0;
  let l = doc.rows[pen.index],
    first = !l;
  if (first) {
    l = {
      kind: "path",
      name: tr("Контур"),
      options: {},
      x: 0,
      y: 0,
      w: doc.w,
      h: doc.h,
    };
    pen.index = doc.rows.push(l) - 1;
  }
  // Tight bounds for new paths. Keep coordinates stable for an existing mask.
  if (!l.options.mask && !l.options.maskfile) {
    const x = nodes.flatMap((a) => [a[0], a[2], a[4]]),
      y = nodes.flatMap((a) => [a[1], a[3], a[5]]);
    const pad = Math.ceil(w / 2) + 1;
    l.x = clamp(Math.min(...x) - pad, 0, doc.w - 1);
    l.y = clamp(Math.min(...y) - pad, 0, doc.h - 1);
    l.w = clamp(Math.max(...x) + pad - l.x, 1, doc.w - l.x);
    l.h = clamp(Math.max(...y) + pad - l.y, 1, doc.h - l.y);
  }
  l.color = pen.color;
  l.options.knots = nodes
    .map((a) => a.map((n, i) => n - (i % 2 ? l.y : l.x)).join(","))
    .join(" ");
  l.options.closed = pen.closed ? "1" : "0";
  l.options.brush = w;
  if (pen.fill) l.options.fill = pen.fillColor;
  else delete l.options.fill;
  sel = pen.index;
  refresh();
}
function changePath(fn) {
  if (pen.nodes.length >= 2) remember();
  fn();
  updatePath();
  controls();
}
function corners(l) {
  const q = l.options.quad?.split(/\s+/).map(Number) || [
    0,
    0,
    l.w,
    0,
    l.w,
    l.h,
    0,
    l.h,
  ];
  const center = [
    (Math.min(q[0], q[2], q[4], q[6]) + Math.max(q[0], q[2], q[4], q[6])) / 2,
    (Math.min(q[1], q[3], q[5], q[7]) + Math.max(q[1], q[3], q[5], q[7])) / 2,
  ];
  return [0, 2, 4, 6].map((i) => {
    let [x, y] = minus(q.slice(i, i + 2), center);
    return plus(
      [l.x, l.y],
      plus(
        center,
        rotatePt(
          [x + (y * Number(l.options.skew || 0)) / 100, y],
          (Number(l.options.angle || 0) * Math.PI) / 180,
        ),
      ),
    );
  });
}
function meshPins(l) {
  const [a, b, c, d] = corners(l);
  const p = minus(b, c),
    q = minus(d, c),
    s = minus(plus(a, c), plus(b, d));
  const g = cross(s, q) / cross(p, q),
    h = cross(p, s) / cross(p, q);
  const offsets = (l.options.mesh || "0,0 ".repeat(9).trim())
    .split(/\s+/)
    .map((v) => v.split(",").map(Number));
  return Array.from({ length: 25 }, (_, k) => {
    const i = k % 5,
      j = Math.floor(k / 5),
      index = i > 0 && i < 4 && j > 0 && j < 4 ? (j - 1) * 3 + i - 1 : -1;
    const origin = [(i * l.w) / 4, (j * l.h) / 4];
    const xy = plus(origin, offsets[index] || [0, 0]);
    const u = xy[0] / l.w,
      v = xy[1] / l.h;
    const view = times(
      plus(
        a,
        plus(
          times(minus(times(b, 1 + g), a), u),
          times(minus(times(d, 1 + h), a), v),
        ),
      ),
      1 / (1 + g * u + h * v),
    );
    return { view, origin, index, xy };
  });
}
function movePin(l, key, x, y) {
  if (!key?.startsWith("m")) return;
  const pins = meshPins(l),
    pin = pins[+key.slice(1)];
  const p = localPoint(l, [x, y]);
  pin.xy = plus(pin.origin, minus(p, pin.origin).map(Math.round));
  if (pin.xy[0] <= 0 || pin.xy[1] <= 0 || pin.xy[0] >= l.w || pin.xy[1] >= l.h)
    return;
  for (let i = 0; i < 24; i++) {
    if (i % 5 === 4 || i >= 20) continue;
    for (const [a, b, c] of [
      [i, i + 1, i + 6],
      [i, i + 6, i + 5],
    ]) {
      if (
        cross(minus(pins[b].xy, pins[a].xy), minus(pins[c].xy, pins[a].xy)) <= 0
      )
        return;
    }
  }
  l.options.mesh = pins
    .filter((d) => d.index >= 0)
    .map((d) => minus(d.xy, d.origin).join(","))
    .join(" ");
  drawHandles();
  livePreview();
}
function localPoint(l, [x, y]) {
  const [a, b, c, d] = corners(l);
  const p = minus(b, c),
    q = minus(d, c),
    s = minus(plus(a, c), plus(b, d));
  const g = cross(s, q) / cross(p, q),
    h = cross(p, s) / cross(p, q);
  const u = plus(minus(b, a), times(minus(b, [x, y]), g)),
    v = plus(minus(d, a), times(minus(d, [x, y]), h));
  const r = minus([x, y], a);
  return [
    Math.round((l.w * cross(r, v)) / cross(u, v)),
    Math.round((l.h * cross(u, r)) / cross(u, v)),
  ];
}
function svg(tag, attrs, key) {
  const el = document.createElementNS(handles.namespaceURI, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  if (key) {
    el.dataset.handle = key;
    el.style.pointerEvents = "all";
    el.style.cursor = key === "rotate" ? "grab" : "move";
  }
  handles.append(el);
  return el;
}
function drawHandles() {
  handles.replaceChildren();
  if (!doc || compare) return;
  handles.setAttribute("viewBox", "0 0 " + doc.w + " " + doc.h);
  const z = scaled(),
    l = doc.rows[sel],
    r = 4.5 * z;
  const dot = (p, id, round = true, active = false) =>
    svg(
      round ? "circle" : "rect",
      {
        ...(round
          ? { cx: p[0], cy: p[1], r }
          : { x: p[0] - r, y: p[1] - r, width: 2 * r, height: 2 * r }),
        fill: active ? "#61dfc3" : "white",
        stroke: "#1457a1",
        "stroke-width": 1.4 * z,
      },
      id,
    );
  const line = (a, b) =>
    svg("line", {
      x1: a[0],
      y1: a[1],
      x2: b[0],
      y2: b[1],
      stroke: "#57bdff",
      "stroke-width": 1.5 * z,
    });
  if (tool === "path" && pen) {
    const n = pen.nodes;
    if (!n.length) return;
    let d = "M" + n[0].slice(0, 2);
    for (let i = 1; i < n.length + Number(pen.closed); i++) {
      const b = n[i % n.length];
      d += " C" + n[i - 1].slice(4) + " " + b.slice(2, 4) + " " + b.slice(0, 2);
    }
    svg("path", {
      d,
      fill: "none",
      stroke: "#45aaff",
      "stroke-width": 1.3 * z,
    });
    n.forEach((v, i) => {
      const a = v.slice(0, 2);
      for (const j of [2, 4]) {
        const b = v.slice(j, j + 2);
        if (Math.hypot(...minus(b, a)) > r) {
          line(a, b);
          dot(b, i + "-" + j);
        }
      }
      dot(a, i + "-0", false, i === activeNode);
    });
  }
  if (
    editable(l) &&
    (tool === "transform" || (tool === "move" && l.options.quad))
  ) {
    const q = corners(l);
    svg("polygon", {
      points: q.map((p) => p.join(",")).join(" "),
      stroke: "#56baff",
      "stroke-width": 1.6 * z,
      fill: "none",
    });
    if (tool === "move") return;
    if (cornerMode === "mesh") {
      const pins = meshPins(l);
      pins.forEach(({ view }, i) => {
        if (i % 5 !== 4) line(view, pins[i + 1].view);
        if (i < 20) line(view, pins[i + 5].view);
      });
      pins.forEach(({ view, index }, i) => {
        if (index >= 0) dot(view, "m" + i, true, true);
      });
      return;
    }
    const a = mid(q[0], q[1]),
      edge = minus(q[1], q[0]);
    const b = plus(
      a,
      times([edge[1], -edge[0]], (24 * z) / Math.hypot(...edge)),
    );
    line(a, b);
    dot(b, "rotate");
    q.forEach((p, i) => {
      dot(p, "c" + i, false);
      dot(mid(p, q[(i + 1) % 4]), "e" + i, false);
    });
  }
}
function studioKeys(e) {
  if (tool === "path" && pen) {
    if (["Delete", "Backspace"].includes(e.key)) {
      e.preventDefault();
      $("removeNode")?.click();
      return true;
    }
    if (e.key === "Enter" || e.key === "Escape") {
      choose(sel);
      return true;
    }
    if ((e.ctrlKey || e.metaKey) && e.code === "KeyJ") choose(sel);
  }
  if (e.key === "Enter" && ["transform", "liquify"].includes(tool)) {
    choose(sel);
    return true;
  }

  return false;
}
function drawingPanel(l) {
  if (tool === "brush") {
    const f = fieldset(tr("Кисти"), true);
    $("props").prepend(f.parentElement);
    const line = make("div", f, "", "wide brushTiles");
    for (const [name, v] of Object.entries(presets)) {
      const b = btn(line, tr(name), () => {
        [brushSize, hardness] = v;
        params.slice(2).forEach((k, i) => (dynamics[k] = v[i + 2]));
        controls();
      });
      const c = canvas(112, 32);
      b.prepend(c);
      const g = c.getContext("2d");
      g.fillStyle = "#d6e1ef";
      for (let i = 0; i < 100; i += Math.max(1, v[3] / 5)) {
        g.globalAlpha = v[2] / 100;
        g.beginPath();
        const r =
          clamp(v[0] / 7, 2, 10) * (1 + (Math.sin(i * 72) * v[5]) / 100);
        g.ellipse(
          6 + i,
          16 + Math.sin(i / 17) * 5 + (Math.cos(i * 77) * v[4]) / 20,
          r,
          (r * v[6]) / 100,
          (v[7] * Math.PI) / 180,
          0,
          7,
        );
        g.fill();
      }
    }
    const a = fieldset(tr("Динамика"), true);
    for (const [key, name, min, max] of [
      ["flow", tr("Поток, %"), 1, 100],
      ["interval", tr("Шаг, %"), 1, 300],
      ["scatter", tr("Разброс, %"), 0, 300],
      ["jitter", tr("Разброс размера, %"), 0, 100],
      ["roundness", tr("Форма, %"), 1, 100],
      ["tilt", tr("Угол, °"), -180, 180],
    ])
      slider(a, name, dynamics[key], min, max, (v) => (dynamics[key] = v), key);
    slider(a, tr("Стабилизация, %"), smoothing, 0, 90, (v) => (smoothing = v));
    list(
      a,
      tr("Нажим пера"),
      { 1: tr("Размер и поток"), 0: tr("Выключен") },
      Number(pressure),
      (v) => (pressure = !!+v),
    );
    return;
  }
  if (tool === "path") {
    const f = fieldset(tr("Контур Безье"), true);
    make(
      "p",
      f,
      tr(
        "Щелчок ставит узел. Потяните для изгиба. Alt разделяет ручки. Щелчок по началу замыкает контур.",
      ),
      "wide",
    );
    btn(f, tr("Новый контур"), () => setTool("path"));
    btn(
      f,
      pen.closed ? tr("Разомкнуть") : tr("Замкнуть"),
      () => changePath(() => (pen.closed = !pen.closed)),
      null,
      "closePath",
    ).disabled = pen.nodes.length < 2;
    btn(
      f,
      tr("Удалить узел"),
      () =>
        changePath(() => {
          pen.nodes.splice(activeNode, 1);
          activeNode = pen.nodes.length - 1;
        }),
      null,
      "removeNode",
    ).disabled = pen.nodes.length <= 2;
    btn(f, tr("Угловой узел"), () =>
      changePath(() => {
        const a = pen.nodes[activeNode].slice(0, 2);
        pen.nodes[activeNode] = [...a, ...a, ...a];
      }),
    ).disabled = activeNode < 0;
    slider(f, tr("Толщина, px"), pen.width, 1, 300, (v) =>
      changePath(() => (pen.width = v)),
    );
    for (const [k, title] of [
      ["stroke", tr("Линия")],
      ["fill", tr("Заливка")],
    ]) {
      const key = k === "stroke" ? "color" : "fillColor";
      btn(f, title, () =>
        changePath(() => {
          pen[k] = !pen[k];
          if (!pen.fill && !pen.stroke)
            pen[k === "stroke" ? "fill" : "stroke"] = true;
        }),
      ).classList.toggle("active", pen[k]);
      const inp = make("input", f);
      inp.type = "color";
      inp.value = pen[key].slice(0, 7);
      inp.onchange = () =>
        changePath(() => {
          pen[key] = inp.value;
          pen[k] = true;
        });
    }
    btn(f, tr("Готово  ↵"), () => choose(sel), null, "finishPath").className =
      "wide";
    return;
  }
  const f = fieldset(toolTitle(tool), true);
  if (!editable(l)) {
    make(
      "p",
      f,
      tr(
        "Нажмите на объект на холсте, чтобы выбрать слой. Для скрытых или заблокированных слоёв инструмент недоступен.",
      ),
      "wide",
    );
    return;
  }
  make("h4", f, l.name);
  if (tool === "liquify") {
    list(
      f,
      tr("Режим"),
      {
        push: tr("Сдвиг"),
        grow: tr("Вздутие"),
        pinch: tr("Сжатие"),
        twirl: tr("Скручивание"),
      },
      liquid.mode,
      (v) => (liquid.mode = v),
      "warpMode",
    );
    slider(
      f,
      tr("Радиус, px"),
      liquid.radius,
      5,
      600,
      (n) => (liquid.radius = n),
      "radiusWarp",
    );
    slider(
      f,
      tr("Сила, %"),
      liquid.power,
      1,
      100,
      (n) => (liquid.power = n),
      "warpPower",
    );
    make(
      "p",
      f,
      tr(
        "Проведите кистью по слою. Alt меняет направление. Ctrl Z отменяет мазок.",
      ),
      "wide",
    );
    btn(f, tr("Сбросить"), () => setOption(l, "warp", null)).disabled =
      !l.options.warp;
  } else {
    list(
      f,
      tr("Режим"),
      {
        scale: tr("Масштаб"),
        distort: tr("Перспектива"),
        mesh: tr("Деформация по сетке"),
      },
      cornerMode,
      (v) => {
        cornerMode = v;
        controls();
      },
      "cornerMode",
    );
    if (cornerMode === "mesh") {
      make(
        "p",
        f,
        tr("Перетащите внутренние узлы. Внешние границы закреплены."),
        "wide",
      );
      btn(f, tr("Без сетки"), () => setOption(l, "mesh", null)).disabled =
        !l.options.mesh;
      btn(f, tr("Готово  ↵"), () => choose(sel));
      return;
    }
    make(
      "p",
      f,
      tr(
        "Потяните рамку для сдвига, круг для поворота. Shift сохраняет пропорции, Alt перемещает один угол. Боковые маркеры меняют наклон и размер.",
      ),
      "wide",
    );
    btn(f, tr("Сбросить"), () => {
      remember();
      for (const k of ["quad", "angle", "skew"]) delete l.options[k];
      refresh();
    });
  }
  btn(f, tr("Готово  ↵"), () => choose(sel));
}
function startStudio(e, x, y) {
  if (!["brush", "path", "liquify", "transform"].includes(tool)) return false;
  const l = doc.rows[sel],
    key = e.target.dataset.handle;
  if (["liquify", "transform"].includes(tool) && !editable(l)) {
    const index = map?.[y * doc.w + x] - 1;
    if (editable(doc.rows[index])) {
      sel = index;
      controls();
    }
    return true;
  }
  drag = { studio: tool, start: snapshot(), x, y, key, previous: [x, y], l };
  board.setPointerCapture(e.pointerId);
  if (tool === "brush") {
    drag.samples = [];
    drag.next = 0;
    drag.seed = drag.random = Math.floor(Math.random() * 2147483647);
    brushPoint(e, x, y);
  } else if (tool === "path") {
    drag.oldPen = structuredClone(pen);
    if (key) {
      const [i, k] = key.split("-").map(Number);
      activeNode = i;
      drag.axis = k;
      if (i === 0 && k === 0 && pen.nodes.length > 1 && !pen.closed)
        drag.close = true;
    } else {
      if (pen.closed) {
        drag = null;
        return true;
      }
      pen.nodes.push([x, y, x, y, x, y]);
      activeNode = pen.nodes.length - 1;
      drag.axis = 4;
      drag.adding = true;
    }
    drag.node = pen.nodes[activeNode].slice();
    drawHandles();
  } else if (tool === "transform") {
    drag.q = corners(l);
    drag.center = mid(mid(drag.q[0], drag.q[1]), mid(drag.q[2], drag.q[3]));
  } else {
    drag.prev = localPoint(l, [x, y]);
    if (liquid.mode !== "push") warpPoint(e, x, y, true);
  }
  return true;
}
function brushPoint(e, x, y) {
  const samples = drag.samples,
    prev = samples.at(-1);
  const p =
    e.pointerType === "pen" && pressure
      ? Math.max(3, Math.round(100 * e.pressure))
      : 100;
  if (prev) {
    x = Math.round(x + ((prev[0] - x) * smoothing) / 100);
    y = Math.round(y + ((prev[1] - y) * smoothing) / 100);
    if (x === prev[0] && y === prev[1]) return;
  }
  if (samples.length >= 8192) return;
  samples.push([x, y, p]);
  const [a, b, c] = prev || [x, y, p],
    len = Math.hypot(x - a, y - b);
  const rand = () => {
    drag.random = (Math.imul(drag.random, 1664525) + 1013904223) >>> 0;
    return (drag.random >>> 8) / 8388608 - 1;
  };
  ctx.save();
  while (drag.next <= len) {
    const t = drag.next / Math.max(0.0001, len);
    drag.next += Math.max(0.5, (brushSize * dynamics.interval) / 100);
    const pr = (c + (p - c) * t) / 100;
    const scatter = (brushSize * dynamics.scatter) / 100;
    ctx.save();
    ctx.translate(
      a + (x - a) * t + scatter * rand(),
      b + (y - b) * t + scatter * rand(),
    );
    const r = Math.max(
      0.5,
      brushSize * 0.5 * pr * (1 + (rand() * dynamics.jitter) / 100),
    );
    ctx.rotate((dynamics.tilt * Math.PI) / 180);
    ctx.scale(1, dynamics.roundness / 100);
    ctx.globalAlpha = (pr * dynamics.flow) / 100;
    ctx.fillStyle = brushColor;
    if (hardness < 100) {
      const grad = ctx.createRadialGradient(
        0,
        0,
        (r * hardness) / 100,
        0,
        0,
        r,
      );
      grad.addColorStop(0, brushColor);
      grad.addColorStop(1, brushColor.slice(0, 7) + "00");
      ctx.fillStyle = grad;
    }
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  ink.style.opacity = opacity / 100;
  drag.next -= len;
}
function saveBrush(d) {
  const margin =
    Math.ceil(
      brushSize * (0.5 + dynamics.jitter / 200 + dynamics.scatter / 100),
    ) + 2;
  const xx = d.samples.map((a) => a[0]),
    yy = d.samples.map((a) => a[1]);
  const x = clamp(Math.min(...xx) - margin, 0, doc.w - 1),
    y = clamp(Math.min(...yy) - margin, 0, doc.h - 1);
  const w = clamp(Math.max(...xx) + margin - x, 1, doc.w - x),
    h = clamp(Math.max(...yy) + margin - y, 1, doc.h - y);
  const options = {
    ...dynamics,
    brush: brushSize,
    opacity,
    hardness,
    seed: d.seed,
    samples: d.samples
      .map(([a, b, p]) => [a - x, b - y, p].join(","))
      .join(" "),
  };
  if (region) {
    const mask = canvas(w, h);
    mask.getContext("2d").drawImage(region, -x, -y);
    options.maskfile = put(mask);
  }
  add("paint", { name: tr("Мазок"), x, y, w, h, color: brushColor, options });
}
let liveTimer = 0,
  liveRevision = 0;
function livePreview() {
  // Coalesce drag events without writing temporary positions into recovery files.
  const currentDrag = drag;
  if (liveTimer) return;
  liveTimer = setTimeout(async () => {
    liveTimer = 0;
    const id = ++liveRevision;
    try {
      const data = await request("png");
      if (drag !== currentDrag || id !== liveRevision) return;
      if (currentDrag.tempURL) URL.revokeObjectURL(currentDrag.tempURL);
      currentDrag.tempURL = URL.createObjectURL(data);
      screen.src = currentDrag.tempURL;
    } catch (e) {
      if (drag === currentDrag) status(e.message, true);
    }
  }, 75);
}
function warpPoint(e, x, y, initial = false) {
  const l = drag.l,
    p = localPoint(l, [x, y]),
    v = minus(p, drag.prev);
  const r = liquid.radius,
    dist = Math.hypot(...v);
  if (!initial && dist < Math.max(1, r * 0.14)) return;
  if (!p.every((n) => Math.abs(n) < 32768)) return;
  const count = clamp(Math.ceil(dist / (r * 0.32)), 1, 40);
  const changes = [];
  for (let i = 1; i <= count; i++) {
    const [a, b] = plus(drag.prev, times(v, i / count)).map(Math.round);
    changes.push(
      liquid.mode +
        ":" +
        [
          a,
          b,
          r,
          ...times(v, 1 / count).map(Math.round),
          liquid.power * (e.altKey ? -1 : 1),
        ].join(","),
    );
  }
  l.options.warp = [l.options.warp, ...changes].filter(Boolean).join(" ");
  drag.prev = p;
  livePreview();
}
function moveStudio(e) {
  if (tool === "liquify" && editable(doc.rows[sel])) {
    handles.querySelector(".ring")?.remove();
    const [x, y] = point(e);
    svg("circle", {
      cx: x,
      cy: y,
      r: liquid.radius,
      stroke: "white",
      "stroke-width": scaled() * 1.5,
      fill: "none",
      class: "ring",
    });
  }
  if (!drag?.studio) return false;
  const [x, y] = point(e),
    delta = [x - drag.x, y - drag.y],
    l = drag.l;
  if (tool === "brush") brushPoint(e, x, y);
  else if (tool === "liquify") warpPoint(e, x, y);
  else if (tool === "path") {
    const a = drag.node.slice(),
      k = drag.axis;
    if (k === 0 && !e.altKey) {
      if (Math.hypot(...delta) > 3) drag.close = false;
      for (let j = 0; j < 6; j++) a[j] += delta[j % 2];
    } else {
      const j = k || 4;
      a[j] = x;
      a[j + 1] = y;
      if (!e.altKey || !k) {
        a[6 - j] = 2 * a[0] - x;
        a[7 - j] = 2 * a[1] - y;
      }
    }
    pen.nodes[activeNode] = a;
    drawHandles();
  } else if (tool === "transform") {
    const q = drag.q,
      key = drag.key,
      center = drag.center;
    if (cornerMode === "mesh") {
      movePin(l, key, x, y);
      return true;
    }
    let out = q.map((p) => p.slice());
    if (!key) out = q.map((p) => plus(p, delta));
    else if (key === "rotate") {
      const v = minus([x, y], center),
        u = minus([drag.x, drag.y], center);
      let angle = Math.atan2(v[1], v[0]) - Math.atan2(u[1], u[0]);
      if (e.shiftKey)
        angle = (Math.round((angle * 12) / Math.PI) * Math.PI) / 12;
      out = q.map((p) => plus(center, rotatePt(minus(p, center), angle)));
    } else {
      const i = +key[1],
        j = (i + 1) % 4,
        k = (i + 2) % 4,
        m = (i + 3) % 4;
      if (key[0] === "e") {
        out[i] = plus(q[i], delta);
        out[j] = plus(q[j], delta);
      } else if (cornerMode === "distort" || e.altKey)
        out[i] = plus(q[i], delta);
      else {
        const a = minus(q[j], q[k]),
          b = minus(q[m], q[k]);
        const u = cross(delta, b) / cross(a, b),
          v = e.shiftKey ? u : cross(a, delta) / cross(a, b);
        if (u <= -0.99 || v <= -0.99) return true;
        out[j] = plus(q[j], times(a, u));
        out[m] = plus(q[m], times(b, v));
        out[i] = plus(q[i], plus(times(a, u), times(b, v)));
      }
    }
    out = out.map((p) => p.map(Math.round));
    if (
      !out.every(
        (p, i) =>
          cross(minus(out[(i + 1) % 4], p), minus(out[(i + 2) % 4], p)) > 0,
      )
    )
      return true;
    l.options.quad = out.flatMap((p) => minus(p, [l.x, l.y])).join(" ");
    delete l.options.angle;
    delete l.options.skew;
    drawHandles();
    livePreview();
  }
  return true;
}
function clearPreview(d) {
  clearTimeout(liveTimer);
  liveTimer = 0;
  liveRevision++;
  if (d.tempURL) {
    URL.revokeObjectURL(d.tempURL);
    screen.src = url;
  }
  ctx.clearRect(0, 0, doc.w, doc.h);
  ink.style.opacity = 1;
}
function cancelGesture() {
  const d = drag;
  drag = null;
  clearPreview(d);
  [doc, sel] = JSON.parse(d.start);
  if (d.oldPen) pen = d.oldPen;
  refresh();
}
function finishStudio(e) {
  if (!drag?.studio) return false;
  if (e.type === "pointercancel") {
    cancelGesture();
    return true;
  }
  if (drag.studio === "liquify" && liquid.mode === "push") {
    const [x, y] = point(e);
    if (Math.hypot(...minus(localPoint(drag.l, [x, y]), drag.prev)) >= 1)
      warpPoint(e, x, y, true);
  }
  const d = drag;
  drag = null;
  clearPreview(d);
  if (d.studio === "brush") saveBrush(d);
  else if (d.studio === "path") {
    if (d.close) pen.closed = true;
    if (
      pen.nodes.length >= 2 &&
      JSON.stringify(pen) !== JSON.stringify(d.oldPen)
    ) {
      remember(d.start);
      updatePath();
    } else controls();
  } else if (d.start !== snapshot()) {
    remember(d.start);
    refresh();
  }
  return true;
}
