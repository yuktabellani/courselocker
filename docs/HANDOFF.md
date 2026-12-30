# Handoff: school districts (FISD, GCISD, SRVUSD)

Written by Claude on 2026-12-30. Read this with `CLAUDE.md` and `docs/districts/README.md` before picking the work up.
Owner's standing rules (CLAUDE.md): show the owner screenshots and get a "push" before pushing to `main`; keep the
landing page mock-up in sync with plan-screen look changes; test on a phone-size screen; keep WCAG 2.2 AA (axe-core)
passing; keep `app.js` free of district names (put differences in the registry).

## State
- **GCISD** (Grapevine-Colleyville ISD, Texas): done and pushed. Sources and rules: below.
- **README / privacy page / publik listing** reworded to "high school course planner", with no district names
  (commit ffd288f).
- **SRVUSD** (San Ramon Valley Unified, California): added on 2026-12-30. The owner asked to "find next year's course
  catalog for San Ramon … add the options in the app so that I can create a plan for a student who might go to San
  Ramon school. Also check if the courses are offered in all of SRVUSD's schools or only specific high schools."
- Still open: the landing page (`lib/landing.js`) title, meta description and "Built around Frisco ISD's course guide"
  line name only Frisco. Offered to the owner; no answer yet.

## SRVUSD
- Sources: `docs/districts/srvusd/fetch.md`. Catalog = SRVUSD's 2026-27 SchooLinks catalog, fetched per high school
  (public JSON API). No 2027-28 catalog yet.
- Data: `python3 -I docs/districts/srvusd/build.py` builds `public/districts/srvusd/courses.js` (272 courses),
  `interests.js` (11 interests, sequences built from prerequisites) and `docs/districts/srvusd/availability.md`.
- Which schools: of 272 courses, 74 are at all four comprehensive high schools (California, Dougherty Valley, Monte
  Vista, San Ramon Valley), 188 at only some, 10 only at Del Amigo (continuation) or Venture (independent study).
  Courses carry `sch` when not at all six schools.
- New registry features (all optional, so FISD and GCISD are unchanged):
  - `unit: 10`: the app counts a year course as 1 credit internally and shows ×10 (220 credits, 10 a year course).
  - `day: {max, full, min, target}`: SRVUSD 5–7 classes (max 7, usual 6, at least 5). FISD/GCISD: 8 periods.
  - Requirement row with `of`/`per`: "World Language, Arts or CTE", 10 credits in two of the three areas.
  - `schools`/`main`: welcome page asks "High school" (or Not sure yet); `state.school`; the avatar menu can change it.
    With a school chosen, the picker lists only its courses (others under "At other SRVUSD high schools") and a
    course from another school is flagged. With none chosen, courses not at every school show a 🏫 chip.
  - `msCredit: false`: middle school courses (Algebra 1, World Language level I) meet course requirements and a–g, but
    earn no high school credit.
  - `college`: the UC/CSU a–g checklist (years per area, 15 total, 11 by end of 11th) under the graduation
    requirements; Next step suggests a–g areas once graduation is on track.
  - `bucketLabels`, `levels` (Honors), `planChip`, `seniorNote`, `lateName`, `summerTip`, `summerWarn`,
    `summerMaxText`: wording.
- GPA badges are now coloured by level (on-level grey, Advanced/Honors light teal, AP deep teal) instead of by number,
  so SRVUSD's 4.0/5.0 and GCISD's 4.0/5.0/6.0 read like FISD's 5.0/5.5/6.0. (GCISD's Advanced badge was grey before.)
- Tested (scripts in the session scratchpad, not in the repo): SRVUSD end-to-end on computer and phone (welcome with
  school, requirements in SRVUSD credits, 7-class cap, two-of-three row, middle school credit, a–g, school filter and
  warnings, GPA badges, Next step, summer, AI summary and rules); Frisco before/after comparison identical on 3 plans ×
  2 programs; GCISD before/after identical except its own "Junior / Senior Release" wording and the AP tooltip no
  longer saying IB; GCISD end-to-end passes; axe: no violations.
- Open questions for the owner: SRVUSD summer/outside courses have no list (each gets a "check approval" reminder);
  pathways are CourseLocker's sequences, not SchooLinks' (their pathway steps couldn't be read).

## GCISD (from the 2026-27 guide, pages 11-28)
- Guide: https://www.gcisd.net/o/gcisd/page/course-selection-guide (PDF on files-backend.assets.thrillshare.com;
  gcisd.net pages sit behind a browser check, so fetch the PDF directly). No 2027-28 guide yet; look from Jan 2027.
- 26 credits on both plans; Speech ½ and Health ½ local; no Technology Applications; programming may replace World
  Language; EOCs English 1, English 2, Algebra 1, Biology, US History; GPA 4.0 / 5.0 Advanced and Dual Credit / 6.0 AP.
- Summer school: one credit a session, fee-based; no course list in the guide.
- Built by `docs/districts/gcisd/extract.py` and `build.py`.

## Network
The session environment **courselocker** allows the district hosts used here (www.gcisd.net, the thrillshare file
host, www.srvusd.net and the school subdomains, app.schoolinks.com, docs.google.com) plus publikhq.com.
