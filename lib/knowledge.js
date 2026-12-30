// The planner assistant's knowledge base: the same course catalog, pathways and district rules the planner uses
// (public/districts/<dir>/courses.js and interests.js), with the district's rules summary from public/districts/index.js
// (aiRules), turned into compact text for the AI. Built once per district per server instance.
import { readFileSync } from "node:fs";
import vm from "node:vm";

const read = (f) => readFileSync(new URL(`../public/${f}`, import.meta.url), "utf8");

function loadCatalog(dir) {
  // courses.js and interests.js are browser scripts (top-level consts); run them in an empty context to read their data
  const ctx = vm.createContext({});
  const { COURSES, SUMMER_MIN, SUMMER_PRE, SEARCH_WORDS } = vm.runInContext(
    read(dir + "courses.js") + "\n;({ COURSES, SUMMER_MIN, SUMMER_PRE, SEARCH_WORDS })", ctx);
  const { INTERESTS } = vm.runInContext(read(dir + "interests.js") + "\n;({ INTERESTS })", ctx);
  return { COURSES, SUMMER_MIN, SUMMER_PRE, SEARCH_WORDS, INTERESTS };
}

const BUCKET = { eng: "English", math: "Math", sci: "Science", ss: "Social Studies", wl: "World Language", fa: "Fine Arts",
  pe: "PE", tech: "Technology Apps", speech: "Speech", health: "Health" };
const CA_BUCKET = { ss: "Social Science", tech: "Career Tech & Applied Arts", fa: "Visual & Performing Arts" }; // districts with bucketLabels
const LV = { AP: "AP", IB: "IB", DC: "Dual Credit", ADV: "Advanced", GT: "GT" };
const arr = (x) => (x == null ? [] : Array.isArray(x) ? x : [x]);

// the district registry (public/districts/index.js): each district's data folder, AI rules and pathway source
const DISTRICTS = vm.runInContext(read("districts/index.js") + "\n;DISTRICTS", vm.createContext({}));
const cached = {};
export function knowledge(isd = "FISD") {
  const D = DISTRICTS[isd] ? isd : "FISD";
  if (cached[D]) return cached[D];
  const { COURSES, SUMMER_MIN, SUMMER_PRE, SEARCH_WORDS, INTERESTS } = loadCatalog(`districts/${DISTRICTS[D].dir}/`);
  const ids = new Set(COURSES.map((r) => r[0]));
  const B = { ...BUCKET, ...(DISTRICTS[D].bucketLabels ? CA_BUCKET : {}) }, L = { ...LV, ...(DISTRICTS[D].levels || {}) };
  const lines = COURSES.map(([id, name, credit, dept, grades, counts, ex = {}]) => {
    const parts = [`${id} | ${name} | ${credit} cr | gr ${grades} | ${dept}`];
    const c = counts ? counts.split("|").map((x) => B[x.split(":")[0]] + (x.includes(":") ? ` (${x.split(":")[1]})` : "")).join("/") : "Elective";
    parts.push(`counts: ${ex.parts ? ex.parts.map((p) => `${B[p.o]} ${p.c}`).join(" + ") : c}`);
    if (ex.lv) parts.push(L[ex.lv]);
    if (ex.t) parts.push(`tags: ${arr(ex.t).join(",")}`);
    if (ex.pre) parts.push(`after: ${arr(ex.pre).join(" or ")}`);
    if (ex.eoc) parts.push(`EOC: ${ex.eoc}`);
    if (ex.p) parts.push(`pathway: ${arr(ex.p).join(", ")}`);
    if (ex.ms) parts.push("ok in middle school");
    if (ex.cls) parts.push(`Class of ${ex.cls} only`);
    if (SUMMER_MIN[id]) parts.push(`summer: entering ${SUMMER_MIN[id]}th+${SUMMER_PRE[id] ? ` (needs ${SUMMER_PRE[id].join(",")})` : ""}`);
    if (ex.sch) parts.push(`only at ${arr(ex.sch).join("/")}`);
    if (ex.ag) parts.push(`a-g: ${ex.ag}`);
    if (ex.note) parts.push(`note: ${ex.note}`);
    if (SEARCH_WORDS[id]) parts.push(`about: ${SEARCH_WORDS[id]}`);
    return parts.join(" | ");
  });
  const name = Object.fromEntries(COURSES.map((r) => [r[0], r[1]]));
  const paths = INTERESTS.map((i) => `${i.label}: ` + i.paths.map((p) => `${p.name} = ` + p.steps.map((st) => `${st.g}th ${st.ids.map((x) => name[x] || x).join(" or ")}`).join(" -> ")).join("; ")
    + (i.extras?.length ? `; also good: ${i.extras.map((x) => `${name[x.id] || x.id} (${x.g}th, ${x.why})`).join(", ")}` : "")).join("\n");
  const summer = Object.entries(SUMMER_MIN).map(([id, g]) => `${name[id]} (entering ${g}th+)`).join(", ");
  const text = `${DISTRICTS[D].aiRules.replace("{SUMMER}", summer)}

RECOMMENDED PATHWAYS (course sequences by grade, from ${DISTRICTS[D].aiPaths}):
${paths}

COURSE CATALOG (id | name | credits | grades | department | what it counts toward | level | tags other courses' "after" refers to | prerequisites | ...):
${lines.join("\n")}`;
  cached[D] = { text, ids, name };
  return cached[D];
}
