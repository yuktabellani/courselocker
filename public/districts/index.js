// School districts CourseLocker supports: everything that differs between districts lives here and in each district's
// folder (public/districts/<dir>/courses.js and interests.js). app.js, the welcome page's district menu and the AI
// assistant (lib/knowledge.js) all read this file, so adding a district means adding an entry here plus its folder.
// How to add one: docs/districts/README.md.
//
// Each district's courses.js defines COURSES, PATHWAYS, SUMMER_MIN, SUMMER_PRE, SUMMER_IDS and SEARCH_WORDS, and its
// interests.js defines INTERESTS (same formats as FISD's). Only the chosen district's files load in the browser.
//
// Fields of an entry:
//   name, short        shown in the welcome menu ("Grapevine-Colleyville ISD") and in messages ("GCISD")
//   dir, v             the data folder under public/districts/ and its cache-buster (bump v when its files change)
//   plans              DLA (the endorsement plan, the default) and FHSP (Foundation): label shown in menus
//   reqs               the requirements view, in order: k (bucket), label, need [DLA, FHSP] credits, hint,
//                      subs: required courses [tag(s) "a|b", label, "DLA" if only on the endorsement plan]
//   labels             names for requirement tags in this district's guide (e1: "English 1"), used in messages
//   eocs               EOC exam names, matching the courses' eoc field
//   gpa                weights shown on course badges: on-level, adv (Advanced/GT), ap (AP/IB), dc(classOf) dual credit
//   summerMax          credits allowed a summer (a warning past it; default 1)
//   minCredits         least credits a year in 11th-12th (null: no stated minimum); 9th-10th are always 8 periods
//   summerList         true if SUMMER_MIN lists the district's summer school courses; false: any summer course gets a
//                      "check with your counselor" reminder
//   coreGrade          the grade each required course is suggested in (Pathfinder's Next step)
//   bucketGrade        the grade other requirements are suggested in
//   msExample          high school courses often taken in middle school, in the guide's names (shown as examples)
//   gtExample          a GT course students would recognize (the welcome page's GT hint)
//   csCourses          the Computer Science courses that can count as World Language (shown in its hint)
//   basis, summerNote  the page footer and the picker's summer note
//   aiPaths, aiRules   for the AI assistant: where the pathways come from, and the rules summary ({SUMMER} is
//                      replaced by the summer course list)
var DISTRICTS = {
  FISD: {
    name: "Frisco ISD", short: "FISD", dir: "fisd", v: 16,
    plans: { DLA: "Distinguished (26 credits)", FHSP: "Foundation (25 credits)" },
    reqs: [
      { k: "eng", label: "English", need: [4, 4], subs: [["e1", "English I"], ["e2", "English II"], ["e3", "English III"], ["e4", "English IV"]] },
      { k: "math", label: "Math", need: [4, 3], subs: [["alg1", "Algebra I"], ["geo", "Geometry"], ["alg2", "Algebra II", "DLA"]] },
      { k: "sci", label: "Science", need: [4, 3], subs: [["bio", "Biology"], ["chem|ipc|phys", "Chemistry, IPC or Physics"]] },
      { k: "ss", label: "Social Studies", need: [4, 4], subs: [["wg", "World Geography"], ["wh", "World History"], ["ush", "US History"], ["gov", "Government ½"], ["eco", "Economics ½"]] },
      { k: "wl", label: "World Language", need: [2, 2] },
      { k: "fa", label: "Fine Arts", need: [1, 1] },
      { k: "pe", label: "Physical Education", need: [1, 1], hint: "Athletics, dance, drill, cheer, NJROTC and more count" },
      { k: "tech", label: "Technology Apps", need: [1, 1], hint: "Local FISD requirement" },
      { k: "speech", label: "Speech / Professional Communication", need: [0.5, 0.5], hint: "Local FISD requirement" },
      { k: "health", label: "Health", need: [0.5, 0.5], hint: "Local FISD requirement. Can be taken in 8th grade" },
      { k: "elective", label: "Additional Electives", need: [4, 5], hint: "Any extra credits count here" },
    ],
    labels: {},
    eocs: ["English I", "English II", "Algebra I", "Biology", "US History"],
    gpa: { on: "5.0", adv: "5.5", ap: "6.0", dc: function (classOf) { return classOf >= 2030 ? "6.0" : "5.5"; },
      dcNote: function (classOf) { return classOf >= 2030 ? " from the Class of 2030" : " before the Class of 2030"; },
      cteNote: ". Some CTE courses count as 5.5; check the FISD course guide" },
    minCredits: 6, summerList: true, summerMax: 1,
    coreGrade: { e1: 9, alg1: 9, bio: 9, wg: 9, e2: 10, geo: 10, wh: 10, "chem|ipc|phys": 10, e3: 11, alg2: 11, ush: 11, e4: 12, gov: 12, eco: 12 },
    bucketGrade: { fa: 9, pe: 9, health: 9, tech: 10, speech: 10 },
    csCourses: "CS I, AP CS Principles, AP CS A, CS III",
    msExample: "Algebra I, Spanish I, Health", gtExample: "GT Humanities",
    basis: "Based on the Frisco ISD 2026–2027 and 2027–2028 High School Academic Guides. Course availability varies by campus and the guide may change until January 2027. This is a planning tool; confirm your plan with your school counselor and the official FISD Course Catalog.",
    summerNote: "☀️ FISD summer school is online: up to 1 credit a summer. Every course needs counselor approval and counts in GPA.",
    aiPaths: "FISD's Endorsement Pathway pages",
    aiRules: `FRISCO ISD (FISD) HIGH SCHOOL RULES used by this planner (from FISD's academic guides):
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
- Grade ranges and prerequisites in the catalog are typical sequences; the FISD course catalog and the student's counselor are the final word. Campus availability varies.`,
  },
  GCISD: {
    // source: GCISD 2026-2027 High School Course Selection Guide (rev. 4.30.26); notes in docs/districts/gcisd/
    name: "Grapevine-Colleyville ISD", short: "GCISD", dir: "gcisd", v: 2,
    plans: { DLA: "Foundation with an endorsement (26 credits)", FHSP: "Foundation (26 credits)" },
    reqs: [ // guide p.11: 26 credits either way; no Technology Applications requirement
      { k: "eng", label: "English", need: [4, 4], subs: [["e1", "English 1"], ["e2", "English 2"], ["e3", "English 3"], ["e4", "English 4"]] },
      { k: "math", label: "Math", need: [4, 3], subs: [["alg1", "Algebra 1"], ["geo", "Geometry"], ["alg2", "Algebra 2", "DLA"]] },
      { k: "sci", label: "Science", need: [4, 3], subs: [["bio", "Biology"], ["chem|ipc|phys", "Chemistry, IPC or Physics"]] },
      { k: "ss", label: "Social Studies", need: [4, 3], subs: [["wg", "World Geography or AP Human Geography", "DLA"], ["wh", "World History", "DLA"], ["ush", "US History"], ["gov", "Government ½"], ["eco", "Economics ½"]] },
      { k: "wl", label: "World Language", need: [2, 2] },
      { k: "fa", label: "Fine Arts", need: [1, 1], hint: "Dance and drill can count as Fine Arts or PE" },
      { k: "pe", label: "Physical Education", need: [1, 1], hint: "Athletics, marching band (fall), dance and drill can count" },
      { k: "speech", label: "Professional Communications", need: [0.5, 0.5], hint: "Local GCISD requirement" },
      { k: "health", label: "Health", need: [0.5, 0.5], hint: "Local GCISD requirement. Can be taken in 8th grade" },
      { k: "elective", label: "Additional Electives", need: [5, 8], hint: "Any extra credits count here" },
    ],
    labels: { e1: "English 1", e2: "English 2", e3: "English 3", e4: "English 4", alg1: "Algebra 1", alg2: "Algebra 2",
      gov: "United States Government", precal: "Precalculus", csp: "AP Computer Science Principles" },
    eocs: ["English I", "English II", "Algebra I", "Biology", "US History"], // the state's EOC names
    gpa: { on: "4.0", adv: "5.0", ap: "6.0", dc: function () { return "5.0"; } }, // guide p.25: dual credit weighted like Advanced
    minCredits: null, summerList: false, summerMax: 1, // the guide has no summer course list or yearly credit minimum
    coreGrade: { e1: 9, alg1: 9, bio: 9, wg: 9, e2: 10, geo: 10, wh: 10, "chem|ipc|phys": 10, e3: 11, alg2: 11, ush: 11, e4: 12, gov: 12, eco: 12 },
    bucketGrade: { fa: 10, pe: 9, health: 9, speech: 9 }, // the guide's sample plan: Prof. Communications, PE, Health in 9th
    csCourses: "AP CS Principles, AP CS A, CS 3",
    msExample: "Algebra 1, Spanish 1, Health", gtExample: "GT English 1 Advanced",
    basis: "Based on the Grapevine-Colleyville ISD 2026–2027 High School Course Selection Guide. Course availability varies by campus (Colleyville Heritage, Grapevine) and the guide may change. This is a planning tool; confirm your plan with your school counselor and the official GCISD Course Selection Guide.",
    summerNote: "☀️ GCISD summer school offers up to 1 credit a session, for a fee. Its course list isn't in CourseLocker, so check with your counselor. Every summer course needs counselor approval.",
    aiPaths: "GCISD's CTE programs of study",
    aiRules: `GRAPEVINE-COLLEYVILLE ISD (GCISD) HIGH SCHOOL RULES used by this planner (from GCISD's 2026-2027 High School Course Selection Guide):
- Graduation, Foundation with an endorsement (the planner's "Distinguished" default; Algebra 2 is needed for the Distinguished Level of Achievement): 26 credits = English 4, Math 4 (Algebra 1, Geometry, Algebra 2 + 1), Science 4 (Biology + IPC, Chemistry or Physics + 2), Social Studies 4 (World Geography or AP Human Geography, World History, US History, Government 1/2, Economics 1/2), World Language 2 (same language), Fine Arts 1, PE 1, Speech 1/2 (Professional Communications, a GCISD local requirement), Health 1/2 (local requirement), Electives 5.
- Foundation without an endorsement (only after 10th grade, with approval): also 26 credits, with Math 3, Science 3, Social Studies 3 and Electives 8.
- GCISD has NO Technology Applications requirement.
- Computer programming courses (AP Computer Science Principles, AP Computer Science A, Computer Science 3) can replace the 2 World Language credits. Many universities still want a real world language.
- PE: athletics counts as PE; marching band in the fall can count for PE; dance and drill can earn Fine Arts or PE.
- 5 EOC (end-of-course) exams: English 1, English 2, Algebra 1, Biology, US History.
- School day: 8 periods. Juniors and seniors may have Junior / Senior Release (no credit) for 1st or 9th period.
- Weighted GPA: on-level courses up to 4.0, Advanced up to 5.0, AP and post-AP up to 6.0; Dual Credit is weighted like Advanced (5.0). The ranking GPA counts core, world language and AP courses. High school credit earned in middle school isn't in the GPA.
- Summer school: one credit per session, core and electives, for a fee. The summer course list isn't in this planner; the counselor confirms what's offered.
- GT students are served through GT sections (e.g. GT English 1 Advanced, GT Geometry Advanced) and AP courses. ASPIRE is GCISD's program for highly gifted students.
- CTE programs of study (pathways) and dual credit (TCC, McMurry) are in the guide; the Collegiate Academy (TCC) is applied for in 8th grade.
- Grade ranges and prerequisites in the catalog are the guide's where it states them, otherwise typical sequences; the GCISD course guide and the student's counselor are the final word. Campus availability (Colleyville Heritage HS, Grapevine HS) varies.`,
  },
};
Object.keys(DISTRICTS).forEach(function (id) { DISTRICTS[id].id = id; });
var DEFAULT_ISD = "FISD";

// ---- in the browser: pick the district and load its course data (runs before app.js) ----
// The plan's saved district, or one just picked on the welcome page (sessionStorage "cl-isd", which app.js clears).
var ISD = DEFAULT_ISD, DISTRICT;
if (typeof document !== "undefined") (function () {
  try {
    var saved = (window.HOSTED && HOSTED.plan && HOSTED.plan.isd) || (JSON.parse(localStorage.getItem("fisd-4yr-plan-v1") || "null") || {}).isd;
    ISD = sessionStorage.getItem("cl-isd") || saved || DEFAULT_ISD;
  } catch (e) {}
  if (!DISTRICTS[ISD]) ISD = DEFAULT_ISD;
  var d = DISTRICTS[ISD];
  ["courses.js", "interests.js"].forEach(function (f) { document.write('<script src="districts/' + d.dir + "/" + f + "?v=" + d.v + '"><\/script>'); });
})();
DISTRICT = DISTRICTS[ISD];
