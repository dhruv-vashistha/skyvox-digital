// The /admin/clients and /admin/schedules pages.

import { UPLOAD_CHUNK } from "./admin-clients";
import { adminShell } from "./admin-page";

export function clientsPage(email: string): string {
  return adminShell({ section: "clients", title: "Clients", email, body: CLIENTS_BODY, script: CLIENTS_SCRIPT });
}

export function schedulesPage(email: string): string {
  return adminShell({
    section: "schedules",
    title: "Client schedules",
    email,
    body: SCHEDULES_BODY,
    script: `const UPLOAD_CHUNK = ${UPLOAD_CHUNK};\n${FILE_SCRIPT}${SCHEDULES_SCRIPT}`,
    wide: true,
  });
}

const CLIENTS_BODY = `
  <h1>Clients</h1>
  <p class="sub">People who can sign in to the client area and schedule leads.</p>
  <div id="error" class="error hidden" role="alert"></div>
  <div id="link-note"></div>
  <div class="layout">
    <div class="list" id="list" aria-live="polite"><div class="empty">Loading…</div></div>
    <form class="detail" id="new-client">
      <h2>Add a client</h2>
      <label for="name">Name</label><input class="field" id="name" maxlength="120" required />
      <label for="company">Company (optional)</label><input class="field" id="company" maxlength="160" />
      <label for="email">Email they sign in with</label><input class="field" id="email" type="email" maxlength="254" required />
      <p class="hint">You get a private link to send them. They use it once to choose their own password.</p>
      <div class="actions"><button class="btn" type="submit" id="create">Create account</button></div>
    </form>
  </div>
`;

const CLIENTS_SCRIPT = String.raw`
  let clients = [];

  function showLink(client, token) {
    // After the #, so the secret part never reaches a server log or a link preview.
    const link = location.origin + "/client/setup#" + token;
    const copy = el("button", { class: "btn small", type: "button", onclick: async () => {
      await navigator.clipboard.writeText(link);
      copy.textContent = "Copied";
    } }, "Copy link");
    $("link-note").replaceChildren(el("div", { class: "note", role: "status" },
      el("div", {}, "Private link for " + client.name + ":"), el("code", {}, link),
      el("p", { class: "hint" }, "Send it only to them. It works once, until " + fmtTime(client.setup_expires_at) + ", and won't be shown again."),
      copy));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function run(button, task) {
    button.disabled = true;
    try { await task(); showError(""); } catch (e) { showError(e.message); }
    button.disabled = false;
  }

  function replace(client) {
    clients = clients.map((c) => c.id === client.id ? client : c);
    render();
  }

  function render() {
    if (!clients.length) {
      $("list").replaceChildren(el("div", { class: "empty" }, "No clients yet. Add your first one."));
      return;
    }
    $("list").replaceChildren(...clients.map((c) => {
      const relink = el("button", { class: "btn light small", type: "button", onclick: () => run(relink, async () => {
        const { client, setup_token } = await send("/api/admin/clients/" + c.id, "PATCH", { new_link: true });
        replace(client);
        showLink(client, setup_token);
      }) }, c.has_password ? "Password reset link" : "New link");
      const toggle = el("button", { class: "btn light small", type: "button", onclick: () => run(toggle, async () => {
        replace((await send("/api/admin/clients/" + c.id, "PATCH", { active: !c.active })).client);
      }) }, c.active ? "Block sign-in" : "Allow sign-in");
      return el("div", { class: "row", style: "cursor: default" },
        el("span", { class: "name" }, c.name + (c.company ? " · " + c.company : "")),
        el("span", { class: "pill " + (c.active ? "active" : "disabled") }, c.active ? "active" : "blocked"),
        el("span", { class: "meta" }, c.email),
        el("span", { class: "meta" }, c.last_login_at ? "Last sign-in " + fmtTime(c.last_login_at) : "Hasn't set a password yet"),
        el("div", { class: "actions" }, c.active ? relink : null, toggle));
    }));
  }

  const fmtTime = (s) => new Date(s * 1000).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

  $("new-client").addEventListener("submit", (event) => {
    event.preventDefault();
    run($("create"), async () => {
      const { client, setup_token } = await send("/api/admin/clients", "POST", {
        name: $("name").value, company: $("company").value, email: $("email").value,
      });
      clients = [...clients, client].sort((a, b) => a.name.localeCompare(b.name));
      event.target.reset();
      render();
      showLink(client, setup_token);
    });
  });

  api("/api/admin/clients").then((data) => { clients = data.clients; render(); }, (e) => showError(e.message));
`;

const SCHEDULES_BODY = `
  <h1>Client schedules</h1>
  <p class="sub">Run your lead tool before each time below, upload its file, then tick the leads the client may see.</p>
  <div id="error" class="error hidden" role="alert"></div>
  <div class="toolbar"><div class="filters" id="filters"></div></div>
  <div class="layout">
    <div class="list" id="list" aria-live="polite"><div class="empty">Loading…</div></div>
    <section class="detail" id="detail"><div class="empty">Select a schedule to prepare its leads.</div></section>
  </div>
`;

/** Reads the lead tool's file (leads.json, or a CSV with the same columns) in the browser. */
const FILE_SCRIPT = String.raw`
  // Accepted column names, lowercase letters and digits only. The tool's own name comes first.
  // Anything not listed here is kept, but shown to admin only.
  const COLUMN_NAMES = {
    id: ["id", "leadid", "ref"],
    client: ["client", "clientname"],
    name: ["name", "organisation", "organization", "businessname", "companyname", "company"],
    kind: ["kind", "type"],
    priority: ["priority", "label"],
    state: ["state"],
    score: ["score"],
    location: ["location", "address", "city"],
    need: ["need", "title", "requirement"],
    why: ["why", "reason"],
    next: ["next", "nextstep"],
    value: ["value"],
    deadline: ["deadline", "closes", "closingdate"],
    contact: ["contact", "contactdetails", "phone", "email"],
    source: ["source", "sourceurl", "link", "url", "website"],
    first_seen: ["firstseen"],
    last_checked: ["lastchecked"],
    maybe_same_as: ["maybesameas"],
  };

  function parseCsv(source) {
    const text = source.replace(/^\uFEFF/, "");
    const firstLine = text.split(/\r?\n/, 1)[0];
    const delimiter = [",", ";", "\t"].sort((a, b) => firstLine.split(b).length - firstLine.split(a).length)[0];
    const rows = [];
    let row = [], cell = "", quoted = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (quoted) {
        if (c !== '"') cell += c;
        else if (text[i + 1] === '"') { cell += '"'; i++; }
        else quoted = false;
      } else if (c === '"' && cell === "") quoted = true;
      else if (c === delimiter) { row.push(cell); cell = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(cell); rows.push(row); row = []; cell = "";
      } else cell += c;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows.filter((r) => r.some((v) => v.trim()));
  }

  function readRecords(source) {
    if (!/^\s*[\[{]/.test(source.replace(/^\uFEFF/, ""))) {
      const [header = [], ...rows] = parseCsv(source);
      return rows.map((row) => Object.fromEntries(header.map((h, i) => [h.trim(), row[i] ?? ""])));
    }
    let data;
    try { data = JSON.parse(source.replace(/^\uFEFF/, "")); } catch { throw new Error("That JSON file is damaged and can't be read."); }
    const rows = Array.isArray(data) ? data : data.leads || data.rows;
    if (!Array.isArray(rows)) throw new Error("No list of leads found in that file.");
    return rows.filter((r) => r && typeof r === "object");
  }

  function readLeads(source) {
    const records = readRecords(source);
    if (!records.length) throw new Error("That file has no leads in it.");
    const headers = [...new Set(records.flatMap(Object.keys))].filter(Boolean);
    const columns = {};
    for (const [field, names] of Object.entries(COLUMN_NAMES)) {
      const name = names.find((n) => headers.some((h) => simple(h) === n && !Object.values(columns).includes(h)));
      if (name) columns[field] = headers.find((h) => simple(h) === name);
    }
    if (!columns.name) throw new Error('No "name" column found. Columns in this file: ' + headers.join(", "));
    const others = headers.filter((h) => !Object.values(columns).includes(h));
    let badDates = 0;
    const leads = records.map((record) => {
      const lead = { internal: {} };
      for (const [field, h] of Object.entries(columns)) lead[field] = String(record[h] ?? "").trim();
      for (const h of others) if (record[h] != null && record[h] !== "") lead.internal[h] = String(record[h]);
      lead.score = lead.score ? Number(lead.score) : null;
      // A date without a time counts until the end of that day in India.
      if (/^\d{4}-\d{2}-\d{2}$/.test(lead.deadline)) lead.deadline += "T23:59:59+05:30";
      if (lead.deadline && !(/^\d{4}-\d{2}-\d{2}T/.test(lead.deadline) && Date.parse(lead.deadline))) {
        badDates++;
        lead.internal["Unreadable deadline"] = lead.deadline;
        lead.deadline = "";
      }
      return lead;
    }).filter((lead) => lead.name);
    return { leads, badDates, skipped: records.length - leads.length,
      clients: [...new Set(leads.map((l) => l.client || ""))].filter(Boolean).sort() };
  }

  const simple = (h) => h.toLowerCase().replace(/[^a-z0-9]/g, "");
`;

const SCHEDULES_SCRIPT = String.raw`
  const FILTERS = { todo: "To prepare", ready: "Ready", sent: "Delivered", cancelled: "Cancelled" };
  const state = { filter: "todo", schedules: [], selectedId: null, leads: [], upload: null, message: "" };
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const fmtTime = (s) => new Date(s * 1000).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
  const released = (s) => s.release_at * 1000 <= Date.now();
  const selected = () => state.schedules.find((s) => s.id === state.selectedId);

  function status(s) {
    if (s.cancelled_at) return "cancelled";
    if (!s.approved) return "todo";
    return released(s) ? "sent" : "ready";
  }

  async function load() {
    try {
      state.schedules = (await api("/api/admin/schedules")).schedules;
      showError("");
    } catch (e) { showError(e.message); }
    render();
  }

  async function open(id) {
    Object.assign(state, { selectedId: id, leads: [], upload: null, message: "" });
    render();
    await reloadLeads();
    if (window.matchMedia("(max-width: 960px)").matches) $("detail").scrollIntoView({ behavior: "smooth" });
  }

  async function reloadLeads() {
    const id = state.selectedId;
    try {
      const { leads } = await api("/api/admin/schedules/" + id + "/leads");
      if (state.selectedId !== id) return;
      state.leads = leads.map((l) => ({ ...l, ...JSON.parse(l.data), internal: JSON.parse(l.internal || "{}") }));
      const s = selected();
      s.total = leads.length;
      s.approved = leads.filter((l) => l.approved).length;
    } catch (e) { showError(e.message); }
    render();
  }

  async function act(task) {
    try { await task(); showError(""); } catch (e) { showError(e.message); }
    await reloadLeads();
  }

  const setApproved = (ids, approved) =>
    act(() => send("/api/admin/schedules/" + state.selectedId + "/leads", "PATCH", { ids, approved }));

  function renderFilters() {
    $("filters").replaceChildren(...Object.entries(FILTERS).map(([key, label]) =>
      el("button", { class: "filter", type: "button", "aria-pressed": String(state.filter === key),
        onclick: () => { state.filter = key; render(); } },
        label, el("span", { class: "n" }, String(state.schedules.filter((s) => status(s) === key).length)))));
  }

  function pill(s) {
    const key = status(s);
    const late = key === "todo" && released(s);
    return el("span", { class: "pill " + (late ? "late" : key) }, late ? "late" : FILTERS[key]);
  }

  function renderList() {
    const items = state.schedules.filter((s) => status(s) === state.filter);
    // Soonest first for work still to do, newest first for the history.
    if (state.filter === "todo" || state.filter === "ready") items.sort((a, b) => a.release_at - b.release_at);
    if (!items.length) {
      $("list").replaceChildren(el("div", { class: "empty" }, state.schedules.length ? "Nothing here." : "No schedules yet. They appear here when a client books one."));
      return;
    }
    $("list").replaceChildren(...items.map((s) => el("button", {
      type: "button", class: "row" + (s.id === state.selectedId ? " selected" : ""), onclick: () => open(s.id),
    },
      el("span", { class: "name" }, s.client_company || s.client_name), pill(s),
      el("span", { class: "meta" }, s.service + " in " + s.location),
      el("span", { class: "meta" }, s.approved + "/" + s.total + " ticked"),
      el("span", { class: "snippet" }, fmtTime(s.release_at)))));
  }

  function uploadArea(s) {
    if (state.upload) {
      const u = state.upload;
      const chosen = u.clients.length ? u.leads.filter((l) => u.client && l.client === u.client) : u.leads;
      const go = el("button", { class: "btn", type: "button", onclick: () => {
        go.disabled = true;
        act(async () => {
          let done = 0;
          try {
            for (; done < chosen.length; done += UPLOAD_CHUNK) {
              const leads = chosen.slice(done, done + UPLOAD_CHUNK).map(({ client, ...lead }) =>
                ({ ...lead, internal: { ...lead.internal, ...(client ? { client } : {}) } }));
              await send("/api/admin/schedules/" + s.id + "/leads", "POST", { leads });
            }
            state.message = chosen.length + " leads uploaded. Tick the ones the client may see. Any lead that changed since the last upload needs ticking again.";
          } finally { state.upload = null; }
        });
      } }, "Add " + chosen.length + " leads");
      go.disabled = !chosen.length;
      const pick = el("select", { class: "field", id: "file-client", onchange: () => { u.client = pick.value; render(); } },
        el("option", { value: "" }, "Choose a client"), ...u.clients.map((c) => el("option", { value: c }, c)));
      pick.value = u.client;
      return el("div", { class: "note" },
        u.clients.length ? el("label", { for: "file-client" }, "Whose leads in this file are for " + (s.client_company || s.client_name) + "?") : null,
        u.clients.length ? pick : null,
        u.skipped ? el("div", {}, u.skipped + " rows without a name will be skipped.") : null,
        u.badDates ? el("div", {}, u.badDates + " deadlines couldn't be read and will be left out. Use dates like 2027-01-31.") : null,
        el("div", { class: "actions" }, go, el("button", { class: "btn light", type: "button", onclick: () => { state.upload = null; render(); } }, "Cancel")));
    }
    const input = el("input", { type: "file", id: "file", accept: ".json,.csv,.tsv", onchange: async () => {
      try {
        const upload = readLeads(await input.files[0].text());
        // Preselect only an exact name match, so one client's leads can't slip into another's.
        const names = [s.client_company, s.client_name].filter(Boolean).map((n) => n.trim().toLowerCase());
        upload.client = upload.clients.find((c) => names.includes(c.toLowerCase())) || "";
        state.upload = upload;
        state.message = "";
        showError("");
      } catch (e) { showError(e.message); }
      render();
    } });
    return el("div", {}, el("label", { for: "file" }, "Upload leads (leads.json from your lead tool, or a CSV)"), input);
  }

  function leadsTable() {
    const all = state.leads;
    const ids = (approved) => all.filter((l) => Boolean(l.approved) === approved).map((l) => l.id);
    const removable = ids(false).length;
    let sure = false;
    const remove = el("button", { class: "btn light small", type: "button", onclick: () => {
      if (!sure) { sure = true; remove.textContent = "Click again to delete " + removable; return; }
      act(() => send("/api/admin/schedules/" + state.selectedId + "/leads", "DELETE", {}));
    } }, "Delete unticked");
    return el("div", {},
      el("div", { class: "actions" },
        el("button", { class: "btn small", type: "button", onclick: () => setApproved(ids(false), true) }, "Tick all"),
        el("button", { class: "btn light small", type: "button", onclick: () => setApproved(ids(true), false) }, "Untick all"),
        removable ? remove : null),
      el("div", { class: "table-wrap" }, el("table", {},
        el("thead", {}, el("tr", {}, ...["Show", "Score", "Lead", "Closes, value and contact", "Only you see"].map((h) => el("th", {}, h)))),
        el("tbody", {}, ...all.map((l) => {
          const box = el("input", { type: "checkbox", "aria-label": "Show " + l.name + " to the client", onchange: () => setApproved([l.id], box.checked) });
          box.checked = Boolean(l.approved);
          const lines = (...values) => el("td", {}, ...values.filter(Boolean).map((v) => el("div", {}, v)));
          return el("tr", {}, el("td", {}, box),
            lines(l.score == null ? "" : String(l.score), l.priority),
            lines(el("strong", {}, l.name), [l.kind, l.location].filter(Boolean).join(" · "), l.need, l.why, l.next && "Next step: " + l.next),
            lines(l.deadline && fmtTime(Date.parse(l.deadline) / 1000), l.value, l.contact,
              /^https?:\/\//i.test(l.source || "") ? el("a", { href: l.source, target: "_blank", rel: "noopener noreferrer" }, "View source") : l.source),
            lines(l.status && "Client marked: " + l.status, Object.entries(l.internal).map(([k, v]) => k + ": " + v).join(" · ")));
        })))));
  }

  function renderDetail() {
    const s = selected();
    if (!s) {
      $("detail").replaceChildren(el("div", { class: "empty" }, "Select a schedule to prepare its leads."));
      return;
    }
    const dl = el("dl");
    for (const [k, v] of [["Client", s.client_name + " (" + s.client_email + ")"], ["Wants leads for", s.service], ["Area", s.location],
      ["Details", s.details], ["Client sees", fmtTime(s.release_at) + " (" + timeZone + ")"]]) {
      if (v) dl.append(el("dt", {}, k), el("dd", {}, v));
    }
    const live = released(s);
    $("detail").replaceChildren(...[
      el("h2", {}, s.client_company || s.client_name), pill(s), dl,
      s.cancelled_at
        ? el("div", { class: "note" }, "The client cancelled this one, so nothing will be shown.")
        : el("div", { class: "note" }, live
          ? "This time has passed, so any lead you tick now is visible to the client straight away."
          : "Ticked leads stay hidden from the client until " + fmtTime(s.release_at) + "."),
      state.message ? el("div", { class: "note", role: "status" }, state.message) : null,
      s.cancelled_at ? null : uploadArea(s),
      state.leads.length ? leadsTable() : null,
    ].filter(Boolean));
  }

  function render() { renderFilters(); renderList(); renderDetail(); }

  load();
`;
