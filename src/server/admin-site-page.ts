// The /admin/website and /admin/photos pages.

import { PAGES, PHOTO_CATEGORIES } from "../content/schema";
import { adminShell } from "./admin-page";

const embed = (value: unknown) => JSON.stringify(value).replaceAll("<", "\\u003c");
const CATEGORIES = `const PHOTO_CATEGORIES = ${embed(PHOTO_CATEGORIES)};\n`;

export function websitePage(email: string): string {
  return adminShell({
    section: "website",
    title: "Website pages",
    email,
    body: WEBSITE_BODY,
    script: `const PAGES = ${embed(PAGES)};\n${CATEGORIES}${PHOTO_SCRIPT}${WEBSITE_SCRIPT}`,
    wide: true,
  });
}

export function photosPage(email: string): string {
  return adminShell({ section: "photos", title: "Photos", email, body: PHOTOS_BODY, script: CATEGORIES + PHOTO_SCRIPT + PHOTOS_SCRIPT });
}

/** Loading, shrinking and uploading photos. Used by both pages. */
const PHOTO_SCRIPT = String.raw`
  let photos = [];
  const photoUrl = (p) => "/api/site-photos/" + p.id + "-small." + p.ext;
  const loadPhotos = async () => { photos = (await api("/api/admin/photos")).photos; };

  async function resize(image, scale, quality) {
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const context = canvas.getContext("2d");
    const make = (type) => new Promise((done) => canvas.toBlob(done, type, quality));
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    let blob = await make("image/webp");
    if (blob?.type !== "image/webp") {
      // Browsers that can't write WebP (Safari). JPEG has no transparency, so put white behind.
      context.globalCompositeOperation = "destination-over";
      context.fillStyle = "#fff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      blob = await make("image/jpeg");
    }
    return { blob, width: canvas.width, height: canvas.height };
  }

  // Shrinks in the browser: the free Workers plan has no time for it. This also drops the
  // location and camera details that phones store in photos.
  async function uploadPhoto(file, category) {
    let image;
    try { image = await createImageBitmap(file); } catch {
      throw new Error(file.name + " can't be opened as a photo here. Save it as JPG or PNG and try again.");
    }
    const large = await resize(image, Math.min(1, 1600 / Math.max(image.width, image.height)), 0.82);
    const small = await resize(image, Math.min(1, 640 / image.width, 1600 / image.height), 0.78);
    const form = new FormData();
    form.set("large", large.blob, "large");
    form.set("small", small.blob, "small");
    form.set("width", large.width);
    form.set("height", large.height);
    form.set("category", category);
    const { photo } = await api("/api/admin/photos", { method: "POST", body: form });
    photos = [photo, ...photos];
    return photo;
  }

  function uploadButton(label, multiple, onFiles) {
    const input = el("input", { type: "file", accept: "image/*" });
    input.multiple = multiple;
    const words = el("span", {}, label);
    input.addEventListener("change", async () => {
      const files = [...input.files];
      if (!files.length) return;
      input.disabled = true;
      try { await onFiles(files, (text) => { words.textContent = text; }); showError(""); } catch (e) { showError(e.message); }
      input.disabled = false;
      input.value = "";
      words.textContent = label;
    });
    return el("label", { class: "btn small upload" }, input, words);
  }

  function categoryFilters(current, onPick) {
    return ["All", ...PHOTO_CATEGORIES].map((c) => el("button", {
      class: "filter", type: "button", "aria-pressed": String(c === current), onclick: () => onPick(c),
    }, c, el("span", { class: "n" }, String(c === "All" ? photos.length : photos.filter((p) => p.category === c).length))));
  }
  const inCategory = (c) => photos.filter((p) => c === "All" || p.category === c);
`;

const PHOTOS_BODY = `
  <h1>Photos</h1>
  <p class="sub">Every photo you can use on the website. Large photos are shrunk for you.</p>
  <div id="error" class="error hidden" role="alert"></div>
  <div class="toolbar"><div class="filters" id="filters"></div><span id="upload" style="margin-left: auto"></span></div>
  <div class="photo-grid" id="grid" aria-live="polite"></div>
  <p class="hint" id="usage"></p>
`;

const PHOTOS_SCRIPT = String.raw`
  let category = "All";

  function card(photo) {
    const saved = el("span", { class: "saved", role: "status" });
    const alt = el("input", { class: "field", id: "alt-" + photo.id, maxlength: "200", placeholder: "e.g. Our team at work" });
    alt.value = photo.alt;
    const select = el("select", { class: "field", id: "cat-" + photo.id }, ...PHOTO_CATEGORIES.map((c) => el("option", {}, c)));
    select.value = photo.category;
    const save = async () => {
      try {
        const result = await send("/api/admin/photos/" + photo.id, "PATCH", { alt: alt.value, category: select.value });
        Object.assign(photo, result.photo);
        saved.textContent = "Saved";
        renderFilters();
        showError("");
      } catch (e) { showError(e.message); }
    };
    alt.addEventListener("change", save);
    select.addEventListener("change", save);
    const remove = el("button", { class: "btn light small", type: "button", onclick: async () => {
      if (remove.textContent === "Delete") { remove.textContent = "Really delete?"; return; }
      try {
        await send("/api/admin/photos/" + photo.id, "DELETE", {});
        photos = photos.filter((p) => p !== photo);
        showError("");
        render();
      } catch (e) {
        remove.textContent = "Delete";
        showError(e.message);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } }, "Delete");
    return el("div", { class: "photo-card" },
      el("img", { src: photoUrl(photo), alt: photo.alt, loading: "lazy" }),
      el("div", { class: "inner" },
        el("label", { for: "alt-" + photo.id }, "What it shows"), alt,
        el("label", { for: "cat-" + photo.id }, "Category"), select,
        el("div", { class: "actions" }, remove, saved)));
  }

  function renderFilters() {
    $("filters").replaceChildren(...categoryFilters(category, (c) => { category = c; render(); }));
  }

  function render() {
    renderFilters();
    const shown = inCategory(category);
    $("grid").replaceChildren(...(shown.length ? shown.map(card) : [el("div", { class: "empty" }, "No photos here yet.")]));
    const mb = photos.reduce((sum, p) => sum + p.bytes, 0) / 1e6;
    $("usage").textContent = photos.length + " photos, " + mb.toFixed(1) + " MB of 900 MB used. "
      + "“What it shows” is read out to blind visitors and used by Google. Changes to it reach the website the next time you publish.";
  }

  $("upload").append(uploadButton("Add photos", true, async (files, progress) => {
    try {
      for (const [i, file] of files.entries()) {
        progress("Adding " + (i + 1) + " of " + files.length + "…");
        await uploadPhoto(file, category === "All" ? "Other" : category);
      }
    } finally { render(); }
  }));
  loadPhotos().then(render, (e) => showError(e.message));
`;

const WEBSITE_BODY = `
  <h1>Website pages</h1>
  <p class="sub">Pick a page, change its text and photos, then publish. Emptying a box brings back its original text.</p>
  <div id="error" class="error hidden" role="alert"></div>
  <div class="publish-bar">
    <span class="state" id="state" role="status">Loading…</span>
    <button class="btn brand-btn" id="publish" type="button" disabled>Publish to website</button>
  </div>
  <div class="layout">
    <nav class="list" id="pages" aria-label="Website pages"></nav>
    <div id="editor"></div>
  </div>
  <dialog id="picker" aria-label="Choose a photo"></dialog>
`;

const WEBSITE_SCRIPT = String.raw`
  // sections: what the server has. work: the values in the form, for sections with unsaved changes.
  let sections = {};
  const work = {};
  let status = { version: 0, published_at: null };
  let liveVersion = null;
  let page = PAGES.find((p) => p.id === location.hash.slice(1)) || PAGES[0];
  let nextId = 0;

  const sectionIds = (p) => Object.keys(p.sections).map((key) => p.id + "." + key);
  const orderId = (p) => p.id + ".order";
  // The page's movable blocks as shown on the site, or null when it has nothing to move.
  const blocks = (p) => p.sections.order ? values(orderId(p)).blocks : null;
  const allIds = () => PAGES.flatMap(sectionIds);
  const values = (id) => work[id] ?? sections[id].values;
  const definition = (id) => { const [p, s] = id.split("."); return PAGES.find((x) => x.id === p).sections[s]; };
  const needsContent = (id) => {
    const { needs } = definition(id);
    return Boolean(needs) && !values(id).hidden && !values(id)[needs].length;
  };

  function changed(id) {
    // Edited in place, so take a copy of the saved values the first time.
    if (!work[id]) work[id] = structuredClone(sections[id].values);
    return work[id];
  }

  // ---- Form fields. set(value) stores the new value; get() reads the current one.
  function fieldNode(field, get, set) {
    const id = "f" + nextId++;
    const hint = field.hint ? el("p", { class: "hint", style: "margin: 4px 0 0" }, field.hint) : null;

    if (field.kind === "toggle") {
      const box = el("input", { type: "checkbox", id });
      box.checked = get();
      box.addEventListener("change", () => set(box.checked));
      return el("div", {}, el("label", { class: "check", for: id }, box, field.label), hint);
    }
    if (field.kind === "choice") {
      const select = el("select", { class: "field", id }, ...field.options.map((o) => el("option", {}, o)));
      select.value = get();
      select.addEventListener("change", () => set(select.value));
      return el("div", {}, el("label", { for: id }, field.label), select, hint);
    }
    if (field.kind === "photo") return photoNode(field, get, set, hint);
    if (field.kind === "list") return listNode(field, get, set);

    const long = field.long || field.kind === "lines";
    const input = el(long ? "textarea" : "input", { class: "field", id, placeholder: field.example || "" });
    if (field.max) input.maxLength = field.max;
    if (long) input.rows = 3;
    if (field.kind === "lines") {
      input.value = get().join("\n");
      input.addEventListener("input", () => set(input.value.split("\n").map((l) => l.trim()).filter(Boolean)));
    } else {
      input.value = get();
      input.addEventListener("input", () => set(input.value));
    }
    return el("div", {}, el("label", { for: id }, field.label), input, hint);
  }

  function photoNode(field, get, set, hint) {
    const slot = el("div", { class: "slot" });
    const draw = () => {
      const photo = photos.find((p) => p.id === get());
      slot.replaceChildren(
        photo ? el("img", { src: photoUrl(photo), alt: photo.alt }) : el("span", { class: "none" }, "No photo"),
        el("button", { class: "btn light small", type: "button", onclick: () => pickPhoto((id) => { set(id); draw(); }) }, photo ? "Change" : "Choose photo"),
        photo ? el("button", { class: "btn light small", type: "button", onclick: () => { set(""); draw(); } }, "Remove") : "");
    };
    draw();
    return el("fieldset", {}, el("legend", {}, field.label), slot, hint);
  }

  function listNode(field, get, set) {
    const wrap = el("fieldset");
    const update = (items) => { set(items); draw(); };
    const blank = () => Object.fromEntries(Object.entries(field.fields).map(([k, f]) =>
      [k, f.kind === "toggle" ? false : f.kind === "choice" ? f.options[0] : f.default ?? ""]));
    function draw() {
      // Typing replaces the list without redrawing, so the buttons read it again with get().
      const items = get();
      const move = (i, to) => { const next = [...get()]; next.splice(to, 0, ...next.splice(i, 1)); update(next); };
      wrap.replaceChildren(el("legend", {}, field.label), ...items.map((item, i) => el("div", { class: "entry" },
        el("div", { class: "entry-head" }, field.item[0].toUpperCase() + field.item.slice(1) + " " + (i + 1), el("div", {},
          i ? el("button", { class: "btn light small", type: "button", "aria-label": "Move up", onclick: () => move(i, i - 1) }, "↑") : null,
          i < items.length - 1 ? el("button", { class: "btn light small", type: "button", "aria-label": "Move down", onclick: () => move(i, i + 1) }, "↓") : null,
          el("button", { class: "btn light small", type: "button", onclick: () => update(get().filter((_, n) => n !== i)) }, "Remove"))),
        ...Object.entries(field.fields).map(([key, f]) => fieldNode(f,
          () => get()[i][key],
          (value) => set(get().map((old, n) => n === i ? { ...old, [key]: value } : old))))
      )), el("div", { class: "actions" }, el("button", { class: "btn light small", type: "button", onclick: () => update([...get(), blank()]) }, "Add " + field.item)));
    }
    draw();
    return wrap;
  }

  // ---- Photo picker
  function pickPhoto(onPick) {
    const dialog = $("picker");
    let category = "All";
    const choose = (id) => { dialog.close(); onPick(id); };
    const upload = uploadButton("Add a new photo", false, async ([file], progress) => {
      progress("Adding…");
      choose((await uploadPhoto(file, category === "All" ? "Other" : category)).id);
    });
    const draw = () => {
      const shown = inCategory(category);
      dialog.replaceChildren(
        el("div", { class: "page-head" }, el("h2", {}, "Choose a photo"),
          el("div", { class: "actions", style: "margin: 0" }, upload, el("button", { class: "btn light small", type: "button", onclick: () => dialog.close() }, "Close"))),
        el("div", { class: "filters", style: "margin-bottom: 14px" }, ...categoryFilters(category, (c) => { category = c; draw(); })),
        el("div", { class: "photo-grid" }, ...(shown.length
          ? shown.map((p) => el("button", { class: "photo-card", type: "button", "aria-label": p.alt || "Photo without a description", onclick: () => choose(p.id) }, el("img", { src: photoUrl(p), alt: "" })))
          : [el("div", { class: "empty" }, "No photos here yet. Add your first one.")])));
    };
    draw();
    dialog.showModal();
  }

  // ---- Pages and sections
  function sectionPills(id) {
    return [
      needsContent(id) ? el("span", { class: "pill todo" }, "Empty, not on the site") : null,
      work[id] ? el("span", { class: "pill late" }, "Not saved")
        : sections[id].unpublished ? el("span", { class: "pill sent" }, "Not published") : null,
    ].filter(Boolean);
  }

  function renderPages() {
    $("pages").replaceChildren(...PAGES.map((p) => {
      const todo = sectionIds(p).filter(needsContent).length;
      const waiting = sectionIds(p).some((id) => work[id] || sections[id].unpublished);
      return el("button", {
        class: "page-link" + (p.parent ? " sub-page" : ""), type: "button", "aria-current": String(p === page),
        onclick: () => {
          page = p;
          history.replaceState(null, "", "#" + p.id);
          renderPages();
          renderEditor();
          if (window.matchMedia("(max-width: 960px)").matches) $("editor").scrollIntoView({ behavior: "smooth" });
        },
      }, p.title, waiting ? el("span", { class: "pill sent" }, "Edited")
        : todo ? el("span", { class: "pill todo", title: "Empty sections. They stay off the site until you fill them in." }, todo + " to fill") : "");
    }));
  }

  // Everything on the page from top to bottom, then what isn't a visible part of it.
  function rows() {
    const own = Object.keys(page.sections).filter((key) => key !== "order");
    const movable = blocks(page) ?? [];
    const top = own.filter((key) => key === "hero");
    return [...top, ...movable, ...own.filter((key) => !top.includes(key) && !movable.includes(key))];
  }

  function arrows(key, title) {
    const movable = blocks(page) ?? [];
    const at = movable.indexOf(key);
    if (at < 0) return null;
    const move = (step) => {
      const next = [...movable];
      [next[at], next[at + step]] = [next[at + step], next[at]];
      changed(orderId(page)).blocks = next;
      render();
      // The buttons were drawn again: keep the keyboard on the one just used, or its pair at the ends.
      const pair = [...document.querySelectorAll('[data-move="' + key + '"]')];
      (step < 0 ? pair : pair.reverse()).find((b) => !b.disabled)?.focus();
    };
    const button = (step, sign, words) => {
      const b = el("button", { class: "btn light small", type: "button", "data-move": key, "aria-label": words + " " + title, title: words, onclick: () => move(step) }, sign);
      b.disabled = !(at + step in movable);
      return b;
    };
    return el("div", { class: "move" }, button(-1, "↑", "Move up"), button(1, "↓", "Move down"));
  }

  function orderBar() {
    if (!blocks(page)) return null;
    const id = orderId(page);
    const reset = el("button", { class: "btn light small", type: "button", onclick: () => { delete work[id]; save([id], () => ({})); } }, "Go back to the original order");
    return el("div", { class: "order-bar" }, el("span", { class: "hint" }, "Listed as on the page. Use the arrows to move a section."),
      ...sectionPills(id), sections[id].edited || work[id] ? reset : null);
  }

  // open: the sections to show opened. Left out when a page is first shown, which opens the top one.
  function renderEditor(open) {
    const parts = rows().map((key, i) => {
      const id = page.id + "." + key;
      const elsewhere = page.sections.order?.fields.blocks.elsewhere[key];
      if (elsewhere) {
        return el("div", { class: "part-row" }, el("div", { class: "part fixed" }, el("strong", {}, elsewhere.title), el("span", { class: "hint" }, elsewhere.hint)), arrows(key, elsewhere.title));
      }
      const { title, hint, fields } = definition(id);
      const pills = el("span", {}, ...sectionPills(id));
      const touched = () => { pills.replaceChildren(...sectionPills(id)); renderPages(); renderState(); };
      const reset = el("button", { class: "btn light small", type: "button", onclick: async () => {
        if (reset.textContent !== "Sure? This removes your edits") { reset.textContent = "Sure? This removes your edits"; return; }
        delete work[id];
        await save([id], () => ({}));
      } }, "Go back to the original");
      const part = el("details", { class: "part", id: "part-" + id },
        el("summary", {}, title, pills),
        el("div", { class: "part-body" }, hint ? el("p", { class: "hint", style: "margin: 0" }, hint) : null,
          ...Object.entries(fields).map(([key, field]) => fieldNode(field, () => values(id)[key], (value) => { changed(id)[key] = value; touched(); })),
          sections[id].edited ? el("div", { class: "actions" }, reset) : null));
      part.open = open ? open.has(id) : i === 0;
      return el("div", { class: "part-row" }, part, arrows(key, title));
    });
    $("editor").replaceChildren(
      el("div", { class: "page-head" }, el("h2", {}, page.title),
        page.path ? el("a", { href: page.path, target: "_blank", rel: "noopener" }, "View live page ↗") : el("span", { class: "hint" }, "Shared by all pages")),
      orderBar() ?? "",
      ...parts,
      el("div", { class: "save-bar" },
        el("button", { class: "btn", id: "save", type: "button", onclick: () => save(Object.keys(work)) }, "Save"),
        el("span", { class: "saved" }, "Saving keeps your edits here. Visitors see them after you publish.")));
    renderState();
  }

  function render() {
    const open = new Set([...document.querySelectorAll("details.part[open]")].map((d) => d.id.slice(5)));
    renderPages();
    renderEditor(open);
  }

  async function save(ids, getValues = (id) => work[id]) {
    const button = $("save");
    if (button) button.disabled = true;
    try {
      for (const id of ids) {
        const sent = getValues(id);
        sections[id] = (await send("/api/admin/site/" + id, "PUT", { values: sent })).section;
        delete work[id];
      }
      showError("");
      render();
      return true;
    } catch (e) {
      showError(e.message);
      window.scrollTo({ top: 0, behavior: "smooth" });
      renderPages();
      renderState();
      return false;
    }
  }

  // ---- Publishing
  function renderState(message) {
    const unsaved = Object.keys(work).length;
    const waiting = allIds().filter((id) => work[id] || sections[id].unpublished).length;
    const updating = liveVersion !== null && liveVersion < status.version;
    const late = updating && Date.now() / 1000 - status.published_at > 600;
    const save = $("save");
    if (save) save.disabled = !unsaved;
    $("publish").disabled = Boolean(message);
    $("publish").textContent = late && !waiting ? "Publish again" : "Publish to website";
    $("state").textContent = message
      || (late ? "The last update hasn't reached the website yet. Visitors still see the version before it. Press Publish again."
        : updating ? "Updating the website. This usually takes a minute or two…"
        : waiting ? waiting + (waiting === 1 ? " section has" : " sections have") + " changes that aren't on the website yet."
        : "The website is up to date.");
  }

  async function checkLive() {
    try {
      const res = await fetch("/content-version.json", { cache: "no-store" });
      if (res.ok) liveVersion = (await res.json()).version;
    } catch { /* offline: try again at the next check */ }
    renderState();
    if (liveVersion !== null && liveVersion < status.version && Date.now() / 1000 - status.published_at < 660) setTimeout(checkLive, 10000);
  }

  $("publish").addEventListener("click", async () => {
    if (!(await save(Object.keys(work)))) return;
    renderState("Publishing…");
    try {
      status = (await send("/api/admin/site/publish", "POST", {})).status;
      for (const id of allIds()) sections[id].unpublished = false;
      render();
      checkLive();
    } catch (e) { showError(e.message); renderState(); }
  });

  window.addEventListener("beforeunload", (event) => { if (Object.keys(work).length) event.preventDefault(); });

  Promise.all([api("/api/admin/site"), loadPhotos()]).then(([data]) => {
    ({ sections, status } = data);
    render();
    checkLive();
  }, (e) => { showError(e.message); $("state").textContent = "Couldn't load the website's content."; });
`;
