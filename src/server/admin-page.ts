// HTML for /admin. Served by the Worker only after the login check, so it never
// ships as a public static file. All data is inserted with textContent.

export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

const ADMIN_CSS = `
  :root {
    --ink: #17172b; --muted: #6b6b85; --line: #e7e6f3; --bg: #fafaff; --card: #fff;
    --brand: #7057ef; --brand-soft: #efecff;
    --new: #2563eb; --new-bg: #e8f0ff;
    --contacted: #b45309; --contacted-bg: #fff4e0;
    --won: #15803d; --won-bg: #e6f7ec;
    --lost: #6b7280; --lost-bg: #f0f0f3;
    font-family: "DM Sans", system-ui, sans-serif; color: var(--ink); background: var(--bg);
  }
  * { box-sizing: border-box; }
  body { margin: 0; min-height: 100vh; display: grid; grid-template-columns: 220px 1fr; }
  button, input, select, textarea { font: inherit; color: inherit; }
  a { color: var(--brand); }
  aside { background: var(--card); border-right: 1px solid var(--line); padding: 24px 16px; display: flex; flex-direction: column; gap: 4px; }
  .brand { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; font-family: "Space Grotesk", sans-serif; font-weight: 700; font-size: 16px; padding: 0 0 20px; }
  .brand span { color: var(--brand); }
  .brand img { display: block; width: auto; height: 48px; padding: 5px 12px 5px 8px; border-radius: 10px; background: #1b1444; }
  .nav-item { display: flex; justify-content: space-between; align-items: center; padding: 9px 10px; border-radius: 8px; color: var(--muted); text-decoration: none; font-weight: 500; }
  .nav-item.active { background: var(--brand-soft); color: var(--brand); }
  .nav-item .soon { font-size: 11px; border: 1px solid var(--line); border-radius: 99px; padding: 1px 7px; }
  .who { margin-top: auto; font-size: 12px; color: var(--muted); padding: 10px; word-break: break-all; }
  .signout { margin-top: 8px; background: none; border: 1px solid var(--line); border-radius: 8px; padding: 5px 12px; color: var(--ink); }
  main { padding: 28px 32px; min-width: 0; }
  h1 { font-family: "Space Grotesk", sans-serif; font-size: 28px; margin: 0 0 4px; }
  .sub { color: var(--muted); margin: 0 0 22px; }
  .toolbar { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; margin-bottom: 16px; }
  .filters { display: flex; flex-wrap: wrap; gap: 6px; }
  .filter { border: 1px solid var(--line); background: var(--card); border-radius: 99px; padding: 6px 14px; font-weight: 500; }
  .filter[aria-pressed="true"] { background: var(--ink); color: #fff; border-color: var(--ink); }
  .filter .n { opacity: .6; margin-left: 4px; }
  .search { margin-left: auto; border: 1px solid var(--line); border-radius: 8px; padding: 8px 12px; min-width: 220px; background: var(--card); }
  .layout { display: grid; grid-template-columns: minmax(0, 1fr) minmax(320px, 420px); gap: 20px; align-items: start; }
  .list { background: var(--card); border: 1px solid var(--line); border-radius: 12px; overflow: hidden; }
  .row { display: grid; grid-template-columns: 1fr auto; gap: 4px 12px; padding: 14px 16px; border-bottom: 1px solid var(--line); cursor: pointer; width: 100%; text-align: left; background: none; border-left: 3px solid transparent; border-top: 0; border-right: 0; }
  .row:last-child { border-bottom: 0; }
  .row:hover { background: #fbfbfe; }
  .row.selected { background: var(--brand-soft); border-left-color: var(--brand); }
  .row .name { font-weight: 600; }
  .row .pill { justify-self: end; align-self: start; }
  .row .meta, .row .snippet { color: var(--muted); font-size: 13px; }
  .row .snippet { grid-column: 1 / -1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .pill { display: inline-block; font-size: 12px; font-weight: 600; border-radius: 99px; padding: 2px 10px; text-transform: capitalize; }
  .pill.new { color: var(--new); background: var(--new-bg); }
  .pill.contacted { color: var(--contacted); background: var(--contacted-bg); }
  .pill.won { color: var(--won); background: var(--won-bg); }
  .pill.lost { color: var(--lost); background: var(--lost-bg); }
  .detail { background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 20px; position: sticky; top: 20px; }
  .detail h2 { margin: 0 0 4px; font-size: 20px; }
  .detail dl { display: grid; grid-template-columns: 90px 1fr; gap: 6px 10px; font-size: 14px; margin: 16px 0; }
  .detail dt { color: var(--muted); }
  .detail dd { margin: 0; word-break: break-word; }
  .message { white-space: pre-wrap; background: var(--bg); border-radius: 8px; padding: 12px; font-size: 14px; margin-bottom: 16px; }
  label { display: block; font-size: 13px; font-weight: 600; margin: 12px 0 6px; }
  .status-buttons { display: flex; flex-wrap: wrap; gap: 6px; }
  .status-buttons button { border: 1px solid var(--line); background: var(--card); border-radius: 8px; padding: 6px 12px; text-transform: capitalize; }
  .status-buttons button[aria-pressed="true"] { background: var(--brand); border-color: var(--brand); color: #fff; }
  textarea { width: 100%; min-height: 110px; border: 1px solid var(--line); border-radius: 8px; padding: 10px; resize: vertical; }
  .actions { display: flex; gap: 10px; align-items: center; margin-top: 10px; }
  .btn { background: var(--ink); color: #fff; border: 0; border-radius: 8px; padding: 8px 16px; font-weight: 600; }
  .btn:disabled { opacity: .5; cursor: default; }
  .saved { font-size: 13px; color: var(--muted); }
  .empty { padding: 40px 20px; text-align: center; color: var(--muted); }
  .error { background: #fff0f0; color: #b42318; border-radius: 8px; padding: 10px 14px; margin-bottom: 14px; }
  .btn.light { background: var(--card); color: var(--ink); border: 1px solid var(--line); }
  .btn.small { padding: 5px 11px; font-size: 13px; }
  .field { width: 100%; border: 1px solid var(--line); border-radius: 8px; padding: 9px 12px; background: var(--card); }
  .note { background: var(--brand-soft); border-radius: 8px; padding: 12px 14px; font-size: 14px; margin: 14px 0; }
  .note code { font-size: 14px; font-weight: 600; word-break: break-all; }
  .hint { color: var(--muted); font-size: 13px; }
  .pill.todo { color: var(--contacted); background: var(--contacted-bg); }
  .pill.late { color: #b42318; background: #fff0f0; }
  .pill.ready { color: var(--won); background: var(--won-bg); }
  .pill.sent { color: var(--new); background: var(--new-bg); }
  .pill.cancelled, .pill.disabled { color: var(--lost); background: var(--lost-bg); }
  .pill.active { color: var(--won); background: var(--won-bg); }
  .wide .layout { grid-template-columns: minmax(240px, 300px) minmax(0, 1fr); }
  .wide .detail { position: static; }
  .table-wrap { overflow-x: auto; border: 1px solid var(--line); border-radius: 10px; margin-top: 12px; }
  table { border-collapse: collapse; width: 100%; font-size: 14px; }
  th, td { text-align: left; padding: 9px 12px; border-bottom: 1px solid var(--line); vertical-align: top; }
  .wide td:nth-child(3) { min-width: 260px; }
  .wide td:nth-child(4) { min-width: 180px; }
  .wide td:nth-child(5) { min-width: 150px; }
  th { font-size: 12px; color: var(--muted); white-space: nowrap; }
  tr:last-child td { border-bottom: 0; }
  td input[type="checkbox"] { width: 18px; height: 18px; accent-color: var(--brand); }
  .page-link { display: flex; justify-content: space-between; align-items: center; gap: 8px; width: 100%; padding: 11px 14px; border: 0; border-bottom: 1px solid var(--line); background: none; text-align: left; font-weight: 600; cursor: pointer; }
  .page-link:last-child { border-bottom: 0; }
  .page-link.sub-page { padding-left: 32px; font-weight: 500; }
  .page-link:hover { background: #fbfbfe; }
  .page-link[aria-current="true"] { background: var(--brand-soft); color: var(--brand); }
  .page-link .pill, .part .pill { margin-left: 4px; text-transform: none; white-space: nowrap; }
  .publish-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-bottom: 18px; padding: 12px 16px; background: var(--card); border: 1px solid var(--line); border-radius: 12px; }
  .publish-bar .state { flex: 1; min-width: 220px; font-size: 14px; }
  .btn.brand-btn { background: var(--brand); }
  .page-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px; margin-bottom: 14px; }
  .page-head h2 { margin: 0; font-size: 22px; }
  details.part { background: var(--card); border: 1px solid var(--line); border-radius: 12px; margin-bottom: 12px; }
  details.part > summary { display: flex; align-items: center; gap: 8px; padding: 14px 18px; font-weight: 600; cursor: pointer; }
  details.part > summary::before { content: "▸"; color: var(--muted); }
  details.part[open] > summary::before { content: "▾"; }
  .part-row { position: relative; margin-bottom: 12px; }
  .part-row details.part { margin: 0; }
  .part-row:has(.move) details.part > summary, .part.fixed { padding-right: 104px; }
  .part.fixed { display: grid; gap: 2px; padding-block: 12px; padding-left: 18px; border: 1px dashed var(--line); border-radius: 12px; }
  .move { position: absolute; top: 10px; right: 12px; display: flex; gap: 6px; }
  .move .btn { min-width: 36px; min-height: 32px; }
  .order-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-bottom: 12px; }
  .order-bar .pill { text-transform: none; }
  .part-body { padding: 0 18px 18px; }
  .part .field.short { min-height: 0; }
  .check { display: flex; align-items: center; gap: 8px; font-weight: 500; }
  .check input { width: 18px; height: 18px; accent-color: var(--brand); }
  fieldset { margin: 14px 0 0; padding: 0; border: 0; }
  legend { padding: 0; font-size: 13px; font-weight: 600; }
  .entry { margin-top: 10px; padding: 4px 14px 14px; border: 1px solid var(--line); border-radius: 10px; background: var(--bg); }
  .entry-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-top: 10px; font-size: 13px; color: var(--muted); }
  .entry-head div { display: flex; gap: 6px; }
  .slot { display: flex; align-items: center; gap: 12px; }
  .slot img, .slot .none { width: 120px; height: 80px; object-fit: cover; border-radius: 8px; border: 1px solid var(--line); background: var(--bg); }
  .slot .none { display: grid; place-items: center; color: var(--muted); font-size: 12px; }
  .save-bar { position: sticky; bottom: 0; display: flex; align-items: center; gap: 12px; padding: 12px 0; background: var(--bg); }
  .photo-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 14px; }
  .photo-card { background: var(--card); border: 1px solid var(--line); border-radius: 12px; overflow: hidden; }
  .photo-card img { display: block; width: 100%; height: 130px; object-fit: cover; }
  .photo-card .inner { padding: 10px 12px 12px; }
  .photo-card label { margin-top: 8px; }
  button.photo-card { padding: 0; cursor: pointer; text-align: left; }
  dialog { width: min(860px, calc(100vw - 32px)); max-height: 85vh; padding: 20px; border: 0; border-radius: 14px; }
  dialog::backdrop { background: #17172b88; }
  .upload input { position: absolute; width: 1px; height: 1px; opacity: 0; }
  .upload { display: inline-block; margin: 0; cursor: pointer; }
  .upload:focus-within { outline: 2px solid var(--brand); outline-offset: 2px; }
  .hidden { display: none !important; }
  @media (max-width: 960px) {
    body { grid-template-columns: minmax(0, 1fr); align-content: start; }
    aside { flex-direction: row; align-items: center; border-right: 0; border-bottom: 1px solid var(--line); padding: 12px 16px; overflow-x: auto; }
    .brand { padding: 0 10px 0 0; }
    .who { display: none; }
    main { padding: 20px 16px; }
    .layout, .wide .layout { grid-template-columns: minmax(0, 1fr); }
    .detail { position: static; }
    .search { margin-left: 0; width: 100%; }
  }
`;

/** Browser helpers shared by the admin and client area scripts. Signed-out calls go to loginPath. */
export const pageHelpers = (loginPath: string) => String.raw`
  const $ = (id) => document.getElementById(id);

  function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "class") node.className = v;
      else if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
      else node.setAttribute(k, v);
    }
    for (const c of children) if (c != null) node.append(c);
    return node;
  }

  function fmtDate(s) {
    if (!s) return "";
    const d = new Date(s.replace(" ", "T") + "Z");
    return isNaN(d) ? s : d.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
  }

  function showError(msg) {
    const box = $("error");
    box.textContent = msg || "";
    box.classList.toggle("hidden", !msg);
  }

  async function api(path, options) {
    const res = await fetch(path, { credentials: "same-origin", ...options });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401) { location.href = "${loginPath}"; throw new Error(data.error); }
    if (!res.ok) throw new Error(data.error || "Request failed (" + res.status + ")");
    return data;
  }

  function send(path, method, body) {
    return api(path, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  }
`;

const NAV = [
  { id: "leads", href: "/admin", label: "Leads" },
  { id: "clients", href: "/admin/clients", label: "Clients" },
  { id: "schedules", href: "/admin/schedules", label: "Client schedules" },
  { id: "website", href: "/admin/website", label: "Website pages" },
  { id: "photos", href: "/admin/photos", label: "Photos" },
] as const;

/** The frame around every admin page: head, sidebar and the page's own script. */
export function adminShell(page: {
  section: (typeof NAV)[number]["id"];
  title: string;
  email: string;
  body: string;
  script: string;
  wide?: boolean;
}): string {
  const nav = NAV.map(
    (n) =>
      `<a class="nav-item${n.id === page.section ? " active" : ""}" href="${n.href}"${n.id === page.section ? ' aria-current="page"' : ""}>${n.label}</a>`,
  ).join("\n  ");
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="noindex, nofollow" />
<title>${page.title} | SkyVox Admin</title>
<link rel="icon" type="image/png" sizes="96x96" href="/favicon.png" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@600;700&display=swap" rel="stylesheet" />
<style>${ADMIN_CSS}</style>
</head>
<body>
<aside>
  <div class="brand"><img src="/logo.webp" alt="SkyVox" width="846" height="208" /><span>Admin</span></div>
  ${nav}
  <span class="nav-item">Projects <span class="soon">Soon</span></span>
  <div class="who">Signed in as<br />${escapeHtml(page.email)}
    <form method="post" action="/admin/logout"><button class="signout" type="submit">Sign out</button></form>
  </div>
</aside>
<main${page.wide ? ' class="wide"' : ""}>
${page.body}</main>
<script>
(() => {
${pageHelpers("/admin/login")}
${page.script}})();
</script>
</body>
</html>`;
}

export function adminPage(email: string): string {
  return adminShell({ section: "leads", title: "Leads", email, body: LEADS_BODY, script: LEADS_SCRIPT });
}

const LEADS_BODY = `  <h1>Leads</h1>
  <p class="sub">Enquiries from the website contact form.</p>
  <div id="error" class="error hidden" role="alert"></div>
  <div class="toolbar">
    <div class="filters" id="filters"></div>
    <input class="search" id="search" type="search" placeholder="Search name, email, company…" aria-label="Search leads" />
  </div>
  <div class="layout">
    <div class="list" id="list" aria-live="polite"><div class="empty">Loading…</div></div>
    <section class="detail" id="detail"><div class="empty">Select a lead to see the details.</div></section>
  </div>
`;

const LEADS_SCRIPT = String.raw`
  const STATUSES = ["new", "contacted", "won", "lost"];
  const FILTERS = ["all", ...STATUSES];
  const state = { filter: "all", q: "", leads: [], counts: {}, selectedId: null };
  async function load() {
    const params = new URLSearchParams();
    if (state.filter !== "all") params.set("status", state.filter);
    if (state.q) params.set("q", state.q);
    try {
      const data = await api("/api/admin/leads?" + params);
      state.leads = data.leads;
      state.counts = data.counts;
      showError("");
    } catch (e) {
      state.leads = [];
      showError(e.message);
    }
    render();
  }

  function renderFilters() {
    const wrap = $("filters");
    wrap.replaceChildren(...FILTERS.map((f) =>
      el("button", {
        class: "filter", type: "button", "aria-pressed": String(state.filter === f),
        onclick: () => { state.filter = f; load(); },
      }, f[0].toUpperCase() + f.slice(1), el("span", { class: "n" }, String(state.counts[f] ?? 0)))
    ));
  }

  function renderList() {
    const list = $("list");
    if (!state.leads.length) {
      list.replaceChildren(el("div", { class: "empty" }, state.q || state.filter !== "all" ? "No leads match." : "No leads yet. New enquiries from the contact form will show up here."));
      return;
    }
    list.replaceChildren(...state.leads.map((lead) =>
      el("button", {
        type: "button", class: "row" + (lead.id === state.selectedId ? " selected" : ""),
        onclick: () => {
          state.selectedId = lead.id;
          render();
          if (window.matchMedia("(max-width: 960px)").matches) $("detail").scrollIntoView({ behavior: "smooth" });
        },
      },
        el("span", { class: "name" }, lead.name + (lead.company ? " · " + lead.company : "")),
        el("span", { class: "pill " + lead.status }, lead.status),
        el("span", { class: "meta" }, [lead.email, lead.service].filter(Boolean).join(" · ")),
        el("span", { class: "meta" }, fmtDate(lead.created_at)),
        el("span", { class: "snippet" }, lead.message || "")
      )
    ));
  }

  function renderDetail() {
    const box = $("detail");
    const lead = state.leads.find((l) => l.id === state.selectedId);
    if (!lead) {
      box.replaceChildren(el("div", { class: "empty" }, "Select a lead to see the details."));
      return;
    }
    // The form keeps the WhatsApp link in the message.
    const chat = (lead.message || "").match(/^Reply: (https:\/\/wa\.me\/\d+)$/m);
    const rows = [
      ["Reply", chat && el("a", { href: chat[1], target: "_blank", rel: "noopener" }, "Open WhatsApp chat")],
      ["Email", lead.email && el("a", { href: "mailto:" + lead.email }, lead.email)],
      ["Company", lead.company], ["Service", lead.service], ["Budget", lead.budget],
      ["Received", fmtDate(lead.created_at)], ["Updated", fmtDate(lead.updated_at)], ["Source", lead.source],
    ].filter(([, v]) => v);
    const dl = el("dl");
    for (const [k, v] of rows) dl.append(el("dt", {}, k), el("dd", {}, v));

    const statusWrap = el("div", { class: "status-buttons", role: "group", "aria-label": "Status" },
      ...STATUSES.map((s) => el("button", {
        type: "button", "aria-pressed": String(lead.status === s),
        onclick: () => save(lead.id, { status: s }),
      }, s))
    );

    const notes = el("textarea", { id: "notes", "aria-label": "Notes" });
    notes.value = lead.notes || "";
    const saved = el("span", { class: "saved" });
    const saveBtn = el("button", { class: "btn", type: "button", onclick: async () => {
      saveBtn.disabled = true;
      // save() re-renders the panel, so look the new elements up again.
      const ok = await save(lead.id, { notes: notes.value });
      const btn = document.querySelector("#detail .btn");
      if (btn) btn.disabled = false;
      const msg = document.querySelector("#detail .saved");
      if (ok && msg) msg.textContent = "Saved";
    } }, "Save notes");

    box.replaceChildren(
      el("h2", {}, lead.name),
      el("span", { class: "pill " + lead.status }, lead.status),
      dl,
      el("div", { class: "message" }, lead.message || ""),
      el("label", {}, "Status"), statusWrap,
      el("label", { for: "notes" }, "Notes"), notes,
      el("div", { class: "actions" }, saveBtn, saved)
    );
  }

  async function save(id, changes) {
    try {
      const { lead } = await api("/api/admin/leads/" + id, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(changes),
      });
      const i = state.leads.findIndex((l) => l.id === id);
      const statusChanged = i >= 0 && state.leads[i].status !== lead.status;
      if (i >= 0) state.leads[i] = lead;
      showError("");
      if (statusChanged) await load(); else render();
      return true;
    } catch (e) {
      showError(e.message);
      return false;
    }
  }

  function render() { renderFilters(); renderList(); renderDetail(); }

  let timer;
  $("search").addEventListener("input", (e) => {
    clearTimeout(timer);
    timer = setTimeout(() => { state.q = e.target.value.trim(); load(); }, 250);
  });

  load();
`;

export function loginPage(error = ""): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="noindex, nofollow" />
<title>Sign in | SkyVox Admin</title>
<link rel="icon" type="image/png" sizes="96x96" href="/favicon.png" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@700&display=swap" rel="stylesheet" />
<style>
  * { box-sizing: border-box; }
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 20px;
    font-family: "DM Sans", system-ui, sans-serif; color: #17172b; background: #fafaff; }
  form { width: 100%; max-width: 380px; background: #fff; border: 1px solid #e7e6f3; border-radius: 14px; padding: 28px; }
  .brand { display: flex; align-items: center; gap: 12px; font-family: "Space Grotesk", sans-serif; font-weight: 700; font-size: 18px; margin-bottom: 18px; }
  .brand span { color: #7057ef; }
  .brand img { display: block; width: auto; height: 48px; padding: 5px 12px 5px 8px; border-radius: 10px; background: #1b1444; }
  h1 { font-size: 20px; margin: 0 0 18px; }
  label { display: block; font-size: 13px; font-weight: 600; margin: 14px 0 6px; }
  input { width: 100%; font: inherit; border: 1px solid #e7e6f3; border-radius: 8px; padding: 10px 12px; }
  input:focus { outline: 2px solid #7057ef; outline-offset: -1px; }
  button { width: 100%; margin-top: 20px; font: inherit; font-weight: 600; color: #fff; background: #17172b; border: 0; border-radius: 8px; padding: 11px; cursor: pointer; }
  .error { background: #fff0f0; color: #b42318; border-radius: 8px; padding: 10px 12px; font-size: 14px; }
</style>
</head>
<body>
<form method="post" action="/admin/login">
  <div class="brand"><img src="/logo.webp" alt="SkyVox" width="846" height="208" /><span>Admin</span></div>
  <h1>Sign in</h1>
  ${error ? `<div class="error" role="alert">${escapeHtml(error)}</div>` : ""}
  <label for="email">Email</label>
  <input id="email" name="email" type="email" autocomplete="username" required autofocus />
  <label for="password">Password</label>
  <input id="password" name="password" type="password" autocomplete="current-password" required />
  <button type="submit">Sign in</button>
</form>
</body>
</html>`;
}
