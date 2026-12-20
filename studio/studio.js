"use strict";
let sheetURL = "",
  draftId = "",
  parentScene = null,
  draftCount = 0;
function optionName(v) {
  return (
    {
      manrope: "Manrope",
      serif: "Source Serif 4",
      bold: tr("Жирный"),
      regular: tr("Обычный"),
      center: tr("Центр"),
      left: tr("Слева"),
      right: tr("Справа"),
      top: tr("Сверху"),
      bottom: tr("Снизу"),
      justify: tr("По ширине"),
      none: tr("Нет"),
      underline: tr("Подчёрк."),
      strike: tr("Зачёрк."),
      x: tr("По X"),
      y: tr("По Y"),
      diagonal: tr("Диагональ"),
      radial: tr("Радиальный"),
      normal: tr("Обычный"),
      screen: tr("Экран"),
      multiply: tr("Умножение"),
      overlay: tr("Перекрытие"),
      lighten: tr("Светлее"),
      darken: tr("Темнее"),
      difference: tr("Разница"),
      add: tr("Сложение"),
      subtract: tr("Вычитание"),
      divide: tr("Деление"),
      hardlight: tr("Жёсткий свет"),
      softlight: tr("Мягкий свет"),
      exclusion: tr("Исключение"),
      dodge: tr("Осветление"),
      burn: tr("Затемнение"),
      linearburn: tr("Лин. затемнение"),
      linearlight: tr("Линейный свет"),
      pinlight: tr("Точечный свет"),
      hardmix: tr("Жёсткий микс"),
    }[v] || v
  );
}
const galleryButton = btn(
  topbar,
  tr("Галерея фильтров"),
  showGallery,
  "gallery",
  "gallery",
);
galleryButton.append(tr("Фильтры"));
quick.after(galleryButton);
$("brush").replaceChildren(icon("paint"));
$("drafts").prepend(icon("clock"));

function draftStatus(state) {
  $("saveState").textContent = {
    ok: tr("Сохранено локально"),
    writing: tr("Сохраняю…"),
    failed: tr("Сбой автосохранения"),
    ready: draftCount ? tr("Восстановить · ") + draftCount : tr("Черновики"),
  }[state];
  $("drafts").dataset.state = state;
}
async function draftsList() {
  const r = await fetch("drafts");
  if (!r.ok) throw Error(tr("Не удалось открыть список проектов"));
  const entries = await r.json();
  draftCount = entries.length;
  return entries;
}
draftsList()
  .then(() => {
    if (!dirty) draftStatus("ready");
  })
  .catch(() => draftStatus("failed"));
$("dismiss").onclick = () => $("recovery").close();
$("drafts").onclick = async () => {
  try {
    const log = $("draftList");
    log.replaceChildren();
    const entries = await draftsList();
    if (!entries.length) make("p", log, tr("Пока нет сохранённых изменений."));
    for (const entry of entries) {
      const row = make("div", log, "", "row");
      const info = make("div", row);
      make("b", info, entry.name);
      make(
        "small",
        info,
        new Date(entry.time * 1000).toLocaleString(locale) +
          "  ·  " +
          Math.ceil(entry.size / 1024) +
          tr(" КБ"),
      );
      btn(row, tr("Восстановить"), async () => {
        if (!discard()) return;
        try {
          const data = JSON.parse(
            await (await request("recover", { key: entry.key })).text(),
          );
          await request("png", data);
          loadProject(entry.name, data);
          dirty = true;
          $("recovery").close();
        } catch (e) {
          alert(e.message);
        }
      });
      btn(
        row,
        tr("Удалить черновик"),
        async () => {
          if (!confirm(tr("Удалить локальный черновик «") + entry.name + "»?"))
            return;
          await request("forget", { key: entry.key });
          row.remove();
          draftCount--;
          draftStatus("ready");
        },
        "trash",
      );
    }
    $("recovery").showModal();
  } catch (e) {
    status(e.message, true);
  }
};
function editable(l) {
  return (
    drawable(l) &&
    l.options.locked !== "1" &&
    l.options.hidden !== "1" &&
    l.kind !== "adjust"
  );
}
function smartAction() {
  const l = doc.rows[sel];
  if (parentScene || !editable(l))
    throw Error(
      tr("Выберите видимый незаблокированный слой основного проекта"),
    );
  if (l.kind === "smart") return editObject(sel);
  remember();
  const id = "obj-" + crypto.randomUUID();
  const master = structuredClone(l);
  master.x = master.y = 0;
  const options = { ref: id };
  for (const key of [
    "opacity",
    "blend",
    "clip",
    "angle",
    "skew",
    "quad",
    "warp",
    "mesh",
    "shadow",
    "border",
    "bordercolor",
    "blur",
    "bevel",
    "depth",
    "gallery",
    "mask",
    "maskfile",
    "feather",
    "invertmask",
  ]) {
    if (key in master.options) {
      options[key] = master.options[key];
      delete master.options[key];
    }
  }
  doc.objects[id] = { w: l.w, h: l.h, rows: [master], objects: {} };
  doc.rows[sel] = { ...l, kind: "smart", color: "#FFFFFF", options };
  refresh();
}
function editObject(i) {
  const l = doc.rows[i];
  if (parentScene || !editable(l) || l.kind !== "smart") return;
  const key = l.options.ref;
  parentScene = {
    doc,
    sel: i,
    historyBack,
    historyNext,
    dirty,
    zoom,
    key,
    shots: shots.slice(),
  };
  doc = structuredClone(doc.objects[key]);
  sel = doc.rows.findLastIndex(drawable);
  historyBack = [];
  historyNext = [];
  zoom = 0;
  dirty = false;
  drag = null;
  resetWorkspace();
  tool = "move";
  $("editing").hidden = false;
  $("objectName").textContent = tr("Смарт-объект  /  ") + l.name;
  for (const id of ["new", "open", "drafts", "save"]) $(id).disabled = true;
  refresh();
}
async function finishObject(accept) {
  const object = doc,
    session = parentScene;
  if (!session) return;
  if (accept) {
    const changed = revision;
    const project = structuredClone(session.doc);
    project.objects[session.key] = object;
    try {
      await request("png", pack(project));
    } catch (e) {
      status(e.message, true);
      return;
    }
    if (revision !== changed || session !== parentScene) return;
  }
  ({ doc, sel, historyBack, historyNext, dirty, zoom } = session);
  if (accept) {
    remember();
    doc.objects[session.key] = object;
  }
  parentScene = null;
  resetWorkspace();
  shots.push(...session.shots);
  tool = "move";
  drag = null;
  $("editing").hidden = true;
  for (const id of ["new", "open", "drafts", "save"]) $(id).disabled = false;
  refresh();
}
$("applyObject").onclick = () => finishObject(true);
$("cancelObject").onclick = () => finishObject(false);
const filterNames = {
  chrome: tr("Хром"),
  film: tr("Плёнка"),
  frost: tr("Иней"),
  amber: tr("Янтарь"),
  ink: tr("Комикс"),
  sketch: tr("Эскиз"),
  emboss: tr("Рельеф"),
  split: tr("Сдвиг RGB"),
  print: tr("Растр"),
  cyan: tr("Цианотипия"),
  noir: tr("Нуар"),
  fade: tr("Матовый"),
};
let proofId = 0,
  proofURL = "",
  proofTimer;
async function showGallery() {
  if (!map) throw Error(tr("Дождитесь рендера"));
  const l = doc.rows[sel];
  if (l && (l.options.locked === "1" || l.options.hidden === "1"))
    throw Error(tr("Слой скрыт или заблокирован"));
  const modal = $("galleryDialog"),
    preset = $("presets"),
    proof = $("proof");
  const before = url;
  proof.src = before;
  proof.style.aspectRatio = doc.w + "/" + doc.h;
  preset.replaceChildren();
  $("strength").replaceChildren();
  $("before").classList.remove("active");
  const draft = structuredClone(doc);
  if (!l)
    draft.rows.push({
      kind: "adjust",
      name: tr("Галерея фильтров"),
      x: 0,
      y: 0,
      w: doc.w,
      h: doc.h,
      color: "#FFFFFF",
      options: {},
    });
  const target = draft.rows[l ? sel : draft.rows.length - 1];
  const base = (target.options.gallery || "").split(" ").filter(Boolean);
  if (base.length >= 12) throw Error(tr("Максимум 12 фильтров на слой"));
  let effect = "film",
    power = 80;
  const preview = () => {
    const token = ++proofId;
    $("applyFilter").disabled = true;
    $("proofStatus").textContent = tr("Предпросмотр…");
    target.options.gallery = [...base, effect + ":" + power].join(" ");
    for (const b of preset.children)
      b.classList.toggle("active", b.dataset.effect === effect);
    clearTimeout(proofTimer);
    proofTimer = setTimeout(async () => {
      try {
        const blob = await request("png", pack(draft));
        if (token !== proofId) return;
        if (proofURL) URL.revokeObjectURL(proofURL);
        proofURL = URL.createObjectURL(blob);
        if (!$("before").classList.contains("active")) proof.src = proofURL;
        $("proofStatus").textContent =
          (l ? l.name : tr("Весь проект · новый корректирующий слой")) +
          "   /   " +
          filterNames[effect] +
          "   " +
          power +
          "%";
        $("applyFilter").disabled = false;
      } catch (e) {
        if (token === proofId) $("proofStatus").textContent = e.message;
      }
    }, 110);
  };
  const strength = slider(
    $("strength"),
    tr("Интенсивность, %"),
    power,
    0,
    100,
    () => {},
    "filterPower",
  );
  strength.addEventListener("input", () => {
    power = +strength.value;
    preview();
  });
  $("before").onclick = () =>
    (proof.src = $("before").classList.toggle("active")
      ? before
      : proofURL || before);
  $("closeGallery").onclick = () => modal.close();
  $("applyFilter").onclick = () => {
    remember();
    doc = draft;
    if (!l) sel = doc.rows.length - 1;
    tool = "move";
    modal.close();
    refresh();
  };
  modal.onclose = () => {
    ++proofId;
    clearTimeout(proofTimer);
    if (proofURL) URL.revokeObjectURL(proofURL);
    proofURL = "";
  };
  const tile = canvas(120, 76);
  tile.getContext("2d").drawImage(screen, 0, 0, 120, 76);
  const rows = ["canvas|360 304"];
  Object.entries(filterNames).forEach(([key, name], i) => {
    const b = btn(preset, name, () => {
      effect = key;
      preview();
    });
    b.dataset.effect = key;
    b.prepend(canvas(120, 76));
    rows.push(
      "image|Test|" +
        (i % 3) * 120 +
        " " +
        Math.floor(i / 3) * 76 +
        " 120 76|#FFFFFF|file=test.png|gallery=" +
        key +
        ":100",
    );
  });
  modal.showModal();
  preview();
  const strip = await createImageBitmap(
    await request("png", {
      scene: rows.join("\n"),
      assets: { "test.png": tile.toDataURL().split(",")[1] },
    }),
  );
  [...preset.children].forEach((b, i) =>
    b.firstChild
      .getContext("2d")
      .drawImage(strip, -(i % 3) * 120, -Math.floor(i / 3) * 76),
  );
  strip.close();
}
function studioPanel() {
  const l = doc.rows[sel],
    o = l?.options;
  if (["path", "transform", "liquify", "brush"].includes(tool))
    return drawingPanel(l);
  if (tool !== "move") return;
  if (!l) {
    const f = fieldset(tr("Палитра"), true);
    const palette = make("div", f, "", "row wide palette");
    for (const color of [
      "#f4ebd6",
      "#ffb266",
      "#ff5e39",
      "#b43e31",
      "#694256",
      "#354456",
      "#102936",
      "#46dab9",
    ]) {
      const b = btn(palette, color, () => {
        colorInput.value = color;
        colorInput.onchange();
      });
      b.textContent = "";
      b.style.background = color;
    }
    const panels = $("extra");
    panels.insertBefore(f.parentElement, panels.children[2]);
    return;
  }
  if (o.locked === "1") return;
  const zone = make("div", $("props"), "", "objectActions");
  $("props").querySelector("fieldset").after(zone);
  if (!parentScene && editable(l)) {
    btn(
      zone,
      l.kind === "smart" ? tr("Изменить оригинал") : tr("Смарт-объект"),
      smartAction,
      null,
      "smart",
    );
    if (l.kind === "smart") {
      btn(
        zone,
        tr("Отделить"),
        () => {
          remember();
          const key = "obj-" + crypto.randomUUID();
          doc.objects[key] = structuredClone(doc.objects[o.ref]);
          o.ref = key;
          refresh();
        },
        null,
        "unlink",
      );
    }
  }
  if (l.kind === "path") btn(zone, tr("Узлы"), () => editPath(sel));
  if (editable(l))
    btn(
      zone,
      tr("Трансформация"),
      () => setTool("transform"),
      "transform",
      "transformQuick",
    );
  if (l.kind === "paint") {
    const f = fieldset(tr("Параметры мазка"));
    zone.after(f.parentElement);
    for (const [key, name, def, min, max] of [
      ["flow", tr("Поток, %"), 100, 1, 100],
      ["hardness", tr("Жёсткость, %"), 85, 0, 100],
      ["interval", tr("Шаг, %"), 12, 1, 300],
      ["scatter", tr("Разброс, %"), 0, 0, 300],
      ["jitter", tr("Разброс размера, %"), 0, 0, 100],
      ["roundness", tr("Форма, %"), 100, 1, 100],
      ["tilt", tr("Угол, °"), 0, -180, 180],
    ])
      slider(f, name, o[key] ?? def, min, max, (n) => setOption(l, key, n));
  }
  if (o.gallery) {
    const f = fieldset(tr("Фильтры слоя"), true);
    zone.after(f.parentElement);
    const items = o.gallery.split(/\s+/);
    items.forEach((v, i) => {
      const [key, power] = v.split(":");
      const row = make("div", f, "", "row wide");
      slider(row, filterNames[key], power, 0, 100, (n) => {
        items[i] = key + ":" + n;
        setOption(l, "gallery", items.join(" "));
      });
      btn(
        row,
        tr("Удалить фильтр"),
        () => {
          items.splice(i, 1);
          setOption(l, "gallery", items.join(" ") || null);
        },
        "trash",
      );
    });
  }
}
