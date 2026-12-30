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
//   day                the school day: max periods a year, full (a usual full schedule), min [9th-10th, 11th-12th]
//                      (null: no minimum) and target [9th-10th, 11th-12th] (how far Next step fills a year; default min,
//                      else full). Credits = periods: a 1-credit course takes one period for the year.
//   unit               district credits per CourseLocker credit (California: a year-long course is 10 credits); default 1
//   summerList         true if SUMMER_MIN lists the district's summer school courses; false: any summer course gets a
//                      "check with your counselor" reminder
//   coreGrade          the grade each required course is suggested in (Pathfinder's Next step)
//   bucketGrade        the grade other requirements are suggested in
//   msExample          high school courses often taken in middle school, in the guide's names (shown as examples)
//   gtExample          a GT course students would recognize (the welcome page's GT hint)
//   csCourses          the Computer Science courses that can count as World Language (shown in its hint)
//   basis, summerNote  the page footer and the picker's summer note
//   summerTip, summerWarn, summerMaxText  the summer box's tooltip; the warning on summer courses when summerList is
//                      false; the warning past summerMax
//   lateName           the no-credit late arrival / release course (id "latearr"), as messages name it
//   seniorNote         a line under Things to check (e.g. the FAFSA rule); "" for none
// Optional (California districts):
//   reqs[].of, per     a row met by per credits in each of two (need/per) of these areas (SRVUSD: 1 year in two of
//                      World Language, Visual & Performing Arts and Career Tech). Courses count toward the areas.
//   bucketLabels       names for the subject areas (tech: "Career Tech"), levels: names for course levels (ADV: "Honors")
//   schools            the high schools [{id, name}]; a course's sch lists the ones offering it (none = all). The
//                      welcome page asks which one, and courses elsewhere aren't suggested. main: the comprehensive ones
//   msCredit           false: middle school courses earn no high school credit (they still meet course requirements,
//                      like Algebra 1, and prerequisites). msNote says so on the Start here card
//   college            a second checklist (UC/CSU a-g): rows [{k, label, need, rec}] counted in years from courses' ag,
//                      extra a-f years fill "g"; total and by11 (years in all / by the end of 11th grade); ms: areas
//                      middle school counts for
//   planChip           the Credits box's label per plan; plans with only DLA hide the graduation program menu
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
    day: { max: 8, full: 8, min: [8, 6] }, summerList: true, summerMax: 1,
    summerMaxText: "FISD summer school allows up to 1 credit (2 semester courses)",
    summerTip: "FISD Summer School is online. Up to 1 credit (2 semester courses); every course needs counselor approval and counts in GPA.",
    lateName: "Late Arrival / Early Release", seniorNote: "Seniors must also complete the FAFSA/TASFA (or opt-out form) to graduate.",
    planChip: { DLA: "Distinguished", FHSP: "Foundation" },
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
    day: { max: 8, full: 8, min: [8, null] }, summerList: false, summerMax: 1, // the guide has no summer course list or yearly credit minimum
    summerMaxText: "GCISD summer school allows up to 1 credit a session",
    summerTip: "GCISD summer school offers up to 1 credit a session, for a fee. Every summer course needs counselor approval.",
    summerWarn: "GCISD's summer course list isn't in CourseLocker yet. Check with your counselor that it's offered",
    lateName: "Junior / Senior Release", seniorNote: "Seniors must also complete the FAFSA/TASFA (or opt-out form) to graduate.",
    planChip: { DLA: "Distinguished", FHSP: "Foundation" },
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
  SRVUSD: {
    // sources: SRVUSD's 2026-27 high school catalog (SchooLinks), srvusd.net Graduation Requirements and Non-District
    // Courses pages, the 2024-25 catalog's planning pages; notes in docs/districts/srvusd/
    name: "San Ramon Valley Unified", short: "SRVUSD", dir: "srvusd", v: 1, unit: 10,
    plans: { DLA: "SRVUSD graduation (220 credits)" }, planChip: { DLA: "Graduation" },
    reqs: [ // srvusd.net Graduation Requirements: 220 credits (10 = a year-long course, 5 = a semester)
      { k: "eng", label: "English", need: [4, 4], hint: "4 years of English" },
      { k: "math", label: "Mathematics", need: [2, 2], subs: [["alg1", "Algebra 1"]], hint: "Algebra 1 is required; taken in 8th grade it meets the requirement but still 20 high school credits are needed" },
      { k: "sci", label: "Science", need: [2, 2], subs: [["life", "a life science"], ["physci", "a physical science"]], hint: "10 credits of life science and 10 of physical science" },
      { k: "ss", label: "Social Science", need: [3.5, 3.5], subs: [["eth", "Ethnic Studies ½"], ["wh", "World History"], ["ush", "US History"], ["gov", "American Government ½"], ["eco", "Economics ½"]],
        hint: "Ethnic Studies from the Class of 2029 (World Geography before)" },
      { k: "arts", label: "Language, Arts or CTE", need: [2, 2], of: ["wl", "fa", "tech"], per: 1,
        hint: "10 credits in two of the three: World Language, Visual & Performing Arts, Career Tech & Applied Arts" },
      { k: "pe", label: "Physical Education", need: [2, 2], subs: [["pe9", "PE 9"]], hint: "PE 9 in 9th grade, then 10 more credits in 10th-12th" },
      { k: "health", label: "Health", need: [0.5, 0.5] },
      { k: "elective", label: "Additional Credits", need: [6, 6], hint: "Any extra credits count here" },
    ],
    bucketLabels: { ss: "Social Science", tech: "Career Tech", fa: "Visual & Perf. Arts" }, levels: { ADV: "Honors" },
    labels: { e1: "English 9", e2: "English 10", e3: "English 11", alg1: "Algebra 1", alg1e1: "Algebra 1 Enriched 1", alg2: "Algebra 2",
      bio: "Biology: The Living Earth", chem: "Chemistry", phys: "Physics", life: "a life science", physci: "a physical science",
      eth: "Introduction to Ethnic Studies", wh: "World History", ush: "US History", gov: "American Government", eco: "Economics",
      pe9: "PE 9", precal: "Precalculus", calc: "Calculus", stats: "Statistics", aplang: "AP English Language", cs1: "an introductory Computer Science course" },
    eocs: [], // no end-of-course exams in California
    gpa: { on: "4.0", adv: "5.0", ap: "5.0", dc: function () { return "5.0"; } }, // Honors and AP: +1 (5.0 scale) with a C- or higher
    day: { max: 7, full: 6, min: [5, 5], target: [6, 6] }, // "5, 6 or 7 on-campus courses"
    summerList: false, summerMax: 2, msCredit: false,
    summerMaxText: "SRVUSD places up to 20 outside credits a year on the transcript (40 in all)",
    summerTip: "Summer courses are taken at an outside accredited school (for example a community college, BYU or UC Scout) with an SRVUSD Summer Advancement application. Up to 20 outside credits a year, 40 in all.",
    summerWarn: "SRVUSD has no summer course list: take it at an outside accredited school with an SRVUSD Advancement application, and check with your counselor",
    lateName: "an unscheduled period", seniorNote: "",
    schools: [{ id: "CHS", name: "California High" }, { id: "DVHS", name: "Dougherty Valley High" }, { id: "MVHS", name: "Monte Vista High" },
      { id: "SRVHS", name: "San Ramon Valley High" }, { id: "DAHS", name: "Del Amigo High" }, { id: "VS", name: "Venture School" }],
    main: ["CHS", "DVHS", "MVHS", "SRVHS"],
    college: { title: "UC/CSU a–g", total: 15, by11: 11, ms: ["c", "e"],
      rows: [{ k: "a", label: "a · History", need: 2 }, { k: "b", label: "b · English", need: 4 }, { k: "c", label: "c · Math", need: 3, rec: 4 },
        { k: "d", label: "d · Science", need: 2, rec: 3 }, { k: "e", label: "e · World Language", need: 2, rec: 3 },
        { k: "f", label: "f · Visual & Perf. Arts", need: 1 }, { k: "g", label: "g · Elective", need: 1 }],
      note: "For UC and CSU admission: 15 year-long a–g courses (11 by the end of 11th grade) with a C or better. a–f years beyond the minimum count as g." },
    coreGrade: { alg1: 9, eth: 9, pe9: 9, life: 9, physci: 10, wh: 10, ush: 11, gov: 12, eco: 12 },
    bucketGrade: { arts: 9, health: 9, pe: 10 },
    csCourses: "", msExample: "Algebra 1, Spanish I", gtExample: "",
    msNote: "In SRVUSD they don't earn high school credit, but Algebra 1 meets the Algebra 1 requirement and a language started there leads to level II in 9th grade.",
    basis: "Based on San Ramon Valley Unified's 2026–2027 high school course catalog (SchooLinks) and graduation requirements. Courses vary by high school; the catalog may change. This is a planning tool; confirm your plan with your school counselor.",
    summerNote: "☀️ SRVUSD has no summer course list: summer courses are taken at an outside accredited school with an SRVUSD Summer Advancement application (up to 20 credits a year). Check with your counselor.",
    aiPaths: "SRVUSD's 2026-27 CTE pathways and course prerequisites",
    aiRules: `SAN RAMON VALLEY UNIFIED SCHOOL DISTRICT (SRVUSD, Danville / San Ramon / Alamo, California) HIGH SCHOOL RULES used by this planner (from SRVUSD's 2026-27 course catalog and graduation requirements):
- CREDITS: SRVUSD counts 10 credits for a year-long course and 5 for a semester. In the catalog below, "1 cr" = 10 SRVUSD credits (a year) and "0.5 cr" = 5 (a semester). Always talk to the student in SRVUSD credits (10 / 5 / 220).
- Graduation: 220 credits = English 40, Mathematics 20 (must include Algebra 1), Science 20 (10 life science + 10 physical science), History/Social Science 35 (Introduction to Ethnic Studies 5 in 9th grade (World Geography for the Class of 2028 and earlier), World History 10, US History 10, American Government 5, Economics 5), World Language / Visual & Performing Arts / Career Tech & Applied Arts 20 (10 credits in TWO of the three areas), Physical Education 20 (PE 9 in 9th grade, plus 10 in 10th-12th), Health 5, additional credits 60.
- School day: students take 5, 6 or 7 classes a year (6 is usual; a 7th or 0 period is optional). A year-long class takes one period.
- No end-of-course (EOC) exams.
- GPA: A=4, B=3, C=2, D=1. Honors and AP courses are weighted +1 (5.0 scale) with a C- or better. Accelerated and Advanced courses (e.g. Accelerated Algebra 2, English 10 Adv) are NOT weighted.
- UC/CSU "a-g" admission (shown in the planner as a second checklist; the catalog's "ag" field gives each course's area): a History 2 years, b English 4, c Math 3 (4 recommended), d Lab Science 2 (3 recommended), e Language other than English 2 of the same language (3 recommended), f Visual & Performing Arts 1 year of the same art, g College-prep elective 1; 15 year-long courses in all, 11 by the end of 11th grade, grades C or better. Math and language taken in 7th-8th grade can count for c and e.
- Middle school: courses taken in middle school don't earn high school credit, but 8th grade Algebra 1 meets the Algebra 1 requirement (students still need 20 math credits in high school), and World Language 1A + 1B in middle school equal level I.
- Summer and outside courses: SRVUSD has no original-credit summer school list. Students take courses at outside accredited schools (community colleges like DVC are free for high school students; also BYU, UC Scout) with an SRVUSD Summer Advancement application, and may place up to 40 outside credits on the transcript, at most 20 a year and 20 per subject. A 1-2 unit college course = 5 SRVUSD credits; 3+ units = 10. Algebra 1 taken outside must be after 8th grade promotion.
- HIGH SCHOOLS: CHS = California High, DVHS = Dougherty Valley High, MVHS = Monte Vista High, SRVHS = San Ramon Valley High (the four comprehensive high schools), DAHS = Del Amigo High (continuation), VS = Venture (independent study). Many courses are offered at only some schools: the catalog's "only at" field lists them. Only suggest courses offered at the student's high school (named in the plan summary); if it's unknown, say which schools offer a course.
- PE: PE 9 is required in 9th grade; dance courses can count as Fine Arts or PE (not both). PE Independent Study is by application for an outside sport.
- Pathways (CTE): Biomedical Science PLTW (Cal High), Biotechnology (Dougherty Valley), Engineering & Architectural Design (Monte Vista), Robotics and Automotive (San Ramon Valley), Computer Science, Business, Culinary Arts, Careers in Teaching, Child Development, Sports Medicine. ROP courses are for juniors and seniors.
- Grade ranges and prerequisites come from the catalog; "Highly Recommend" notes are recommendations. The counselor is the final word.`,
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
