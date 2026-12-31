// HTML for the client area (/client). Lead and schedule data is inserted with textContent.

import { escapeHtml, pageHelpers } from "./admin-page";
import { STRETCH_SCRIPT } from "./password";
import type { ClientUser } from "./portal-session";

const CSS = `
  :root { --ink: #2a1246; --muted: #5f4a6e; --line: #ecd9cb; --bg: #fff5ec; --brand: #96306a; --soft: #ffe6d3;
    font-family: "DM Sans", system-ui, sans-serif; color: var(--ink); background: var(--bg); }
  * { box-sizing: border-box; }
  body { margin: 0; min-height: 100vh; }
  button, input, select, textarea { font: inherit; color: inherit; }
  a { color: var(--brand); }
  :focus-visible { outline: 2px solid var(--brand); outline-offset: 2px; }
  .brand { display: inline-block; }
  .brand img { display: block; width: auto; height: 48px; padding: 5px 12px 5px 8px; border-radius: 10px; background: #1b1444; }
  header { background: #fff; border-bottom: 1px solid var(--line); }
  .bar { max-width: 1080px; margin: auto; padding: 16px 20px; display: flex; align-items: center; gap: 14px; }
  .bar form { margin-left: auto; }
  main { max-width: 1080px; margin: auto; padding: 32px 20px 60px; }
  h1, h2 { font-family: "Space Grotesk", sans-serif; letter-spacing: -.5px; margin: 0; }
  h1 { font-size: 30px; }
  h2 { font-size: 20px; }
  .sub { color: var(--muted); margin: 6px 0 26px; }
  .grid { display: grid; grid-template-columns: minmax(0, 1fr) 360px; gap: 22px; align-items: start; }
  .card { background: #fff; border: 1px solid var(--line); border-radius: 14px; padding: 20px; margin-bottom: 14px; }
  label { display: block; font-size: 13px; font-weight: 600; margin: 14px 0 6px; }
  input, select, textarea { width: 100%; border: 1px solid var(--line); border-radius: 8px; padding: 10px 12px; background: #fff; }
  textarea { min-height: 84px; resize: vertical; }
  .btn { background: var(--brand); color: #fff; border: 0; border-radius: 8px; padding: 10px 18px; font-weight: 600; cursor: pointer; }
  .btn.light { background: #fff; color: var(--ink); border: 1px solid var(--line); }
  .btn.small { padding: 6px 12px; font-size: 14px; }
  .btn:disabled { opacity: .55; cursor: default; }
  .full { width: 100%; margin-top: 18px; }
  .hint { color: var(--muted); font-size: 13px; margin: 8px 0 0; }
  .top { display: flex; justify-content: space-between; align-items: start; gap: 12px; }
  .pill { font-size: 12px; font-weight: 600; border-radius: 99px; padding: 3px 11px; white-space: nowrap; color: #55536b; background: #f0f0f5; }
  .pill.ready { color: #15803d; background: #e6f7ec; }
  .pill.preparing { color: #b45309; background: #fff4e0; }
  .pill.scheduled { color: var(--brand); background: var(--soft); }
  .actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 14px; }
  .tabs { display: flex; gap: 4px; }
  .tabs button { background: none; border: 0; border-radius: 8px; padding: 8px 14px; font-weight: 600; color: var(--muted); cursor: pointer; }
  .tabs button[aria-pressed="true"] { background: var(--soft); color: var(--brand); }
  .sum { font-size: 18px; line-height: 1.45; margin: 10px 0 8px; max-width: 65ch; }
  .mut { color: var(--muted); font-size: 14px; line-height: 1.5; margin: 0; max-width: 75ch; }
  .filters { display: flex; flex-wrap: wrap; align-items: end; gap: 12px 16px; margin: 24px 0 16px; }
  .filters label { margin: 0; font-weight: 400; color: var(--muted); }
  .filters select { display: block; margin-top: 4px; width: auto; max-width: 100%; color: var(--ink); }
  .view { display: flex; gap: 8px; margin-left: auto; }
  .lead { display: grid; grid-template-columns: 72px minmax(0, 1fr) minmax(0, 300px); gap: 8px 20px; padding: 20px 0; border-top: 1px solid var(--line); }
  .score { font: 600 34px/1 "Space Grotesk", sans-serif; font-variant-numeric: tabular-nums; }
  .priority, .k { display: block; font-size: 13px; color: var(--muted); }
  .priority { margin-top: 4px; }
  .lead h2 { font: 700 18px/1.3 "DM Sans", system-ui, sans-serif; letter-spacing: 0; margin: 0 0 4px; }
  .lead p { margin: 0 0 8px; font-size: 15px; line-height: 1.5; overflow-wrap: anywhere; }
  .lead p.mut { font-size: 15px; }
  .lead a, .sheet a { color: inherit; }
  .side-facts select { width: auto; margin-top: 4px; }
  .soon { color: #b42318; font-weight: 600; }
  .new { border: 1px solid var(--line); border-radius: 6px; padding: 1px 6px; font-size: 12px; font-weight: 500; margin-left: 8px; }
  .method { border-top: 1px solid var(--line); padding: 16px 0; font-size: 15px; line-height: 1.55; }
  .method p { max-width: 75ch; }
  .sheet { overflow: auto; max-height: 75vh; border: 1px solid var(--line); border-radius: 10px; background: #fff; margin-bottom: 20px; }
  .sheet table { border-collapse: separate; border-spacing: 0; font-size: 13px; }
  .sheet th, .sheet td { text-align: left; vertical-align: top; padding: 9px 12px; border-bottom: 1px solid var(--line); border-right: 1px solid var(--line); min-width: 110px; max-width: 280px; overflow-wrap: anywhere; }
  .sheet th { position: sticky; top: 0; z-index: 1; background: #fff0e3; white-space: nowrap; }
  .sheet .wide { min-width: 230px; }
  .sheet .narrow { min-width: 70px; }
  .sheet select { width: auto; padding: 6px 8px; }
  .empty { text-align: center; color: var(--muted); padding: 44px 20px; }
  .error { background: #fff0f0; color: #b42318; border-radius: 8px; padding: 10px 14px; margin: 14px 0; font-size: 14px; }
  .ok { background: #e6f7ec; color: #15803d; border-radius: 8px; padding: 10px 14px; margin: 14px 0; font-size: 14px; }
  .hidden { display: none !important; }
  details summary { cursor: pointer; font-weight: 600; }
  .login { min-height: 100vh; display: grid; place-items: center; padding: 20px; }
  .login .card { width: 100%; max-width: 390px; padding: 28px; }
  .login h1 { font-size: 22px; margin-top: 20px; }
  @media (max-width: 760px) {
    .lead { grid-template-columns: 56px minmax(0, 1fr); }
    .side-facts { grid-column: 2; }
    .score { font-size: 28px; }
  }
  @media (max-width: 860px) {
    .grid { grid-template-columns: minmax(0, 1fr); }
    .side { order: -1; }
    .bar { flex-wrap: wrap; }
    .bar .tabs { order: 1; width: 100%; }
    .view { margin-left: 0; }
    input, select, textarea { font-size: 16px; }
  }
`;

function page(title: string, body: string, script: string): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="noindex, nofollow" />
<title>${title} | SkyVoxDigital</title>
<link rel="icon" type="image/png" sizes="96x96" href="/favicon.png" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@400;600;700&display=swap" rel="stylesheet" />
<style>${CSS}</style>
</head>
<body>
${body}
<noscript><p class="error">Please turn on JavaScript to use the client area.</p></noscript>
<script>
(() => {
${STRETCH_SCRIPT}
${script}})();
</script>
</body>
</html>`;
}

const BRAND = `<a class="brand" href="/"><img src="/logo.webp" alt="SkyVox" width="846" height="208" /></a>`;

export function portalLoginPage(): string {
  return page(
    "Client login",
    `<div class="login"><form class="card" id="login">
  ${BRAND}
  <h1>Client login</h1>
  <div id="error" class="error hidden" role="alert"></div>
  <label for="email">Email</label>
  <input id="email" type="email" autocomplete="username" required autofocus />
  <label for="password">Password</label>
  <input id="password" type="password" autocomplete="current-password" required />
  <button class="btn full" id="submit" type="submit">Sign in</button>
  <p class="hint">Forgot your password, or need an account? Message your SkyVox contact and we'll sort it out.</p>
</form></div>`,
    String.raw`
  const $ = (id) => document.getElementById(id);
  $("login").addEventListener("submit", async (event) => {
    event.preventDefault();
    $("submit").disabled = true;
    $("error").classList.add("hidden");
    try {
      const email = $("email").value;
      const res = await fetch("/api/client/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: await stretchPassword(email, $("password").value) }),
      });
      if (res.ok) { location.href = "/client"; return; }
      const data = await res.json().catch(() => ({}));
      $("error").textContent = data.error || "Something went wrong. Please try again.";
    } catch {
      $("error").textContent = "Couldn't reach the server. Please try again.";
    }
    $("error").classList.remove("hidden");
    $("submit").disabled = false;
  });
`,
  );
}

/** Opened from the one-time link admin sends. The token is in the URL fragment, so it stays in the browser. */
export function portalSetupPage(): string {
  return page(
    "Choose your password",
    `<div class="login"><form class="card" id="setup">
  ${BRAND}
  <h1>Choose your password</h1>
  <p class="hint" id="who">Checking your link…</p>
  <div id="error" class="error hidden" role="alert"></div>
  <div id="fields" class="hidden">
    <input class="hidden" id="email" type="email" autocomplete="username" readonly tabindex="-1" aria-hidden="true" />
    <label for="password">New password (at least 10 characters)</label>
    <input id="password" type="password" autocomplete="new-password" minlength="10" required />
    <label for="again">Type it again</label>
    <input id="again" type="password" autocomplete="new-password" required />
    <button class="btn full" id="submit" type="submit">Save and sign in</button>
  </div>
</form></div>`,
    String.raw`
  const $ = (id) => document.getElementById(id);
  const token = location.hash.slice(1);
  function fail(message) {
    $("error").textContent = message;
    $("error").classList.toggle("hidden", !message);
  }
  async function post(body) {
    const res = await fetch("/api/client/setup", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
    return data;
  }
  post({ token }).then(({ email }) => {
    $("email").value = email;
    $("who").textContent = "You'll sign in as " + email + ".";
    $("fields").classList.remove("hidden");
    $("password").focus();
  }, (e) => { $("who").textContent = ""; fail(e.message); });

  $("setup").addEventListener("submit", async (event) => {
    event.preventDefault();
    if ($("password").value !== $("again").value) { fail("The two passwords don't match."); return; }
    fail("");
    $("submit").disabled = true;
    try {
      await post({ token, password: await stretchPassword($("email").value, $("password").value) });
      location.replace("/client");
    } catch (e) { fail(e.message); $("submit").disabled = false; }
  });
`,
  );
}

export function portalPage(
  client: ClientUser,
  rules: { minNoticeHours: number; maxRuns: number; statuses: readonly string[] },
): string {
  return page(
    "Your leads",
    `<header><div class="bar">${BRAND}
  <nav class="tabs" aria-label="Sections">
    <button type="button" data-tab="leads" aria-pressed="true">Leads</button>
    <button type="button" data-tab="schedule" aria-pressed="false">Schedule</button>
    <button type="button" data-tab="account" aria-pressed="false">Account</button>
  </nav>
  <form method="post" action="/client/logout"><button class="btn light small" type="submit">Sign out</button></form>
</div></header>
<main>
  <div id="error" class="error hidden" role="alert"></div>

  <section id="tab-leads">
    <h1>${escapeHtml(client.company || client.name)} leads</h1>
    <div id="next" class="ok hidden" role="status"></div>
    <div id="leads-empty" class="card empty">Loading…</div>
    <div id="leads-main" class="hidden">
      <p class="sum" id="summary"></p>
      <p class="mut" id="checked"></p>
      <div class="filters">
        <label>Type<select id="f-kind"></select></label>
        <label>Status<select id="f-status"></select></label>
        <label>Show<select id="f-state"><option value="live">Live leads</option><option value="closed">Closed leads</option></select></label>
        <label>Order<select id="f-order"><option value="score">Best score first</option><option value="soon">Closing soonest first</option><option value="new">Newest first</option></select></label>
        <div class="view">
          <div class="tabs" role="group" aria-label="View"><button type="button" data-view="list" aria-pressed="true">List</button><button type="button" data-view="sheet" aria-pressed="false">Sheet</button></div>
          <button class="btn light small" type="button" id="download">Download CSV</button>
        </div>
      </div>
      <div id="leads"></div>
      <details class="method"><summary>How leads are scored</summary>
        <p>An open request gets 40 points, a public post where someone asks for the service gets 36, and a likely need gets up to 20. Location adds up to 25, highest in your home city. The match with your services adds up to 20. Time left adds up to 15, so scores fall as a deadline gets close. High is 90 or more, Medium is 70 to 89, and Watch is below 70.</p>
        <p>An open request is a published tender or notice. A likely need is a news report that suggests an opening, from an organization that has not asked for a vendor. A public post is one found on a site such as LinkedIn or Instagram.</p>
      </details>
    </div>
  </section>

  <section id="tab-schedule" class="hidden">
    <h1>Schedule</h1>
    <p class="sub">Tell us what you want leads for and when. Our team finds and checks them, and they appear under Leads at the time you pick.</p>
    <div class="grid">
      <div id="schedules" aria-live="polite" aria-label="Your lead schedules"></div>
      <form class="card side" id="new-schedule">
        <h2>Schedule leads</h2>
        <div id="form-error" class="error hidden" role="alert"></div>
        <div id="form-ok" class="ok hidden" role="status"></div>
        <label for="service">What do you want leads for?</label>
        <input id="service" maxlength="200" placeholder="e.g. Office cleaning contracts" required />
        <label for="location">Where?</label>
        <input id="location" maxlength="160" placeholder="e.g. Pune and nearby" required />
        <label for="details">Anything else? (optional)</label>
        <textarea id="details" maxlength="1000" placeholder="e.g. Only contracts longer than six months"></textarea>
        <label for="when">When do you want them?</label>
        <input id="when" type="datetime-local" required />
        <p class="hint" id="when-hint"></p>
        <label for="repeat">Repeat</label>
        <select id="repeat"><option value="0">Just once</option><option value="1">Every day</option><option value="7">Every week</option></select>
        <div id="times-wrap" class="hidden">
          <label for="times">How many times in total?</label>
          <input id="times" type="number" min="2" max="${rules.maxRuns}" value="4" />
        </div>
        <button class="btn full" id="submit" type="submit">Schedule</button>
      </form>
    </div>
  </section>

  <section id="tab-account" class="hidden">
    <h1>Account</h1>
    <p class="sub">Signed in as ${escapeHtml(client.email)}</p>
    <form class="card" id="password-form" style="max-width: 420px">
      <h2>Change password</h2>
      <div id="password-error" class="error hidden" role="alert"></div>
      <div id="password-ok" class="ok hidden" role="status"></div>
      <input class="hidden" type="email" autocomplete="username" value="${escapeHtml(client.email)}" readonly tabindex="-1" aria-hidden="true" />
      <label for="current">Current password</label>
      <input id="current" type="password" autocomplete="current-password" required />
      <label for="next-password">New password (at least 10 characters)</label>
      <input id="next-password" type="password" autocomplete="new-password" minlength="10" required />
      <button class="btn full" type="submit" id="password-submit">Save new password</button>
    </form>
  </section>
</main>`,
    `const EMAIL = ${JSON.stringify(client.email).replace(/</g, "\\u003c")};
  const STATUSES = ${JSON.stringify(rules.statuses)};
  const MIN_NOTICE_HOURS = ${rules.minNoticeHours};
${pageHelpers("/client/login")}${LEADS_SCRIPT}${SCHEDULE_SCRIPT}`,
  );
}

/** The lead list and sheet. Follows the layout and wording of the lead tool's own page. */
const LEADS_SCRIPT = String.raw`
  const DAY = 86400000;
  let leads = [];
  let view = "list";
  const due = (l) => l.deadline ? Date.parse(l.deadline) : Infinity;
  const isLive = (l) => l.state !== "Closed" && due(l) > now() * 1000;
  const fmtDay = (t) => new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }).format(t);
  const isWeb = (value) => /^https?:\/\//i.test(value || "");

  function closes(l) {
    if (!l.deadline) return { text: l.kind === "Likely need" ? "No deadline, not a published request" : "No deadline given" };
    const left = (due(l) - now() * 1000) / DAY, days = Math.floor(left);
    const note = left < 0 ? "closed" : left < 1 ? "less than a day left" : days + (days === 1 ? " day left" : " days left");
    return { text: fmtDay(due(l)) + " (" + note + ")", soon: left >= 0 && left < 4 };
  }

  function sameAs(l) {
    const other = l.maybe_same_as && leads.find((o) => o.ref === l.maybe_same_as);
    return other ? "May be the same contract as: " + other.name : "";
  }

  function shownLeads() {
    const kind = $("f-kind").value, status = $("f-status").value, live = $("f-state").value === "live";
    const by = {
      score: () => 0,
      soon: (a, b) => due(a) === due(b) ? 0 : due(a) - due(b),
      new: (a, b) => (b.first_seen || "").localeCompare(a.first_seen || ""),
    }[$("f-order").value];
    return leads.filter((l) => (!kind || l.kind === kind) && (!status || l.status === status) && isLive(l) === live)
      .sort((a, b) => by(a, b) || (b.score ?? -1) - (a.score ?? -1));
  }

  function statusPicker(l) {
    const select = el("select", { "aria-label": "Status of " + l.name, onchange: async () => {
      const before = l.status;
      l.status = select.value;
      try { await send("/api/client/leads", "PATCH", { ref: l.ref, status: l.status }); showError(""); }
      catch (e) { l.status = before; select.value = before; showError("That status was not saved. " + e.message); }
    } }, ...STATUSES.map((s) => el("option", { value: s }, s)));
    select.value = l.status;
    return select;
  }

  const sourceLink = (l) => isWeb(l.source) ? el("a", { href: l.source, target: "_blank", rel: "noopener noreferrer" }, "View source") : l.source || "";

  function leadList(items) {
    const newest = items.reduce((m, l) => l.first_seen > m ? l.first_seen : m, "");
    const mixed = leads.some((l) => l.first_seen !== newest);
    const fact = (label, value) => el("p", {}, el("span", { class: "k" }, label), value);
    return items.map((l) => {
      const c = closes(l);
      return el("article", { class: "lead" },
        el("div", {}, el("div", { class: "score" }, l.score == null ? "–" : String(l.score)), el("span", { class: "priority" }, l.priority || "")),
        el("div", {},
          el("h2", {}, l.name, mixed && newest && l.first_seen === newest ? el("span", { class: "new" }, "New") : null),
          el("p", { class: "mut" }, [l.kind, l.location].filter(Boolean).join(" · ")),
          l.need ? el("p", {}, l.need) : null,
          l.why ? el("p", {}, l.why) : null,
          sameAs(l) ? el("p", { class: "mut" }, sameAs(l)) : null,
          l.next ? fact("Next step", l.next) : null),
        el("div", { class: "side-facts" },
          fact("Closes", el("span", c.soon ? { class: "soon" } : {}, c.text)),
          fact("Value", l.value || "Not stated"),
          fact("Contact", l.contact || "Not shown on the listing"),
          l.source ? el("p", {}, sourceLink(l)) : null,
          el("div", {}, el("span", { class: "k" }, "Status"), statusPicker(l))));
    });
  }

  // Sheet and CSV columns: heading, text, and optional class or cell content.
  const COLUMNS = [
    ["Score", (l) => l.score == null ? "" : String(l.score), "narrow"],
    ["Priority", (l) => l.priority, "narrow"],
    ["Organisation", (l) => l.name, "wide"],
    ["Type", (l) => l.kind],
    ["Location", (l) => l.location],
    ["Requirement", (l) => l.need, "wide"],
    ["Why it fits", (l) => l.why, "wide"],
    ["Next step", (l) => l.next, "wide"],
    ["Closes", (l) => closes(l).text],
    ["Value", (l) => l.value],
    ["Contact", (l) => l.contact, "wide"],
    ["Source", (l) => l.source, "", sourceLink],
    ["Status", (l) => l.status, "", statusPicker],
  ];

  function leadSheet(items) {
    return el("div", { class: "sheet", tabindex: "0", role: "region", "aria-label": "Leads sheet" }, el("table", {},
      el("thead", {}, el("tr", {}, ...COLUMNS.map(([heading, , size]) => el("th", { scope: "col", class: size || "" }, heading)))),
      el("tbody", {}, ...items.map((l) => el("tr", {}, ...COLUMNS.map(([, value, size, cell]) =>
        el("td", { class: size || "" }, cell ? cell(l) : value(l) || "")))))));
  }

  function downloadCsv() {
    const cell = (value) => {
      let v = value || "";
      // Stop spreadsheets from running a cell as a formula, but leave phone numbers alone.
      if (/^[=+\-@\t\r]/.test(v) && !/^\+?[\d\s().-]+$/.test(v)) v = "'" + v;
      return '"' + v.replace(/"/g, '""') + '"';
    };
    const lines = [COLUMNS.map(([heading]) => heading), ...shownLeads().map((l) => COLUMNS.map(([, value]) => value(l)))];
    const blob = new Blob(["\uFEFF" + lines.map((r) => r.map(cell).join(",")).join("\r\n")], { type: "text/csv" });
    const link = el("a", { href: URL.createObjectURL(blob), download: "leads-" + localInput(new Date()).slice(0, 10) + ".csv" });
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  function renderLeads() {
    const upcoming = schedules.filter((s) => status(s) === "scheduled").sort((a, b) => a.release_at - b.release_at)[0];
    const checking = schedules.some((s) => status(s) === "preparing");
    const next = checking ? "We're still checking your latest leads. They'll show up here as soon as they're done."
      : upcoming ? "Your next leads arrive on " + fmtTime(upcoming.release_at) + "." : "";
    $("leads-main").classList.toggle("hidden", !leads.length);
    $("leads-empty").classList.toggle("hidden", Boolean(leads.length));
    $("next").classList.toggle("hidden", !leads.length || !next);
    $("next").textContent = next;
    if (!leads.length) {
      $("leads-empty").replaceChildren(el("p", {}, next || "No leads yet. Schedule your first set and they'll appear here."),
        el("button", { class: "btn", type: "button", onclick: () => showTab("schedule") }, next ? "See your schedule" : "Schedule leads"));
      return;
    }
    const live = leads.filter(isLive), likely = live.filter((l) => l.kind === "Likely need").length;
    const open = live.length - likely, week = live.filter((l) => l.kind !== "Likely need" && due(l) - now() * 1000 < 7 * DAY).length;
    const n = (count, one, many) => [el("b", {}, String(count)), " " + (count === 1 ? one : many)];
    $("summary").replaceChildren("Your leads are ready: ", ...n(open, "open request", "open requests"), " and ", ...n(likely, "likely need", "likely needs"), ". ",
      ...n(week, "open request closes", "open requests close"), " within seven days.");
    const checked = leads.reduce((m, l) => l.last_checked > m ? l.last_checked : m, "");
    $("checked").textContent = (Date.parse(checked) ? "Leads last checked on " + fmtDay(Date.parse(checked)) + ". " : "")
      + "Scores out of 100 are our estimate of how well a lead fits you. Confirm the terms with the organisation before bidding.";
    const items = shownLeads();
    $("leads").replaceChildren(...(!items.length ? [el("p", { class: "mut" }, "No leads match these filters.")]
      : view === "sheet" ? [leadSheet(items)] : leadList(items)));
  }

  function fillFilters() {
    const kind = $("f-kind").value;
    const kinds = [...new Set(leads.map((l) => l.kind).filter(Boolean))].sort();
    $("f-kind").replaceChildren(el("option", { value: "" }, "All types"), ...kinds.map((k) => el("option", { value: k }, k)));
    $("f-kind").value = kinds.includes(kind) ? kind : "";
  }
  $("f-status").append(el("option", { value: "" }, "Any status"), ...STATUSES.map((s) => el("option", { value: s }, s)));
  for (const id of ["f-kind", "f-status", "f-state", "f-order"]) $(id).addEventListener("change", renderLeads);
  $("download").addEventListener("click", downloadCsv);
  for (const button of document.querySelectorAll("[data-view]")) button.addEventListener("click", () => {
    view = button.dataset.view;
    for (const b of document.querySelectorAll("[data-view]")) b.setAttribute("aria-pressed", String(b === button));
    renderLeads();
  });

  function showTab(name) {
    for (const b of document.querySelectorAll("[data-tab]")) {
      b.setAttribute("aria-pressed", String(b.dataset.tab === name));
      $("tab-" + b.dataset.tab).classList.toggle("hidden", b.dataset.tab !== name);
    }
  }
  for (const b of document.querySelectorAll("[data-tab]")) b.addEventListener("click", () => showTab(b.dataset.tab));
`;

const SCHEDULE_SCRIPT = String.raw`
  const LABELS = { ready: "Leads ready", preparing: "Being checked", scheduled: "Scheduled", cancelled: "Cancelled" };
  let schedules = [];
  let clockOffset = 0; // server time minus this device's time, in seconds
  const now = () => Date.now() / 1000 + clockOffset;
  const fmtTime = (s) => new Date(s * 1000).toLocaleString(undefined, { dateStyle: "full", timeStyle: "short" });

  function status(s) {
    if (s.cancelled_at) return "cancelled";
    if (s.lead_count) return "ready";
    return s.release_at <= now() ? "preparing" : "scheduled";
  }

  let refreshTimer;
  async function load() {
    try {
      const [data, released] = await Promise.all([api("/api/client/schedules"), api("/api/client/leads")]);
      leads = released.leads.map((l) => ({ ...JSON.parse(l.data), ref: l.ref, status: l.status }));
      schedules = data.schedules;
      clockOffset = data.now - Date.now() / 1000;
      showError("");
    } catch (e) { showError(e.message); return; }
    fillFilters();
    renderLeads();
    renderSchedules();
    // Refresh once when the next scheduled time arrives, if the page is still open.
    clearTimeout(refreshTimer);
    const next = Math.min(...schedules.filter((s) => status(s) === "scheduled").map((s) => s.release_at));
    const wait = (next - now() + 2) * 1000;
    if (wait < 86400000) refreshTimer = setTimeout(load, wait);
  }

  function card(s) {
    const key = status(s);
    const actions = el("div", { class: "actions" });
    if (key === "ready") {
      actions.append(el("button", { class: "btn small", type: "button", onclick: () => showTab("leads") }, "See your leads"));
    }
    if (key === "scheduled") {
      let sure = false;
      const cancel = el("button", { class: "btn light small", type: "button", onclick: async () => {
        if (!sure) { sure = true; cancel.textContent = "Click again to cancel it"; return; }
        cancel.disabled = true;
        try { await send("/api/client/schedules/" + s.id + "/cancel", "POST", {}); } catch (e) { showError(e.message); return; }
        load();
      } }, "Cancel");
      actions.append(cancel);
    }
    return el("article", { class: "card" },
      el("div", { class: "top" }, el("h2", {}, s.service + " in " + s.location), el("span", { class: "pill " + key }, LABELS[key])),
      el("p", { class: "hint" }, "Scheduled for " + fmtTime(s.release_at)),
      s.details ? el("p", { class: "hint" }, s.details) : null,
      key === "preparing" ? el("p", { class: "hint" }, "We're still checking these leads. They'll show up here as soon as they're done.") : null,
      actions.childElementCount ? actions : null);
  }

  function renderSchedules() {
    const order = { ready: 0, preparing: 1, scheduled: 2, cancelled: 3 };
    const items = [...schedules].sort((a, b) => order[status(a)] - order[status(b)]
      || (status(a) === "scheduled" ? a.release_at - b.release_at : b.release_at - a.release_at));
    $("schedules").replaceChildren(...(items.length ? items.map(card)
      : [el("div", { class: "card empty" }, "Nothing scheduled yet. Use the form to book your first set of leads.")]));
  }

  function notice(id, message) {
    $(id).textContent = message;
    $(id).classList.toggle("hidden", !message);
  }

  // datetime-local uses the device's own time zone.
  function localInput(date) {
    const pad = (n) => String(n).padStart(2, "0");
    return date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate()) + "T" + pad(date.getHours()) + ":" + pad(date.getMinutes());
  }
  function setEarliest() {
    const earliest = new Date(Date.now() + MIN_NOTICE_HOURS * 3600000);
    $("when").min = localInput(earliest);
    earliest.setHours(earliest.getHours() + 1, 0, 0, 0);
    $("when").value = localInput(earliest);
  }
  setEarliest();
  $("when-hint").textContent = "At least " + MIN_NOTICE_HOURS + " hours from now, in your time zone (" + Intl.DateTimeFormat().resolvedOptions().timeZone + ").";
  $("repeat").addEventListener("change", () => {
    const once = $("repeat").value === "0";
    $("times-wrap").classList.toggle("hidden", once);
    $("times").disabled = once;
  });
  $("times").disabled = true;

  $("new-schedule").addEventListener("submit", async (event) => {
    event.preventDefault();
    notice("form-error", ""); notice("form-ok", "");
    $("submit").disabled = true;
    const step = Number($("repeat").value);
    const runs = step ? Number($("times").value) : 1;
    const release_at = Array.from({ length: runs }, (_, i) => {
      const d = new Date($("when").value);
      d.setDate(d.getDate() + i * step);
      return Math.floor(d.getTime() / 1000);
    });
    try {
      await send("/api/client/schedules", "POST", {
        service: $("service").value, location: $("location").value, details: $("details").value, release_at,
      });
      event.target.reset();
      $("repeat").dispatchEvent(new Event("change"));
      setEarliest();
      notice("form-ok", runs > 1 ? runs + " dates scheduled." : "Scheduled.");
      await load();
    } catch (e) { notice("form-error", e.message); }
    $("submit").disabled = false;
  });

  $("password-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    notice("password-error", ""); notice("password-ok", "");
    $("password-submit").disabled = true;
    try {
      await send("/api/client/password", "POST", {
        current: await stretchPassword(EMAIL, $("current").value), next: await stretchPassword(EMAIL, $("next-password").value),
      });
      event.target.reset();
      notice("password-ok", "Password changed. Other devices have been signed out.");
    } catch (e) { notice("password-error", e.message); }
    $("password-submit").disabled = false;
  });

  load();
`;
