// The planner assistant's knowledge base: the same course catalog, pathways and FISD rules the planner uses
// (public/courses.js and public/interests.js), turned into compact text for the AI. Built once per server instance.
import { readFileSync } from "node:fs";
import vm from "node:vm";

const read = (f) => readFileSync(new URL(`../public/${f}`, import.meta.url), "utf8");

function loadCatalog() {
  // courses.js and interests.js are browser scripts (top-level consts); run them in an empty context to read their data
  const ctx = vm.createContext({});
  const { COURSES, SUMMER_MIN, SUMMER_PRE, SEARCH_WORDS } = vm.runInContext(
    read("courses.js") + "\n;({ COURSES, SUMMER_MIN, SUMMER_PRE, SEARCH_WORDS })", ctx);
  const { INTERESTS } = vm.runInContext(read("interests.js") + "\n;({ INTERESTS })", ctx);
  return { COURSES, SUMMER_MIN, SUMMER_PRE, SEARCH_WORDS, INTERESTS };
}

const BUCKET = { eng: "English", math: "Math", sci: "Science", ss: "Social Studies", wl: "World Language", fa: "Fine Arts",
  pe: "PE", tech: "Technology Apps", speech: "Speech", health: "Health" };
const LV = { AP: "AP", IB: "IB", DC: "Dual Credit", ADV: "Advanced", GT: "GT" };
const arr = (x) => (x == null ? [] : Array.isArray(x) ? x : [x]);

const RULES = `FRISCO ISD (FISD) HIGH SCHOOL RULES used by this planner (from FISD's academic guides):
- Graduation, Distinguished plan (default): 26 credits = English 4 (English I-IV), Math 4 (must include Algebra I, Geometry, Algebra II), Science 4 (Biology + Chemistry, IPC or Physics), Social Studies 4 (World Geography, World History, US History, Government 1/2, Economics 1/2), World Language 2 (both in the same language), Fine Arts 1, PE 1, Technology Apps 1, Speech 1/2, Health 1/2, Electives 4. Foundation plan: 25 credits (Math 3, Science 3, Electives 5) and needs approval.
- PE is 1 credit in total, not every year. Athletics, dance, drill, cheer, NJROTC, marching band (fall, 1/2) and Lifetime Fitness count.
- Computer Science I, CS I Advanced, CS III Advanced, AP CS Principles and AP CS A can count for up to 2 World Language credits. Many universities still want a real world language.
- Algebra II needs Algebra I only; Geometry is not required before it.
- 5 EOC (end-of-course) exams: English I, English II, Algebra I, Biology, US History.
- School day: 8 periods. 9th-10th fill all 8; 11th-12th need at least 6 credits (Late Arrival / Early Release can use the rest). A credit takes one period; 2-credit courses take two.
- Middle school: some high school credit courses (e.g. Algebra I, Geometry Advanced, Spanish I, Health, Art I) can be taken in 8th grade.
- Summer school (FISD Secondary Summer School, online, original credit): up to 2 courses (1 full credit) a summer, counselor approval needed, grades count in GPA. Only these courses, by the grade the student is ENTERING: {SUMMER}. Credit recovery is only for retaking a failed course. English III/IV in summer are only for early graduates; World Geography only for transfer students.
- Weighted GPA scale: 5.0 on-level; 5.5 Advanced/GT (and some CTE, ISM, Academic Decathlon); 6.0 AP and IB. Dual Credit is 5.5, and 6.0 from the Class of 2030 on (FISD board decision, April 2024).
- GT: GT Humanities I = English I Advanced (9th); GT Humanities II = AP World History (10th); GT American Studies = AP Lang + AP US History (11th, 2 credits); GT AP Government (12th).
- Grade ranges and prerequisites in the catalog are typical sequences; the FISD course catalog and the student's counselor are the final word. Campus availability varies.`;

let cached;
export function knowledge() {
  if (cached) return cached;
  const { COURSES, SUMMER_MIN, SUMMER_PRE, SEARCH_WORDS, INTERESTS } = loadCatalog();
  const ids = new Set(COURSES.map((r) => r[0]));
  const lines = COURSES.map(([id, name, credit, dept, grades, counts, ex = {}]) => {
    const parts = [`${id} | ${name} | ${credit} cr | gr ${grades} | ${dept}`];
    const c = counts ? counts.split("|").map((x) => BUCKET[x.split(":")[0]] + (x.includes(":") ? ` (${x.split(":")[1]})` : "")).join("/") : "Elective";
    parts.push(`counts: ${ex.parts ? ex.parts.map((p) => `${BUCKET[p.o]} ${p.c}`).join(" + ") : c}`);
    if (ex.lv) parts.push(LV[ex.lv]);
    if (ex.t) parts.push(`tags: ${arr(ex.t).join(",")}`);
    if (ex.pre) parts.push(`after: ${arr(ex.pre).join(" or ")}`);
    if (ex.eoc) parts.push(`EOC: ${ex.eoc}`);
    if (ex.p) parts.push(`pathway: ${arr(ex.p).join(", ")}`);
    if (ex.ms) parts.push("ok in middle school");
    if (ex.cls) parts.push(`Class of ${ex.cls} only`);
    if (SUMMER_MIN[id]) parts.push(`summer: entering ${SUMMER_MIN[id]}th+${SUMMER_PRE[id] ? ` (needs ${SUMMER_PRE[id].join(",")})` : ""}`);
    if (ex.note) parts.push(`note: ${ex.note}`);
    if (SEARCH_WORDS[id]) parts.push(`about: ${SEARCH_WORDS[id]}`);
    return parts.join(" | ");
  });
  const name = Object.fromEntries(COURSES.map((r) => [r[0], r[1]]));
  const paths = INTERESTS.map((i) => `${i.label}: ` + i.paths.map((p) => `${p.name} = ` + p.steps.map((st) => `${st.g}th ${st.ids.map((x) => name[x] || x).join(" or ")}`).join(" -> ")).join("; ")
    + (i.extras?.length ? `; also good: ${i.extras.map((x) => `${name[x.id] || x.id} (${x.g}th, ${x.why})`).join(", ")}` : "")).join("\n");
  const summer = Object.entries(SUMMER_MIN).map(([id, g]) => `${name[id]} (entering ${g}th+)`).join(", ");
  const text = `${RULES.replace("{SUMMER}", summer)}

RECOMMENDED PATHWAYS (course sequences by grade, from FISD's Endorsement Pathway pages):
${paths}

COURSE CATALOG (id | name | credits | grades | department | what it counts toward | level | tags other courses' "after" refers to | prerequisites | ...):
${lines.join("\n")}`;
  cached = { text, ids, name };
  return cached;
}
