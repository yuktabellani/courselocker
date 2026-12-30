# Handoff: adding Grapevine-Colleyville ISD (GCISD)

Written by Claude on 2026-12-30 when its working context filled up. Read this with `CLAUDE.md` before picking the work up.

## What the owner asked for
"Find Grapevine-Colleyville ISD's course catalogs for the next couple of years and add that option in the onboarding
screen, so the user can pick that ISD, just like FISD, as a drop-down option." Owner's standing rules (see CLAUDE.md):
show the owner screenshots and get a "push" before pushing to `main`; keep the landing page mock-up in sync with
look-and-feel changes; test on a phone-size screen; keep WCAG 2.2 AA (axe-core) passing.

## Sources found
- **GCISD 2026-2027 High School Course Selection Guide**, revised 4.30.26 (181 pages):
  https://files-backend.assets.thrillshare.com/documents/asset/uploaded_file/3776/Gcisd/3aa5b9db-a0fc-440f-b585-fe18b3dd8d35/26-27-HIGH-School-Course-Selection-Guide-_4.30.26(1).pdf?disposition=inline
  (linked from https://www.gcisd.net/o/gcisd/page/course-selection-guide). An earlier 1.6.26 draft and the 2025-26
  and 2024-25 guides also exist (same file host).
- **No 2027-28 guide was found yet.** GCISD publishes the next year's guide in the spring (the 2026-27 one was
  first posted 1.6.26), so look again from about January 2027. gcisd.net's pages sit behind a browser check
  ("Client Challenge"), so fetch the PDFs from the file host directly.
- Network: the session environment **courselocker** (personal, created 2026-12-30) allows `www.gcisd.net`,
  `files-backend.assets.thrillshare.com` and `publikhq.com`. The Default environment does not.

## GCISD rules from the guide (pages 11-28)
- 26 credits on both plans. Foundation **with an endorsement** (what CourseLocker calls "Distinguished"): English 4,
  Math 4 (Algebra 2 needed for the distinguished level), Science 4, Social Studies 4, PE 1, World Language 2 (same
  language), Fine Arts 1, Speech ½ (Professional Communications, a local requirement), Health ½ (local), Electives 5.
  **Foundation without an endorsement**: Math 3, Science 3, Social Studies 3, Electives 8 (same 26). Only after 10th
  grade, with approval. **No Technology Applications requirement** (FISD has one).
- Computer programming courses may replace the 2 World Language credits.
- EOCs: English 1, English 2, Algebra 1, Biology, US History. FAFSA/TASFA (or opt-out), CPR, Peace Officer instruction.
- Sample plan: an 8-period day. Endorsements: STEM, Business & Industry, Arts & Humanities, Public Services,
  Multidisciplinary.
- GPA (4.0 weighted scale, but weights by level): on-level up to **4.0**, Advanced up to **5.0**, AP and post-AP up
  to **6.0**; Dual Credit "weight equivalent to Advanced" (5.0). Ranking GPA counts only core, LOTE and AP courses.
  High school credit earned before 9th grade isn't in GPA.
- Summer school: one credit per session, core and electives on a fee basis. **No summer course list in the guide**.
- Grade levels: the guide states grades for about 40% of courses (CTE mostly). Others use the usual sequence.

## What's done (in this branch of work)
1. `docs/districts/gcisd/extract.py`: pulls every course entry out of the guide's text
   (`pdftotext -f 29 -l 181 <guide.pdf> courses.txt`) into `docs/districts/gcisd/courses-2026-27.json`
   (405 entries: name, offering type, course number, semesters, credits, prerequisite, stated grades, page, section).
   Known gaps: series entries ("Art Ceramics 1 – 3") and some odd credit lines come out without credits.
2. `docs/districts/gcisd/build.py`: builds the app's GCISD data in the same format as FISD's:
   - `public/gcisd/courses.js`: `COURSES` (205 rows: core courses listed by hand with the guide's exact names; CTE
     courses from the program-of-study pages), `PATHWAYS` (23 CTE programs + fine arts → endorsement codes),
     empty `SUMMER_MIN`/`SUMMER_PRE`/`SUMMER_IDS`, `SEARCH_WORDS`.
   - `public/gcisd/interests.js`: `INTERESTS` for Pathfinder's Ideas tab, one pathway per CTE program, in the guide's
     order. Checked: every id exists, every prerequisite tag exists.
   Re-run: `python3 -I docs/districts/gcisd/build.py`. Don't edit the generated files by hand.

## What's left (in order)
1. **Load the right district.** Plan: each district's data files define the same globals (`COURSES`, `PATHWAYS`,
   `SUMMER_*`, `SEARCH_WORDS`, `INTERESTS`) plus a `DISTRICT` rules object. A small first script
   (`public/district.js`, so `api/page.js` still injects `window.HOSTED` before it) reads the plan's `isd`
   (`HOSTED.plan.isd`, else localStorage) and `document.write`s the district's `courses.js` + `interests.js`
   (FISD: `public/courses.js`, `public/interests.js`; GCISD: `public/gcisd/…`). `app/index.html` then loads
   `import.js` and `app.js` as now. Choosing another district on the welcome page saves the plan (`saveNow`) and
   reloads, keeping the welcome answers (save them into state first).
2. **District rules in app.js** instead of FISD constants: `need()` (credits; no `tech` row for GCISD, electives 5/8,
   social studies 4/3), the `tech` requirement row ("Local FISD requirement"), `gpaWeight()` (GCISD 4.0/5.0/6.0, DC 5.0),
   every "FISD summer school" message, "(FISD guide)" in grade warnings, `CORE_GRADE`/`BUCKET_GRADE` (no `tech`),
   the Foundation total text ("Foundation (25 credits)" → district total), `#wIsd` options.
3. **AI assistant**: `lib/knowledge.js` reads `public/courses.js`/`interests.js` and an FISD rules summary. Give it a
   district (send `state.isd` with `/api/chat`), read `public/gcisd/*.js` for GCISD, and write a GCISD rules summary
   from the section above. `vercel.json` → `api/chat.js` `includeFiles` must include `public/gcisd/*.js`.
4. **Wording**: landing page, README, privacy page and publik listing say "Frisco ISD" only. The welcome page hint
   "Only Frisco ISD for now." must change.
5. **Check in the browser** (phone + computer): a GCISD plan's requirement tracker, picker filters, Pathfinder steps
   and Ideas, course import matching (import.js uses `CAT`), GPA badges (4.0/5.0/6.0), and the AP box. Run axe.
6. Update the landing mock-up only if the plan screen's look changes (it shouldn't).
7. Ask the owner before pushing; then update CLAUDE.md (districts section) and README.

## Open questions for the owner
- 2027-28 guide: not out yet; plan to refresh in spring 2027.
- GCISD summer school courses: not in the guide; leave as "check with your counselor" or find GCISD's summer page.
- CourseLocker calls the endorsement plan "Distinguished"; GCISD's guide says "Foundation with an endorsement".
