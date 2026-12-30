# CLAUDE.md: CourseLocker (FISD 4-Year High School Planner)

The app's name is **CourseLocker**: repo `yuktabellani/courselocker`, Vercel project `courselocker`, live at
https://courselocker.vercel.app (the old fisd-4-year-planner.vercel.app redirects there). publik's `APP_SLUG` stays
`fisd-4-year` (it must not change). Supabase Auth allows both addresses' `/api/auth/callback`.

Hosted website: Vercel (functions in `api/`, static files in `public/`) + Supabase (Google sign-in,
`plans` table) + publik (AI assistant, its sign-in, usage counting). `/` is rewritten to `api/page.js`, which
checks the Supabase session (signed out: the landing page from `lib/landing.js`, whose Get started opens the
Google sign-in dialog; a phone mock-up in the hero, not a laptop), then sends `app/index.html` with `window.HOSTED`
(email, first name, saved plan, `publik`: already signed in with publik) injected. **Google sign-in is the only
sign-in for the app.** publik is asked for only when the student opens Ask AI: the chat panel calls
`GET /api/publik/status` (`ensureUser()` from `lib/publik.server.js`, Publik's hosted module; keep `APP_SLUG`,
`/api/v1/installs`, `/api/v1/telemetry` and `app_opened` in it), shows a "Sign in with publik" button with the claim
URL (return_to `/?chat=1`, which reopens the chat), and polls until claimed. `/api/chat` also checks `ensureUser()` and
answers `needs_publik` if not. Don't call `ensureUser()` from the page or `/api/plan`. `trackActive()` runs on page
load only for students already signed in with publik. Never serve
`app/index.html` from `public/`. API routes that change data require the `x-planner: 1` header.
Secrets (`SUPABASE_SERVICE_ROLE_KEY`, `PUBLIK_APP_TOKEN`, `PUBLIK_INSTALL_SECRET`) live only in
Vercel's environment / `.env.local`. Local preview: `npm run dev` (`dev.js` runs the same handlers).

## Keep the landing page mock-up in sync (owner's standing rule)
The landing page (`lib/landing.js`, `PHONE` and its `.ph-*` / `.pc` styles) shows a phone mock-up of the planner.
**Whenever a change affects the planner's look and feel** (layout, colors, type, buttons, the header, the sidebar boxes,
course cards, wording shown on the plan screen), update the mock-up in the same change, without being asked, so it
matches what a student sees on a phone. Check it by rendering `landingPage()` and comparing it with a phone-size
screenshot of the planner, and show the owner both before pushing. Use real catalog course names and the app's own
colors (e.g. `--ct` subject text, `--muted`). Welcome page, Pathfinder and chat changes don't need a mock-up change
unless they show on the plan screen. After a mock-up change, also re-run `node docs/listing/make-cover.cjs`: it rebuilds
`docs/listing/cover.png`, the picture on CourseLocker's publik listing (publik shows the first image in README.md, so the
README opens with it), from the same hero and mock-up.

## Architecture

Scripts load in this order: `districts/index.js` (which loads the chosen district's `courses.js` → `interests.js`)
→ `import.js` → `publik-report.js` → `app.js` (all in `public/`).

### School districts (`public/districts/`; how to add one: `docs/districts/README.md`)
The app supports several districts: **FISD** (Frisco ISD, the original), **GCISD** (Grapevine-Colleyville ISD, from
its 2026-27 Course Selection Guide) and **SRVUSD** (San Ramon Valley Unified, California, from its 2026-27 SchooLinks
catalog; sources in docs/districts/srvusd/fetch.md). Everything that differs between districts is data. The owner plans to add more,
so keep `app.js` free of district names and checks (no `ISD === "…"`): put a new difference in the registry.
- `public/districts/index.js`: the registry `DISTRICTS`, one entry per district: requirement rows (the requirements
  view: label, credits `need: [DLA, FHSP]`, hint, required courses), GPA weights, course-name `labels`, EOCs,
  the school day `day` (`max` periods, a `full` day, yearly `min` for 9–10 / 11–12, optional `target`; `MAX_PERIODS` and
  every "of 8 periods" come from it), summer rules and wording, `coreGrade`/`bucketGrade` (Next step), example course
  names, footer wording and the AI's `aiRules`. Field notes are at the top. Optional fields (SRVUSD uses them):
  `unit` (credits shown ×10: `crd()`/`crPlural()` in app.js; internally 1 = a year course), a row met in two of three
  areas (`of`/`per`: `GROUP_OF`, `rowAreas()`), `schools`/`main` (`state.school`, `atSchool()`, courses' `sch`; the
  welcome page's `#wSchool` and the menu's `#schoolSel`), `msCredit: false` (`credOf()`: middle school earns no credit),
  `college` (UC/CSU a–g from courses' `ag`: `collegeCheck()`, `collegeHTML()`), `bucketLabels`, `levels`, `planChip`. In the browser it picks `ISD` (the plan's `isd`, or sessionStorage `cl-isd`
  just after a change) and `document.write`s that district's two data files. `lib/knowledge.js` reads the same file.
- `public/districts/<dir>/courses.js` and `interests.js`: the district's catalog and pathways (formats below). GCISD's
  and SRVUSD's are generated by `docs/districts/<dir>/build.py` (don't hand-edit them).
- GPA badges are coloured by level (`gpaWeight().t`: on-level, Advanced/Honors, AP), not by the district's numbers.
- Choosing another district on the welcome page (`changeDistrict`) saves the plan and reloads (`reloadFor`), keeping
  the welcome answers (`welcomeDraft`/`restoreDraft`). A parent's children can be in different districts:
  `switchTo` reloads when the next child's `isd` differs. Courses from the old district are removed (after a confirm).
- Bump the district's `v` in the registry when its data files change, and `districts/index.js?v=` in app/index.html
  when the registry changes.
Script tags carry a `?v=N` cache-buster; **bump it in `app/index.html` whenever you edit a JS file**, or browsers
keep serving the old copy.

### courses.js (each district's `public/districts/<dir>/courses.js`; FISD's described here)
- `COURSES`: rows of `[id, name, credit, department, "gmin-gmax", counts, extras]`.
  - `counts`: requirement buckets the course can fill, `|`-separated, optional `:cap`
    (e.g. `"fa|pe:0.5"`). Buckets: `eng math sci ss wl fa pe tech speech health`. Empty = elective.
  - `extras`: `t` tags (used by required-course checks and prerequisites), `pre` (any one of
    these tags must be in an earlier year), `lv` (AP/IB/DC/ADV/GT), `eoc`, `p` pathway(s),
    `L3` (level 3/4 pathway course), `lang`, `rep` (repeatable), `ms` (allowed in middle
    school), `parts` (credit split across subjects, e.g. Collin EDGE), `note`,
    `cls` (only for one graduating class, e.g. UNT NOW! = 2027),
    `gc` (grade range is stated in the guide; otherwise warnings say "usually").
  - `langRows()` / `levelRows()` generate the world-language and fine-arts level sequences.
- `PATHWAYS`: pathway → endorsement code (BI, PS, STEM, AH). Health Science maps to PS and STEM in app.js.
- `SUMMER_MIN` / `SUMMER_IDS` / `SUMMER_PRE`: FISD summer school original-credit courses, the lowest grade a
  student may be entering, and summer-only prerequisites (source: schools.friscoisd.org/page/course-offerings).
- `SEARCH_WORDS`: everyday search words per course id ("robotics", "coding", …).

### interests.js
`INTERESTS`: interest → recommended pathways (steps by grade; a step with several ids means
"pick one") plus "also great" extras. Every id must exist in `COURSES`.

### app.js
- **State**: on the website `state` comes from `window.HOSTED.plan` and `save()` PUTs it to
  `/api/plan` (debounced); without `HOSTED` it uses localStorage key `fisd-4yr-plan-v1`. `state.years` is keyed
  by year: `8` = middle school, `9`–`12`, and summers `8.5, 9.5, 10.5, 11.5` (summer *after*
  that grade). `gradeOf(y)` = the grade a summer course is taken entering.
- **Whose plan** (`state.who`, `state.others`, `switchTo`, `addChild`, `kidPlans`): the welcome page first asks
  "Who is this plan for?" — Myself (`who: "self"`) or My child (`who: "child"`, a parent, with a list of children:
  first name + grade each). The saved document is still one plan at the top level (so `/api/plan` and old plans work),
  plus, for a parent, the other children's whole plans in `state.others`. Every plan has a `pid` (from `uid()`, so it
  sorts by when it was added). Switching (`#kidSel` in the header) swaps the plan on screen with one in `others`.
  A child added at the start, or with "＋ Add a child", is set up when first opened (`showWelcome("child")`, with
  Cancel). Start over clears only the current child when there are others; ⋯ → Remove deletes one child's plan.
  A student account can switch with ⋯ → "Plan for a child": its plan becomes the first child's plan (Cancel undoes it).
- **Welcome page** (`#welcome`, `setupWelcome`/`showWelcome(mode)`; mode `"new"` or `"child"`): shown while `state.onboarded` is false
  (a new plan, or after Start over). Titled sections: About you (`#wYou`, the user's first name, and who the plan is for),
  the student (grade; a parent lists children; mode `"child"` asks the child's name), Your plan (district, the full High School Plan or one
  year), interests (chips, no descriptions) and courses already taken. For a parent the user's name is saved as `parent`. Sets `name`, `isd` (school district: a key of `DISTRICTS`; see School districts), `focus`, `start` (graduation year − 4; asked as "What grade are you in now?", whose `#wGrad` option values are graduation years, from `SY_NOW`), `interests` and
  `endorse` (from the first interest), then opens the Guide on its Ideas tab. `upgrade()` marks older saved plans
  with a name or courses as onboarded.
- **Welcome additions**: each child row (parent flow) has labeled First name, Grade now (required; no default) and
  In GT?; a single student gets the GT question as Yes / No / Not sure (`wGt` → `state.gt`: "yes" | "no" | unset).
  `gtFits()` keeps GT courses out of suggestions (`canPlace`) and the picker's Available list only when `state.gt === "no"`.
  "How do you want to plan?" is a two-part toggle (`.wseg`): 4-year plan / 1 year at a time (the owner asked for
  "4-year plan" on this toggle; elsewhere keep "High School Plan").
- **Courses already taken**, on the welcome page: a catalog search (`#impSearch`, type-ahead from `suggestCourses`)
  adds rows (`typed: true`) to the same review list as files; a searched course asks "Which grade?" (left blank, the
  usual grade is used).
- **Course import** (`public/import.js`, loaded before app.js): every input becomes lines of text, all in the browser.
  PDFs via `public/vendor/pdfjs`, CSV/text files, or pasted text. No AI: images and scanned PDFs (no text layer) get a
  message asking the student to paste the text instead.
  `matchLines()` expands abbreviations (`IMP_ABBR`) and matches a line when it holds every word of
  a course name (longest wins); grade comes from "Grade 10" / "2025-2026" on the line or the
  heading above it (or a CSV cell holding just 8–12). `impApply()` adds every ticked row when the welcome form is
  submitted, never blocking: no grade in the file → `impGuess()` (the course's usual grade, capped at the current grade,
  after any prerequisite already placed); a full year → the nearest year with room. A toast says what was guessed or
  moved, and the student fixes years by dragging cards.
  Test the matcher with sample lines in Node before changing `IMP_ABBR` or `impClean()`.
- **`evaluate()`** is the requirement engine. Each placed course becomes credit units, which
  fill buckets greedily (most restrictive first). It tries each world language, plus Computer
  Science counted as World Language first or last, and keeps the version that meets the most
  requirements (ties favor filling World Language). Results go to the global `R`:
  `reqs, total, E (endorsements), eocs, yearWarn, got/need, bestLang`, and per course
  `p.units[].row` (the requirement each unit counts toward) and `p.warn`.
- **Start here** (`#startHere`, `startStep()`/`startNext()` in `renderGrid`): walks a new plan year by year, the same
  way at every grade. Middle School first ("Has … taken any high school courses in middle school?" → + Yes, add them /
  No, skip to 9th Grade; with courses: + Add more / Done → 9th Grade), then "Next: 9th Grade", 10th, 11th, 12th: the
  grade is named once, in the title; the card says "N of 8 periods planned", "+ Add courses" and "Done → {next grade}". A year is done when its 8 periods
  are full or the student taps done (`state.startDone`). One-year plans show only their year. New plans set
  `state.startFlow` on the welcome page; older plans see the card only while high school is empty. The step's year has a
  solid Add course button (pulsing while empty). The landing mock-up shows a filled plan, so the card isn't in it.
- **Sidebar tiles** (`renderTiles`): two boxes, Credits planned (ring) and AP courses (count from `apList()`, a 4-step
  meter and a level from `RIGOR`: Starter 0–2 · Solid 3–5 · Strong 6–8 · Rigorous 9+).
  The names describe the load only (not college ratings, the owner's choice); the cut-offs come from a UNC study (gains level off
  after ~5 college-level courses) and commonly cited AP ranges (5–8 competitive, 8–12 most selective); sources in RIGOR's comment.
  It's labelled as a guide, not an official rating.
- **Rendering**: `render()` calls `renderTiles`, `renderTracker`, `renderGrid` (the five year
  columns, the main area), `summerSlot()` (the summer after each grade, at the bottom of that grade's column; none after 12th) and `renderLower`; tiles, tracker
  and lower panel live in the right sidebar (`aside.side`). Endorsements are still computed
  (`R.E`) but not shown; there is no quick-search bar (adding is per year via the picker).
- **Pathfinder** (the Guide; on screen it's called Pathfinder; code keeps `guide` names: `#guide`, `setGuide(open, tab)`, `state.guideOpen` / `state.guideTab`): a sidecar opened from the header's
  Pathfinder button (`#btnGuide`, with a count of steps left). It slides in from the right (a bottom sheet on phones), has no overlay
  so the plan stays usable, and closes with × or Esc. Tabs: **Next step** (the coach, below) and **Ideas** (`renderRecs` → `#recs`,
  course pathways by interest; it replaced the old Course ideas dialog).
- **Coach** (`coachSteps`/`renderCoach` → `renderCoachCard`, `#coach` in the Guide's Next step tab):
  shows one next step at a time, grade by grade: missing required courses (`CORE_GRADE`), then a core class
  (English, Math, Science, Social Studies) each year until that requirement is met, then an "other periods" card
  listing still-required subjects and other uses (interests, AP, electives, Late Arrival) with quick picks
  (required subjects first). Requirements still short once every year is full get their own steps (`BUCKET_GRADE`). Suggestions favor the student's interests; the target year's column
  is outlined only while the Next step tab is open. Skipped steps are kept in `state.coachSkip`.
  On phones the header is three rows (brand + avatar, whose plan, Ask AI + Guide) via `.hbreak` line breaks.
- **Focus** (`state.focus`): `"all"` (the whole "High School Plan"; outside the welcome toggle, don't call it a 4-year plan, since it starts in middle school) or one year key (8, 9–12, or a summer). Chosen on the welcome page
  ("What do you want to plan?") and with `#focusSel` beside the plan title. One-year mode shows only that column (a
  summer shows the grade it follows), and the coach covers only that year; middle school and summers get optional
  "Get ahead" ideas (`optionalSteps`; summer stops at `SUMMER_MAX_CREDIT`, middle school after `OPTIONAL_IDEAS.ms`). `priorUnknown()`: with nothing entered before the
  focused year, prerequisites are assumed done (no suggestion blocks, no warnings).
  Year by year: when a year is done the coach offers "Next: plan …" (`nextFocus`), the optional summer, and finally
  the full High School Plan; ← / → buttons beside the title (`#focusPrev`/`#focusNext`). `priorUnknown()`: high school years
  before the first one with courses count as taken. In the full view such a plan first asks for those years'
  courses (`fullPlanSteps`).
- **Course sequences** (`PATHS`, `PATH_OF`, `seqHTML`, `bestPath`, `nextPathSteps`): built from the pathways in
  interests.js. The picker opens with an optional "Pathways for you" section (pathways for their interests or already
  started): each pathway's steps in order, finished steps ticked, the next step marked, later steps shown but not
  addable yet; "Hide pathways" sets `state.hidePaths`. Other course rows and plan cards show "Step 2 of 4 · pathway";
  the coach's quick picks offer the next course in any sequence the student started.
- **Planning assistant** (Ask AI button with the AI icon: chat bubble + coral sparkle; `#chat` panel, `setupChat`/`askChat`/`planSummary` in app.js;
  the publik sign-in step is `publikGate`/`publikWait`/`renderPublikGate`, shown inside the panel): the app's only AI feature. It sends the recent
  messages plus a text summary of the plan (no name or email) to `POST /api/chat` (`lib/chat.js`, publik `publik-fast`,
  billed to the student's publik key). The knowledge base (`lib/knowledge.js`) is built from the student's district's courses.js and
  interests.js plus its `aiRules` summary in the registry (the page sends `isd`), so keep each summary in sync with that
  district's rules. Replies may contain
  `[[add:id:year]]`, rendered as Add buttons. Conversations aren't saved.
- **Moving courses** (`setupDrag` in app.js): drag a course card (`data-drag="year:uid"`) onto another grade or summer;
  on touch screens, press and hold first. Pointer events, not HTML5 drag and drop, so it works on phones. A drop goes
  through `fits()` like every add path, and shows a toast with Undo.
- **Look**: matches the landing page's phone mock-up (`lib/landing.js`). "Ocean" palette, teal with a coral accent
  (`--brand`, `--brand2`, `--grad`, `--coral`, `--coral2` in `:root`). Header: 🎓 + teal "CourseLocker", and the ⋯ menu's
  button is a coral avatar with the user's initial (`#avatar`). Sidebar: the "Credits planned" card (ring shows 19/26)
  then the requirements; the Guide's Next step tab shows a solid teal card with translucent quick-pick chips. Course cards show the subject they
  count toward, credits when not 1, and a GPA badge on every catalog course (custom courses have none). The badge
  colour grows with rigour: 5.0 grey, 5.5 light teal, 6.0 solid deep teal (never red/coral, which reads as an error). No GPA key on the page; each badge's tooltip explains its weight. Name and graduation year are edited in the avatar menu.
- **Adding courses**: the per-year picker dialog
  (`openPicker`, `renderPicker`). Filters are four rows of pills (`.frow`/`.fchip`), each picking one: When (`#pickWhen`:
  School year / Summer, via `setPickYear`; it is also where the course goes; hidden for 12th), Subject (`#pickSubj` →
  hidden `#pickCounts`), Level (`#pickLvChips` → hidden `#pickLv`) and Show (`#pickShow` → hidden `#pickMode`: "" Available,
  "need" Needed to graduate, "all" All courses incl. ones they can't take yet, listed last). `#pickCount` and `#pickClear`
  sit under them; on phones each row scrolls sideways. Also the recommendations
  Guide's Ideas tab (`renderRecs`). All adds go
  through `addEntry()` (shows a toast with Undo) or `addCourse()`.
- **Summer outside FISD summer school**: a course FISD summer school doesn't offer (`needsSummerOk`) can still go in a
  summer (picker: When Summer + Show All courses; or dragged). `askSummerOk` opens the approval box first:
  approved → added with `appr`; not yet → added with its warning; cancel → not added / drag undone. While dragging, empty
  summers open into a "Drop here for summer" zone.
- **Counselor approval** (`openAppr`/`setupAppr`, `#apprDlg`): the ⚠️ on a card, or "Counselor approved?" in Things to
  check, lets the student mark a course approved (`entry.appr = {note}`), e.g. an online course, a non-FISD summer course
  or college credit. `evaluate()` then moves its warnings to `p.held` and `p.warn` is empty; the card shows ✓ Approved.
- **Custom courses** ("Not listed? Add your own"): typing shows a type-ahead of catalog courses (`suggestCourses`: every
  typed word starts a word of the name, 2 = II; else a typo match from `closestCourse`); clicking one adds the catalog
  course instead. Custom cards have ✎ (`openEdit`/`setupEdit`, `#editDlg`) to fix the name, credits or subject, with the
  same suggestions ("Use …" swaps in the catalog course).

## Report a Bug (publik requirement)
Every publik app needs publik's bug button. `public/publik-report.js` is publik's module (from
publikhq.com/sdk/publik-report.js.md; keep its file name and `APP_SLUG = "fisd-4-year"`, which publik's scan reads) and
`public/publik-report.d.ts` its types. `setupReport()` in app.js mounts the round button left of the avatar menu
(`#moreMenu`) and, on the welcome page, left of Sign out; `lib/landing.js` mounts it left of Sign in, so it's there before
sign-in. Reports go straight from the browser to `https://publikhq.com/api/report` (never through our server). The
module's "within 24 hours" reply promise is replaced (`REPORT_WORDS`) because nobody has committed to it; put it back
only if someone will answer in 24 hours. Tests must never post to the real address: answer `/api/report` locally with
`{"ok":true}`. The optional "Found a bug?" onboarding step (`PublikReport.step`) isn't used. The privacy page describes it.

## Accessibility
WCAG 2.2 AA, checked with axe-core on the landing page, welcome page, plan, Add course picker, Pathfinder and the AI
chat (computer and phone): no violations as of Dec 2026. Keep text at 4.5:1 or more: `--muted`/`--faint` were darkened
for this, and course cards use `--ct` (a darker subject color) for the subject text where `--c` is too light. Every
form control needs a label (`aria-label` where there's no visible one). Courses move only by dragging; the owner chose
not to add a non-drag "Move to" control (WCAG 2.5.7), so removing and re-adding is the alternative.

## Rules taken from the FISD guides (don't change without a source; GCISD's are in its registry entry and docs/districts/gcisd/)
- 26 credits on the Distinguished plan: Eng 4, Math 4 (Alg I, Geometry, Alg II), Sci 4 (Biology +
  Chem/IPC/Physics), SS 4 (WG, WH, USH, Gov ½, Econ ½), WL 2 (same language), FA 1, PE 1,
  Tech 1, Speech ½, Health ½, Electives 4. Foundation plan: 25 credits (Math 3, Sci 3, Electives 5).
- Summer school (FISD Secondary Summer School, original credit): only the courses in `SUMMER_MIN`, by the grade the
  student is entering; up to 2 courses (1 full credit) a summer (`SUMMER_MAX_CREDIT`, a warning, not a block); all count
  in GPA; counselor approval needed. Credit recovery courses aren't for planning new credit.
- 5 EOC exams: English I, English II, Algebra I, Biology, US History.
- Weighted GPA (`gpaWeight()`; source: FISD board vote April 9, 2024, reported by Community Impact; FISD's own GPA page
  and 25-26 guide PDF were unreachable): 5.0 on-level; 5.5 Advanced/GT (also some CTE, ISM, Academic Decathlon, which
  the course data can't identify); 6.0 AP and IB. Dual Credit 5.5, 6.0 from the Class of 2030. Shown as badges only;
  no GPA is calculated (which courses are excluded from GPA isn't known).
- Class load: 8 periods in 9th–10th; at least 6 credits in 11th–12th. FISD's day has 8 periods, so
  9th–12th are capped at 8 (credits = periods): `fits()` / `MAX_PERIODS` in app.js blocks every add path
  (picker, Guide, import). Middle school and summer aren't capped.
- CS I, CS I Adv, CS III Adv, AP CSP and AP CSA can count for up to 2 World Language credits.
- GT: GT Humanities I = English I Advanced (9th); GT Humanities II = AP World History (10th);
  GT American Studies = AP Lang + AP US History (11th, 2 credits); GT AP Government (12th).
- Algebra II needs Algebra I only. Geometry is *not* required before it.
- Prerequisites must be in an earlier year, except in middle school: it's one column for 6th–8th, so its courses
  count for each other (`takenBefore`), e.g. Spanish I + Spanish II, or Algebra I + Geometry Advanced.

## Known limitations
- Many grade ranges and prerequisites are typical sequences, not official rules (the online
  catalog couldn't be read). Verify them against the FISD course catalog before tightening any.
- Endorsement checks are estimates. Campus-specific course availability isn't modeled.

## Testing
No test suite. Verify in the browser: load sample plans by setting `state.years` in the console,
call `render()`, then inspect `R.reqs`, `R.P[i].warn` and `apList()`.
