// ---------- Course data ----------
const BUCKET_LABEL = { eng:"English", math:"Math", sci:"Science", ss:"Social Studies", wl:"World Language", fa:"Fine Arts",
  pe:"PE", tech:"Technology", speech:"Speech", health:"Health", elective:"Elective" };
const ENDORSE_LABEL = { MD:"Multidisciplinary", STEM:"STEM", BI:"Business & Industry", PS:"Public Service", AH:"Arts & Humanities" };
const LV_LABEL = { AP:"AP", IB:"IB", DC:"Dual Credit", ADV:"Advanced", GT:"GT" };
Object.assign(BUCKET_LABEL, DISTRICT.bucketLabels); Object.assign(LV_LABEL, DISTRICT.levels); // SRVUSD: Career Tech, Honors

const arr = (x) => (x == null ? [] : Array.isArray(x) ? x : [x]);
function norm(row) {
  const [id, name, credit, dept, grades, counts, ex = {}] = row;
  const [gmin, gmax = gmin] = grades.split("-").map(Number);
  const opts = counts ? counts.split("|").map((s) => { const [b, m] = s.split(":"); return { b, max: m ? +m : Infinity }; }) : [];
  return { id, name, credit, dept, gmin, gmax, opts, tags: arr(ex.t), pre: arr(ex.pre), lv: ex.lv, eoc: ex.eoc,
    paths: arr(ex.p), L3: !!ex.L3, lang: ex.lang, rep: !!ex.rep, ms: !!ex.ms, parts: ex.parts, note: ex.note, cls: ex.cls, gc: !!ex.gc,
    sch: ex.sch, ag: ex.ag };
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
Object.assign(TAG_LABEL, DISTRICT.labels); // the district guide's own names (GCISD: "English 1", "Algebra 2")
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
let uidN = Date.now();
const uid = () => (uidN++).toString(36);
let state = (HOSTED ? upgrade(HOSTED.plan) : load()) || fresh();
// district.js loaded the catalog of the plan's district (or of the one just picked on the welcome page)
if (state.isd !== ISD) state.isd = ISD;
try { sessionStorage.removeItem("cl-isd"); } catch {}
function fresh() {
  return { name:"", interests: [], start: new Date().getMonth() >= 6 ? nowYear + 1 : nowYear, isd: ISD, program:"DLA", endorse:"MD",
    onboarded: false, focus: "all", pid: uid(), years: Object.fromEntries(ALL_Y.map((y) => [y, []])) };
}
function load() { try { return upgrade(JSON.parse(localStorage.getItem(KEY))); } catch { return null; } }
function upgrade(s) {
  if (s && s.years) {
    ALL_Y.forEach((y) => (s.years[y] ||= [])); s.interests ||= [];
    // plans from before the welcome page: skip it if they already have a name or courses
    delete s.hideCoach; // replaced by the Guide button (state.guideOpen)
    if (s.focus !== "all" && !ALL_Y.includes(s.focus)) s.focus = "all"; // "all" = the whole High School Plan, or one year / summer
    if (typeof s.onboarded !== "boolean") s.onboarded = !!s.name || ALL_Y.some((y) => s.years[y].length);
    s.pid ||= uid();
    if (Array.isArray(s.others)) s.others = s.others.filter((o) => o && o.years).map(upgrade); else delete s.others;
  }
  return s;
}
// ---------- Whose plan: the student's own, or a parent's plans for one or more children ----------
// The saved document is the plan on screen, plus who it's for (state.who: "self" | "child") and, for a parent,
// the other children's plans (state.others, each a whole plan with its own pid). One Supabase row holds it all.
const planOnly = ({ who, others, ...p }) => p;
const pidNum = (p) => parseInt(p.pid, 36) || 0;
const isParent = () => state.who === "child";
/** every child's plan (the one on screen included), in the order they were added */
const kidPlans = () => [planOnly(state), ...(state.others || [])].sort((a, b) => pidNum(a) - pidNum(b));
const kidName = (p) => p.name || "New child";
function switchTo(pid) {
  if (pid === state.pid) return;
  const t = (state.others || []).find((p) => p.pid === pid); if (!t) return;
  const rest = state.others.filter((p) => p !== t).concat(planOnly(state)), from = state.pid;
  state = Object.assign(upgrade(t), { who: state.who, others: rest });
  if ((state.isd || DEFAULT_ISD) !== ISD) return reloadFor(state.isd);
  chatMsgs = [];
  syncHeader(); render();
  window.scrollTo({ top: 0 });
  if (!state.onboarded) showWelcome("child", { pid: from, drop: false });
  else toast(`Showing <b>${esc(kidName(state))}</b>'s plan`);
}
/** Load another district's catalog: save the plan, then reload the page (district.js reads sessionStorage "cl-isd"). */
function reloadFor(isd, draft) {
  try { sessionStorage.setItem("cl-isd", isd); if (draft) sessionStorage.setItem("cl-welcome", JSON.stringify(draft)); } catch {}
  const done = () => location.reload();
  if (!HOSTED) { localStorage.setItem(KEY, JSON.stringify(state)); return done(); }
  saveNow().finally(done);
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
// Credits needed in each area: the district's requirement rows (public/districts/index.js), for the endorsement plan
// (DLA, the default) or Foundation. Areas the district doesn't require are 0.
function needs(program = state.program) {
  const i = program === "DLA" ? 0 : 1, out = Object.fromEntries(Object.keys(BUCKET_LABEL).map((k) => [k, 0]));
  DISTRICT.reqs.forEach((r) => (r.of ? r.of.forEach((b) => (out[b] = r.per)) : (out[r.k] = r.need[i])));
  return out;
}
// A row met in some of several areas (SRVUSD: 1 year in two of World Language, Arts and CTE): its areas, and the row
// an area belongs to. Courses count toward the areas, each up to "per", and the row up to its need.
const GROUP_OF = {};
DISTRICT.reqs.forEach((r) => r.of && r.of.forEach((b) => (GROUP_OF[b] = r)));
const rowAreas = (k) => DISTRICT.reqs.find((r) => r.k === k)?.of || [k];
const needTotal = (program = state.program) => DISTRICT.reqs.reduce((a, r) => a + r.need[program === "DLA" ? 0 : 1], 0);
const groupNeed = (r) => r.need[state.program === "DLA" ? 0 : 1];
// District credits: SRVUSD shows a year-long course as 10 credits (CourseLocker counts it as 1)
const UNIT = DISTRICT.unit || 1;
const crd = (n) => fmt(n * UNIT);
const crPlural = (n, w = "credit") => plural(n * UNIT, w);
// The school day: periods a year (max), a usual full day, the least allowed and how far Next step fills a year
const DAY = Object.assign({ max: 8, full: 8, min: [8, null] }, DISTRICT.day);
const minLoad = (y) => DAY.min[y <= 10 ? 0 : 1];
const targetLoad = (y) => (DAY.target ? DAY.target[y <= 10 ? 0 : 1] : minLoad(y) ?? DAY.full);
const loadWord = UNIT === 1 ? "credits" : "classes";
const LATE = BY_ID.latearr ? DISTRICT.lateName || "Late Arrival / Early Release" : "";
// High schools (SRVUSD): courses with sch are offered only at those; state.school is the student's (unset: not sure)
const SCHOOLS = DISTRICT.schools || [];
const schoolName = (id) => SCHOOLS.find((x) => x.id === id)?.name || id;
const mySchool = () => (SCHOOLS.some((x) => x.id === state.school) ? state.school : null);
const atSchool = (c) => !c.sch || !mySchool() || c.sch.includes(mySchool());
/** "Only at Dougherty Valley High and Monte Vista High" when a course isn't at every comprehensive high school */
const onlyAt = (c) => (c.sch && !(DISTRICT.main || []).every((x) => c.sch.includes(x)) ? c.sch : null);
// Middle school courses earn no high school credit in some districts (they still meet course requirements)
const credOf = (y, c) => (y === 8 && DISTRICT.msCredit === false && !c.custom ? 0 : c.credit);

// Prerequisites: a course in an earlier year counts. Middle school is one column for 6th–8th grade, so courses in it
// count for each other too (Spanish I in 7th, Spanish II in 8th; Algebra I, then Geometry Advanced).
const takenBefore = (qy, y) => qy < y || (y === 8 && qy === 8);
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
        add({ p, c: credOf(p.y, p.c), alloc: {}, opts });
      }
    });
    units.sort((a, b) => a.opts.length - b.opts.length || a.p.y - b.p.y);
    units.forEach((u) => {
      let rem = u.c;
      u.opts.forEach((o) => {
        const g = GROUP_OF[o.b], gLeft = g ? groupNeed(g) - g.of.reduce((a, b) => a + got[b], 0) : Infinity;
        const take = Math.max(0, Math.min(rem, o.max, need[o.b] - got[o.b], gLeft));
        if (take > 0) { got[o.b] += take; u.alloc[o.b] = (u.alloc[o.b] || 0) + take; rem -= take; }
      });
      if (rem > 0) { got.elective += rem; u.alloc.elective = (u.alloc.elective || 0) + rem; }
    });
    const score = Object.keys(need).filter((k) => k !== "elective").reduce((s, k) => s + Math.min(got[k], need[k]), 0);
    Object.values(GROUP_OF).forEach((g) => (got[g.k] = g.of.reduce((a, b) => a + got[b], 0))); // the row's total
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
  // the requirements view: the district's rows; a required course marked "DLA" counts only on the endorsement plan
  const wlHint = bestLang === CS_LANG ? "Counting Computer Science courses (allowed for up to 2 credits). Many universities still want a world language, so check colleges you're interested in."
    : bestLang ? `Counting ${bestLang} (both credits must be the same language)` : `2 credits in the same language, or 2 Computer Science courses (${DISTRICT.csCourses}).`;
  const reqs = DISTRICT.reqs.filter((r) => (r.of ? groupNeed(r) : need[r.k]) > 0).map((r) => ({ k: r.k, label: r.label, hint: r.k === "wl" ? wlHint : r.hint,
    subs: r.subs && r.subs.filter(([, , only]) => !only || only === state.program).map(([t, label]) => sub(t, label)) }));
  reqs.forEach((r) => {
    r.need = GROUP_OF[rowAreas(r.k)[0]] ? groupNeed(GROUP_OF[rowAreas(r.k)[0]]) : need[r.k]; r.got = got[r.k] || 0;
    r.ok = r.got >= r.need && (r.subs || []).every((s) => s.ok);
  });
  const total = P.reduce((s, p) => s + credOf(p.y, p.c), 0);
  const totalNeed = needTotal();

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
    const how = [`${TAG_LABEL.alg2} ${alg2 ? "✓" : "✗"}, Chemistry ${has("chem") ? "✓" : "✗"}, Physics ${has("phys") ? "✓" : "✗"}`,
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
  if (!alg2) Object.values(E).forEach((x) => x.how.push(`All endorsements on the Distinguished plan need ${TAG_LABEL.alg2}`));

  // ---- EOC ----
  const eocs = DISTRICT.eocs.map((n) => ({ n, ok: P.some((p) => p.c.eoc === n) }));

  // ---- warnings per course + per year ----
  const yearWarn = {};
  P.forEach((p) => {
    const w = [];
    const { c, y } = p;
    if (y === 8 && !c.ms && !c.custom) w.push(DISTRICT.msCredit === false ? "Not usually taken in middle school" : "Usually not offered for high school credit in middle school");
    if (!c.custom && !atSchool(c)) w.push(`Not offered at ${schoolName(mySchool())}. Offered at ${c.sch.map(schoolName).join(", ")}`);
    const g = gradeOf(y);
    if (isSummer(y) && !c.custom) {
      if (!DISTRICT.summerList) w.push(DISTRICT.summerWarn || `${DISTRICT.short}'s summer course list isn't in CourseLocker yet. Check with your counselor that it's offered`);
      else if (!SUMMER_IDS.has(c.id)) w.push(`Not offered in ${DISTRICT.short} summer school. It would need another counselor-approved online course`);
      else if (g < SUMMER_MIN[c.id]) w.push(`In ${DISTRICT.short} summer school, open to students entering grade ${SUMMER_MIN[c.id]} or later`);
      const sp = SUMMER_PRE[c.id];
      if (sp && !P.some((q) => q.y < y && q.c.tags.some((t) => sp.includes(t)))) w.push(`${DISTRICT.short} summer school requires ${sp.map((t) => TAG_LABEL[t] || t).join(" or ")} first`);
      const sumCr = P.filter((q) => q.y === y).reduce((a, q) => a + q.c.credit, 0);
      if (sumCr > SUMMER_MAX_CREDIT + 1e-9 && P.find((q) => q.y === y) === p) w.push(`${crd(sumCr)} credits this summer. ${DISTRICT.summerMaxText || `${DISTRICT.short} summer school allows up to ${crd(SUMMER_MAX_CREDIT)} credit`}`);
    }
    const gr = c.gmin === c.gmax ? c.gmin : c.gmin + "–" + c.gmax;
    if (y > 8 && !(isSummer(y) && SUMMER_IDS.has(c.id)) && (g < c.gmin || g > c.gmax)) w.push(c.gc ? `Open to grade${c.gmin === c.gmax ? "" : "s"} ${gr} (${DISTRICT.short} guide)` : `Usually taken in grade${c.gmin === c.gmax ? "" : "s"} ${gr}. Check with your counselor`);
    if (c.pre.length && !priorUnknown(y, P)) {
      const earlier = new Set();
      P.filter((q) => q !== p && takenBefore(q.y, y)).forEach((q) => q.c.tags.forEach((t) => earlier.add(t)));
      if (!c.pre.some((t) => earlier.has(t))) w.push(`Usually taken after ${c.pre.map((t) => TAG_LABEL[t] || t).join(" or ")}. Check with your counselor`);
    }
    if (c.cls && c.cls !== state.start + 4) w.push(`Only available to the Class of ${c.cls}`);
    if (!c.rep && P.filter((q) => q.c.id === c.id).length > 1) w.push("This course is in your plan more than once");
    c.tags.filter((t) => CORE_TAGS.has(t)).forEach((t) => {
      if (P.some((q) => q !== p && q.c.tags.includes(t))) w.push(`You have more than one ${TAG_LABEL[t]} course`);
    });
    p.warn = [...new Set(w)];
    // The counselor approved it (online course, summer, college credit …): keep the warnings aside, show none.
    if (p.e.appr) { p.held = p.warn; p.warn = []; } else p.held = [];
  });
  YEARS.filter((y) => y > 8).forEach((y) => {
    const cr = state.years[y].reduce((s, e) => s + (courseOf(e)?.credit || 0), 0);
    const late = state.years[y].some((e) => e.id === "latearr");
    let msg = "";
    const min = minLoad(y), low = min != null && cr < min - 1e-9;
    if (low && min === DAY.full) msg = `${fmt(DAY.full - cr)} more to fill all ${DAY.full} class periods`;
    else if (low) msg = `${DISTRICT.short} requires at least ${min} ${loadWord} a year (${fmt(min - cr)} more)`;
    else if (cr < DAY.full - 1e-9 && !late) msg = `${fmt(DAY.full - cr)} open period${DAY.full - cr === 1 ? "" : "s"}. Add classes${LATE && y >= 11 ? ` or ${LATE.replace("Late Arrival / Early Release", "Late Arrival/Early Release")}` : ""}`;
    else if (cr > DAY.max + 1e-9) msg = `More than ${DAY.max} class periods. Check this with your counselor`;
    yearWarn[y] = { cr, msg, bad: low || cr > DAY.max + 1e-9 };
  });

  return { P, reqs, total, totalNeed, E, eocs, yearWarn, got, need, tags, bestLang, college: collegeCheck(P) };
}
// UC/CSU a-g (DISTRICT.college): years of courses in each area, from each course's ag letter. a-f years past the
// minimum count toward g. Middle school counts only for the areas in college.ms (math, language).
function collegeCheck(P) {
  const C = DISTRICT.college; if (!C) return null;
  const yrs = {}; let all = 0, by11 = 0;
  P.forEach(({ y, c }) => {
    if (!c.ag || (y === 8 && !(C.ms || []).includes(c.ag))) return;
    yrs[c.ag] = (yrs[c.ag] || 0) + c.credit; all += c.credit; if (y < 12) by11 += c.credit;
  });
  let extra = 0;
  const rows = C.rows.map((r) => ({ ...r, got: yrs[r.k] || 0 }));
  rows.forEach((r) => { if (r.k !== "g") extra += Math.max(0, r.got - r.need); });
  rows.forEach((r) => { if (r.k === "g") r.got += extra; r.ok = r.got >= r.need - 1e-9; });
  return { rows, all, by11, ok: rows.every((r) => r.ok) && all >= C.total - 1e-9 && by11 >= C.by11 - 1e-9 };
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
  renderLower();
  renderCoach();
  if (!$("#chat").hidden && !chatBusy) renderChat();
  save();
}

const icon = (ok, part) => `<span class="ic ${ok ? "ok" : part ? "part" : "no"}">${ok ? "✓" : part ? "…" : ""}</span>`;
const plural = (n, w) => `${fmt(n)} ${w}${n === 1 ? "" : "s"}`;
const yShort = (y) => (y === 8 ? "MS" : isSummer(y) ? "☀ after " + Math.floor(y) + "th" : y + "th");
let lastAdded = null;

// ---------- cards & rows ----------
// FISD weighted GPA scale (board decision April 2024, reported by Community Impact): 5.0 on-level; 5.5 Advanced/GT
// (and some CTE, ISM, Academic Decathlon); 6.0 AP and IB. Dual Credit is 5.5, moving to 6.0 from the Class of 2030.
function gpaWeight(c) {
  if (c.custom) return null;
  const G = DISTRICT.gpa, D = DISTRICT.short, classOf = state.start + 4;
  if (c.lv === "AP" || c.lv === "IB") return { w: G.ap, t: 2, why: `AP${CAT.some((x) => x.lv === "IB") ? " and IB" : ""} courses are on ${D}'s ${G.ap} GPA scale` };
  if (c.lv === "DC") { const w = G.dc(classOf); return { w, t: w === G.ap ? 2 : 1, why: `Dual Credit is on ${D}'s ${w} GPA scale` + (G.dcNote ? G.dcNote(classOf) : "") }; }
  if (c.lv === "GT" && /\bAP\b/.test(c.name)) return { w: G.ap, t: 2, why: `Includes AP courses, on ${D}'s ${G.ap} GPA scale` };
  if (c.lv === "ADV" || c.lv === "GT") return { w: G.adv, t: 1, why: `${LV_LABEL.ADV}${CAT.some((x) => x.lv === "GT") ? " and GT" : ""} courses are on ${D}'s ${G.adv} GPA scale` };
  return { w: G.on, t: 0, why: `On-level courses are on ${D}'s ${G.on} GPA scale` + (G.cteNote && /^CTE/.test(c.dept) ? G.cteNote : "") };
}
// badge colour grows with the level (grey, light teal, deep teal), not the district's numbers (4.0/5.0/6.0, 5.0/5.5/6.0)
const gpaPill = (c, label = "GPA ") => { const g = gpaWeight(c); return g ? `<span class="gpa ${["g50", "g55", "g60"][g.t]}" title="${esc(g.why)}">${label}${g.w}</span>` : ""; };
function cardHTML(u, inSummer) {
  const { p } = u, c = p.c;
  const first = p.units[0] === u;
  const others = Object.entries(u.alloc).filter(([b]) => b !== u.row);
  // Kept short: the subject it counts toward, credits only when not 1, and the GPA badge (5.0 / 5.5 / 6.0).
  const bp = !c.custom && bestPath(c.id);
  const g = gpaWeight(c);
  // no high school credit in middle school (SRVUSD): name the subject it's in, not "Elective"
  const meta = [`<span class="subj">${BUCKET_LABEL[p.y === 8 && !u.c && c.opts[0] ? c.opts[0].b.split("|")[0] : u.row]}</span>`];
  if (p.y === 8 && !u.c && c.credit) meta.push("no HS credit");
  else if (u.c !== 1) meta.push(`${u.c === 0.5 && UNIT === 1 ? "½" : crd(u.c)} cr`);
  if (c.lv && !c.name.includes(LV_LABEL[c.lv])) meta.push(`<span class="lv">${LV_LABEL[c.lv]}</span>`);
  others.forEach(([b, v]) => meta.push(`+${fmt(v)} ${BUCKET_LABEL[b]}`));
  const warn = !first ? "" : p.warn.length ? `<button class="wi" data-appr="${p.y}:${p.e.uid}" title="${esc(p.warn.join("\n"))}\n\nClick if your counselor approved it" aria-label="Warnings for ${esc(c.name)}">⚠️</button>` : "";
  if (first && p.e.appr) meta.push(`<button class="apprd" data-appr="${p.y}:${p.e.uid}" title="${esc("Approved by your counselor" + (p.e.appr.note ? ": " + p.e.appr.note : ""))}">✓ Approved</button>`);
  const title = `${c.name}${g ? ` · GPA ${g.w}` : ""}${first ? " · drag to move it to another year" : ""}`;
  return `<div class="card ${c.custom ? "iscustom" : ""} ${first && p.warn.length ? "haswarn" : ""} ${p.e.uid === lastAdded ? "flash" : ""}" data-drag="${p.y}:${p.e.uid}">
    <div class="nm" title="${esc(title)}">${warn}${esc(c.name)}</div>
    ${c.custom && first ? `<button class="ed" title="Edit" aria-label="Edit ${esc(c.name)}" data-edit="${p.y}:${p.e.uid}">✎</button>` : ""}
    <button class="x" title="Remove" aria-label="Remove ${esc(c.name)}" data-rm="${p.y}:${p.e.uid}">×</button>
    <div class="meta">${meta.join(" · ")}${gpaPill(c, "")}</div>
    ${bp && first ? `<div class="pstep" title="${esc(bp.path.name)}: ${esc(bp.path.steps.map((st) => st.ids.map(shortName).join(" or ")).join(" → "))}">${bp.path.icon} Step ${bp.n + 1}/${bp.path.steps.length} · ${esc(bp.path.name)}</div>` : ""}
  </div>`;
}

function reqStatus(r) {
  const left = Math.max(0, r.need - r.got);
  const missing = (r.subs || []).filter((s) => !s.ok).map((s) => s.label);
  let txt;
  if (r.ok) txt = r.k === "elective" && r.got > r.need ? `+${fmt(r.got - r.need)} extra` : r.k === "wl" && R.bestLang === CS_LANG ? "via Computer Science" : "Done";
  // Many courses can fill a requirement, so show credits left; name a course only when the credits are there but it's missing.
  else if (left > 0) txt = `${crPlural(left, "more credit")} needed`;
  else txt = "Still needs " + missing.join(", ");
  return { left, missing, txt };
}

function renderTracker() {
  const met = R.reqs.filter((r) => r.ok).length;
  $("#tracker").innerHTML = `
    <div class="trk-h"><b>Graduation requirements</b><span>${met} of ${R.reqs.length} done</span></div>
    <div class="trk-list">${R.reqs.map((r) => {
      const st = reqStatus(r);
      const sum = R.P.filter((p) => isSummer(p.y)).flatMap((p) => p.units).filter((u) => rowAreas(r.k).includes(u.row)).reduce((s, u) => s + u.c, 0);
      return `<button class="trk ${r.ok ? "ok" : r.got > 0 ? "part" : ""}" data-jump="${r.k}"
          title="${esc(r.label)}: ${crd(r.got)} of ${crd(r.need)} credits. ${esc(st.txt)}.${r.subs ? ` Must include ${esc(r.subs.map((x) => x.label).join(", "))}.` : ""}${sum ? ` (incl. ${crd(sum)} from summer)` : ""}${(r.k === "wl" && R.bestLang === CS_LANG) || r.of ? ". " + esc(r.hint) : ""}">
        <span class="nm">${r.label}${sum ? " ☀️" : ""}</span>
        <span class="bar"><i class="${r.ok ? "done" : ""}" style="width:${Math.min(1, r.got / r.need) * 100}%"></i></span>
        <span class="num">${r.ok ? "✓" : `${crd(r.got)}/${crd(r.need)}`}</span>
        ${!r.ok && st.left <= 0 && st.missing.length ? `<span class="t2">Still needs ${esc(st.missing.join(", "))}</span>` : ""}
      </button>`;
    }).join("")}</div>${collegeHTML()}`;
}
// The UC/CSU a-g checklist under the graduation requirements (districts with DISTRICT.college), in years
function collegeHTML() {
  const C = DISTRICT.college, K = R.college; if (!C) return "";
  const met = K.rows.filter((r) => r.ok).length;
  return `<div class="trk-h college"><b>${esc(C.title)}</b><span>${met} of ${K.rows.length} areas · ${fmt(K.all)} of ${C.total} years (${fmt(K.by11)} of ${C.by11} by 11th)</span></div>
    <div class="trk-list">${K.rows.map((r) => `<div class="trk ${r.ok ? "ok" : r.got > 0 ? "part" : ""}" title="${esc(r.label)}: ${fmt(r.got)} of ${r.need} year${r.need === 1 ? "" : "s"}${r.rec ? ` (${r.rec} recommended)` : ""}">
        <span class="nm">${esc(r.label)}</span>
        <span class="bar"><i class="${r.ok ? "done" : ""}" style="width:${Math.min(1, r.got / r.need) * 100}%"></i></span>
        <span class="num">${r.ok ? "✓" : `${fmt(r.got)}/${r.need}`}</span></div>`).join("")}</div>
    <div class="rnote">${esc(C.note)}</div>`;
}

const ROW_ORDER = ["eng","math","sci","ss","wl","fa","pe","tech","speech","health","elective"];
// The summer after a grade sits at the bottom of that grade's column (not after 12th).
function summerSlot(sy, units) {
  const here = units.filter((u) => u.p.y === sy);
  const tip = `${GRADE_NAME[sy]} (summer ${state.start + (sy - 8.5)}): ${DISTRICT.summerTip || ""}`;
  const cr = here.reduce((a, u) => a + u.c, 0);
  return `<div class="ysummer ${here.length ? "has" : ""}" data-y="${sy}" title="${esc(tip)}">
    <div class="ysh"><span>☀️ Summer ${state.start + (sy - 8.5)}${cr ? ` <small class="${cr > SUMMER_MAX_CREDIT + 1e-9 ? "over" : ""}">${crd(cr)} of ${crd(SUMMER_MAX_CREDIT)} cr</small>` : ""}</span><button class="sadd" data-add="${sy}:" aria-label="Add a course in the ${esc(GRADE_NAME[sy].toLowerCase())}">+ add</button></div>
    ${here.map((u) => `<div class="row-${u.row}" data-row="${u.row}">${cardHTML(u, true)}</div>`).join("")}
  </div>`;
}
/** Where a new plan starts: the year being planned, else the grade the student is in now (high school at the earliest). */
const startYear = () => (state.focus !== "all" ? state.focus : Math.max(9, gradeNow()));
/** The Start here card walks a new plan year by year, the same way each time: Middle School (any high school courses
 *  taken there), then 9th, 10th, 11th and 12th. A year is done when its 8 periods are full or the student taps
 *  "… is done" (state.startDone). One-year plans show only that year. New plans set state.startFlow at the welcome page;
 *  older plans see the card only while high school is still empty. null when there's nothing left to suggest. */
function startStep() {
  if (!state.onboarded) return null;
  const hsEmpty = Object.entries(state.years).every(([y, a]) => +y === 8 || !a.length);
  if (!state.startFlow && !hsEmpty) return null;
  const done = (y) => (state.startDone || []).includes(y) || (limited(y) && periodsUsed(y) >= DAY.full - 1e-9);
  if (state.focus !== "all") return done(state.focus) ? null : { y: state.focus, kind: "one" };
  if (!done(8) && !state.msSkip) return { y: 8, kind: "ms" };
  const y = [9, 10, 11, 12].find((g) => !done(g));
  return y ? { y, kind: "hs" } : null;
}
function startNext(y) { state.startDone = [...new Set([...(state.startDone || []), y])]; render(); }
function renderGrid() {
  const units = R.P.flatMap((p) => p.units);
  const one = state.focus !== "all", f = state.focus;
  $("#plan").classList.toggle("one", one);
  $("#planTitle").textContent = !one ? "Your High School Plan" : isSummer(f) ? `Your plan for the ${GRADE_NAME[f].toLowerCase()}` : `Your ${GRADE_NAME[f]} plan`;
  $("#planTip").hidden = f === 12; // 12th grade alone (no summer after it) has nowhere to drag to
  // A new plan (e.g. right after the welcome page): one clear step at a time above the columns
  const st = startStep(), startY = st ? st.y : null;
  const kid = isParent(), who = kid ? esc(state.name || "your child") : "you";
  const verb = (y) => (syStart(y) > SY_NOW ? "will take" : syStart(y) === SY_NOW ? (kid ? "is taking" : "are taking") : "took");
  const youVerb = (y) => (kid ? `${who} ${verb(y)}` : verb(y) === "are taking" ? "you're taking" : `you ${verb(y)}`);
  $("#startHere").hidden = !st;
  const G = (y) => esc(GRADE_NAME[y]), nextY = st && st.y < 12 ? (st.y === 8 ? 9 : st.y + 1) : null;
  const pf = state.guideOpen ? "" : `<button type="button" class="link" data-start-guide>Not sure what to take? Open Pathfinder</button>`;
  const msCount = state.years[8].length;
  $("#startHere").innerHTML = !st ? "" : st.kind === "ms" ? `<div class="start-card"><div><b>👋 Start here · Middle School</b>
      <span>${msCount ? `${plural(msCount, "course")} added. Add any others ${kid ? `${who} has` : "you've"} taken, or go on to 9th Grade.`
        : `${kid ? `Has ${who}` : "Have you"} taken any high school courses in middle school, like ${DISTRICT.msExample.split(", ").slice(0, 2).join(" or ")}? ${DISTRICT.msNote || "They count as high school credit."}`}</span></div>
      <button type="button" class="primary" data-add="8:">${msCount ? "+ Add more" : "+ Yes, add them"}</button>
      <button type="button" class="link" data-start-done="8">${msCount ? "Done → 9th Grade" : "No, skip to 9th Grade"}</button></div>`
    : `<div class="start-card"><div><b>${st.kind === "one" ? `👋 Start here · ${G(st.y)}` : `Next: ${G(st.y)}`}</b>
      <span>Add the classes ${youVerb(st.y)}.${limited(st.y) ? ` <em class="sprog">${fmt(periodsUsed(st.y))} of ${DAY.full} periods planned</em>` : ""}</span></div>
      <button type="button" class="primary" data-add="${st.y}:">+ Add courses</button>
      <span class="slinks">${st.kind === "hs" ? `<button type="button" class="link" data-start-done="${st.y}">${nextY ? `Done → ${G(nextY)}` : "Done ✓"}</button>` : ""}${pf}</span></div>`;
  $("#hdrSub").textContent = [isParent() ? "" : state.name, `Class of ${state.start + 4}`].filter(Boolean).join(" · ");
  const me = (isParent() ? state.parent : state.name) || HOSTED?.name || "";
  $("#avatar").textContent = me.trim()[0]?.toUpperCase() || "⋯";
  $("#focusSel").value = String(f);
  const pv = one && prevFocus(f), nx = one && nextFocus(f);
  $("#focusPrev").hidden = !pv; $("#focusNext").hidden = !nx;
  if (pv) { $("#focusPrev").textContent = `← ${GRADE_NAME[pv]}`; $("#focusPrev").dataset.go = pv; }
  if (nx) { $("#focusNext").textContent = `${GRADE_NAME[nx]} →`; $("#focusNext").dataset.go = nx; }
  // one year or summer: just that column (a summer sits at the bottom of the grade it follows)
  $("#plan").innerHTML = (one ? [Math.floor(f)] : YEARS).map((y) => {
    const here = units.filter((u) => u.p.y === y).sort((a, b) => ROW_ORDER.indexOf(a.row) - ROW_ORDER.indexOf(b.row));
    let sub, load = "";
    let now = syStart(y) === SY_NOW ? `<span class="now">Now</span>` : "";
    if (y === 8) { sub = `${syLabel(8)} · 8th grade`; load = DISTRICT.msCredit === false ? `<div class="load" title="Courses taken in middle school don't earn high school credit">Optional · no HS credit</div>` : `<div class="load" title="High school credit courses taken in middle school">HS credit, optional</div>`; }
    else {
      // School year and periods. Not-yet-full is neutral, not an error color; details stay in the tooltip and "Things to check".
      const yw = R.yearWarn[y];
      sub = syLabel(y);
      load = `<div class="bar" title="${esc(yw.msg || "Full schedule")}"><i style="width:${Math.min(1, yw.cr / DAY.full) * 100}%"></i></div>`;
      now += `<span class="yp ${yw.msg ? "" : "full"}" title="${esc(yw.msg || "Full schedule")}">${fmt(yw.cr)}${yw.cr > DAY.full + 1e-9 ? "" : ` of ${DAY.full}`} periods${yw.msg ? "" : " ✓"}</span>`;
    }
    return `<div class="ycard ${y === 8 ? "ms" : ""} ${y === startY ? (state.years[y].length ? "start nopulse" : "start") : ""}" data-y="${y}">
      <div class="yhead"><div class="yt"><b>${GRADE_NAME[y]}</b>${now}</div>${sub ? `<small>${sub}</small>` : ""}${load}</div>
      <div class="ylist">${here.length ? here.map((u) => `<div class="row-${u.row}" data-row="${u.row}">${cardHTML(u, true)}</div>`).join("")
        : `<div class="empty">${y === 8 ? `e.g. ${DISTRICT.msExample}` : "Nothing planned yet"}</div>`}</div>
      <button class="add" data-add="${y}:">+ Add course</button>
      ${y < 12 ? summerSlot(y + 0.5, units) : ""}
    </div>`;
  }).join("");
}

function ringSVG(pct, done) {
  const r = 22, C = 2 * Math.PI * r, off = C * (1 - Math.min(pct, 1));
  return `<svg class="ring" viewBox="0 0 54 54" role="img" aria-label="${crd(R.total)} of ${crd(R.totalNeed)} credits"><defs><linearGradient id="ringG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0f766e"/><stop offset="1" stop-color="#2dd4bf"/></linearGradient></defs>
    <circle cx="27" cy="27" r="${r}" fill="none" stroke="#e4efec" stroke-width="6"/>
    <circle cx="27" cy="27" r="${r}" fill="none" stroke="${done ? "#22a356" : "url(#ringG)"}" stroke-width="6" stroke-linecap="round"
      stroke-dasharray="${C}" stroke-dashoffset="${off}" transform="rotate(-90 27 27)"/>
    ${UNIT > 1 ? `<text x="27" y="27" text-anchor="middle" font-weight="700" fill="#12302d" font-size="12">${crd(R.total)}</text><text x="27" y="36" text-anchor="middle" font-size="7" fill="#5b7472">of ${crd(R.totalNeed)}</text>` // 3-digit district credits: two lines
      : `<text x="27" y="31" text-anchor="middle" font-weight="700" fill="#12302d"><tspan font-size="13">${fmt(R.total)}</tspan><tspan font-size="8" fill="#5b7472">/${R.totalNeed}</tspan></text>`}</svg>`;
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
  const gradDone = met === R.reqs.length && R.total >= R.totalNeed;
  const ap = apList(), apCr = ap.reduce((s, x) => s + x.cr, 0);
  const lv = RIGOR.filter((r) => ap.length >= r.min).pop(), next = RIGOR.find((r) => r.min > ap.length);
  $("#tiles").innerHTML = `
    <div class="tile mini">
      <div class="thead"><div class="ticon">${ringSVG(R.total / R.totalNeed, gradDone)}</div>
        <div class="tt"><div class="val">Credits</div><span class="rchip">${(DISTRICT.planChip || {})[state.program] || (state.program === "DLA" ? "Distinguished" : "Foundation")}</span></div></div>
      <div class="meter one" role="img" aria-label="${crd(R.total)} of ${crd(R.totalNeed)} credits"><i class="on" style="width:${Math.min(100, (R.total / R.totalNeed) * 100)}%"></i></div>
      <div class="sub">${gradDone ? "🎉 Every requirement met" : `${crPlural(Math.max(0, R.totalNeed - R.total))} to go`}</div></div>
    <div class="tile mini aptile lv${lv.step}">
      <div class="thead"><div class="ticon apnum" aria-hidden="true">${ap.length}</div>
        <div class="tt"><div class="val">AP courses</div><span class="rchip">${lv.name}</span></div></div>
      <div class="meter" role="img" aria-label="AP level: ${lv.name}, ${lv.step} of 4">${[1, 2, 3, 4].map((i) => `<i class="${ap.length && i <= lv.step ? "on" : ""}"></i>`).join("")}</div>
      <div class="sub">${next ? `${plural(next.min - ap.length, "more AP")} for <b>${next.name}</b>` : "🏆 Top level"}</div>
      ${ap.length ? `<details><summary>See the list</summary><ul>${ap.map((x) => `<li>${esc(x.n)} <small>(${yShort(x.y)})</small></li>`).join("")}</ul></details>` : ""}</div>
    <div class="rnote">AP levels are a CourseLocker guide, not an official rating. Colleges compare your courses with what your school offers.</div>`;
}
/** AP rigor levels by number of AP courses planned (including the AP inside GT American Studies). CourseLocker's own guide.
 *  Names describe the course load only, not how colleges will rate it (the owner chose them over the Common App terms).
 *  Cut-offs: first-year college GPA gains level off after about 5 college-level courses (UNC-Chapel Hill study); guides put
 *  competitive applicants at about 5–8 APs (admitted averages near 5–6) and the most selective colleges at about 8–12. */
const RIGOR = [
  { min: 0, step: 1, name: "Starter" },
  { min: 3, step: 2, name: "Solid" },
  { min: 6, step: 3, name: "Strong" },
  { min: 9, step: 4, name: "Rigorous" },
];

function renderLower() {
  const warns = R.P.flatMap((p) => p.warn.map((w) => ({ p, w })));
  const appr = R.P.filter((p) => p.e.appr && p.units[0]);
  $("#lower").innerHTML = `
  <div class="panel noprint">
    <h3>${warns.length ? `⚠️ Things to check (${warns.length})` : "✓ No problems found"}</h3>
    ${warns.length ? `<ul class="warnlist">${warns.map(({ p, w }) => `<li><b>${esc(p.c.name)}</b> (${yShort(p.y)}): ${esc(w)}
      <button class="link sm" data-appr="${p.y}:${p.e.uid}">Counselor approved?</button></li>`).join("")}</ul>`
      : `<div class="hint">Prerequisites, grade levels and class loads all look good.</div>`}
    ${appr.length ? `<div class="apprlist"><b>✓ Approved by your counselor</b>${appr.map((p) =>
      `<button class="link" data-appr="${p.y}:${p.e.uid}" title="${esc(p.held.join("\n"))}">${esc(p.c.name)} (${yShort(p.y)})${p.e.appr.note ? ` · ${esc(p.e.appr.note)}` : ""}</button>`).join("")}</div>` : ""}
    ${DISTRICT.seniorNote ? `<div class="hint" style="margin-top:8px">${esc(DISTRICT.seniorNote)}</div>` : ""}
  </div>`;
}

// ---------- Coach: one next step at a time ----------
// Walks the plan grade by grade: required courses first, then the other requirements, then open periods.
// Uses the requirement results in R; suggestions favor the student's interests. Skipped steps live in state.coachSkip.
const CORE_GRADE = DISTRICT.coreGrade, BUCKET_GRADE = DISTRICT.bucketGrade; // when Next step suggests each requirement
const LV_RANK = { undefined:0, ADV:1, GT:2, AP:3, IB:3, DC:4 };
const inPlan = (id) => R.P.some((p) => p.c.id === id);
// Planning one year with nothing entered before it: assume the usual earlier courses are done.
// High school years before the first one the student has filled in are unknown (already taken, just not entered):
// prerequisites from them count as done. With no high school courses yet, that holds in one-year mode or once the
// student is past 9th grade, but not for a new 9th grader planning the whole High School Plan.
function priorUnknown(y, P = R.P) {
  if (y <= 9) return false;
  const firstHS = Math.min(...P.filter((q) => q.y >= 9).map((q) => q.y));
  if (firstHS === Infinity) return state.focus !== "all" || gradeNow() >= 10;
  return firstHS > 9; // they started after 9th grade, so the years before it hold the usual courses
}
// year by year: the next grade (summers are an optional stop between grades), and the one before
const nextFocus = (f) => (f >= 12 ? null : isSummer(f) ? Math.ceil(f) : f + 1);
const prevFocus = (f) => (f <= 8 ? null : isSummer(f) ? Math.floor(f) : f - 1);
const preOk = (c, y) => !c.pre.length || priorUnknown(y) || c.pre.some((t) => R.P.some((q) => takenBefore(q.y, y) && q.c.tags.includes(t)));
/** GT courses are for GT students: left out of suggestions (and the picker's Available list) when the student said No. */
const gtFits = (c) => c.lv !== "GT" || state.gt !== "no";
const canPlace = (c, y) => !c.parts && eligible(c, y) && fits(y, c.credit) && preOk(c, y) && (c.rep || !inPlan(c.id)) && gtFits(c);
// the first school year from grade g on (then earlier ones) where one of these courses can go
function coachYear(g, ok) {
  return [...[9, 10, 11, 12].filter((y) => y >= g), ...[9, 10, 11, 12].filter((y) => y < g)].find((y) => CAT.some((c) => ok(c, y)));
}
function coachSteps() {
  const steps = [], mine = interestIds();
  // another version of a class already in the plan (Algebra I Advanced after Algebra I) isn't a suggestion
  const another = (c) => !c.rep && c.tags.some((t) => R.P.some((p) => p.c.tags.includes(t)));
  const pick = (list, n = 3) => list.filter((c) => !another(c)).sort((a, b) => (mine.has(b.id) - mine.has(a.id)) || LV_RANK[a.lv] - LV_RANK[b.lv]).slice(0, n);
  // 1. required courses (English I, Algebra I, Biology …), in the grade most students take them
  R.reqs.forEach((r) => (r.subs || []).filter((s) => !s.ok).forEach((s) => {
    const tags = s.tag.split("|"), g = CORE_GRADE[s.tag] || 9;
    const ok = (c, y) => c.tags.some((t) => tags.includes(t)) && !["DC", "IB"].includes(c.lv) && canPlace(c, y);
    const y = coachYear(g, ok);
    const eoc = CAT.some((c) => c.tags.some((t) => tags.includes(t)) && c.eoc);
    steps.push({ key: "core:" + s.tag, y: y ?? g, order: 0, title: `Add ${s.label.replace(" ½", "")}`, bucket: r.k,
      why: `Required to graduate${eoc ? ", with an end-of-course (EOC) exam" : ""}. Most students take it in ${g}th grade.`,
      opts: y ? pick(CAT.filter((c) => ok(c, y)), 6) : [] });
  }));
  // 2. core classes every year: English, Math, Science and Social Studies, until each requirement is met
  const CORE4 = ["eng", "math", "sci", "ss"];
  const countsFor = (c, k) => (c.parts ? c.parts.some((x) => x.o === k) : c.opts.some((o) => o.b === k));
  // a row met in several areas: a course for an area that still has room (SRVUSD: Arts once World Language has a year)
  const rowCounts = (c, k) => rowAreas(k).some((b) => countsFor(c, b) && (!GROUP_OF[b] || R.got[b] < R.need[b] - 1e-9));
  [9, 10, 11, 12].forEach((y) => CORE4.forEach((k) => {
    const r = R.reqs.find((x) => x.k === k);
    if (r.ok || steps.some((st) => st.y === y && st.bucket === k) || R.P.some((p) => p.y === y && countsFor(p.c, k))) return;
    const ok = (c) => countsFor(c, k) && !c.parts && !["DC", "IB"].includes(c.lv) && canPlace(c, y);
    const opts = CAT.filter(ok), plain = opts.filter((c) => mine.has(c.id) || !c.lv);
    if (!opts.length && !fits(y, 1)) return; // no room: the other-periods card says so
    steps.push({ key: `core:${k}:${y}`, y, order: 0.5, title: `Add ${/^[AEIOU]/.test(r.label) ? "an" : "a"} ${r.label} class`, bucket: k,
      why: `Core class. Most students take English, Math, Science and Social Studies every year (${r.label}: ${crPlural(Math.max(0, r.need - r.got), "more credit")} to graduate).`,
      opts: [...pick(plain, 6), ...pick(opts.filter((c) => !plain.includes(c)), 6)].slice(0, 6) });
  }));
  // 3. the rest of the day: what the other periods are for (required subjects first, then other good uses)
  const NONCORE = R.reqs.map((r) => r.k).filter((k) => !CORE4.includes(k) && k !== "elective"); // the district's other rows, in order
  [9, 10, 11, 12].forEach((y) => {
    const min = targetLoad(y), open = min - R.yearWarn[y].cr;
    if (open <= 0) return;
    const room = openPeriods(y);
    const need = NONCORE.map((k) => R.reqs.find((r) => r.k === k)).filter((r) => r && !r.ok && CAT.some((c) => rowCounts(c, r.k) && canPlace(c, y)));
    const cats = [
      ...need.map((r) => ({ b: r.k, label: `${r.k === "wl" && R.bestLang ? R.bestLang : r.label}`, sub: `Required · ${crd(Math.max(0, r.need - r.got))} cr left`, req: true })),
      ...(state.interests.some((k) => k !== "unsure") ? [{ b: "", label: "Your interests", sub: "Pathway courses" }] : []),
      { b: "", lv: "AP", label: "AP courses", sub: `${DISTRICT.gpa.ap} GPA` },
      { b: "elective", label: "Electives", sub: "Anything you enjoy" },
      ...(y >= 11 && LATE ? [{ b: "", q: SEARCH_WORDS.latearr ? "late arrival" : BY_ID.latearr.name.split(" (")[0].toLowerCase(), label: LATE.replace(/^an? /, "").replace(/^./, (m) => m.toUpperCase()), sub: "A shorter day" }] : []),
    ];
    const fresh = (c) => c.rep || !c.tags.some((t) => R.tags.has(t)); // not another version of a planned course (English IV, CS I …)
    const fit = CAT.filter((c) => canPlace(c, y) && c.credit > 0 && fresh(c));
    // quick picks: one course for each subject still required (the next course in a started sequence when it counts),
    // then the next course in each sequence, then courses for their interests
    const nextSteps = nextPathSteps(y).map((x) => x.c).filter((c) => fresh(c));
    const reqPicks = need.map((r) => {
      const counts = fit.filter((c) => rowCounts(c, r.k) && (r.k !== "wl" || (R.bestLang ? c.lang === R.bestLang : !c.pre.length)) && (!GROUP_OF[c.opts[0]?.b] || !c.pre.length) && (mine.has(c.id) || !c.lv));
      return counts.find((c) => nextSteps.includes(c)) || pick(counts, 1)[0];
    }).filter(Boolean);
    let opts = [...new Set([...reqPicks, ...nextSteps, ...pick(fit.filter((c) => mine.has(c.id)), 4)])];
    if (nextSteps.length && !opts.slice(0, 4).some((c) => nextSteps.includes(c))) opts.splice(3, 0, nextSteps[0]);
    opts = opts.slice(0, 4);
    if (!opts.length) opts = fit.filter((c) => !c.lv && Math.abs(c.credit - Math.min(open, room)) < 1e-9);
    steps.push({ key: "y:" + y, y, order: 2, title: `Plan your other ${plural(open, "period")}`, bucket: "", cats,
      why: `${minLoad(y) === DAY.full ? `${GRADE_NAME[y]} is a full ${DAY.full}-period day.` : minLoad(y) ? `${DISTRICT.short} requires at least ${minLoad(y)} ${loadWord} in ${GRADE_NAME[y]} (${DAY.max} periods max${DAY.full < DAY.max ? `; most students take ${DAY.full}` : ""}).` : `${GRADE_NAME[y]} has ${DAY.full} periods.`} After your core classes, students use the rest for:`,
      opts: opts.length > 4 ? pick(opts) : opts });
  });
  // 4. once every year is full: any requirement still short (World Language, Fine Arts …)
  if (!steps.some((st) => st.order === 2)) R.reqs.filter((r) => r.k !== "elective" && !r.ok && !(r.subs || []).some((x) => !x.ok)).forEach((r) => {
    const g = BUCKET_GRADE[r.k] || Math.min(12, 9 + Math.floor(r.got));
    const counts = (c) => rowCounts(c, r.k) && (r.k !== "wl" || (R.bestLang ? c.lang === R.bestLang : !c.pre.length));
    const ok = (c, y) => counts(c) && canPlace(c, y);
    const y = coachYear(g, ok);
    const left = Math.max(0, r.need - r.got);
    const opts = y ? CAT.filter((c) => ok(c, y)) : [];
    const plain = opts.filter((c) => mine.has(c.id) || !c.lv);
    steps.push({ key: "b:" + r.k, y: y ?? g, order: 1, title: `Add ${r.k === "wl" && R.bestLang ? R.bestLang : r.label}`, bucket: r.k,
      why: `${r.label}: ${crPlural(left, "more credit")} needed to graduate.${r.hint ? " " + r.hint + "." : ""}`.replace("..", "."),
      opts: [...pick(plain, 6), ...pick(opts.filter((c) => !plain.includes(c)), 6)].slice(0, 6) });
  });
  // 4. electives still short (only once the years are full)
  const el = R.reqs.find((r) => r.k === "elective");
  if (!el.ok && !steps.length) {
    const y = [9, 10, 11, 12].find((y) => openPeriods(y) > 0);
    if (y) steps.push({ key: "b:elective", y, order: 3, title: "Add electives", bucket: "elective",
      why: `${crPlural(el.need - el.got, "more elective credit")} needed to reach ${crd(R.totalNeed)}.`, opts: [] });
  }
  // 5. college admission (UC/CSU a-g), once graduation is on track: an area still short, in the grade it usually fits
  if (R.college && !steps.length) R.college.rows.filter((r) => !r.ok).forEach((r) => {
    const ok = (c, y) => (c.ag === r.k || (r.k === "g" && c.ag)) && !c.parts && canPlace(c, y);
    const y = coachYear(r.k === "c" || r.k === "e" ? 10 : 11, ok);
    if (!y) return;
    const opts = CAT.filter((c) => ok(c, y)), plain = opts.filter((c) => mine.has(c.id) || !c.lv);
    steps.push({ key: "ag:" + r.k, y, order: 4, title: `For UC/CSU: add ${r.label.replace(/^\w · /, "")}`, bucket: "",
      why: `Optional for graduation. UC and CSU admission needs ${r.need} year${r.need === 1 ? "" : "s"} of a–g area ${r.k} (${fmt(r.got)} planned)${r.rec ? `; ${r.rec} recommended` : ""}.`,
      opts: [...pick(plain, 6), ...pick(opts.filter((c) => !plain.includes(c)), 6)].slice(0, 6) });
  });
  return steps.sort((a, b) => a.y - b.y || a.order - b.order);
}
// Middle school and summer are optional: suggest courses there that count toward something still needed.
const OPTIONAL_IDEAS = { ms: 3 }; // middle school: the coach stops suggesting after this many; students can still add more
function optionalSteps(y) {
  const mine = interestIds(), out = [];
  if (isSummer(y) ? periodsUsed(y) >= SUMMER_MAX_CREDIT - 1e-9 : state.years[y].length >= OPTIONAL_IDEAS.ms) return out;
  const summerOk = (c) => !isSummer(y) || (periodsUsed(y) + c.credit <= SUMMER_MAX_CREDIT + 1e-9 &&
    (SUMMER_PRE[c.id] || []).every((t) => R.P.some((q) => q.y < y && q.c.tags.includes(t)) || priorUnknown(y)));
  R.reqs.filter((r) => r.k !== "elective" && !r.ok).forEach((r) => {
    const miss = (r.subs || []).filter((s) => !s.ok).flatMap((s) => s.tag.split("|"));
    // no credit in middle school (SRVUSD): only courses that meet a required course or start a sequence
    const noCr = y === 8 && DISTRICT.msCredit === false;
    const ok = (c) => canPlace(c, y) && summerOk(c) && !["DC", "IB"].includes(c.lv) &&
      (c.tags.some((t) => miss.includes(t)) || (!miss.length && !(noCr && !c.lang) && c.opts.some((o) => rowAreas(r.k).includes(o.b) && (!GROUP_OF[o.b] || R.got[o.b] < R.need[o.b])) && (r.k !== "wl" || !R.bestLang || c.lang === R.bestLang)));
    const opts = CAT.filter(ok).sort((a, b) => (mine.has(b.id) - mine.has(a.id)) || LV_RANK[a.lv] - LV_RANK[b.lv]).slice(0, 3);
    if (opts.length) out.push({ key: `o:${y}:${r.k}`, y, order: 0, title: `Get ahead on ${r.label}`, bucket: r.k, opts,
      why: `Optional. ${isSummer(y) ? "A summer course frees up a period later." : DISTRICT.msCredit === false ? "Middle school courses don't earn high school credit, but this one lets you start the next level in 9th grade." : "A high school course in middle school frees up a period later."}${(r.subs || []).some((s) => !s.ok) ? " Still needed: " + r.subs.filter((s) => !s.ok).map((s) => s.label).join(", ") + "." : ""}` });
  });
  return out;
}
// Full view of a plan that starts after 9th grade (planned year by year from a later grade): the earlier years are
// the courses already taken. Ask for those first, instead of suggesting English I for a 10th grader.
function fullPlanSteps() {
  const firstHS = Math.min(...R.P.filter((q) => q.y >= 9).map((q) => q.y));
  if (!(firstHS > 9 && firstHS !== Infinity)) return coachSteps();
  const past = [9, 10, 11].filter((y) => y < Math.floor(firstHS) && !state.years[y].length);
  return [
    ...past.map((y) => ({ key: "past:" + y, y, order: -1, title: "Add the courses you already took", bucket: "", opts: [],
      why: `Your plan starts in ${GRADE_NAME[Math.floor(firstHS)]}. Add what you already took in ${GRADE_NAME[y]} so the graduation checks count those credits.` })),
    ...coachSteps().filter((st) => !past.includes(st.y)),
  ];
}
// The Guide is a sidecar opened from the Guide button (state.guideOpen). Two tabs (state.guideTab): "next" = the coach,
// one step at a time; "ideas" = course ideas by interest. No overlay, so the plan stays usable while it's open; the year
// the coach points at is outlined only while the Next step tab shows.
let coachLeft = 0;
function renderCoach() {
  renderCoachCard();
  const open = !!state.guideOpen, tab = state.guideTab === "ideas" ? "ideas" : "next";
  if (open && tab === "ideas") renderRecs();
  $("#guide").classList.toggle("open", open);
  $("#guide").inert = !open;
  $("#coach").hidden = tab !== "next"; $("#recs").hidden = tab !== "ideas";
  $("#gTabNext").setAttribute("aria-selected", tab === "next"); $("#gTabIdeas").setAttribute("aria-selected", tab === "ideas");
  $("#btnGuide").setAttribute("aria-expanded", open);
  $("#guideCount").hidden = !coachLeft;
  $("#guideCount").textContent = coachLeft;
  $("#btnGuide").title = coachLeft ? `Step-by-step help and course ideas (${plural(coachLeft, "step")} left)` : "Step-by-step help and course ideas";
  if (!open || tab !== "next") document.querySelectorAll(".coach-on").forEach((el) => el.classList.remove("coach-on"));
}
/** Open (optionally on a tab) or tuck away the Guide. */
function setGuide(open, tab) {
  if (open) state.guideOpen = true; else delete state.guideOpen;
  if (tab) state.guideTab = tab;
  render();
  if (!open) $("#btnGuide").focus({ preventScroll: true });
}
function renderCoachCard() {
  const mine = interestIds();
  const skip = new Set(state.coachSkip || []);
  const f = state.focus;
  const all = f === "all" ? fullPlanSteps() : f === 8 || isSummer(f) ? optionalSteps(f) : coachSteps().filter((s) => s.y === f), steps = all.filter((s) => !skip.has(s.key)), s = steps[0];
  const skipped = all.length - steps.length;
  coachLeft = steps.length;
  document.querySelectorAll(".coach-on").forEach((el) => el.classList.remove("coach-on"));
  if (!s && f !== "all") {
    $("#coach").innerHTML = `<div class="coach done">
      <div class="ch"><b>${skipped ? "🧭 Almost there" : f === 8 || isSummer(f) ? "✓ Nothing else to suggest" : `🎉 ${GRADE_NAME[f]} is planned`}</b></div>
      <div class="cw">${skipped ? `You skipped ${plural(skipped, "step")} for ${GRADE_NAME[f]}.`
        : isSummer(f) ? (periodsUsed(f) >= SUMMER_MAX_CREDIT - 1e-9 ? `Your summer is full: ${DISTRICT.summerMaxText || `${DISTRICT.short} allows up to ${crd(SUMMER_MAX_CREDIT)} credits a summer`}.`
          : `No other ${DISTRICT.short} summer course fits what you still need. Summer is optional.`) + " Every summer course needs counselor approval."
        : f === 8 ? (state.years[f].length ? `You have ${plural(state.years[f].length, "course")} planned. ` : "") + `${GRADE_NAME[f]} is optional, so that's plenty for most students. Check with your counselor before adding more.`
        : R.yearWarn[f].cr >= DAY.full ? `All ${DAY.full} periods are filled and this grade's required courses are in place.`
        : (minLoad(f) ? `This grade's required courses are in place, and ${fmt(R.yearWarn[f].cr)} ${loadWord} meets ${DISTRICT.short}'s ${minLoad(f)}-${loadWord.slice(0, -1)} minimum. You can add more${LATE ? `, or use ${LATE}` : ""}.` : `This grade's required courses are in place, with ${crPlural(R.yearWarn[f].cr)} planned. You can add more.`)}</div>
      ${(() => {
        const nx = nextFocus(f), allMet = R.reqs.every((r) => r.ok);
        const btns = [];
        if (skipped) btns.push(`<button class="sm" data-creset>Show skipped steps</button>`);
        if (nx && !allMet) btns.push(`<button class="primary sm" data-cgo="${nx}">Next: plan ${esc(GRADE_NAME[nx])} →</button>`);
        if (Number.isInteger(f) && f < 12 && !allMet) btns.push(`<button class="sm" data-cgo="${f + 0.5}">☀️ Plan the ${esc(GRADE_NAME[f + 0.5].toLowerCase())} (optional)</button>`);
        btns.push(`<button class="${nx && !allMet ? "" : "primary "}sm" data-cgo="all">${allMet ? "🎉 See your High School Plan" : nx ? "See the High School Plan" : "See your High School Plan →"}</button>`);
        return `${allMet ? `<div class="cw"><b>Your plan meets every graduation requirement.</b></div>` : ""}<div class="cfoot">${btns.join("")}</div>`;
      })()}</div>`;
    return;
  }
  if (!s) {
    const warns = R.P.reduce((n, p) => n + p.warn.length, 0);
    $("#coach").innerHTML = `<div class="coach done">
      <div class="ch"><b>${skipped ? "🧭 Almost there" : "🎉 Your plan is complete"}</b></div>
      <div class="cw">${skipped ? `You skipped ${plural(skipped, "step")}. Come back to ${skipped === 1 ? "it" : "them"} when you're ready.`
        : `It meets every graduation requirement.${warns ? ` Look over the ${plural(warns, "thing")} to check below, then` : ""} Take it to your counselor to confirm.`}</div>
      ${skipped ? `<div class="cfoot"><button class="primary sm" data-creset>Show skipped steps</button></div>` : ""}</div>`;
    return;
  }
  document.querySelector(`${isSummer(s.y) ? ".ysummer" : ".ycard"}[data-y="${s.y}"]`)?.classList.add("coach-on");
  $("#coach").innerHTML = `<div class="coach">
    <div class="ch"><span>${(() => { const n = steps.filter((x) => x.y === s.y).length, g = isSummer(s.y) ? "this summer" : GRADE_NAME[s.y]; const opt = f === 8 || (f !== "all" && isSummer(f)); return n === 1 ? `Last ${opt ? "idea" : "step"} for ${g}` : `${n} ${opt ? "ideas" : "steps left"} for ${g}`; })()}</span></div>
    <div class="ct">${esc(s.title)} for ${s.y === 8 ? "middle school" : `${isSummer(s.y) ? "the " : ""}${esc(GRADE_NAME[s.y].toLowerCase())}`}</div>
    ${s.cats ? `<div class="ccats">${s.cats.map((c) => `<button class="ccat ${c.req ? "req" : ""}" data-cmore="${s.y}:${c.b}:${c.lv || ""}:${c.q || ""}"><b>${esc(c.label)}</b><span>${esc(c.sub)}</span></button>`).join("")}</div>
` : ""}
    ${s.opts.length ? `<div class="copts">${s.opts.map((c) => `<button class="rc" data-cadd="${c.id}:${s.y}" title="Add ${esc(c.name)}${c.note ? " · " + esc(c.note) : ""}">${esc(c.name)}</button>`).join("")}</div>`
      : !fits(s.y, 0.5) ? `<div class="cw">${GRADE_NAME[s.y]} has no open periods. Remove a course there to make room.</div>` : ""}
    <div class="cfoot"><button data-cmore="${s.y}:${s.bucket}">${(() => { const l = R.reqs.find((r) => r.k === s.bucket && r.k !== "elective")?.label;
      return s.cats || !l ? (s.opts.length || s.cats ? "See all courses" : "Choose a course") : s.opts.length ? `See all ${l} courses` : `Choose a ${l} course`; })()}</button>
      <button class="link" data-cskip="${esc(s.key)}">Skip for now</button></div>
  </div>`;
}

// ---------- adding & toast ----------
// FISD runs an 8-period day, so a school year (9th-12th) holds at most 8 periods. A course takes as many
// periods as its credits (a 2-credit CTEC block takes 2; two ½-credit semester courses share one).
// Middle school and summer are outside the high-school day and aren't limited here.
const MAX_PERIODS = DAY.max;
const HAS_GT = CAT.some((c) => c.lv === "GT"); // a GT program (FISD, GCISD); SRVUSD has none, so no GT question // FISD 8; SRVUSD 7 (5, 6 or 7 classes)
const SUMMER_MAX_CREDIT = DISTRICT.summerMax ?? 1; // credits a summer (FISD: 2 courses = 1 credit); a warning, since other providers exist
const limited = (y) => y >= 9 && y <= 12 && Number.isInteger(y);
const periodsUsed = (y) => state.years[y].reduce((s, e) => s + (courseOf(e)?.credit || 0), 0);
const openPeriods = (y) => Math.max(0, MAX_PERIODS - periodsUsed(y));
const fits = (y, credit) => !limited(y) || periodsUsed(y) + credit <= MAX_PERIODS + 1e-9;
const noRoomMsg = (y, name, credit) => openPeriods(y)
  ? `${GRADE_NAME[y]} has ${plural(openPeriods(y), "open period")}, and <b>${esc(name)}</b> needs ${fmt(credit)}. Remove a course first.`
  : `${GRADE_NAME[y]} is full: all ${MAX_PERIODS} periods are used. Remove a course to add <b>${esc(name)}</b>.`;

// ---------- custom courses: typo help and editing ----------
// The catalog course a typed name most likely means ("Geometry Advenced" → Geometry Advanced), or null.
const ROMAN = { 1: "i", 2: "ii", 3: "iii", 4: "iv", 5: "v" }; // "Spanish 2" = Spanish II
const normName = (s) => s.toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\b([1-5])\b/g, (_, d) => ROMAN[d]).replace(/\s+/g, " ").trim();
function editDist(a, b) {
  if (Math.abs(a.length - b.length) > 3) return 99;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}
function closestCourse(name) {
  const n = normName(name);
  if (n.length < 4) return null;
  let best = null, bd = 99;
  CAT.forEach((c) => { const d = editDist(n, normName(c.name)); if (d < bd) { bd = d; best = c; } });
  return best && bd <= (n.length >= 6 ? Math.max(2, Math.floor(n.length / 6)) : 1) ? best : null; // a typo or two
}
// Type-ahead: catalog courses whose name has every typed word (as the start of a word), names starting with it first;
// with no match, the course a typo most likely means.
function suggestCourses(name) {
  const n = normName(name);
  if (n.length < 2) return { list: [] };
  const words = n.split(" ");
  const list = CAT.filter((c) => { const cw = normName(c.name).split(" "); return words.every((w) => cw.some((x) => (/^[iv]+$/.test(w) ? x === w : x.startsWith(w)))); })
    .sort((a, b) => normName(b.name).startsWith(n) - normName(a.name).startsWith(n)).slice(0, 6); // then catalog order
  if (list.length) return { list };
  const c = closestCourse(name);
  return { list: c ? [c] : [], typo: !!c };
}
let editing = null; // {y, uid}
function openEdit(y, id) {
  const e = state.years[y].find((x) => x.uid === id); if (!e?.custom) return;
  editing = { y, uid: id };
  $("#eName").value = e.custom.name;
  $("#eCredit").value = String(+e.custom.credit);
  $("#eCounts").value = e.custom.counts || "";
  $("#eErr").hidden = true;
  showMean("#eName", "#eMean");
  $("#editDlg").showModal();
  $("#eName").focus();
}
function showMean(input, box) {
  const { list, typo } = suggestCourses($(input).value);
  $(box).hidden = !list.length;
  if (list.length) $(box).innerHTML = `<span>${typo ? "Did you mean" : "From the course list:"}</span>` +
    list.map((c) => `<button type="button" class="sm" data-usecat="${c.id}" title="Use ${esc(c.name)} from the course list">${esc(c.name)}${typo ? "?" : ""}</button>`).join("");
}
// Counselor approval: clears a course's warnings (online course, summer school, college credit, a grade exception …).
// The same box asks first when a course FISD summer school doesn't offer goes into a summer (added or dragged).
let approving = null; // edit: {y, uid}; ask: {ask: true, yes(note), no(), cancel()}
const needsSummerOk = (c, y) => isSummer(y) && !c.custom && !eligible(c, y);
function showApprBox(name, lead, list, note, okLabel, offLabel) {
  $("#aTitle").textContent = name;
  $("#aLead").textContent = lead;
  $("#aList").innerHTML = list.length ? list.map((w) => `<li>${esc(w)}</li>`).join("") : "<li>No warnings right now.</li>";
  $("#aNote").value = note;
  $("#aOk").textContent = okLabel;
  $("#aOff").textContent = offLabel || "";
  $("#aOff").hidden = !offLabel;
  $("#apprDlg").showModal();
}
function openAppr(y, id) {
  const p = R.P.find((q) => q.y === y && q.e.uid === id); if (!p) return;
  approving = { y, uid: id };
  const on = !!p.e.appr;
  showApprBox(p.c.name, on ? "Your counselor approved this course, so these warnings are hidden:" : "This course has warnings:",
    on ? p.held : p.warn, p.e.appr?.note || "", on ? "Save" : "✓ My counselor approved it", on ? "Remove approval" : "");
}
/** Ask before a course FISD summer school doesn't offer goes into summer y. */
function askSummerOk(c, y, { yes, no, cancel = () => {} }) {
  approving = { ask: true, yes, no, cancel };
  showApprBox(c.name, `Has your counselor approved taking it in the ${GRADE_NAME[y].toLowerCase()}?`,
    [`${DISTRICT.short} summer school doesn't offer this course for that summer. Taking it then (for example online, or for college credit) needs your counselor's approval.`],
    "", "✓ Yes, my counselor approved it", "Not yet, add it anyway");
}
function setupAppr() {
  const entry = () => state.years[approving.y].find((x) => x.uid === approving.uid);
  const finish = (fn) => { const a = approving; approving = null; $("#apprDlg").close(); fn(a); };
  $("#aForm").onsubmit = (ev) => {
    ev.preventDefault();
    const note = $("#aNote").value.trim().slice(0, 120);
    if (approving?.ask) return finish((a) => a.yes(note));
    const e = entry(), was = !!e.appr;
    e.appr = { note };
    finish(() => {});
    render();
    if (!was) toast(`Marked <b>${esc(courseOf(e).name)}</b> as approved by your counselor.`, () => { delete e.appr; render(); });
  };
  $("#aOff").onclick = () => {
    if (approving?.ask) return finish((a) => a.no());
    delete entry().appr; finish(() => {}); render();
  };
  $("#aCancel").onclick = () => $("#apprDlg").close();
  $("#apprDlg").onclick = (ev) => { if (ev.target.id === "apprDlg") $("#apprDlg").close(); };
  // closed any other way (Cancel, Esc, outside click): an ask is cancelled
  $("#apprDlg").addEventListener("close", () => { const a = approving; approving = null; if (a?.ask) a.cancel(); });
  document.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-appr]"); if (!b) return;
    const [y, u] = b.dataset.appr.split(":"); openAppr(+y, u);
  });
}
// the page's district wording (footer, picker's summer note, tab title)
function districtWords() {
  $("#basis").textContent = DISTRICT.basis;
  $("#wGtHint").textContent = `GT courses (like ${DISTRICT.gtExample}) are suggested only for GT students.`;
  $("#impSearch").placeholder = `Search courses, e.g. ${DISTRICT.msExample.split(", ")[0]}`;
  $("#pickSummerRow").textContent = DISTRICT.summerNote;
  document.title = `CourseLocker · ${DISTRICT.name} course planner`;
}
function setupEdit() {
  districtWords();
  const nd = needs(); // only areas the district requires; names and credits as the district says them
  document.querySelectorAll("#cCounts option").forEach((o) => { if (o.value && !nd[o.value]) o.remove(); else if (o.value) o.textContent = BUCKET_LABEL[o.value]; });
  document.querySelectorAll("#cCredit option, #eCredit option").forEach((o) => (o.textContent = crd(+o.value)));
  $("#eCounts").innerHTML = $("#cCounts").innerHTML;
  $("#eName").oninput = () => { $("#eErr").hidden = true; showMean("#eName", "#eMean"); };
  $("#eCancel").onclick = () => $("#editDlg").close();
  $("#editDlg").onclick = (ev) => { if (ev.target.id === "editDlg") $("#editDlg").close(); };
  const entry = () => state.years[editing.y].find((x) => x.uid === editing.uid);
  // replace the custom course with the catalog course it meant, in the same place
  $("#eMean").onclick = (ev) => {
    const id = ev.target.closest("[data-usecat]")?.dataset.usecat; if (!id) return;
    const e = entry(), c = BY_ID[id], y = editing.y;
    if (!fits(y, c.credit - +e.custom.credit)) { $("#eErr").innerHTML = noRoomMsg(y, c.name, c.credit); $("#eErr").hidden = false; return; }
    const i = state.years[y].indexOf(e);
    state.years[y][i] = { uid: e.uid, id };
    $("#editDlg").close(); render(); toast(`Changed to <b>${esc(c.name)}</b> from the course list.`);
  };
  $("#eForm").onsubmit = (ev) => {
    ev.preventDefault();
    const e = entry(), y = editing.y, name = $("#eName").value.trim(), credit = +$("#eCredit").value;
    if (!name) { $("#eErr").textContent = "Enter the course name."; $("#eErr").hidden = false; return $("#eName").focus(); }
    if (!fits(y, credit - +e.custom.credit)) { $("#eErr").innerHTML = noRoomMsg(y, name, credit); $("#eErr").hidden = false; return; }
    e.custom = { name, credit, counts: $("#eCounts").value };
    $("#editDlg").close(); render();
  };
  // the same help while typing a new course in the picker
  $("#cName").addEventListener("input", () => showMean("#cName", "#cMean"));
  $("#cMean").onclick = (ev) => {
    const id = ev.target.closest("[data-usecat]")?.dataset.usecat; if (!id) return;
    const c = BY_ID[id];
    if (!fits(pickYear, c.credit)) return toast(noRoomMsg(pickYear, c.name, c.credit));
    if (!c.rep && R.P.some((p) => p.c.id === id)) return toast(`<b>${esc(c.name)}</b> is already in your plan.`);
    addEntry(pickYear, { id });
    $("#picker").close(); $("#cName").value = ""; $("#cMean").hidden = true; renderPicker();
  };
}

function addEntry(y, entry, quiet) {
  const credit = entry.custom ? +entry.custom.credit : BY_ID[entry.id]?.credit || 0;
  if (!fits(y, credit)) { toast(noRoomMsg(y, entry.custom?.name ?? BY_ID[entry.id]?.name ?? "this course", credit)); return false; }
  entry.uid = uid();
  state.years[y].push(entry);
  lastAdded = entry.uid;
  render();
  if (quiet) return true;
  const p = R.P.find((q) => q.e.uid === entry.uid);
  const rows = [...new Set(p.units.map((u) => R.reqs.find((r) => r.k === u.row)?.label || "Elective"))].join(" + ");
  toast(`Added <b>${esc(p.c.name)}</b> to ${GRADE_NAME[y]} → ${esc(rows)}`, () => {
    state.years[y] = state.years[y].filter((x) => x.uid !== entry.uid); render();
  });
  return true;
}
let toastT;
function toast(html, undo) {
  const t = $("#toast");
  t.innerHTML = html + (undo ? `<button id="undoBtn">Undo</button>` : "");
  t.hidden = false;
  if (undo) $("#undoBtn").onclick = () => { undo(); t.hidden = true; };
  clearTimeout(toastT); toastT = setTimeout(() => (t.hidden = true), 4500);
}
/** Adds without a toast. Returns true if added; false if unknown, already planned, or the year has no room. */
function addCourse(id, y) {
  if (!BY_ID[id]) return false;
  if (!BY_ID[id].rep && R.P.some((p) => p.c.id === id)) return false;
  if (!fits(y, BY_ID[id].credit)) return false;
  state.years[y].push({ uid: uid(), id });
  return true;
}
const forMyClass = (c) => !c.cls || c.cls === state.start + 4;
const eligible = (c, y) => forMyClass(c) && atSchool(c) && (y === 8 ? c.ms : isSummer(y) ? (DISTRICT.summerList ? SUMMER_IDS.has(c.id) && gradeOf(y) >= SUMMER_MIN[c.id] : c.credit <= SUMMER_MAX_CREDIT && !c.lv) && gradeOf(y) <= c.gmax : y >= c.gmin && y <= c.gmax);

// ---------- interest recommendations (dialog) ----------
function interestIds() {
  const out = new Map(); // course id -> interest label
  INTERESTS.filter((i) => state.interests.includes(i.key)).forEach((i) => {
    i.paths.forEach((p) => p.steps.forEach((st) => st.ids.forEach((id) => out.has(id) || out.set(id, i.label))));
    i.extras.forEach((x) => out.has(x.id) || out.set(x.id, i.label));
  });
  return out;
}
// ---------- Course sequences (pathways from the guide's Endorsement Pathway pages, in interests.js) ----------
// Every pathway, once (a pathway can appear under more than one interest), and for each course the pathways it is in.
const PATHS = [], PATH_OF = new Map();
INTERESTS.forEach((i) => i.paths.forEach((p) => {
  if (PATHS.some((x) => x.name === p.name)) return;
  const path = { name: p.name, icon: i.icon, steps: p.steps };
  PATHS.push(path);
  p.steps.forEach((st, n) => st.ids.forEach((id) => { if (!PATH_OF.has(id)) PATH_OF.set(id, []); PATH_OF.get(id).push({ path, n }); }));
}));
const shortName = (id) => (BY_ID[id]?.name || id).replace(/\s*\((CTEC|CTE Center|FHS)[^)]*\)/g, "").replace(/ – .*$/, "");
const stepPlanned = (st) => st.ids.find((id) => R.P.some((p) => p.c.id === id));
// The pathway a course belongs to that the student has gone furthest in (or the first one).
function bestPath(id) {
  const list = PATH_OF.get(id) || [];
  return list.map((x) => ({ ...x, done: x.path.steps.filter(stepPlanned).length })).sort((a, b) => b.done - a.done)[0];
}
// The next unplanned step in each pathway the student has started, for grade y (used by the coach's quick picks).
function nextPathSteps(y) {
  return PATHS.filter((p) => p.steps.some(stepPlanned)).flatMap((p) => {
    const i = p.steps.findIndex((st) => !stepPlanned(st));
    if (i < 0) return [];
    return p.steps[i].ids.map((id) => BY_ID[id]).filter((c) => c && canPlace(c, y)).slice(0, 1).map((c) => ({ c, path: p, n: i }));
  });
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
  $("#recs").innerHTML = `
    <div class="hint" style="margin:0 0 8px">What are you interested in? Pick one or more.</div>
    <div class="ints">${INTERESTS.map((i) => `<button class="int ${state.interests.includes(i.key) ? "on" : ""}" data-int="${i.key}">${i.icon} ${esc(i.label)}</button>`).join("")}</div>
    <div class="rgrid">${chosen.map((i) => `
      <div class="rcard">
        <div class="rt">${i.icon} <b>${esc(i.label)}</b></div>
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
let pickBucket = "";
// The picker opens on a school year or a summer; the switch at the top flips between a grade and the summer after it.
function setPickYear(y) {
  const summer = isSummer(y), base = Math.floor(y);
  pickYear = y;
  $("#pickSummerRow").hidden = !summer;
  const sec = R.reqs.find((r) => r.k === pickBucket);
  $("#pickTitle").textContent = `Add a ${sec ? sec.label + " " : ""}course · ${GRADE_NAME[y]}`;
  // When: the school year or the summer after it (where the course goes); no summer after 12th
  $("#pickWhenRow").hidden = base === 12;
  $("#pickWhen").innerHTML = base === 12 ? "" : [base, base + 0.5].map((v) =>
    `<button type="button" class="fchip ${v === y ? "on" : ""}" role="radio" aria-checked="${v === y}" data-when="${v}" title="${esc(GRADE_NAME[v])}">${isSummer(v) ? "Summer" : v === 8 ? "Middle school" : "School year"}</button>`).join("");
}
function openPicker(y, bucket = "", { lv = "", q = "" } = {}) {
  pickBucket = bucket;
  setPickYear(y);
  $("#pickSearch").value = q;
  $("#pickLv").value = lv;
  $("#pickCounts").value = bucket;
  $("#pickMode").value = "";
  $("#cCounts").value = bucket === "elective" ? "" : bucket;
  renderPicker();
  $("#picker").showModal();
  $("#pickSearch").focus();
}
function fillsNeed(c) {
  const short = (b) => R.got[b] < R.need[b] && (!GROUP_OF[b] || R.got[GROUP_OF[b].k] < groupNeed(GROUP_OF[b]));
  if (c.parts) return c.parts.some((x) => short(x.o)) ? c.parts.map((x) => x.o).filter(short) : [];
  const out = c.opts.map((o) => o.b).filter((b) => short(b) && (b !== "wl" || !R.bestLang || c.lang === R.bestLang));
  if (c.tags.some((t) => CORE_TAGS.has(t) && !R.tags.has(t))) out.push("required course");
  return [...new Set(out)];
}
function renderPicker() {
  const q = $("#pickSearch").value.trim().toLowerCase();
  const lv = $("#pickLv").value, cnt = $("#pickCounts").value;
  // one switch for courses they can't take yet: wrong grade (or not offered that summer) and missing prerequisites
  // Show: available now (default), only what's still needed to graduate, or every course (also ones they can't take yet)
  const mode = $("#pickMode").value, onlyNeed = mode === "need", showAll = mode === "all";
  const SUBJ = [["", "All"], ["eng", "English"], ["math", "Math"], ["sci", "Science"], ["ss", BUCKET_LABEL.ss], ["wl", "World Language"],
    ["fa", BUCKET_LABEL.fa], ["pe", "PE"], ["tech", BUCKET_LABEL.tech], ["speech", "Speech"], ["health", "Health"], ["elective", "Electives"]]
    .filter(([k]) => !k || k === "elective" || needs()[k] > 0); // no Technology chip where it isn't required
  const LEVELS = [["", "Any"], ["REG", "On-level"], ["ADV", LV_LABEL.ADV + (CAT.some((c) => c.lv === "GT") ? " / GT" : "")], ["AP", "AP"], ["DC", "Dual Credit"], ["IB", "IB"]]
    .filter(([k]) => !k || k === "REG" || CAT.some((c) => c.lv === k || (k === "ADV" && c.lv === "GT"))); // only levels the catalog has
  const pill = (on, attrs, label) => `<button type="button" class="fchip ${on ? "on" : ""}" ${attrs}>${label}</button>`;
  $("#pickSubj").innerHTML = SUBJ.map(([k, l]) => pill(k === cnt, `role="radio" aria-checked="${k === cnt}" data-subj="${k}"`, l)).join("");
  $("#pickLvChips").innerHTML = LEVELS.map(([k, l]) => pill(k === lv, `role="radio" aria-checked="${k === lv}" data-lv="${k}"`, l)).join("");
  // prerequisites must be planned in an earlier year (summer school also requires its own, e.g. Biology for Medical Terminology)
  const hasPre = (c) => preOk(c, pickYear) && (!isSummer(pickYear) || (SUMMER_PRE[c.id] || []).every((t) => priorUnknown(pickYear) || R.P.some((q) => q.y < pickYear && q.c.tags.includes(t))));
  const can = (c) => eligible(c, pickYear) && hasPre(c) && gtFits(c);
  const inPlan = new Set(R.P.map((p) => p.c.id));
  const toks = q.split(/\s+/).filter(Boolean);
  // the search, level, subject and "still need" filters; whether they can take it now is separate
  const base = CAT.filter((c) => {
    if (!forMyClass(c)) return false;
    const cc = c.parts ? c.parts.map((x) => x.o) : c.opts.map((o) => o.b);
    if (cnt === "elective" ? cc.length : cnt && !cc.some((b) => rowAreas(cnt).includes(b))) return false;
    if (lv === "REG" ? c.lv : lv === "ADV" ? !["ADV", "GT"].includes(c.lv) : lv && c.lv !== lv) return false;
    const hay = (c.name + " " + c.dept + " " + (c.lv ? LV_LABEL[c.lv] : "") + " " + c.paths.join(" ") + " " + (SEARCH_WORDS[c.id] || "")).toLowerCase();
    if (toks.length && !toks.every((t) => hay.includes(t))) return false;
    if (onlyNeed && !fillsNeed(c).length) return false;
    return true;
  });
  const baseIds = new Set(base.map((c) => c.id));
  const SHOW = [["", "Available", isSummer(pickYear) ? (DISTRICT.summerList ? `Courses ${DISTRICT.short} summer school offers for this summer` : "Half- and one-credit on-level courses for this summer") : "Courses you can take this year"],
    ["need", "Needed to graduate", "Only courses that count toward a requirement you haven't met"],
    ["all", "All courses", isSummer(pickYear) ? (DISTRICT.summerList ? `Also courses ${DISTRICT.short} summer school doesn't offer (need counselor approval)` : "Also other courses (need counselor approval)") : "Also courses for other grades, or whose prerequisites aren't in an earlier year"]];
  $("#pickShow").innerHTML = SHOW.map(([k, l, t]) => pill(k === mode, `role="radio" aria-checked="${k === mode}" data-mode="${k}" title="${esc(t)}"`, l)).join("");
  FOR_YOU = interestIds();

  const row = (c, inPath) => {
    const planned = inPlan.has(c.id) && !c.rep, noRoom = !planned && !fits(pickYear, c.credit);
    const notYet = !atSchool(c) ? `Not at ${schoolName(mySchool())}` : !eligible(c, pickYear) ? (isSummer(pickYear) ? (DISTRICT.summerList ? `Not in ${DISTRICT.short} summer school · needs counselor approval` : "Needs counselor approval for summer") : `For grade${c.gmin === c.gmax ? "" : "s"} ${c.gmin === c.gmax ? c.gmin : c.gmin + "–" + c.gmax}`)
      : !hasPre(c) ? `Take ${c.pre.map((t) => TAG_LABEL[t] || t).join(" or ")} first` : "";
    const dis = planned || noRoom || (inPath && notYet); // in a pathway, later steps are shown for the sequence, not to add yet
    const counts = c.parts ? c.parts.map((x) => x.o) : c.opts.map((o) => o.b);
    const bp = !inPath && bestPath(c.id);
    return `<div class="opt ${dis ? "dis" : ""}" data-id="${c.id}">
      <div class="l"><div class="nm">${esc(c.name)}</div>
        <div class="meta">${notYet ? `<span class="chip later">${esc(notYet)}</span>` : ""}${gpaPill(c)}${c.lv ? `<span class="chip lv">${LV_LABEL[c.lv]}</span>` : ""}
          ${counts.length ? counts.map((b) => `<span class="chip cnt">${BUCKET_LABEL[b]}</span>`).join("") : `<span class="chip el">Elective</span>`}
          ${!mySchool() && onlyAt(c) ? `<span class="chip sch" title="Offered only at ${esc(c.sch.map(schoolName).join(", "))}">🏫 ${esc(c.sch.join(", "))}</span>` : ""}
          ${c.ag && DISTRICT.college ? `<span class="chip ag" title="Counts for UC/CSU a–g area ${c.ag}">a–g: ${c.ag}</span>` : ""}
          ${SUMMER_IDS.has(c.id) ? `<span class="chip sun" title="Offered in ${DISTRICT.short} summer school to students entering grade ${SUMMER_MIN[c.id]} or later">☀️ Summer: entering ${SUMMER_MIN[c.id]}th+</span>` : ""}
          ${bp ? `<span class="chip path" title="${esc(bp.path.name)}: ${esc(bp.path.steps.map((st) => st.ids.map(shortName).join(" or ")).join(" → "))}">${bp.path.icon} Step ${bp.n + 1} of ${bp.path.steps.length} · ${esc(bp.path.name)}</span>` : ""}</div>
        ${c.note ? `<div class="note">${esc(c.note)}</div>` : ""}
        ${!inPath && c.pre.length && !notYet ? `<div class="note">Usually taken after: ${esc(c.pre.map((t) => TAG_LABEL[t] || t).join(" or "))}</div>` : ""}
      </div>
      <div class="r">${crPlural(c.credit)}<br>Gr ${c.gmin === c.gmax ? c.gmin : c.gmin + "–" + c.gmax}${planned ? "<br><b>✓ In plan</b>" : noRoom ? "<br><b>Not enough open periods</b>" : ""}</div>
    </div>`;
  };

  // 1. Pathways (optional): the ones for their interests or already started, each course in step order.
  const shown = new Set();
  let pathHTML = "";
  const relevant = PATHS.filter((p) => p.steps.some(stepPlanned) ||
    INTERESTS.some((i) => state.interests.includes(i.key) && i.paths.some((x) => x.name === p.name)));
  if (relevant.length && !state.hidePaths) {
    const blocks = relevant.map((p) => {
      // a finished step shows just the course taken; the others list every choice that matches the filters
      const steps = p.steps.map((st, i) => ({ st, i, cs: (stepPlanned(st) ? [stepPlanned(st)] : st.ids.filter((id) => baseIds.has(id))).map((id) => BY_ID[id]).filter(Boolean) })).filter((x) => x.cs.length);
      if (!steps.some((x) => !stepPlanned(x.st))) return ""; // nothing left in it that matches the filters
      const done = p.steps.filter(stepPlanned).length, next = p.steps.findIndex((st) => !stepPlanned(st));
      steps.forEach((x) => x.cs.forEach((c) => shown.add(c.id)));
      return `<details class="pblock" open><summary>${p.icon} <b>${esc(p.name)}</b> <span>${done ? `${done} of ${p.steps.length} planned` : `${p.steps.length} steps`}</span></summary>
        ${steps.map(({ st, i, cs }) => `<div class="pstep-row ${stepPlanned(st) ? "done" : i === next ? "next" : ""}">
          <div class="pnum"><b>${stepPlanned(st) ? "✓" : i + 1}</b><small>${st.g}th</small>${i === next ? `<em>Next</em>` : ""}</div>
          <div class="pcs">${cs.map((c) => row(c, true)).join(`<div class="por">or</div>`)}</div></div>`).join("")}
      </details>`;
    }).join("");
    if (blocks) pathHTML = `<div class="phead"><h4>Pathways for you <span>Course sequences from the ${DISTRICT.short} guide. Optional.</span></h4><button type="button" class="link" data-ppaths="hide">Hide pathways</button></div>${blocks}`;
  } else if (relevant.length) {
    pathHTML = `<div class="phead"><span class="hint">Pathways are hidden.</span><button type="button" class="link" data-ppaths="show">Show pathways</button></div>`;
  }

  // 2. Everything else, by department; courses already shown in a pathway aren't repeated
  const list = base.filter((c) => !shown.has(c.id) && (showAll || can(c)));
  const ok = list.filter(can), later = list.filter((c) => !can(c));
  const groups = {};
  const mine = ok.filter((c) => FOR_YOU.has(c.id));
  if (mine.length) groups["Also good for your interests"] = mine;
  ok.filter((c) => !FOR_YOU.has(c.id)).forEach((c) => (groups[c.dept] ||= []).push(c));
  const away = later.filter((c) => !atSchool(c)), notNow = later.filter((c) => atSchool(c));
  if (notNow.length) groups[`Can't take yet in ${isSummer(pickYear) ? "the " + GRADE_NAME[pickYear].toLowerCase() : GRADE_NAME[pickYear]}`] = notNow; // only with the switch on
  if (away.length) groups[`At other ${DISTRICT.short} high schools`] = away;
  const rest = Object.entries(groups).map(([d, cs]) => `<h4>${esc(d)}</h4>` + cs.map((c) => row(c, false)).join("")).join("");
  $("#pickList").innerHTML = pathHTML || rest ? pathHTML + (pathHTML && rest ? `<h4 class="others">All other courses</h4>` : "") + rest
    : `<div class="mempty">No courses match these filters.<br><button type="button" class="sm" data-pclear>Clear filters</button>
    <div class="hint" style="margin-top:8px">Or add your own course below.</div></div>`;
  const n = new Set([...$("#pickList").querySelectorAll(".opt")].map((o) => o.dataset.id)).size;
  $("#pickCount").textContent = `${plural(n, "course")}${q || lv || cnt || mode ? " match" + (n === 1 ? "es" : "") : ""}`;
  $("#pickClear").hidden = !(q || lv || cnt || mode);
}

// ---------- welcome (onboarding) page ----------
// Shown on a fresh plan: name, graduation year and interests. It fills the same state the header
// and the Guide's Ideas tab use, then opens the Guide on Ideas for the chosen interests.
let wPicked = new Set(); // interest keys; "unsure" = Not sure yet

function renderWelcomeInts() {
  const opt = (key, icon, label, blurb) =>
    `<button type="button" class="wint ${wPicked.has(key) ? "on" : ""}" data-wint="${key}" aria-pressed="${wPicked.has(key)}"${blurb ? ` title="${esc(blurb)}"` : ""}>${icon} ${esc(label)}</button>`;
  $("#wInts").innerHTML = INTERESTS.map((i) => opt(i.key, i.icon, i.label, i.blurb)).join(""); // optional: no "Not sure yet" needed
}
let wScope = "all";
const renderScope = () => {
  document.querySelectorAll("[data-scope]").forEach((b) => { b.classList.toggle("on", b.dataset.scope === wScope); b.setAttribute("aria-checked", b.dataset.scope === wScope); });
  $("#wOneRow").hidden = wScope !== "one";
  $("#wScopeHint").textContent = wScope === "one" ? "Plan just one year now. You can move on to the next year anytime."
    : `Map out 9th through 12th grade (plus any ${DISTRICT.msCredit === false ? "courses taken in middle school" : "high school credit from middle school"}).`;
};
// the grade a student is in this school year, from their graduation year (8 = middle school)
// School years: from July on, "now" is the school year starting this fall.
const SY_NOW = new Date().getMonth() >= 6 ? nowYear : nowYear - 1;
const gradeNow = () => Math.min(12, Math.max(8, 9 + SY_NOW - state.start));
const syStart = (y) => state.start + (Math.floor(y) - 9); // fall the school year for grade y starts (8 = 8th grade)
const syLabel = (y) => `${syStart(y)}–${String(syStart(y) + 1).slice(2)}`;
const NOW_GRADES = [6, 7, 8, 9, 10, 11, 12];
const ord = (g) => g + "th";
// Modes: "new" asks who the plan is for (Myself, or My child with a list of children); "child" sets up one child's
// plan (a sibling added at the start, or one added later from the header).
let wMode = "new", wWho = null, wKids = [], wBack = null, wGt = null; // wGt: "yes" | "no" | null (not sure)
const gradeOpts = () => NOW_GRADES.map((g) => `<option value="${SY_NOW + 13 - g}">${ord(g)} grade${g < 9 ? " (middle school)" : ""}</option>`).join("");
function readKids() {
  document.querySelectorAll("#wKids .wkid").forEach((row, i) => {
    wKids[i] = { name: row.querySelector("input").value, grad: +row.querySelector("[data-k=grad]").value || null, gt: row.querySelector("[data-k=gt]").value || null };
  });
  // the import guesses grades from #wGrad, so it follows the first child's grade
  if (wKids[0]?.grad && $("#wGrad").value !== String(wKids[0].grad)) { $("#wGrad").value = String(wKids[0].grad); $("#wGrad").dispatchEvent(new Event("change")); }
}
function renderKids() {
  $("#wKids").innerHTML = wKids.map((k, i) => `<div class="wkid">
    <span class="wkn">Child ${i + 1}</span>
    <label class="wkf"><span>First name *</span><input placeholder="First name" maxlength="60" value="${esc(k.name)}"></label>
    <label class="wkf"><span>Grade now *</span><select data-k="grad"><option value="">Choose</option>${gradeOpts()}</select></label>
    <label class="wkf"${HAS_GT ? "" : " hidden"}><span>In GT?</span><select data-k="gt"><option value="">Not sure</option><option value="yes">Yes</option><option value="no">No</option></select></label>
    ${wKids.length > 1 ? `<button type="button" class="wkx" data-wkx="${i}" aria-label="Remove child ${i + 1}">✕</button>` : `<span class="wkx" aria-hidden="true"></span>`}
  </div>`).join("");
  document.querySelectorAll("#wKids .wkid").forEach((row, i) => {
    row.querySelector("[data-k=grad]").value = wKids[i].grad ? String(wKids[i].grad) : "";
    row.querySelector("[data-k=gt]").value = wKids[i].gt || "";
  });
}
// After a failed Continue: once every highlighted field is filled, drop the messages under them and by the button
function welcomeOk() {
  if (!document.querySelector("#wForm .need")) { $("#wGoErr").hidden = true; $("#wKidsErr").hidden = true; }
  else if (!document.querySelector("#wKids .need")) $("#wKidsErr").hidden = true;
}
// the welcome page's wording: for the student ("you") or about a child ("Ava")
function welcomeWords() {
  const forKid = wMode === "child" || wWho === "child";
  const many = wMode === "new" && wWho === "child";
  const first = many ? (wKids[0]?.name.trim() || "") : wMode === "child" ? $("#wName").value.trim() : "";
  const who = first || "your child";
  $("#wAbout").hidden = wMode !== "new";
  $("#wRest").hidden = wMode === "new" && !wWho;
  $("#wKidsQ").hidden = !many;
  $("#wNameQ").hidden = wMode !== "child";
  $("#wGradQ").hidden = many;
  $("#wGtQ").hidden = many || !HAS_GT; // with a list of children, each row has its own GT question; none without GT courses
  $("#wGtLabel").textContent = forKid ? `Is ${first || "your child"} in GT (Gifted & Talented)?` : "Are you in GT (Gifted & Talented)?";
  document.querySelectorAll("[data-gt]").forEach((b) => { const on = b.dataset.gt === (wGt || ""); b.classList.toggle("on", on); b.setAttribute("aria-checked", on); });
  $("#wTitle").textContent = wMode === "child" ? `👋 Let's set up ${first ? first + "'s" : "your child's"} plan` : "👋 Welcome to CourseLocker";
  $("#wLead").textContent = wMode === "child" ? "Just a few questions about your child." : "Let's get to know you first!";
  $("#wStuLegend").textContent = many ? (wKids.length > 1 ? "Your children" : "Your child") : forKid ? "Your child" : "Your grade";
  $("#wGradLabel").innerHTML = (forKid ? `Grade ${esc(first || "they're")}${first ? " is" : ""} in now` : "Grade you're in now") + ' <i class="req">*</i>';
  $("#wIntQ").textContent = forKid ? `What is ${who} interested in?` : "What are you interested in?";
  $("#wTakenQ").textContent = forKid ? `What high school courses has ${who} already taken?` : "What high school courses have you already taken?";
  const more = many ? wKids.slice(1).map((k) => k.name.trim() || "your other child") : [];
  $("#wForKid").hidden = !more.length;
  if (more.length) $("#wForKid").innerHTML = `The rest is about <b>${esc(who)}</b>. You'll answer for <b>${esc(more.join(" and "))}</b> when you open ${more.length > 1 ? "their plans" : "that plan"}.`;
  $("#wCancel").hidden = !wBack;
  document.querySelectorAll("[data-who]").forEach((b) => { b.classList.toggle("on", b.dataset.who === wWho); b.setAttribute("aria-checked", b.dataset.who === wWho); });
}
/** mode: "new" (who is this for?) or "child" (set up one child's plan). back: {pid, drop} to offer Cancel. */
function showWelcome(mode = "new", back = null) {
  wMode = mode; wBack = back;
  wWho = mode === "child" ? "child" : state.onboarded || state.name ? (state.who || "self") : null;
  wKids = [{ name: "", grad: null, gt: null }];
  wGt = state.gt || null;
  renderKids();
  $("#wWhoErr").hidden = $("#wKidsErr").hidden = $("#wGoErr").hidden = true;
  document.querySelectorAll("#wForm .need").forEach((el) => el.classList.remove("need", "flash-err"));
  $("#wYou").value = (state.who === "child" ? state.parent : state.name) || HOSTED?.name || "";
  $("#wName").value = wMode === "child" ? state.name || "" : "";
  $("#wIsd").innerHTML = Object.values(DISTRICTS).map((d) => `<option value="${d.id}">${esc(d.name)}</option>`).join(""); // every district in the registry
  $("#wIsd").value = ISD; // the district whose catalog is loaded
  $("#wSchoolQ").hidden = !SCHOOLS.length; // which high school (SRVUSD: courses differ by school)
  $("#wSchool").innerHTML = `<option value="">Not sure yet</option>` + SCHOOLS.map((x) => `<option value="${x.id}">${esc(x.name)}</option>`).join("");
  $("#wSchool").value = mySchool() || "";
  // the menu's value is the graduation year; pick the closest grade if the saved one is out of range
  const grads = NOW_GRADES.map((g) => SY_NOW + 13 - g);
  $("#wGrad").value = String(grads.reduce((a, b) => Math.abs(b - (state.start + 4)) < Math.abs(a - (state.start + 4)) ? b : a));
  $("#wGrad").onchange();
  wScope = state.focus === "all" ? "all" : "one";
  $("#wOne").value = String(state.focus === "all" ? gradeNow() : state.focus);
  renderScope();
  wPicked = new Set(state.interests);
  $("#wNameErr").hidden = $("#wYouErr").hidden = $("#wIntErr").hidden = $("#wImpErr").hidden = true;
  impReset();
  restoreDraft();
  renderWelcomeInts();
  welcomeWords();
  $("#welcome").hidden = false;
  $("#welcome").scrollTop = 0;
  (wMode === "child" ? $("#wName") : !$("#wYou").value ? $("#wYou") : !wWho ? $("#wWho button") : $("#wGrad")).focus();
}
// Choosing another district reloads the page with its catalog. The welcome answers so far are kept (sessionStorage).
const welcomeDraft = () => ({ you: $("#wYou").value, name: $("#wName").value, grad: $("#wGrad").value, who: wWho, kids: wKids, school: $("#wSchool").value,
  gt: wGt, scope: wScope, one: $("#wOne").value, picked: [...wPicked] });
function restoreDraft() {
  let d; try { d = JSON.parse(sessionStorage.getItem("cl-welcome") || "null"); sessionStorage.removeItem("cl-welcome"); } catch {}
  if (!d) return;
  $("#wYou").value = d.you || ""; $("#wName").value = d.name || "";
  if (d.grad) { $("#wGrad").value = d.grad; $("#wGrad").onchange(); }
  if (wMode !== "child") wWho = d.who; wKids = d.kids?.length ? d.kids : wKids; wGt = d.gt ?? null;
  wScope = d.scope || wScope; if (d.one) $("#wOne").value = d.one;
  wPicked = new Set(d.picked || []);
  if (d.school != null) $("#wSchool").value = d.school;
  renderKids(); renderScope();
}
function changeDistrict() {
  const v = $("#wIsd").value; if (v === ISD) return;
  const n = ALL_Y.reduce((a, y) => a + state.years[y].filter((e) => !e.custom).length, 0);
  if (n && !confirm(`${DISTRICTS[v].name} has its own course catalog, so the ${plural(n, "course")} already in this plan will be removed.`)) { $("#wIsd").value = ISD; return; }
  if (n) ALL_Y.forEach((y) => (state.years[y] = state.years[y].filter((e) => e.custom)));
  state.isd = v;
  reloadFor(v, welcomeDraft());
}
// A parent adds a child later: a new, empty plan; Cancel goes back to the child they were on.
function addChild() {
  const back = state.pid, wasSelf = !isParent();
  state = Object.assign(fresh(), { pid: uid(), who: "child", parent: state.who === "child" ? state.parent : state.name, others: [...(state.others || []), planOnly(state)] });
  syncHeader(); render();
  showWelcome("child", { pid: back, drop: true, wasSelf });
}
function setupWelcome() {
  $("#wIsd").onchange = changeDistrict;
  // Asked as the grade they're in now; stored as the graduation year (start = graduation year − 4).
  $("#wGrad").innerHTML = gradeOpts();
  $("#wWho").onclick = (e) => {
    const b = e.target.closest("[data-who]"); if (!b) return;
    wWho = b.dataset.who; $("#wWhoErr").hidden = true; $("#wWho").classList.remove("need", "flash-err"); welcomeOk();
    welcomeWords();
    (wWho === "child" ? $("#wKids input") : $("#wGrad")).focus();
  };
  $("#wKids").oninput = (e) => { readKids(); if (e.target.value.trim()) e.target.classList.remove("need", "flash-err"); welcomeOk(); welcomeWords(); };
  $("#wKids").onchange = (e) => { readKids(); if (e.target.value) e.target.classList.remove("need", "flash-err"); welcomeOk(); };
  $("#wKids").onclick = (e) => { const x = e.target.closest("[data-wkx]"); if (!x) return; readKids(); wKids.splice(+x.dataset.wkx, 1); renderKids(); welcomeWords(); };
  $("#wKidAdd").onclick = () => { readKids(); wKids.push({ name: "", grad: null, gt: null }); renderKids(); welcomeWords(); [...document.querySelectorAll("#wKids input")].pop().focus(); };
  $("#wCancel").onclick = () => {
    const { pid, drop, wasSelf } = wBack; wBack = null;
    const gone = state.pid;
    $("#welcome").hidden = true;
    switchTo(pid);
    if (drop) state.others = state.others.filter((p) => p.pid !== gone);
    if (wasSelf && !state.others.length) { state.who = "self"; delete state.others; } // changed their mind: back to a student's plan
    syncHeader(); render();
  };
  $("#wGrad").onchange = () => {
    const grad = +$("#wGrad").value, start = grad - 4;
    $("#wGradHint").textContent = `Class of ${grad}. 9th grade ${start <= SY_NOW ? "started" : "starts"} in fall ${start}.` +
      (new Date().getMonth() >= 5 && new Date().getMonth() <= 7 ? " On summer break? Pick the grade you're starting this fall." : "");
  };
  $("#wInts").onclick = (e) => {
    const k = e.target.closest("[data-wint]")?.dataset.wint; if (!k) return;
    if (k === "unsure") wPicked = wPicked.has("unsure") ? new Set() : new Set(["unsure"]);
    else { wPicked.delete("unsure"); wPicked.has(k) ? wPicked.delete(k) : wPicked.add(k); }
    $("#wIntErr").hidden = true;
    renderWelcomeInts();
  };
  $("#wOne").innerHTML = ALL_Y.map((y) => `<option value="${y}">${GRADE_NAME[y]}</option>`).join("");
  $("#wGt").onclick = (e) => { const b = e.target.closest("[data-gt]"); if (b) { wGt = b.dataset.gt || null; welcomeWords(); } };
  $("#wScope").onclick = (e) => {
    const b = e.target.closest("[data-scope]"); if (!b) return;
    wScope = b.dataset.scope; renderScope();
    if (wScope === "one") { state.start = +$("#wGrad").value - 4; $("#wOne").value = String(gradeNow()); $("#wOne").focus(); }
  };
  $("#wName").oninput = () => { $("#wNameErr").hidden = true; $("#wName").classList.remove("need", "flash-err"); welcomeOk(); welcomeWords(); };
  $("#wYou").oninput = () => { $("#wYouErr").hidden = true; $("#wYou").classList.remove("need", "flash-err"); welcomeOk(); };
  $("#wForm").onsubmit = (e) => {
    e.preventDefault();
    const you = $("#wYou").value.trim();
    const many = wMode === "new" && wWho === "child";
    if (many) readKids();
    const kids = many ? wKids.map((k) => ({ name: k.name.trim(), grad: k.grad, gt: k.gt })) : [];
    const name = many ? kids[0]?.name : wMode === "child" ? $("#wName").value.trim() : you;
    const grad = many ? kids[0]?.grad : +$("#wGrad").value;
    // Check every required field at once and flash all the empty ones (not one at a time)
    const missing = [];
    if (wMode === "new" && !you) { missing.push($("#wYou")); $("#wYouErr").hidden = false; }
    if (wMode === "new" && !wWho) { missing.push($("#wWho")); $("#wWhoErr").hidden = false; }
    if (many) {
      document.querySelectorAll("#wKids .wkid").forEach((row) => {
        const n = row.querySelector("input"), g = row.querySelector("[data-k=grad]");
        if (!n.value.trim()) missing.push(n);
        if (!g.value) missing.push(g);
      });
      const noName = kids.some((k) => !k.name), noGrade = kids.some((k) => !k.grad);
      $("#wKidsErr").textContent = noName && noGrade ? "Enter each child's first name and grade now." : noName ? "Enter each child's first name." : "Choose each child's grade now.";
      $("#wKidsErr").hidden = !noName && !noGrade;
    }
    if (wMode === "child" && !name) { missing.push($("#wName")); $("#wNameErr").hidden = false; }
    $("#wIntErr").hidden = true; // interests are optional
    if (missing.length) {
      document.querySelectorAll("#wForm .need").forEach((el) => el.classList.remove("need", "flash-err"));
      missing.forEach((el) => { el.classList.add("need"); void el.offsetWidth; el.classList.add("flash-err"); });
      $("#wGoErr").textContent = missing.length === 1 ? "Please fill in the highlighted field." : `Please fill in the ${missing.length} highlighted fields.`;
      $("#wGoErr").hidden = false;
      missing[0].scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      (missing[0].matches("input, select") ? missing[0] : missing[0].querySelector("button")).focus({ preventScroll: true });
      return;
    }
    $("#wGoErr").hidden = true;
    const ints = INTERESTS.filter((i) => wPicked.has(i.key));
    state.gt = many ? kids[0].gt : wGt;
    if (!state.gt) delete state.gt;
    if (SCHOOLS.length && $("#wSchool").value) state.school = $("#wSchool").value; else delete state.school;
    Object.assign(state, { name, isd: $("#wIsd").value, start: grad - 4, interests: ints.map((i) => i.key),
      focus: wScope === "all" ? "all" : +$("#wOne").value, who: wWho });
    if (wMode === "new") { if (wWho === "child") state.parent = you; else delete state.parent; }
    // the other children: their own plans, set up when the parent opens them
    if (many) state.others = [...(state.others || []), ...kids.slice(1).map((k) => Object.assign(fresh(), { pid: uid(), name: k.name, start: k.grad - 4, parent: you }, k.gt ? { gt: k.gt } : {}))];
    if (state.who === "self") delete state.others;
    wBack = null;
    const added = impApply(); // courses from the school's website, if any; the student fixes years by dragging
    state.onboarded = true;
    state.startFlow = true; // the Start here card walks this new plan year by year
    if (ints.length) state.endorse = ints[0].endorse; // kept for the requirement engine; not shown
    $("#welcome").hidden = true;
    syncHeader(); render();
    window.scrollTo(0, 0); // the welcome form scrolls; start the plan at its top
    const phone = matchMedia("(max-width:700px)").matches;
    const kid = isParent();
    const hi = kid ? `<b>${esc(name)}</b>'s plan is ready.${state.others?.length ? " Switch children with the menu at the top." : ""}` : `Welcome, ${esc(name)}!`;
    const took = added ? ` Added ${added} course${added > 1 ? "s" : ""} ${kid ? "already taken" : "you've taken"}.` : "";
    if (state.focus !== "all") return toast(`${hi}${took} Open Pathfinder for step-by-step help with ${isSummer(state.focus) ? "the summer" : GRADE_NAME[state.focus]}.`);
    // On phones Pathfinder is a sheet that would cover the plan: show the plan and its Start here card instead
    if (phone) return toast(`${hi}${took}`);
    if (ints.length) setGuide(true, "ideas"); // course ideas for their interests, beside the plan
    if (!ints.length || added || kid) toast(`${hi}${took}${ints.length ? "" : " Open Pathfinder → Ideas anytime to explore by interest."}`);
  };
  $("#impReview").addEventListener("change", () => ($("#wImpErr").hidden = true));
  setupImport();
}

// ---------- Drag a course to another year ----------
// Pointer events, so it works with a mouse (drag) and on touch screens (press and hold, then drag).
// Dropping on a grade or a summer moves the course there; a full year (8 periods) refuses it, like every add path.
function setupDrag() {
  let d = null, justDragged = false;
  const HOLD_MS = 350;
  const entryOf = (y, id) => state.years[y].find((x) => x.uid === id);
  const creditOf = (e) => (e.custom ? +e.custom.credit : BY_ID[e.id]?.credit || 0);
  const nameOf = (e) => e.custom?.name ?? BY_ID[e.id]?.name ?? "this course";
  const targetAt = (x, y) => document.elementFromPoint(x, y)?.closest("#plan .ysummer, #plan .ycard") || null;
  const clearMarks = () => document.querySelectorAll(".drop-ok, .drop-no").forEach((el) => el.classList.remove("drop-ok", "drop-no"));

  function begin() {
    d.started = true;
    const r = d.el.getBoundingClientRect();
    d.dx = d.x - r.left; d.dy = d.y - r.top;
    const g = d.el.cloneNode(true);
    g.classList.add("drag-ghost"); g.classList.remove("flash", "dragging"); g.removeAttribute("data-drag");
    g.style.setProperty("--c", getComputedStyle(d.el).getPropertyValue("--c"));
    g.style.width = r.width + "px";
    document.body.appendChild(g);
    d.ghost = g;
    document.querySelectorAll(`[data-drag="${d.from}:${d.uid}"]`).forEach((el) => el.classList.add("dragging"));
    document.body.classList.add("is-dragging");
    if (navigator.vibrate && d.touch) navigator.vibrate(10);
    move(d.x, d.y);
  }
  function move(x, y) {
    d.x = x; d.y = y;
    if (!d.started) return;
    d.ghost.style.left = x - d.dx + "px"; d.ghost.style.top = y - d.dy + "px";
    const t = targetAt(x, y);
    if (t !== d.target) {
      clearMarks();
      d.target = t;
      if (t) { const to = +t.dataset.y; if (to !== d.from) t.classList.add(fits(to, d.credit) ? "drop-ok" : "drop-no"); }
    }
    // scroll the page when dragging near the top or bottom edge
    const edge = 70;
    if (y < edge) window.scrollBy(0, -14); else if (y > innerHeight - edge) window.scrollBy(0, 14);
  }
  function end(drop) {
    clearTimeout(d.timer);
    if (d.started) {
      justDragged = true; setTimeout(() => (justDragged = false), 50);
      d.ghost.remove();
      document.querySelectorAll(".dragging").forEach((el) => el.classList.remove("dragging"));
      document.body.classList.remove("is-dragging");
      clearMarks();
      if (drop && d.target) moveEntry(d.from, +d.target.dataset.y, d.uid);
    }
    d = null;
  }
  function moveEntry(from, to, id) {
    if (from === to) return;
    const e = entryOf(from, id); if (!e) return;
    if (!fits(to, creditOf(e))) return toast(noRoomMsg(to, nameOf(e), creditOf(e)));
    state.years[from] = state.years[from].filter((x) => x.uid !== id);
    state.years[to].push(e);
    lastAdded = id;
    render();
    const back = () => { state.years[to] = state.years[to].filter((x) => x.uid !== id); state.years[from].push(e); lastAdded = id; render(); };
    const done = () => {
      const p = R.P.find((q) => q.e.uid === id);
      toast(`Moved <b>${esc(nameOf(e))}</b> to ${GRADE_NAME[to]}${p?.warn.length ? ` · ⚠️ ${esc(p.warn[0])}` : ""}`, back);
    };
    // a course FISD summer school doesn't offer: ask whether the counselor approved it (Cancel puts it back)
    const c = courseOf(e);
    if (!e.appr && needsSummerOk(c, to)) return askSummerOk(c, to, { yes: (note) => { e.appr = { note }; render(); done(); }, no: done, cancel: back });
    done();
  }

  $("#plan").addEventListener("pointerdown", (ev) => {
    const el = ev.target.closest(".card[data-drag]");
    if (!el || ev.target.closest("button, a, summary") || (ev.pointerType === "mouse" && ev.button !== 0)) return;
    const [from, id] = el.dataset.drag.split(":");
    const e = entryOf(from, id); if (!e) return;
    d = { el, from: +from, uid: id, credit: creditOf(e), x: ev.clientX, y: ev.clientY, x0: ev.clientX, y0: ev.clientY, touch: ev.pointerType !== "mouse", started: false, target: null };
    if (d.touch) d.timer = setTimeout(() => d && !d.started && begin(), HOLD_MS);
  });
  window.addEventListener("pointermove", (ev) => {
    if (!d) return;
    const far = Math.hypot(ev.clientX - d.x0, ev.clientY - d.y0);
    if (!d.started) {
      if (d.touch) { if (far > 8) end(false); return; } // moved before the hold: it's a scroll
      if (far < 5) return;
      d.x = ev.clientX; d.y = ev.clientY; begin();
    }
    move(ev.clientX, ev.clientY);
  });
  window.addEventListener("pointerup", () => d && end(true));
  window.addEventListener("pointercancel", () => d && end(false));
  window.addEventListener("keydown", (ev) => { if (ev.key === "Escape" && d) end(false); });
  // while a course is held on a touch screen, the finger moves it instead of scrolling the page
  document.addEventListener("touchmove", (ev) => { if (d?.started) ev.preventDefault(); }, { passive: false });
  document.addEventListener("contextmenu", (ev) => { if (d?.started) ev.preventDefault(); });
  document.addEventListener("click", (ev) => { if (justDragged) { ev.stopPropagation(); ev.preventDefault(); } }, true);
}

// ---------- Events ----------
// publik's "Report a Bug" button (public/publik-report.js, required on every publik app): top right, left of the menu
// avatar, and on the welcome page left of Sign out. No reply-time promise: nobody has committed to answering in 24 hours.
const REPORT_WORDS = { emailHint: "So we can reply to you", reply: "We'll reply to the email you gave." };
function setupReport() {
  if (!window.PublikReport) return;
  const colors = { bg: "#ffffff", surface: "#eef5f3", text: "#12302d", muted: "#4f6664", line: "#dcebe8" };
  const base = { app: "CourseLocker", version: "1.0.0", platform: "web", colors, lang: REPORT_WORDS };
  PublikReport.mount({ ...base, before: "#moreMenu" });
  if (HOSTED) PublikReport.mount({ ...base, before: "#wSignOut" });
}
function init() {
  setupReport();
  setupChat();
  const sy = $("#startYear");
  for (let y = nowYear - 3; y <= nowYear + 4; y++) sy.insertAdjacentHTML("beforeend", `<option value="${y}">${y + 4} (9th grade starts fall ${y})</option>`);
  syncHeader();

  $("#stuName").oninput = (e) => { state.name = e.target.value; save(); };
  $("#stuName").onchange = () => { syncHeader(); render(); };
  $("#kidSel").onchange = (e) => { const v = e.target.value; if (v === "+") { e.target.value = state.pid; addChild(); } else switchTo(v); };
  $("#btnAddKid").onclick = () => {
    // a student account becoming a parent's: the plan they have now becomes their first child's plan
    if (!isParent() && !confirm(`Planning for your children? ${state.name ? `This plan (${state.name}) ` : "The plan you have now "}becomes your first child's plan, and you can add more children. Your courses stay as they are.`)) return;
    addChild();
  };
  $("#btnRmKid").onclick = () => {
    if (!confirm(`Remove ${kidName(state)}'s plan? This deletes it for good.`)) return;
    const next = [...state.others].sort((a, b) => pidNum(a) - pidNum(b))[0];
    state = Object.assign(upgrade(next), { who: "child", others: state.others.filter((p) => p !== next) });
    chatMsgs = []; syncHeader(); render();
    if (!state.onboarded) showWelcome("child");
  };
  if (matchMedia("(hover: none)").matches) $("#planTip").textContent = "Press and hold a course to move it to another year.";
  setupDrag();
  sy.onchange = (e) => { state.start = +e.target.value; render(); };
  const tot = (p) => crd(needTotal(p));
  $("#program").closest("label").hidden = !DISTRICT.plans.FHSP; // one graduation plan (SRVUSD): no menu
  $("#program").closest("label").previousElementSibling.hidden = !DISTRICT.plans.FHSP;
  $("#schoolRow").hidden = !SCHOOLS.length;
  $("#schoolSel").innerHTML = `<option value="">Not sure yet</option>` + SCHOOLS.map((x) => `<option value="${x.id}">${esc(x.name)}</option>`).join("");
  $("#schoolSel").onchange = (e) => { if (e.target.value) state.school = e.target.value; else delete state.school; render(); };
  $("#program").options[0].textContent = `Distinguished + Endorsement (${tot("DLA")} credits, default)`;
  $("#program").options[1].textContent = `Foundation only (${tot("FHSP")} credits, needs approval)`;
  $("#program").onchange = (e) => { state.program = e.target.value; render(); };

  $("#tracker").onclick = (e) => {
    const t = e.target.closest("[data-jump]"); if (!t) return;
    const k = t.dataset.jump;
    const els = document.querySelectorAll(rowAreas(k).map((b) => `[data-row="${b}"] .card`).join(","));
    if (!els.length) {
      // nothing counts toward it yet: open the course list filtered to that requirement for the first year with room
      const y = YEARS.slice(1).find((y) => R.yearWarn[y].cr < DAY.full) || 9;
      return openPicker(y, k);
    }
    els[0].scrollIntoView({ behavior: "smooth", block: "center" });
    els.forEach((el) => { el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash"); });
  };
  // coach: add a suggested course, open the list, or skip a step
  $("#coach").onclick = (e) => {
    const t = e.target.closest("button"); if (!t) return;
    if (t.dataset.cadd) { const [id, y] = t.dataset.cadd.split(":"); addEntry(+y, { id }); }
    if (t.dataset.cmore) { const [y, b, lv, q] = t.dataset.cmore.split(":"); openPicker(+y, b, { lv, q }); }
    if (t.dataset.cskip) { state.coachSkip = [...(state.coachSkip || []), t.dataset.cskip]; render(); }
    if (t.dataset.creset !== undefined) { state.coachSkip = []; render(); }
    if (t.dataset.cgo) { state.focus = t.dataset.cgo === "all" ? "all" : +t.dataset.cgo; render(); window.scrollTo({ top: 0, behavior: "smooth" }); }
  };
  $("#btnGuide").onclick = () => setGuide(!state.guideOpen);
  $("#guideClose").onclick = () => setGuide(false);
  $(".gtabs").onclick = (e) => { const b = e.target.closest("[data-gtab]"); if (b) setGuide(true, b.dataset.gtab); };
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && state.guideOpen && !document.querySelector("dialog[open]")) setGuide(false); });
  $("#focusSel").innerHTML = `<option value="all">All years (High School Plan)</option>` + ALL_Y.map((y) => `<option value="${y}">${GRADE_NAME[y]}</option>`).join("");
  ["#focusPrev", "#focusNext"].forEach((id) => ($(id).onclick = (e) => { state.focus = +e.currentTarget.dataset.go; render(); }));
  $("#focusSel").onchange = (e) => { state.focus = e.target.value === "all" ? "all" : +e.target.value; render(); };
  // grid + summer: add / remove
  $("main").addEventListener("click", (e) => {
    const a = e.target.closest("[data-add]"), r = e.target.closest("[data-rm]");
    if (a) { const [y, b] = a.dataset.add.split(":"); openPicker(+y, b); }
    if (r) { const [y, u] = r.dataset.rm.split(":"); state.years[y] = state.years[y].filter((x) => x.uid !== u); render(); }
    if (e.target.closest("[data-start-guide]")) setGuide(true, "next");
    const sd = e.target.closest("[data-start-done]"); if (sd) startNext(+sd.dataset.startDone);
    const ed = e.target.closest("[data-edit]");
    if (ed) { const [y, u] = ed.dataset.edit.split(":"); openEdit(+y, u); }
  });
  setupEdit();
  setupAppr();

  // recommendations dialog
  $("#recs").onclick = (e) => {
    const t = e.target.closest("button"); if (!t) return;
    if (t.dataset.int) { const k = t.dataset.int; state.interests = state.interests.includes(k) ? state.interests.filter((x) => x !== k) : [...state.interests, k]; }
    if (t.dataset.radd) { const [id, g] = t.dataset.radd.split(":"); if (!addCourse(id, +g) && !fits(+g, BY_ID[id].credit)) toast(noRoomMsg(+g, BY_ID[id].name, BY_ID[id].credit)); }
    if (t.dataset.rpath) {
      const [k, pi] = t.dataset.rpath.split(":");
      const full = [];
      INTERESTS.find((i) => i.key === k).paths[+pi].steps.forEach((st) => {
        if (st.ids.some((id) => R.P.some((p) => p.c.id === id) || state.years[st.g].some((e) => e.id === id))) return;
        if (!addCourse(st.ids[0], st.g) && !fits(st.g, BY_ID[st.ids[0]].credit)) full.push(GRADE_NAME[st.g]);
        R = evaluate();
      });
      if (full.length) toast(`Skipped ${full.join(", ")}: no open periods left. Remove a course there to add it.`);
    }
    render();
  };

  // picker
  $("#pickList").onclick = (e) => {
    const o = e.target.closest(".opt");
    if (!o || o.classList.contains("dis")) return;
    const c = BY_ID[o.dataset.id], y = pickYear;
    const add = (extra) => { if (addEntry(y, { id: c.id, ...extra })) $("#picker").close(); else renderPicker(); };
    if (needsSummerOk(c, y)) return askSummerOk(c, y, { yes: (note) => add({ appr: { note } }), no: () => add({}) });
    // added: back to the plan (the toast says where it went and offers Undo); no room: stay so they can pick another
    add({});
  };
  $("#pickSearch").oninput = renderPicker;
  $("#pickSubj").onclick = (e) => { const b = e.target.closest("[data-subj]"); if (b) { $("#pickCounts").value = b.dataset.subj; renderPicker(); } };
  $("#pickLvChips").onclick = (e) => { const b = e.target.closest("[data-lv]"); if (b) { $("#pickLv").value = b.dataset.lv; renderPicker(); } };
  $("#pickShow").onclick = (e) => { const b = e.target.closest("[data-mode]"); if (b) { $("#pickMode").value = b.dataset.mode; renderPicker(); } };
  const clearFilters = () => { $("#pickSearch").value = ""; $("#pickLv").value = ""; $("#pickCounts").value = "";
    $("#pickMode").value = ""; renderPicker(); };
  $("#pickClear").onclick = clearFilters;
  $("#pickList").addEventListener("click", (e) => {
    const pp = e.target.closest("[data-ppaths]");
    if (pp) { state.hidePaths = pp.dataset.ppaths === "hide"; save(); return renderPicker(); }
    if (!e.target.closest("[data-pclear]")) return;
    clearFilters();
  });
  $("#pickWhen").onclick = (e) => { const b = e.target.closest("[data-when]"); if (b) { setPickYear(+b.dataset.when); renderPicker(); } };
  $("#pickClose").onclick = () => $("#picker").close();
  $("#picker").onclick = (e) => { if (e.target.id === "picker") $("#picker").close(); };
  $("#cAdd").onclick = () => {
    const name = $("#cName").value.trim();
    if (!name) return $("#cName").focus();
    if (!addEntry(pickYear, { custom: { name, credit: +$("#cCredit").value, counts: $("#cCounts").value } })) return;
    $("#picker").close();
    $("#cName").value = ""; $("#cMean").hidden = true; renderPicker();
  };

  // ⋯ menu
  $("#moreMenu").addEventListener("click", (e) => { if (e.target.closest(".pop button")) $("#moreMenu").open = false; });
  document.addEventListener("click", (e) => { if (!e.target.closest("#moreMenu")) $("#moreMenu").open = false; });
  $("#btnPrint").onclick = () => window.print();
  if (HOSTED) {
    $("#acctEmail").textContent = HOSTED.email;
    $("#acct").hidden = false;
    // also on the welcome page, which covers the ⋯ menu (e.g. signed in with the wrong Google account)
    $("#wAcctEmail").textContent = `Signed in as ${HOSTED.email}`;
    $("#wAcct").hidden = false;
    $("#btnSignOut").onclick = $("#wSignOut").onclick = async () => {
      if (saveTimer) await saveNow();
      await fetch("/api/auth/logout", { method: "POST", headers: { "x-planner": "1" } }).catch(() => {});
      location.assign("/");
    };
  }
  $("#btnReset").onclick = () => {
    if (isParent() && state.others?.length) {
      // a parent with other children: clear only this child's plan
      if (!confirm(`Clear ${kidName(state)}'s plan and start it over? Your other children's plans stay.`)) return;
      state = Object.assign(fresh(), { pid: state.pid, name: state.name, start: state.start, who: "child", others: state.others });
      syncHeader(); render(); return showWelcome("child");
    }
    if (confirm("Clear the whole plan and start over?")) { state = fresh(); syncHeader(); render(); showWelcome("new"); }
  };
  $("#btnExport").onclick = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${(state.name || "my").replace(/\W+/g, "-")}-high-school-plan.json`;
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
  if (!state.onboarded) showWelcome(isParent() ? "child" : "new");
}

// ---------- AI planning assistant (Ask AI) ----------
// The conversation lives only in this page; each question sends the recent messages and a text summary of the plan
// to /api/chat (the AI runs through the student's publik account). [[add:id:year]] in a reply becomes an Add button.
// The rest of the app needs only Google sign-in. Sign in with publik is asked for here, the first time the student
// opens the assistant: GET /api/publik/status gives this student's publik sign-in link, then the page polls until done.
let chatMsgs = [], chatBusy = false;
let publik = { state: HOSTED?.publik ? "claimed" : "unknown", claimUrl: null, message: null, waiting: false, timer: 0 };
async function publikCheck() {
  const r = await fetch("/api/publik/status", { credentials: "same-origin", cache: "no-store" }).then((x) => x.json()).catch(() => null);
  if (!r) return { state: "unreachable", message: "Couldn't reach the planner. Check your connection and try again." };
  return r;
}
/** Opening the assistant: make sure the student is signed in with publik, else show the sign-in step in the panel. */
async function publikGate() {
  if (!HOSTED || publik.state === "claimed") return renderChat();
  publik.state = "checking"; renderChat();
  const r = await publikCheck();
  if (r.state === "signed_out") return location.reload();
  publik = { ...publik, state: r.state, claimUrl: r.claimUrl ?? null, message: r.message ?? null };
  renderChat();
  if (publik.state === "claimed") $("#chatIn").focus();
}
function publikWait() {
  clearTimeout(publik.timer);
  publik.waiting = true; renderChat();
  const end = Date.now() + 10 * 60_000;
  const tick = async () => {
    const r = await publikCheck();
    if (r.state === "claimed") { publik = { ...publik, state: "claimed", waiting: false }; renderChat(); return $("#chatIn").focus(); }
    if (Date.now() < end && publik.state !== "claimed") publik.timer = setTimeout(tick, 3000);
    else { publik.waiting = false; renderChat(); }
  };
  publik.timer = setTimeout(tick, 3000);
}
function renderPublikGate() {
  const log = $("#chatLog");
  if (publik.state === "checking") { log.innerHTML = `<div class="chat-start"><p>One moment…</p></div>`; return; }
  if (publik.state === "unreachable") {
    log.innerHTML = `<div class="chat-start"><p>${esc(publik.message || "Publik is not reachable right now.")}</p>
      <button type="button" class="primary" data-publik-retry>Try again</button></div>`;
    return;
  }
  const back = new URL("/?chat=1", location.href).href;
  const href = publik.claimUrl ? publik.claimUrl + (publik.claimUrl.includes("?") ? "&" : "?") + "return_to=" + encodeURIComponent(back) : "";
  log.innerHTML = `<div class="chat-start publik-gate">
    <h3>Unlock the AI assistant</h3>
    <p><b>CourseLocker is free.</b> AI use is paid through <b>Publik</b>, which powers open-source apps like CourseLocker with low-cost AI credits.</p>
    <div class="publik-price">
      <div class="pp-big">Free for 7 days</div>
      <div class="pp-then">then $8/month · cancel anytime</div>
      <div class="pp-vs">Most AI apps cost about $23/month</div>
    </div>
    <ul class="publik-why">
      <li><b aria-hidden="true">✓</b> Ask what to take next year, about GPA, summer school and more</li>
      <li><b aria-hidden="true">✓</b> Use the same credits in other open-source apps on Publik, and drop paid AI subscriptions</li>
      <li><b aria-hidden="true">✓</b> Takes a minute, then you're back here</li>
    </ul>
    ${href ? `<a class="btn primary" id="publikGo" href="${esc(href)}" target="_blank" rel="noopener">Continue with Publik</a>` : `<button type="button" class="primary" data-publik-retry>Try again</button>`}
    <p class="publik-fine">Free week is for people new to Publik and needs a card. No charge for 7 days.</p>
    ${publik.waiting ? `<p class="publik-note">⏳ Finish on the Publik page. Your chat opens here when you're done.</p>` : ""}
    <p class="publik-skip">Not now? Close this. Your plan works without it.</p>
  </div>`;
}
function planSummary() {
  const yrs = ALL_Y.map((y) => {
    const cs = state.years[y].map((e) => { const c = courseOf(e); return c ? `${c.name}${c.custom ? "" : ` [${c.id}]`}` : null; }).filter(Boolean);
    const head = isSummer(y) ? `${GRADE_NAME[y]} (summer ${state.start + (y - 8.5)})` : `${GRADE_NAME[y]} (${syLabel(y)})`;
    const load = limited(y) ? `, ${fmt(periodsUsed(y))} of ${DAY.full} periods${DAY.max > DAY.full ? ` (up to ${DAY.max})` : ""}` : "";
    return `${head}${load}: ${cs.length ? cs.join("; ") : "nothing planned"}`;
  });
  const reqs = R.reqs.map((r) => {
    const st = reqStatus(r);
    return `${r.label}: ${crd(r.got)} of ${crd(r.need)}${r.ok ? " (done)" : ` (${st.txt}${st.missing.length ? `; still needs ${st.missing.join(", ")}` : ""})`}`;
  });
  const ints = INTERESTS.filter((i) => state.interests.includes(i.key)).map((i) => i.label);
  const paths = PATHS.filter((p) => p.steps.some(stepPlanned)).map((p) => `${p.name}: ${p.steps.filter(stepPlanned).length} of ${p.steps.length} steps planned`);
  const warns = R.P.flatMap((p) => p.warn.map((w) => `${p.c.name} (${GRADE_NAME[p.y]}): ${w}`))
    .concat(R.P.filter((p) => p.e.appr).map((p) => `${p.c.name} (${GRADE_NAME[p.y]}): approved by the counselor${p.e.appr.note ? ` (${p.e.appr.note})` : ""}, so its warnings are cleared`));
  return [`Class of ${state.start + 4}; currently in ${gradeNow() <= 8 ? "middle school" : ord(gradeNow()) + " grade"} (school year ${SY_NOW}-${SY_NOW + 1}).`,
    `District: ${DISTRICT.name}. Graduation plan: ${DISTRICT.plans[state.program] || DISTRICT.plans.DLA}. Planned: ${crd(R.total)} of ${crd(R.totalNeed)} credits${UNIT > 1 ? ` (${DISTRICT.short} credits: 10 = a year-long course)` : ""}.`,
    SCHOOLS.length ? `High school: ${mySchool() ? `${schoolName(mySchool())} (${mySchool()})` : "not chosen yet"}.` : "",
    R.college ? `${DISTRICT.college.title} (years): ${R.college.rows.map((r) => `${r.k} ${fmt(r.got)}/${r.need}`).join(", ")}; ${fmt(R.college.all)} of ${DISTRICT.college.total} in all, ${fmt(R.college.by11)} by 11th grade.` : "",
    `Interests: ${ints.join(", ") || "not chosen"}.`,
    `In the GT (Gifted & Talented) program: ${state.gt === "yes" ? "yes" : state.gt === "no" ? "no" : "not sure"}.`,
    state.focus !== "all" ? `Right now they're planning just ${GRADE_NAME[state.focus]}.` : "",
    "Years:", ...yrs.map((x) => "- " + x),
    "Requirements:", ...reqs.map((x) => "- " + x),
    paths.length ? "Pathways started: " + paths.join("; ") : "",
    warns.length ? "Things to check: " + warns.join("; ") : ""].filter(Boolean).join("\n");
}
function chatText(t) {
  // escape, then **bold**, bullet lines, and the add tags as buttons
  const lines = esc(t).split("\n");
  let html = "", inList = false;
  lines.forEach((l) => {
    const m = l.match(/^\s*(?:[-*•]|\d+[.)])\s+(.*)$/);
    if (m && !inList) { html += "<ul>"; inList = true; }
    if (!m && inList) { html += "</ul>"; inList = false; }
    html += m ? `<li>${m[1]}</li>` : l.trim() ? `${l}<br>` : "";
  });
  if (inList) html += "</ul>";
  return html.replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\[\[add:([a-z0-9]+):([0-9.]+)\]\](<br>)?/gi, (m, id, y) => {
    const c = BY_ID[id], yr = +y;
    if (!c || !ALL_Y.includes(yr)) return "";
    const has = !c.rep && R.P.some((p) => p.c.id === id);
    return `<button type="button" class="chadd" data-chadd="${id}:${yr}" ${has ? "disabled" : ""}>${has ? "✓" : "+"} ${esc(c.name)} → ${esc(GRADE_NAME[yr])}</button> `;
  });
}
function renderChat() {
  const log = $("#chatLog");
  const gated = HOSTED && publik.state !== "claimed";
  $("#chatIn").disabled = gated;
  $("#chatSend").disabled = gated || chatBusy;
  $("#chatNew").hidden = gated;
  if (gated) return renderPublikGate();
  if (!chatMsgs.length) {
    const ints = INTERESTS.filter((i) => state.interests.includes(i.key));
    const starters = [
      gradeNow() <= 8 ? "What should I take in 9th grade?" : `What should I take next year?`,
      ints[0] ? `What's the best course sequence for ${ints[0].label}?` : "How do pathways and endorsements work?",
      "Which courses can I take in summer school?",
      "Am I on track to graduate?",
      "Should I take AP or Advanced courses?",
    ];
    log.innerHTML = `<div class="chat-start"><p>Hi${state.name ? " " + esc(state.name) : ""}! I'm CourseLocker's AI planning assistant. I know ${DISTRICT.short}'s graduation rules and course catalog, and I can see your plan. Ask me anything, or try:</p>
      ${starters.map((q) => `<button type="button" data-chq="${esc(q)}">${esc(q)}</button>`).join("")}
      ${HOSTED ? "" : `<p style="margin-top:8px">The assistant works on the website after you sign in.</p>`}</div>`;
    return;
  }
  log.innerHTML = chatMsgs.map((m) => `<div class="cm ${m.role === "user" ? "user" : "bot"} ${m.err ? "err" : ""}">${m.role === "user" ? esc(m.content) : chatText(m.content)}${m.link ? ` <a href="${esc(m.link)}" target="_blank" rel="noopener">Add credit</a>` : ""}</div>`).join("")
    + (chatBusy ? `<div class="cm bot typing">Thinking…</div>` : "");
  log.scrollTop = log.scrollHeight;
}
async function askChat(q) {
  q = q.trim();
  if (!q || chatBusy) return;
  chatMsgs.push({ role: "user", content: q });
  if (!HOSTED) { chatMsgs.push({ role: "assistant", content: "The assistant works on the website after you sign in.", err: true }); return renderChat(); }
  chatBusy = true; renderChat();
  try {
    const res = await fetch("/api/chat", { method: "POST", headers: { "content-type": "application/json", "x-planner": "1" },
      body: JSON.stringify({ isd: ISD, plan: planSummary(), messages: chatMsgs.filter((m) => !m.err).map(({ role, content }) => ({ role, content })) }) });
    const body = await res.json().catch(() => ({}));
    if (body.error?.needs_publik) {
      // publik signed this student out: take the question back and show the sign-in step again
      chatMsgs.pop(); $("#chatIn").value = q;
      chatBusy = false; publik.state = "unknown";
      return publikGate();
    }
    if (res.ok) chatMsgs.push({ role: "assistant", content: body.reply });
    else chatMsgs.push({ role: "assistant", content: body.error?.message || "Something went wrong. Try again.", err: true, link: body.error?.top_up_url });
  } catch {
    chatMsgs.push({ role: "assistant", content: "Couldn't reach the planner. Check your connection and try again.", err: true });
  }
  chatBusy = false; renderChat();
}
function setupChat() {
  const open = () => { $("#chat").hidden = false; renderChat(); if (!$("#chatIn").disabled) $("#chatIn").focus(); publikGate(); };
  $("#btnChat").onclick = () => ($("#chat").hidden ? open() : ($("#chat").hidden = true));
  // back from publik's sign-in page (return_to /?chat=1): open the assistant
  if (HOSTED && new URLSearchParams(location.search).has("chat")) { history.replaceState(null, "", location.pathname); open(); }
  $("#chatClose").onclick = () => ($("#chat").hidden = true);
  $("#chatNew").onclick = () => { if (!chatBusy) { chatMsgs = []; renderChat(); $("#chatIn").focus(); } };
  $("#chatForm").onsubmit = (e) => { e.preventDefault(); const q = $("#chatIn").value; $("#chatIn").value = ""; askChat(q); };
  $("#chatIn").onkeydown = (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); $("#chatForm").requestSubmit(); } };
  $("#chatLog").onclick = (e) => {
    if (e.target.closest("#publikGo")) return publikWait();
    if (e.target.closest("[data-publik-retry]")) { publik.state = "unknown"; return publikGate(); }
    const q = e.target.closest("[data-chq]"); if (q) return askChat(q.dataset.chq);
    const a = e.target.closest("[data-chadd]"); if (!a || a.disabled) return;
    const [id, y] = a.dataset.chadd.split(":");
    if (addEntry(+y, { id })) renderChat();
  };
}

function syncHeader() {
  const kids = isParent() ? kidPlans() : [];
  $("#kidSel").hidden = !isParent();
  if (isParent()) $("#kidSel").innerHTML = kids.map((p) => `<option value="${esc(p.pid)}" ${p.pid === state.pid ? "selected" : ""}>${esc(kidName(p))}${p.onboarded ? "" : " (not set up)"}</option>`).join("")
    + `<option value="+">＋ Add a child</option>`;
  $("#btnAddKid").textContent = isParent() ? "＋ Add a child" : "👨‍👩‍👧 Plan for a child";
  $("#btnRmKid").hidden = !(isParent() && kids.length > 1);
  if (isParent()) $("#btnRmKid").textContent = `✕ Remove ${kidName(state)}'s plan`;
  $("#stuName").closest("label").firstChild.textContent = isParent() ? "Child's name " : "Your name ";
  $("#stuName").value = state.name || "";
  $("#startYear").value = state.start;
  $("#program").value = state.program;
  $("#schoolSel").value = mySchool() || "";
}
init();
