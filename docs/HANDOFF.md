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

## What's done (committed locally on `main`, not pushed yet: the owner approves pushes)
1. **Data**: `docs/districts/gcisd/extract.py` pulls the guide's 405 course entries into `courses-2026-27.json`;
   `docs/districts/gcisd/build.py` builds `public/districts/gcisd/courses.js` (206 courses) and `interests.js` (CTE
   programs of study as pathways). Re-run: `python3 -I docs/districts/gcisd/build.py`.
2. **District support, built to take more districts** (the owner plans to add more): every district difference lives in
   the registry `public/districts/index.js` plus `public/districts/<dir>/`. FISD's data moved to
   `public/districts/fisd/`. `app.js` has no district checks. How to add one: `docs/districts/README.md`.
3. **Welcome page**: the School district menu lists every registry entry. Changing it saves the plan and reloads with
   that district's catalog, keeping the answers. Parents' children can be in different districts.
4. **AI assistant**: the page sends `isd`; `lib/knowledge.js` uses that district's catalog and `aiRules`;
   `vercel.json` includes `public/districts/**` for `api/chat.js`.
5. **Tested** (scripts in the session scratchpad; copies of the ideas are in docs/districts/README.md step 5):
   GCISD end-to-end on computer and phone (≈45 checks each: menu, reload, requirements, picker, guide sample plan meets
   every requirement with no warnings, GPA 4.0/5.0/6.0, Pathfinder, summer, chat, reload, Start over, parent with one
   child in each district), Foundation plan, pasted-transcript import, axe (no violations), and a Frisco before/after
   comparison (identical requirements, warnings, GPA, coach steps on 3 plans × 2 programs).

## What's left
- Owner review of screenshots, then push.
- Landing page, README intro, privacy page and the publik listing still say "Frisco ISD" only (owner's call on wording;
  the cover image too).
- Look for GCISD's 2027-28 guide from about January 2027 and its summer school course list.
- Optional: GCISD's sample 4-year plans per endorsement could seed more Pathfinder ideas.

## Open questions for the owner
- 2027-28 guide: not out yet; plan to refresh in spring 2027.
- GCISD summer school courses: not in the guide; leave as "check with your counselor" or find GCISD's summer page.
- CourseLocker calls the endorsement plan "Distinguished"; GCISD's guide says "Foundation with an endorsement".
