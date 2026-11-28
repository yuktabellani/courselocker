# FISD 4-Year High School Planner

A planner for Frisco ISD students to build a 4-year high school plan and see, as they
add courses, which graduation requirements are met and which are still open.

It's plain HTML/CSS/JavaScript. There's no build step and nothing to install.

## Run it

**Option 1 (simplest):** double-click `index.html` to open it in a browser.

**Option 2 (local server):** from this folder, run:

```bash
python3 -m http.server 8765
```

Then open http://localhost:8765.

Plans save automatically in the browser (localStorage). To move a plan to another
computer, use **⋯ → Save plan to a file**, then **⋯ → Open a saved plan** on the other machine.

## What it does

- **Requirement tracker** for the 26-credit Distinguished + Endorsement plan (or the
  25-credit Foundation plan): English, Math, Science, Social Studies, World Language,
  Fine Arts, PE, Technology Apps, Speech, Health and Electives. It also checks the
  required courses (e.g. English I–IV, Algebra II, Government ½, Economics ½).
- **Course search bar**: type any part of a name or an everyday word ("ap bio",
  "coding", "robot"), then click a grade button to add the course.
- **Year cards** for Middle School and 9th–12th grade, plus a **Summer** section
  (after 8th, 9th, 10th and 11th grade).
- **AP tracker**, **EOC exam tracker** and **endorsement goal** status.
- **Course ideas**: recommended course pathways based on the student's interests.
- Warnings for prerequisites, grade levels and class load (8 periods in 9th–10th,
  at least 6 credits in 11th–12th).
- Computer Science courses can count for World Language (up to 2 credits, per the guide).

## Files

| File | What's in it |
|---|---|
| `index.html` | Page layout and all CSS |
| `app.js` | Requirement engine, rendering, search, course picker, events |
| `courses.js` | Course catalog (~314 courses), summer list, search keywords |
| `interests.js` | Interest → recommended pathway data |
| `CLAUDE.md` | Notes for an AI coding agent picking up this project |
| `.claude/launch.json` | Preview-server config for Claude Code |

## Sources and accuracy

The course data comes from the **Frisco ISD 2026–2027 and 2027–2028 High School
Academic Guides** (PDFs, not included). Graduation requirements, credit rules, the
Computer Science substitution, the Collin dual credit table and the GT course
structure come straight from those guides.

The FISD online course catalog (https://www.friscoisd.org/page/secondary-course-offerings)
couldn't be read automatically. **Many grade ranges and prerequisites are typical
sequences rather than official rules**, and the app words those warnings as "usually".
Always confirm a plan with the school counselor.
