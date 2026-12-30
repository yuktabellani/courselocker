# School districts

CourseLocker supports more than one school district. Everything that differs between districts is data:

| Where | What |
| --- | --- |
| `public/districts/index.js` | The registry. One entry per district: name, requirement rows (credits on each plan, required courses, hints), GPA weights, course-name labels, EOCs, summer rules, the school day (`day`: most periods, a full day, the yearly minimum), suggested grades, page wording, and the AI assistant's rules summary. Optional fields cover what California districts need: `unit` (credits shown ×10), a row met in two of three areas (`of`/`per`), `schools` (courses offered only at some high schools), `msCredit: false` (middle school courses earn no high school credit) and `college` (the UC/CSU a–g checklist). Field-by-field notes are at the top of the file. |
| `public/districts/<dir>/courses.js` | The district's catalog: `COURSES`, `PATHWAYS`, `SUMMER_MIN`, `SUMMER_PRE`, `SUMMER_IDS`, `SEARCH_WORDS` (same format as FISD's; see CLAUDE.md "courses.js"). |
| `public/districts/<dir>/interests.js` | `INTERESTS`: the pathways shown in Pathfinder's Ideas tab and the picker. |
| `docs/districts/<dir>/` | Sources and the scripts that built the data (e.g. GCISD's `extract.py` and `build.py`). |

The welcome page's School district menu lists every registry entry. The chosen district is saved with the plan
(`state.isd`). On load, `public/districts/index.js` loads only that district's two data files, before `app.js`. Choosing
another district on the welcome page (or switching to a child whose plan is in another district) saves the plan and
reloads the page. The welcome answers typed so far are kept. `app.js` builds the requirements view, Next step, picker
filters, GPA badges and warnings from `DISTRICT`, and contains no district names. The AI assistant (`lib/knowledge.js`)
reads the same registry and folder for the district the page sends (`isd` in `POST /api/chat`).

## Adding a district

1. **Find the official guide.** Use the district's high school course guide for the coming school year (and the next, if
   it's published). Save the link and date in `docs/districts/<dir>/`. The rules to look for are graduation credits by
   subject on each plan (and which courses are required), EOCs, local requirements, the GPA scale, summer school, the
   periods in a day and any yearly credit minimum. Record the guide pages next to each rule.
2. **Build the catalog** in `public/districts/<dir>/courses.js`. The app relies on these conventions:
   - Requirement buckets: `eng math sci ss wl fa pe tech speech health` (empty = elective).
   - Tags used by the requirement rows and Next step: `e1 e2 e3 e4 alg1 geo alg2 bio chem ipc phys wg wh ush gov eco`
     (a district can add its own in its requirement rows, e.g. SRVUSD's `eth life physci pe9`, and its `coreGrade`).
     Add `calc`, `precal` etc. for prerequisites.
   - `sch`: the schools offering a course, when not all of them (ids from the registry's `schools`). `ag`: the UC/CSU
     a–g area letter.
   - `lang: "Computer Science"` on CS courses that may count as World Language.
   - `eoc` values must match the registry's `eocs`.
   - `latearr` is the id of the district's no-credit late arrival / release period, if it has one.
   - `lv`: `AP`, `IB`, `DC`, `ADV`, `GT` (drives GPA badges and the AP box).
   - Grade ranges: add `gc: 1` where the guide states the grades; otherwise warnings say "usually".
   - Keep ids short and unique. Every id in interests.js and `SEARCH_WORDS` must exist.
3. **Write `interests.js`.** Use the district's pathways or programs of study, by grade.
4. **Add the registry entry** in `public/districts/index.js`. Copy an existing one and change every field. Bump `v`
   whenever the district's data files change, and bump `districts/index.js?v=` and `app.js?v=` in `app/index.html`
   whenever those files change.
5. **Check it.**
   - Every course id referenced exists, and every `pre` tag exists. A quick Node check like the one in
     `docs/districts/gcisd/build.py`'s notes is enough.
   - Run `node --input-type=module -e 'import {knowledge} from "./lib/knowledge.js"; console.log(knowledge("<ID>").text.slice(0, 300))'`.
   - In the browser (phone and computer): pick the district on the welcome page and finish onboarding. Put the guide's
     sample four-year plan in and confirm every requirement is met with no warnings. Check the GPA badges, Pathfinder's
     Next step and Ideas, a summer course, the picker and the AI chat. Make sure no other district's name shows
     anywhere. Run the axe accessibility check.
6. **Update the wording outside the planner** if it names districts: the landing page (`lib/landing.js`), README,
   privacy page and the publik listing.

## Districts now

| Id | District | Guide | Notes |
| --- | --- | --- | --- |
| FISD | Frisco ISD | 2026–27 and 2027–28 High School Academic Guides | The original district. Rules are in CLAUDE.md. |
| GCISD | Grapevine-Colleyville ISD | 2026–27 High School Course Selection Guide (rev. 4.30.26) | Built by `docs/districts/gcisd/build.py`. No 2027–28 guide yet. The summer course list isn't in the guide. |
| SRVUSD | San Ramon Valley Unified (California) | 2026–27 course catalog on SchooLinks, per high school | Built by `docs/districts/srvusd/build.py`; sources in `fetch.md`. 220 credits (10 a year-long course), 5–7 classes a day, a–g checklist. Courses differ by high school: the welcome page asks which one, and `availability.md` lists each course's schools. No 2027–28 catalog yet. |
