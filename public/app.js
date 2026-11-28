// ---------- Course data ----------
const BUCKET_LABEL = { eng:"English", math:"Math", sci:"Science", ss:"Social Studies", wl:"World Language", fa:"Fine Arts",
  pe:"PE", tech:"Technology", speech:"Speech", health:"Health", elective:"Elective" };
const ENDORSE_LABEL = { MD:"Multidisciplinary", STEM:"STEM", BI:"Business & Industry", PS:"Public Service", AH:"Arts & Humanities" };
const LV_LABEL = { AP:"AP", IB:"IB", DC:"Dual Credit", ADV:"Advanced", GT:"GT" };

const arr = (x) => (x == null ? [] : Array.isArray(x) ? x : [x]);
function norm(row) {
  const [id, name, credit, dept, grades, counts, ex = {}] = row;
  const [gmin, gmax = gmin] = grades.split("-").map(Number);
  const opts = counts ? counts.split("|").map((s) => { const [b, m] = s.split(":"); return { b, max: m ? +m : Infinity }; }) : [];
  return { id, name, credit, dept, gmin, gmax, opts, tags: arr(ex.t), pre: arr(ex.pre), lv: ex.lv, eoc: ex.eoc,
    paths: arr(ex.p), L3: !!ex.L3, lang: ex.lang, rep: !!ex.rep, ms: !!ex.ms, parts: ex.parts, note: ex.note, cls: ex.cls, gc: !!ex.gc };
}
const CAT = COURSES.map(norm);
const BY_ID = Object.fromEntries(CAT.map((c) => [c.id, c]));
const DEPTS = [...new Set(CAT.map((c) => c.dept))];
const TAG_LABEL = {};
CAT.forEach((c) => c.tags.forEach((t) => { if (!TAG_LABEL[t]) TAG_LABEL[t] = c.name.replace(/ \(.*\)$/, ""); }));
Object.assign(TAG_LABEL, { e1:"English I", e2:"English II", e3:"English III", e4:"English IV", alg1:"Algebra I", geo:"Geometry",
  alg2:"Algebra II", bio:"Biology", chem:"Chemistry", phys:"Physics", ipc:"IPC", wg:"World Geography", wh:"World History",
  ush:"US History", gov:"US Government", eco:"Economics", precal:"Pre-Calculus", calc:"Calculus", bc:"AP Calculus BC",
  journ:"Journalism", spec:"a PLTW specialty course", entre:"Entrepreneurship", mkt:"a marketing course", cs1:"Computer Science I", csa:"AP Computer Science A" });
const pathEndorse = (p) => (p === "Health Science" ? ["PS", "STEM"] : [PATHWAYS[p]].filter(Boolean));
const CORE_TAGS = new Set(["e1","e2","e3","e4","alg1","geo","alg2","bio","wg","wh","ush","gov","eco"]);

// ---------- State ----------
const KEY = "fisd-4yr-plan-v1";
const CS_LANG = "Computer Science";
const YEARS = [8, 9, 10, 11, 12];
const SUMMERS = [8.5, 9.5, 10.5, 11.5]; // summer after 8th, 9th, 10th, 11th grade
const ALL_Y = [8, 8.5, 9, 9.5, 10, 10.5, 11, 11.5, 12];
const GRADE_NAME = { 8:"Middle School", 9:"9th Grade", 10:"10th Grade", 11:"11th Grade", 12:"12th Grade",
  8.5:"Summer after 8th", 9.5:"Summer after 9th", 10.5:"Summer after 10th", 11.5:"Summer after 11th" };
const isSummer = (y) => y % 1 !== 0;
const gradeOf = (y) => Math.ceil(y); // a summer course is taken as the student enters the next grade
const nowYear = new Date().getFullYear();
// On the website (api/page.js), window.HOSTED carries the signed-in student and their saved plan.
const HOSTED = window.HOSTED || null;
let state = (HOSTED ? upgrade(HOSTED.plan) : load()) || fresh();
function fresh() {
  return { name:"", interests: [], start: new Date().getMonth() >= 6 ? nowYear + 1 : nowYear, program:"DLA", endorse:"MD",
    onboarded: false, years: Object.fromEntries(ALL_Y.map((y) => [y, []])) };
}
function load() { try { return upgrade(JSON.parse(localStorage.getItem(KEY))); } catch { return null; } }
function upgrade(s) {
  if (s && s.years) {
    ALL_Y.forEach((y) => (s.years[y] ||= [])); s.interests ||= [];
    // plans from before the welcome page: skip it if they already have a name or courses
    if (typeof s.onboarded !== "boolean") s.onboarded = !!s.name || ALL_Y.some((y) => s.years[y].length);
  }
  return s;
}
function save() {
  if (!HOSTED) return localStorage.setItem(KEY, JSON.stringify(state));
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveNow, 800); // one save after a burst of changes
}
// Website: the plan is saved to the student's account (PUT /api/plan, Supabase).
let saveTimer = null, saveWarned = false;
function saveNow(keepalive = false) {
  clearTimeout(saveTimer); saveTimer = null;
  return fetch("/api/plan", { method: "PUT", keepalive, headers: { "content-type": "application/json", "x-planner": "1" }, body: JSON.stringify({ data: state }) })
    .then((r) => {
      if (r.status === 401) return location.reload(); // signed out: back to sign-in
      if (!r.ok) throw 0;
      saveWarned = false;
    })
    .catch(() => { if (!saveWarned) { saveWarned = true; toast("⚠️ Couldn't save your plan. Check your connection; it will retry with your next change."); } });
}
if (HOSTED) document.addEventListener("visibilitychange", () => { if (document.hidden && saveTimer) saveNow(true); });
let uidN = Date.now();
const uid = () => (uidN++).toString(36);

function courseOf(entry) {
  if (entry.custom) {
    const c = entry.custom;
    return { id: "custom-" + entry.uid, name: c.name, credit: +c.credit, dept: "Custom", gmin: 8, gmax: 12,
      opts: c.counts ? [{ b: c.counts, max: Infinity }] : [], tags: [], pre: [], paths: [], lang: c.counts === "wl" ? c.name : undefined,
      rep: true, ms: true, custom: true };
  }
  return BY_ID[entry.id];
}
function placed() {
  const out = [];
  ALL_Y.forEach((y) => state.years[y].forEach((e) => { const c = courseOf(e); if (c) out.push({ y, e, c }); }));
  return out;
}

// ---------- Requirement engine ----------
function needs() {
  const d = state.program === "DLA";
  return { eng:4, math: d ? 4 : 3, sci: d ? 4 : 3, ss:4, wl:2, fa:1, pe:1, tech:1, speech:0.5, health:0.5, elective: d ? 4 : 5 };
}

function evaluate() {
  const P = placed();
  const need = needs();
  const tags = new Set();
  P.forEach(({ c }) => c.tags.forEach((t) => tags.add(t)));

  // World language: both credits must come from one language. Up to 2 credits can instead come from the
  // State-designated computer science courses (guide p.30). Try each language, and for CS try counting it
  // as World Language before or after Technology/Math, then keep the version that meets the most requirements.
  const langCred = {};
  P.forEach(({ c }) => { if (c.lang) langCred[c.lang] = (langCred[c.lang] || 0) + c.credit; });
  const allocate = (lang, wlFirst) => {
    const got = Object.fromEntries(Object.keys(need).map((k) => [k, 0]));
    const units = [];
    P.forEach((p) => {
      p.units = [];
      const add = (u) => { units.push(u); p.units.push(u); };
      if (p.c.parts) p.c.parts.forEach((pt) => add({ p, c: pt.c, part: pt.o, alloc: {}, opts: [{ b: pt.o, max: Infinity }] }));
      else {
        let opts = p.c.opts.filter((o) => o.b !== "wl" || p.c.lang === lang);
        if (wlFirst && p.c.lang === CS_LANG) opts = [...opts.filter((o) => o.b === "wl"), ...opts.filter((o) => o.b !== "wl")];
        add({ p, c: p.c.credit, alloc: {}, opts });
      }
    });
    units.sort((a, b) => a.opts.length - b.opts.length || a.p.y - b.p.y);
    units.forEach((u) => {
      let rem = u.c;
      u.opts.forEach((o) => {
        const take = Math.max(0, Math.min(rem, o.max, need[o.b] - got[o.b]));
        if (take > 0) { got[o.b] += take; u.alloc[o.b] = (u.alloc[o.b] || 0) + take; rem -= take; }
      });
      if (rem > 0) { got.elective += rem; u.alloc.elective = (u.alloc.elective || 0) + rem; }
    });
    const score = Object.keys(need).filter((k) => k !== "elective").reduce((s, k) => s + Math.min(got[k], need[k]), 0);
    return { got, score, lang, plan: P.map((p) => p.units) };
  };
  let best = null;
  const langs = Object.keys(langCred);
  for (const lang of langs.length ? langs : [undefined]) for (const wf of [false, true]) {
    const r = allocate(lang, wf);
    // ties: prefer filling World Language (math/tech are easy to fill later), then a real language over CS
    const tie = Math.abs(r.score - best?.score) < 1e-9;
    if (!best || r.score > best.score + 1e-9 || (tie && r.got.wl > best.got.wl) ||
        (tie && r.got.wl === best.got.wl && lang !== CS_LANG && best.lang === CS_LANG)) best = r;
  }
  const got = best.got, bestLang = best.lang;
  P.forEach((p, i) => {
    p.units = best.plan[i]; p.alloc = {};
    p.units.forEach((u) => {
      Object.entries(u.alloc).forEach(([b, v]) => (p.alloc[b] = (p.alloc[b] || 0) + v));
      // the grid row this card is shown in: where most of its credit counted (ties -> first requirement)
      const keys = Object.keys(u.alloc).filter((k) => k !== "elective");
      u.row = keys.sort((a, b) => u.alloc[b] - u.alloc[a])[0] || "elective";
    });
  });

  const has = (t) => t.split("|").some((x) => tags.has(x));
  const sub = (t, label) => ({ label, ok: has(t), tag: t });
  const reqs = [
    { k:"eng", label:"English", subs:[sub("e1","English I"), sub("e2","English II"), sub("e3","English III"), sub("e4","English IV")] },
    { k:"math", label:"Math", subs:[sub("alg1","Algebra I"), sub("geo","Geometry"), ...(state.program === "DLA" ? [sub("alg2","Algebra II")] : [])] },
    { k:"sci", label:"Science", subs:[sub("bio","Biology"), sub("chem|ipc|phys","Chemistry, IPC or Physics")] },
    { k:"ss", label:"Social Studies", subs:[sub("wg","World Geography"), sub("wh","World History"), sub("ush","US History"), sub("gov","Government ½"), sub("eco","Economics ½")] },
    { k:"wl", label:"World Language", hint: bestLang === CS_LANG ? "Counting Computer Science courses (allowed for up to 2 credits). Many universities still want a world language, so check colleges you're interested in."
      : bestLang ? `Counting ${bestLang} (both credits must be the same language)` : "2 credits in the same language, or 2 Computer Science courses (CS I, AP CS Principles, AP CS A, CS III)." },
    { k:"fa", label:"Fine Arts" },
    { k:"pe", label:"Physical Education", hint:"Athletics, dance, drill, cheer, NJROTC and more count" },
    { k:"tech", label:"Technology Apps", hint:"Local FISD requirement" },
    { k:"speech", label:"Speech / Professional Communication", hint:"Local FISD requirement" },
    { k:"health", label:"Health", hint:"Local FISD requirement. Can be taken in 8th grade" },
    { k:"elective", label:"Additional Electives", hint:"Any extra credits count here" },
  ];
  reqs.forEach((r) => {
    r.need = need[r.k]; r.got = got[r.k];
    r.ok = r.got >= r.need && (r.subs || []).every((s) => s.ok);
  });
  const total = P.reduce((s, p) => s + p.c.credit, 0);
  const totalNeed = Object.values(need).reduce((a, b) => a + b, 0);

  // ---- endorsements ----
  const raw = (b) => P.reduce((s, p) => s + (p.c.parts ? p.c.parts.filter((x) => x.o === b).reduce((a, x) => a + x.c, 0)
    : p.c.opts.some((o) => o.b === b) ? p.c.credit : 0), 0);
  const pathStats = {};
  P.forEach(({ c }) => c.paths.forEach((p) => {
    const s = (pathStats[p] ||= { p, cred: 0, L3: false });
    s.cred += c.credit; if (c.L3) s.L3 = true;
  }));
  const bestPath = (code, needL3 = true) => {
    const list = Object.values(pathStats).filter((s) => pathEndorse(s.p).includes(code));
    const done = list.find((s) => s.cred >= 4 && (s.L3 || !needL3));
    if (done) return { ok: true, txt: `${done.p}: ${fmt(done.cred)} credits ✓` };
    const top = list.sort((a, b) => b.cred - a.cred)[0];
    if (!top) return { ok: false, txt: "" };
    const miss = [];
    if (top.cred < 4) miss.push(`${fmt(4 - top.cred)} more credit${4 - top.cred === 1 ? "" : "s"}`);
    if (needL3 && !top.L3) miss.push("a level 3/4 course");
    return { ok: false, txt: `${top.p}: ${fmt(top.cred)}/4 credits, needs ${miss.join(" and ")}`, partial: true };
  };
  const alg2 = has("alg2");
  const E = {};
  {
    const mathC = raw("math"), sciC = raw("sci"), pth = bestPath("STEM");
    const core = alg2 && has("chem") && has("phys");
    const ok = core && (mathC >= 5 || sciC >= 5 || pth.ok);
    const how = [`Algebra II ${alg2 ? "✓" : "✗"}, Chemistry ${has("chem") ? "✓" : "✗"}, Physics ${has("phys") ? "✓" : "✗"}`,
      `plus one of: 5 math credits (${fmt(mathC)}), 5 science credits (${fmt(sciC)}), or a STEM CTE/CS pathway${pth.txt ? " (" + pth.txt + ")" : ""}`];
    E.STEM = { ok, partial: core || mathC >= 5 || sciC >= 5 || pth.partial, how };
  }
  {
    const pth = bestPath("BI");
    E.BI = { ok: alg2 && pth.ok, partial: pth.partial || pth.ok,
      how: [pth.txt || "Take 4 credits in one CTE pathway (agriculture, AV, graphic design, business, culinary, IT…) or Advanced Journalism, including a level 3/4 course"] };
  }
  {
    const pth = bestPath("PS");
    E.PS = { ok: alg2 && pth.ok, partial: pth.partial || pth.ok,
      how: [pth.txt || "Take 4 credits in one pathway (health science, education, law, government) with a level 3/4 course, or 4 years of NJROTC"] };
  }
  {
    const fa = bestPath("AH", false);
    const langs = Object.entries(langCred).filter(([l]) => l !== CS_LANG); // CS substitution doesn't count for Arts & Humanities
    const lang4 = langs.find(([, v]) => v >= 4), two = langs.filter(([, v]) => v >= 2).length >= 2;
    const ssC = raw("ss");
    const ok = alg2 && (fa.ok || !!lang4 || two || ssC >= 5);
    E.AH = { ok, partial: fa.partial || langs.some(([, v]) => v >= 3) || ssC >= 4.5,
      how: [`One of: 4 credits in one fine art${fa.txt ? " (" + fa.txt + ")" : ""}; 4 levels of one language${bestLang ? ` (${bestLang}: ${fmt(langCred[bestLang])})` : ""}; 2 levels each of two languages; or 5 social studies credits (${fmt(ssC)})`] };
  }
  {
    const e = raw("eng"), m = raw("math"), s = raw("sci"), ss = raw("ss");
    const optB = e >= 4 && has("e4") && m >= 4 && s >= 4 && has("chem|phys") && ss >= 4;
    const adv = P.filter((p) => ["AP", "IB", "DC", "GT"].includes(p.c.lv) && (p.c.parts || p.c.opts.some((o) => ["eng","math","sci","ss","wl","fa"].includes(o.b))))
      .reduce((a, p) => a + p.c.credit, 0);
    const ok = alg2 && (optB || adv >= 4);
    E.MD = { ok, partial: e + m + s + ss >= 10 || adv >= 2,
      how: [`4 credits each in English (${fmt(e)}), math (${fmt(m)}), science (${fmt(s)}), social studies (${fmt(ss)}), including English IV and Chemistry or Physics`,
        `or 4 credits of AP / IB / Dual Credit in core, language or fine arts (${fmt(adv)})`] };
  }
  if (!alg2) Object.values(E).forEach((x) => x.how.push("All endorsements on the Distinguished plan need Algebra II"));

  // ---- EOC ----
  const eocs = ["English I", "English II", "Algebra I", "Biology", "US History"].map((n) => ({ n, ok: P.some((p) => p.c.eoc === n) }));

  // ---- warnings per course + per year ----
  const yearWarn = {};
  P.forEach((p) => {
    const w = [];
    const { c, y } = p;
    if (y === 8 && !c.ms && !c.custom) w.push("Usually not offered for high school credit in middle school");
    const g = gradeOf(y);
    if (isSummer(y) && !c.custom && !SUMMER_IDS.has(c.id)) w.push("Not usually offered in summer. Check with your counselor");
    const gr = c.gmin === c.gmax ? c.gmin : c.gmin + "–" + c.gmax;
    if (y > 8 && (g < c.gmin || g > c.gmax)) w.push(c.gc ? `Open to grade${c.gmin === c.gmax ? "" : "s"} ${gr} (FISD guide)` : `Usually taken in grade${c.gmin === c.gmax ? "" : "s"} ${gr}. Check with your counselor`);
    if (c.pre.length) {
      const earlier = new Set();
      P.filter((q) => q.y < y).forEach((q) => q.c.tags.forEach((t) => earlier.add(t)));
      if (!c.pre.some((t) => earlier.has(t))) w.push(`Usually taken after ${c.pre.map((t) => TAG_LABEL[t] || t).join(" or ")}. Check with your counselor`);
    }
    if (c.cls && c.cls !== state.start + 4) w.push(`Only available to the Class of ${c.cls}`);
    if (!c.rep && P.filter((q) => q.c.id === c.id).length > 1) w.push("This course is in your plan more than once");
    c.tags.filter((t) => CORE_TAGS.has(t)).forEach((t) => {
      if (P.some((q) => q !== p && q.c.tags.includes(t))) w.push(`You have more than one ${TAG_LABEL[t]} course`);
    });
    p.warn = [...new Set(w)];
  });
  YEARS.filter((y) => y > 8).forEach((y) => {
    const cr = state.years[y].reduce((s, e) => s + (courseOf(e)?.credit || 0), 0);
    const late = state.years[y].some((e) => e.id === "latearr");
    let msg = "";
    if (y <= 10 && cr < 8) msg = `${fmt(8 - cr)} more to fill all 8 class periods`;
    else if (y >= 11 && cr < 6) msg = `FISD requires at least 6 credits a year (${fmt(6 - cr)} more)`;
    else if (y >= 11 && cr < 8 && !late) msg = `${fmt(8 - cr)} open period${8 - cr === 1 ? "" : "s"}. Add classes or Late Arrival/Early Release`;
    else if (cr > 8) msg = "More than 8 class periods. Check this with your counselor";
    yearWarn[y] = { cr, msg, bad: (y <= 10 && cr < 8) || (y >= 11 && cr < 6) || cr > 8 };
  });

  return { P, reqs, total, totalNeed, E, eocs, yearWarn, got, need, tags, bestLang };
}
const fmt = (n) => (Math.round(n * 10) / 10).toString();

// ---------- Rendering ----------
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (m) => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[m]));
let R;

function render() {
  R = evaluate();
  renderTiles();
  renderTracker();
  renderGrid();
  renderSummer();
  renderLower();
  if ($("#recsDlg").open) renderRecs();
  if (!$("#qres").hidden) renderQuick();
  save();
}

const icon = (ok, part) => `<span class="ic ${ok ? "ok" : part ? "part" : "no"}">${ok ? "✓" : part ? "…" : ""}</span>`;
const plural = (n, w) => `${fmt(n)} ${w}${n === 1 ? "" : "s"}`;
const yShort = (y) => (y === 8 ? "MS" : isSummer(y) ? "☀ after " + Math.floor(y) + "th" : y + "th");
let lastAdded = null;

// ---------- cards & rows ----------
function cardHTML(u, inSummer) {
  const { p } = u, c = p.c;
  const first = p.units[0] === u;
  const others = Object.entries(u.alloc).filter(([b]) => b !== u.row);
  const meta = [`${fmt(u.c)} cr`];
  if (c.lv) meta.push(`<span class="lv">${LV_LABEL[c.lv]}</span>`);
  if (inSummer) meta.push(`<span class="to">→ ${BUCKET_LABEL[u.row]}</span>`);
  others.forEach(([b, v]) => meta.push(`+${fmt(v)} ${BUCKET_LABEL[b]}`));
  const warn = first && p.warn.length ? `<span class="wi" title="${esc(p.warn.join("\n"))}">⚠️</span>` : "";
  return `<div class="card ${first && p.warn.length ? "haswarn" : ""} ${p.e.uid === lastAdded ? "flash" : ""}">
    <div class="nm" title="${esc(c.name)}">${esc(c.name)}</div>${warn}
    <button class="x" title="Remove" data-rm="${p.y}:${p.e.uid}">×</button>
    <div class="meta">${meta.join(" · ")}</div>
  </div>`;
}

function reqStatus(r) {
  const left = Math.max(0, r.need - r.got);
  const missing = (r.subs || []).filter((s) => !s.ok).map((s) => s.label);
  let txt;
  if (r.ok) txt = r.k === "elective" && r.got > r.need ? `+${fmt(r.got - r.need)} extra` : r.k === "wl" && R.bestLang === CS_LANG ? "via Computer Science" : "Done";
  else if (missing.length) txt = "Need " + missing.join(", ");
  else txt = `${fmt(left)} more credit${left === 1 ? "" : "s"}`;
  return { left, missing, txt };
}

function renderTracker() {
  const met = R.reqs.filter((r) => r.ok).length;
  $("#tracker").innerHTML = `
    <div class="trk-h"><b>Graduation requirements</b><span>${met} of ${R.reqs.length} done · click one to highlight its courses or add one</span></div>
    <div class="trk-list">${R.reqs.map((r) => {
      const st = reqStatus(r);
      const sum = R.P.filter((p) => isSummer(p.y)).flatMap((p) => p.units).filter((u) => u.row === r.k).reduce((s, u) => s + u.c, 0);
      return `<button class="trk ${r.ok ? "ok" : r.got > 0 ? "part" : ""}" data-jump="${r.k}"
          title="${esc(r.label)}: ${fmt(r.got)} of ${fmt(r.need)} credits. ${esc(st.txt)}${sum ? ` (incl. ${fmt(sum)} from summer)` : ""}${r.k === "wl" && R.bestLang === CS_LANG ? ". " + esc(r.hint) : ""}">
        <span class="t1"><span class="nm">${r.label}</span><span class="num">${r.ok ? "✓" : `${fmt(r.got)}/${fmt(r.need)}`}</span></span>
        <span class="bar"><i class="${r.ok ? "done" : ""}" style="width:${Math.min(1, r.got / r.need) * 100}%"></i></span>
        <span class="t2">${esc(st.txt)}${sum ? " ☀️" : ""}</span>
      </button>`;
    }).join("")}</div>`;
}

const ROW_ORDER = ["eng","math","sci","ss","wl","fa","pe","tech","speech","health","elective"];
function renderGrid() {
  const units = R.P.flatMap((p) => p.units);
  $("#plan").innerHTML = YEARS.map((y) => {
    const here = units.filter((u) => u.p.y === y).sort((a, b) => ROW_ORDER.indexOf(a.row) - ROW_ORDER.indexOf(b.row));
    let sub, load = "";
    if (y === 8) sub = "High school credit (optional)";
    else {
      const sy = state.start + (y - 9), yw = R.yearWarn[y];
      sub = `${sy}–${String(sy + 1).slice(2)}`;
      load = `<div class="load ${yw.msg ? "warn" : ""}" title="${esc(yw.msg || "Full schedule")}">${y <= 10 ? `${fmt(yw.cr)} of 8 periods` : plural(yw.cr, "credit")}${yw.msg ? "" : " ✓"}</div>`;
    }
    return `<div class="ycard ${y === 8 ? "ms" : ""}">
      <div class="yhead"><b>${GRADE_NAME[y]}</b><small>${sub}</small>${load}</div>
      <div class="ylist">${here.length ? here.map((u) => `<div class="row-${u.row}" data-row="${u.row}">${cardHTML(u, true)}</div>`).join("")
        : `<div class="empty">${y === 8 ? "e.g. Algebra I, Spanish I, Health" : "Nothing planned yet"}</div>`}</div>
      <button class="add" data-add="${y}:">+ Add course</button>
    </div>`;
  }).join("");
}

function renderSummer() {
  const units = R.P.filter((p) => isSummer(p.y)).flatMap((p) => p.units);
  const shown = SUMMERS; // after 8th, 9th, 10th and 11th grade
  const total = R.P.filter((p) => isSummer(p.y)).reduce((s, p) => s + p.c.credit, 0);
  $("#summer").innerHTML = `
    <div class="shead"><h2>☀️ Summer courses</h2>
      <span>Optional: get ahead through FISD Summer School or Frisco Flex. Needs counselor pre-approval, and prerequisites must be done by July 15.${total ? ` <b>${plural(total, "credit")} planned.</b>` : ""}</span>
</div>
    <div class="sgrid">${shown.map((y) => {
      const here = units.filter((u) => u.p.y === y);
      const yr = state.start + (y - 8.5);
      return `<div class="smini row-summer">
        <h3>After ${Math.floor(y)}th grade <small>Summer ${yr}</small></h3>
        ${here.length ? here.map((u) => `<div class="row-${u.row}">${cardHTML(u, true)}</div>`).join("") : `<div class="empty">Nothing planned</div>`}
        <button class="add" data-add="${y}:">+ Add summer course</button>
      </div>`;
    }).join("")}</div>`;
}

function ringSVG(pct, done) {
  const r = 22, C = 2 * Math.PI * r, off = C * (1 - Math.min(pct, 1));
  return `<svg class="ring" viewBox="0 0 54 54"><circle cx="27" cy="27" r="${r}" fill="none" stroke="#eef0f3" stroke-width="6"/>
    <circle cx="27" cy="27" r="${r}" fill="none" stroke="${done ? "#22a356" : "#1f4e9c"}" stroke-width="6" stroke-linecap="round"
      stroke-dasharray="${C}" stroke-dashoffset="${off}" transform="rotate(-90 27 27)"/>
    <text x="27" y="31" text-anchor="middle" font-size="12" font-weight="700" fill="#1d2433">${Math.round(Math.min(pct, 1) * 100)}%</text></svg>`;
}

// GT courses that include AP courses inside them
const GT_AP = { gtamst:["AP English Language","AP US History"] }; // GT Humanities II is itself AP World History
function apList() {
  const list = [];
  R.P.forEach((p) => {
    if (p.c.lv === "AP") list.push({ y: p.y, n: p.c.name, cr: p.c.credit });
    (GT_AP[p.c.id] || []).forEach((n) => list.push({ y: p.y, n: n + " (in " + p.c.name.split(" (")[0] + ")", cr: 1 }));
  });
  return list.sort((a, b) => a.y - b.y);
}

function renderTiles() {
  const met = R.reqs.filter((r) => r.ok).length;
  const myE = R.E[state.endorse];
  const gradDone = met === R.reqs.length && R.total >= R.totalNeed;
  const eocN = R.eocs.filter((e) => e.ok).length;
  const allDone = gradDone && eocN === 5 && (state.program === "FHSP" || myE.ok);
  const ap = apList(), apCr = ap.reduce((s, x) => s + x.cr, 0);
  $("#tiles").innerHTML = `
    <div class="tile">${ringSVG(R.total / R.totalNeed, allDone)}
      <div><div class="val">${fmt(R.total)} of ${R.totalNeed} credits</div>
      <div class="sub">${allDone ? "🎉 Meets every graduation requirement!" : `${plural(Math.max(0, R.totalNeed - R.total), "credit")} to go`}</div></div></div>
    <div class="tile"><div style="min-width:0"><div class="lbl">Endorsement goal</div>
      <div class="val">${icon(myE.ok, myE.partial)} ${ENDORSE_LABEL[state.endorse]}</div>
      <div class="sub" title="${esc(myE.how.join("\n"))}">${myE.ok ? (gradDone ? "Earned with this plan" : "Courses done ✓") : "In progress ⓘ"}</div></div></div>
    <div class="tile ap"><div class="big">${ap.length}</div><div style="min-width:0"><div class="lbl">AP courses</div>
      <div class="sub">${ap.length ? plural(apCr, "credit") : "None yet"}</div>
      ${ap.length ? `<details><summary>See list</summary><ul>${ap.map((x) => `<li>${esc(x.n)} <small>(${yShort(x.y)})</small></li>`).join("")}</ul></details>` : ""}</div></div>
    <div class="tile"><div class="big">${eocN}<span style="font-size:14px;color:var(--muted)">/5</span></div>
      <div><div class="lbl">EOC exams planned</div>
      <div class="dots">${R.eocs.map((e) => `<i class="${e.ok ? "ok" : ""}" title="${e.n}${e.ok ? " ✓" : ": not planned yet"}"></i>`).join("")}</div></div></div>`;
}

function renderLower() {
  const warns = R.P.flatMap((p) => p.warn.map((w) => ({ p, w })));
  $("#lower").innerHTML = `
  <div class="panel noprint">
    <h3>${warns.length ? `⚠️ Things to check (${warns.length})` : "✓ No problems found"}</h3>
    ${warns.length ? `<ul class="warnlist">${warns.map(({ p, w }) => `<li><b>${esc(p.c.name)}</b> (${yShort(p.y)}): ${esc(w)}</li>`).join("")}</ul>`
      : `<div class="hint">Prerequisites, grade levels and class loads all look good.</div>`}
    <div class="hint" style="margin-top:8px">Seniors must also complete the FAFSA/TASFA (or opt-out form) to graduate.</div>
  </div>`;
}

// ---------- adding & toast ----------
function addEntry(y, entry, quiet) {
  entry.uid = uid();
  state.years[y].push(entry);
  lastAdded = entry.uid;
  render();
  if (quiet) return;
  const p = R.P.find((q) => q.e.uid === entry.uid);
  const rows = [...new Set(p.units.map((u) => R.reqs.find((r) => r.k === u.row).label))].join(" + ");
  toast(`Added <b>${esc(p.c.name)}</b> to ${GRADE_NAME[y]} → ${esc(rows)}`, () => {
    state.years[y] = state.years[y].filter((x) => x.uid !== entry.uid); render();
  });
}
let toastT;
function toast(html, undo) {
  const t = $("#toast");
  t.innerHTML = html + (undo ? `<button id="undoBtn">Undo</button>` : "");
  t.hidden = false;
  if (undo) $("#undoBtn").onclick = () => { undo(); t.hidden = true; };
  clearTimeout(toastT); toastT = setTimeout(() => (t.hidden = true), 4500);
}
function addCourse(id, y) {
  if (!BY_ID[id]) return;
  if (!BY_ID[id].rep && R.P.some((p) => p.c.id === id)) return;
  state.years[y].push({ uid: uid(), id });
}
const forMyClass = (c) => !c.cls || c.cls === state.start + 4;
const eligible = (c, y) => forMyClass(c) && (y === 8 ? c.ms : isSummer(y) ? SUMMER_IDS.has(c.id) && gradeOf(y) >= c.gmin && gradeOf(y) <= c.gmax : y >= c.gmin && y <= c.gmax);

// ---------- quick search ----------
let qActive = 0, qList = [];
function qSearch(q) {
  const toks = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!toks.length) return [];
  const ql = q.toLowerCase().trim();
  return CAT.filter(forMyClass).map((c) => {
    const nm = c.name.toLowerCase();
    const counts = (c.parts ? c.parts.map((x) => x.o) : c.opts.map((o) => o.b)).map((b) => BUCKET_LABEL[b]).join(" ");
    const hay = `${nm} ${c.dept} ${c.lv ? LV_LABEL[c.lv] : ""} ${counts} ${c.paths.join(" ")} ${SEARCH_WORDS[c.id] || ""}`.toLowerCase();
    if (!toks.every((t) => hay.includes(t))) return null;
    const words = nm.split(/[^a-z0-9]+/);
    const score = nm.startsWith(ql) ? 0 : nm.includes(ql) ? 1 : toks.every((t) => words.some((w) => w.startsWith(t))) ? 2 : toks.every((t) => nm.includes(t)) ? 3 : 4;
    return { c, score };
  }).filter(Boolean).sort((a, b) => a.score - b.score || a.c.name.length - b.c.name.length).slice(0, 12).map((x) => x.c);
}
function hl(name, q) {
  const toks = q.toLowerCase().split(/\s+/).filter(Boolean);
  let out = esc(name);
  toks.forEach((t) => { const re = new RegExp("(" + t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "i"); out = out.replace(re, "<mark>$1</mark>"); });
  return out;
}
function renderQuick() {
  const q = $("#qs").value;
  const box = $("#qres");
  if (!q.trim()) { box.hidden = true; return; }
  qList = qSearch(q);
  qActive = Math.min(qActive, Math.max(0, qList.length - 1));
  const def = +$("#qYear").value;
  const where = new Map(R.P.map((p) => [p.c.id, p.y]));
  box.hidden = false;
  box.innerHTML = qList.length ? qList.map((c, i) => {
    const counts = c.parts ? c.parts.map((x) => x.o) : c.opts.map((o) => o.b);
    const inY = !c.rep && where.has(c.id) ? where.get(c.id) : null;
    const sumY = isSummer(def) && eligible(c, def) ? def : SUMMERS.find((s) => eligible(c, s));
    return `<div class="qr ${i === qActive ? "act" : ""}" data-i="${i}">
      <div class="l" data-qadd="${c.id}:${def}">
        <div class="nm">${hl(c.name, q)}</div>
        <div class="meta">${c.lv ? `<span class="chip lv">${LV_LABEL[c.lv]}</span>` : ""}
          ${counts.length ? counts.map((b) => `<span class="chip cnt">${BUCKET_LABEL[b]}</span>`).join("") : `<span class="chip el">Elective</span>`}
          <span>${plural(c.credit, "credit")} · Grades ${c.gmin === c.gmax ? c.gmin : c.gmin + "–" + c.gmax}</span>
          ${c.pre.length ? `<span>· Usually after ${esc(c.pre.map((t) => TAG_LABEL[t] || t).join(" or "))}</span>` : ""}</div>
      </div>
      ${inY !== null ? `<span class="in">✓ In ${yShort(inY)}</span>` : `<div class="yrs">
        ${YEARS.filter((y) => eligible(c, y)).map((y) => `<button class="${y === def ? "def" : ""}" data-qadd="${c.id}:${y}" title="Add to ${GRADE_NAME[y]}">${y === 8 ? "MS" : y + "th"}</button>`).join("")}
        ${sumY ? `<button class="sun ${sumY === def ? "def" : ""}" data-qadd="${c.id}:${sumY}" title="Add to ${GRADE_NAME[sumY]}">☀</button>` : ""}
      </div>`}
    </div>`;
  }).join("") + `<div class="qfoot">↑ ↓ to choose · Enter adds to <b>${GRADE_NAME[def]}</b> · or click a grade button</div>`
    : `<div class="qempty">No courses match “${esc(q)}”. Try a shorter word, or use “+ Add” in the grid to add a custom course.</div>`;
}

// ---------- interest recommendations (dialog) ----------
function interestIds() {
  const out = new Map(); // course id -> interest label
  INTERESTS.filter((i) => state.interests.includes(i.key)).forEach((i) => {
    i.paths.forEach((p) => p.steps.forEach((st) => st.ids.forEach((id) => out.has(id) || out.set(id, i.label))));
    i.extras.forEach((x) => out.has(x.id) || out.set(x.id, i.label));
  });
  return out;
}
function renderRecs() {
  const where = new Map(R.P.map((p) => [p.c.id, p.y]));
  const chosen = INTERESTS.filter((i) => state.interests.includes(i.key));
  const pill = (id, g, why) => {
    const c = BY_ID[id]; if (!c) return "";
    const y = where.get(id);
    return y !== undefined
      ? `<span class="rc in" title="${esc(c.name)}">✓ ${esc(c.name)} <small>(${yShort(y)})</small></span>`
      : `<button class="rc" data-radd="${id}:${g}" title="${esc(why || c.name)}">+ ${esc(c.name)} <small>→ ${g}th</small></button>`;
  };
  const goals = [...new Set(chosen.map((i) => i.endorse))];
  $("#recs").innerHTML = `
    <div class="hint" style="margin:0 0 8px">What are you interested in? Pick one or more.</div>
    <div class="ints">${INTERESTS.map((i) => `<button class="int ${state.interests.includes(i.key) ? "on" : ""}" data-int="${i.key}">${i.icon} ${esc(i.label)}</button>`).join("")}</div>
    ${goals.length && !goals.includes(state.endorse) ? `<div class="goalnudge">These interests lead to the <b>${goals.map((g) => ENDORSE_LABEL[g]).join(" or ")}</b> endorsement.
      ${goals.map((g) => `<button class="sm" data-goal="${g}">Make ${ENDORSE_LABEL[g]} my goal</button>`).join(" ")}</div>` : ""}
    <div class="rgrid">${chosen.map((i) => `
      <div class="rcard">
        <div class="rt">${i.icon} <b>${esc(i.label)}</b> <span class="chip cnt">${ENDORSE_LABEL[i.endorse]}</span></div>
        <div class="hint">${esc(i.blurb)}</div>
        ${i.paths.map((p, pi) => {
          const done = p.steps.filter((st) => st.ids.some((id) => where.has(id))).length;
          return `<div class="rpath">
            <div class="rpt"><span>${esc(p.name)} <small>${done}/${p.steps.length} planned</small></span>
              ${done < p.steps.length ? `<button class="primary sm" data-rpath="${i.key}:${pi}">Add pathway</button>` : `<span class="chip need">✓ in plan</span>`}</div>
            ${p.steps.map((st) => {
              const has = st.ids.find((id) => where.has(id));
              return `<div class="rstep"><span class="g">${st.g}th</span><div>${has ? pill(has, st.g) :
                st.ids.map((id) => pill(id, st.g)).join(st.ids.length > 1 ? '<span class="or">or</span>' : "")}</div></div>`;
            }).join("")}
          </div>`;
        }).join("")}
        <div class="rx"><b>Also great for you:</b><div>${i.extras.map((x) => pill(x.id, x.g, x.why)).join("")}</div></div>
      </div>`).join("")}</div>`;
}

// ---------- Picker ----------
let pickYear = 9;
let FOR_YOU = new Map();
function openPicker(y, bucket = "") {
  const summer = isSummer(y);
  $("#pickSummerRow").hidden = !summer;
  $("#pickGradeTxt").textContent = summer ? "Only courses usually offered in summer" : "Only courses open to this grade";
  pickYear = y;
  const sec = R.reqs.find((r) => r.k === bucket);
  $("#pickTitle").textContent = `Add a ${sec ? sec.label + " " : ""}course · ${GRADE_NAME[y]}`;
  $("#pickSearch").value = "";
  $("#pickDept").value = "";
  $("#pickCounts").value = bucket;
  $("#cCounts").value = bucket === "elective" ? "" : bucket;
  renderPicker();
  $("#picker").showModal();
  $("#pickSearch").focus();
}
function fillsNeed(c) {
  const short = (b) => R.got[b] < R.need[b];
  if (c.parts) return c.parts.some((x) => short(x.o)) ? c.parts.map((x) => x.o).filter(short) : [];
  const out = c.opts.map((o) => o.b).filter((b) => short(b) && (b !== "wl" || !R.bestLang || c.lang === R.bestLang));
  if (c.tags.some((t) => CORE_TAGS.has(t) && !R.tags.has(t))) out.push("required course");
  return [...new Set(out)];
}
function renderPicker() {
  const q = $("#pickSearch").value.trim().toLowerCase();
  const dept = $("#pickDept").value, lv = $("#pickLv").value, cnt = $("#pickCounts").value;
  const onlyNeed = $("#pickNeeded").checked, onlyGrade = $("#pickGrade").checked;
  const inPlan = new Set(R.P.map((p) => p.c.id));
  const toks = q.split(/\s+/).filter(Boolean);
  const list = CAT.filter((c) => {
    if (!forMyClass(c)) return false;
    if (dept && c.dept !== dept) return false;
    const cc = c.parts ? c.parts.map((x) => x.o) : c.opts.map((o) => o.b);
    if (cnt === "elective" ? cc.length : cnt && !cc.includes(cnt)) return false;
    if (lv === "REG" ? c.lv : lv === "ADV" ? !["ADV", "GT"].includes(c.lv) : lv && c.lv !== lv) return false;
    const hay = (c.name + " " + c.dept + " " + (c.lv ? LV_LABEL[c.lv] : "") + " " + c.paths.join(" ") + " " + (SEARCH_WORDS[c.id] || "")).toLowerCase();
    if (toks.length && !toks.every((t) => hay.includes(t))) return false;
    if (onlyGrade && !eligible(c, pickYear)) return false;
    if (onlyNeed && !fillsNeed(c).length) return false;
    return true;
  });
  const groups = {};
  FOR_YOU = interestIds();
  const mine = list.filter((c) => FOR_YOU.has(c.id));
  if (mine.length) groups["⭐ Recommended for your interests"] = mine;
  list.forEach((c) => (groups[c.dept] ||= []).push(c));
  $("#pickList").innerHTML = Object.keys(groups).length ? Object.entries(groups).map(([d, cs]) => `<h4>${esc(d)}</h4>` + cs.map((c) => {
    const dis = inPlan.has(c.id) && !c.rep;
    const fills = fillsNeed(c);
    const counts = c.parts ? c.parts.map((x) => x.o) : c.opts.map((o) => o.b);
    return `<div class="opt ${dis ? "dis" : ""}" data-id="${c.id}">
      <div class="l"><div class="nm">${esc(c.name)}</div>
        <div class="meta">${c.lv ? `<span class="chip lv">${LV_LABEL[c.lv]}</span>` : ""}
          ${counts.length ? counts.map((b) => `<span class="chip cnt">${BUCKET_LABEL[b]}</span>`).join("") : `<span class="chip el">Elective</span>`}
          ${fills.length ? `<span class="chip need">✓ fills a need</span>` : ""}
          ${SUMMER_IDS.has(c.id) ? `<span class="chip sun">☀️ summer</span>` : ""}
          ${FOR_YOU.has(c.id) ? `<span class="chip star">⭐ ${esc(FOR_YOU.get(c.id))}</span>` : ""}</div>
        ${c.note ? `<div class="note">${esc(c.note)}</div>` : ""}
        ${c.pre.length ? `<div class="note">Usually taken after: ${esc(c.pre.map((t) => TAG_LABEL[t] || t).join(" or "))}</div>` : ""}
      </div>
      <div class="r">${plural(c.credit, "credit")}<br>Gr ${c.gmin === c.gmax ? c.gmin : c.gmin + "–" + c.gmax}${dis ? "<br><b>In plan</b>" : ""}</div>
    </div>`;
  }).join("")).join("") : `<p style="padding:20px;color:var(--muted)">No courses match. Try clearing a filter, or add your own below.</p>`;
}

// ---------- welcome (onboarding) page ----------
// Shown on a fresh plan: name, graduation year and interests. It fills the same state the header
// and the Course ideas dialog use, then opens Course ideas for the chosen interests.
const START_YEARS = Array.from({ length: 8 }, (_, i) => nowYear - 3 + i); // same range as the "Class of" menu
let wPicked = new Set(); // interest keys; "unsure" = Not sure yet

function renderWelcomeInts() {
  const opt = (key, icon, label, blurb) =>
    `<button type="button" class="wint ${key === "unsure" ? "unsure" : ""} ${wPicked.has(key) ? "on" : ""}" data-wint="${key}" aria-pressed="${wPicked.has(key)}">
      <b>${icon} ${esc(label)}</b>${blurb ? `<span>${esc(blurb)}</span>` : ""}</button>`;
  $("#wInts").innerHTML = INTERESTS.map((i) => opt(i.key, i.icon, i.label, i.blurb)).join("") + opt("unsure", "🤔", "Not sure yet", "");
}
function showWelcome() {
  $("#wName").value = state.name || HOSTED?.name || "";
  $("#wGrad").value = state.start + 4;
  $("#wGrad").onchange();
  wPicked = new Set(state.interests);
  $("#wNameErr").hidden = $("#wIntErr").hidden = $("#wImpErr").hidden = true;
  impReset();
  renderWelcomeInts();
  $("#welcome").hidden = false;
  $("#welcome").scrollTop = 0;
  $("#wName").focus();
}
function setupWelcome() {
  $("#wGrad").innerHTML = START_YEARS.map((y) => `<option value="${y + 4}">${y + 4}</option>`).join("");
  $("#wGrad").onchange = () => { $("#wGradHint").textContent = `9th grade starts in fall ${$("#wGrad").value - 4}.`; };
  $("#wInts").onclick = (e) => {
    const k = e.target.closest("[data-wint]")?.dataset.wint; if (!k) return;
    if (k === "unsure") wPicked = wPicked.has("unsure") ? new Set() : new Set(["unsure"]);
    else { wPicked.delete("unsure"); wPicked.has(k) ? wPicked.delete(k) : wPicked.add(k); }
    $("#wIntErr").hidden = true;
    renderWelcomeInts();
  };
  $("#wName").oninput = () => ($("#wNameErr").hidden = true);
  $("#wForm").onsubmit = (e) => {
    e.preventDefault();
    const name = $("#wName").value.trim();
    $("#wNameErr").hidden = !!name;
    $("#wIntErr").hidden = wPicked.size > 0;
    if (!name) return $("#wName").focus();
    if (!wPicked.size) return $("#wInts").querySelector("button").focus();
    const ints = INTERESTS.filter((i) => wPicked.has(i.key));
    Object.assign(state, { name, start: +$("#wGrad").value - 4, interests: ints.map((i) => i.key) });
    const added = impApply(); // courses from the school's website, if any; a message when a grade is missing
    if (typeof added === "string") { $("#wImpErr").textContent = added; $("#wImpErr").hidden = false; return $("#impReview select.need")?.focus(); }
    state.onboarded = true;
    if (ints.length) state.endorse = ints[0].endorse; // goal follows the first interest; changeable in the header
    $("#welcome").hidden = true;
    syncHeader(); render();
    if (ints.length) { renderRecs(); $("#recsDlg").showModal(); }
    const took = added ? ` Added ${added} course${added > 1 ? "s" : ""} you've taken.` : "";
    if (!ints.length || added) toast(`Welcome, ${esc(name)}!${took}${ints.length ? "" : " Click ⭐ Course ideas anytime to explore by interest."}`);
  };
  $("#impReview").addEventListener("change", () => ($("#wImpErr").hidden = true));
  setupImport();
}

// ---------- Events ----------
function init() {
  const sy = $("#startYear");
  for (let y = nowYear - 3; y <= nowYear + 4; y++) sy.insertAdjacentHTML("beforeend", `<option value="${y}">${y + 4} (9th grade starts fall ${y})</option>`);
  $("#pickDept").innerHTML = `<option value="">All departments</option>` + DEPTS.map((d) => `<option>${esc(d)}</option>`).join("");
  $("#qYear").innerHTML = ALL_Y.map((y) => `<option value="${y}">${GRADE_NAME[y]}</option>`).join("");
  syncHeader();

  $("#stuName").oninput = (e) => { state.name = e.target.value; save(); };
  sy.onchange = (e) => { state.start = +e.target.value; render(); };
  $("#program").onchange = (e) => { state.program = e.target.value; render(); };
  $("#endorse").onchange = (e) => { state.endorse = e.target.value; render(); };

  $("#tracker").onclick = (e) => {
    const t = e.target.closest("[data-jump]"); if (!t) return;
    const k = t.dataset.jump;
    const els = document.querySelectorAll(`[data-row="${k}"] .card`);
    if (!els.length) {
      // nothing counts toward it yet: open the course list filtered to that requirement for the first year with room
      const y = YEARS.slice(1).find((y) => R.yearWarn[y].cr < 8) || 9;
      return openPicker(y, k);
    }
    els[0].scrollIntoView({ behavior: "smooth", block: "center" });
    els.forEach((el) => { el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash"); });
  };
  // grid + summer: add / remove
  $("main").addEventListener("click", (e) => {
    const a = e.target.closest("[data-add]"), r = e.target.closest("[data-rm]");
    if (a) { const [y, b] = a.dataset.add.split(":"); openPicker(+y, b); }
    if (r) { const [y, u] = r.dataset.rm.split(":"); state.years[y] = state.years[y].filter((x) => x.uid !== u); render(); }
  });

  // quick search
  const qs = $("#qs");
  qs.oninput = () => { qActive = 0; renderQuick(); };
  qs.onfocus = () => renderQuick();
  $("#qYear").onchange = (e) => { state.qYear = +e.target.value; save(); renderQuick(); qs.focus(); };
  qs.onkeydown = (e) => {
    if (e.key === "ArrowDown") { qActive = Math.min(qActive + 1, qList.length - 1); renderQuick(); e.preventDefault(); }
    else if (e.key === "ArrowUp") { qActive = Math.max(qActive - 1, 0); renderQuick(); e.preventDefault(); }
    else if (e.key === "Escape") { $("#qres").hidden = true; }
    else if (e.key === "Enter" && qList[qActive]) {
      const c = qList[qActive];
      if (!c.rep && R.P.some((p) => p.c.id === c.id)) return toast(`${esc(c.name)} is already in your plan`);
      quickAdd(c.id, +$("#qYear").value);
    }
  };
  $("#qres").onmousedown = (e) => e.preventDefault(); // keep focus in the search box
  $("#qres").onclick = (e) => { const t = e.target.closest("[data-qadd]"); if (!t) return; const [id, y] = t.dataset.qadd.split(":"); quickAdd(id, +y); };
  document.addEventListener("click", (e) => { if (!e.target.closest("#quick")) $("#qres").hidden = true; });
  function quickAdd(id, y) {
    const c = BY_ID[id];
    if (!c.rep && R.P.some((p) => p.c.id === id)) return;
    qs.value = ""; $("#qres").hidden = true;
    addEntry(y, { id });
    qs.focus();
  }

  // recommendations dialog
  $("#btnRecs").onclick = () => { renderRecs(); $("#recsDlg").showModal(); };
  $("#recsClose").onclick = () => $("#recsDlg").close();
  $("#recsDlg").onclick = (e) => { if (e.target.id === "recsDlg") $("#recsDlg").close(); };
  $("#recs").onclick = (e) => {
    const t = e.target.closest("button"); if (!t) return;
    if (t.dataset.int) { const k = t.dataset.int; state.interests = state.interests.includes(k) ? state.interests.filter((x) => x !== k) : [...state.interests, k]; }
    if (t.dataset.goal) { state.endorse = t.dataset.goal; syncHeader(); }
    if (t.dataset.radd) { const [id, g] = t.dataset.radd.split(":"); addCourse(id, +g); }
    if (t.dataset.rpath) {
      const [k, pi] = t.dataset.rpath.split(":");
      INTERESTS.find((i) => i.key === k).paths[+pi].steps.forEach((st) => {
        if (st.ids.some((id) => R.P.some((p) => p.c.id === id) || state.years[st.g].some((e) => e.id === id))) return;
        addCourse(st.ids[0], st.g); R = evaluate();
      });
    }
    render();
  };

  // picker
  $("#pickList").onclick = (e) => {
    const o = e.target.closest(".opt");
    if (!o || o.classList.contains("dis")) return;
    addEntry(pickYear, { id: o.dataset.id }); renderPicker();
  };
  ["#pickSearch", "#pickDept", "#pickCounts", "#pickLv", "#pickNeeded", "#pickGrade"].forEach((s) => ($(s).oninput = renderPicker));
  $("#pickClose").onclick = () => $("#picker").close();
  $("#picker").onclick = (e) => { if (e.target.id === "picker") $("#picker").close(); };
  $("#cAdd").onclick = () => {
    const name = $("#cName").value.trim();
    if (!name) return $("#cName").focus();
    addEntry(pickYear, { custom: { name, credit: +$("#cCredit").value, counts: $("#cCounts").value } });
    $("#cName").value = ""; renderPicker();
  };

  // ⋯ menu
  $("#moreMenu").addEventListener("click", (e) => { if (e.target.closest(".pop button")) $("#moreMenu").open = false; });
  document.addEventListener("click", (e) => { if (!e.target.closest("#moreMenu")) $("#moreMenu").open = false; });
  $("#btnPrint").onclick = () => window.print();
  if (HOSTED) {
    $("#acctEmail").textContent = HOSTED.email;
    $("#acct").hidden = false;
    $("#btnSignOut").onclick = async () => {
      if (saveTimer) await saveNow();
      await fetch("/api/auth/logout", { method: "POST", headers: { "x-planner": "1" } }).catch(() => {});
      location.assign("/");
    };
  }
  $("#btnReset").onclick = () => { if (confirm("Clear the whole plan and start over?")) { state = fresh(); syncHeader(); render(); showWelcome(); } };
  $("#btnExport").onclick = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${(state.name || "my").replace(/\W+/g, "-")}-4-year-plan.json`;
    a.click();
  };
  $("#btnImport").onclick = () => $("#fileIn").click();
  $("#fileIn").onchange = async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const s = JSON.parse(await f.text());
      if (!s.years) throw 0;
      state = upgrade(Object.assign(fresh(), s, { onboarded: s.onboarded ?? undefined })); syncHeader(); render();
    } catch { alert("That file doesn't look like a saved plan."); }
    e.target.value = "";
  };
  setupWelcome();
  render();
  if (!state.onboarded) showWelcome();
}
function syncHeader() {
  $("#stuName").value = state.name || "";
  $("#startYear").value = state.start;
  $("#program").value = state.program;
  $("#endorse").value = state.endorse;
  $("#qYear").value = state.qYear || 9;
}
init();
