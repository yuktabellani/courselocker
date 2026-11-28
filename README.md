# FISD 4-Year High School Planner

A planner for Frisco ISD students to build a 4-year high school plan and see, as they
add courses, which graduation requirements are met and which are still open.

It's plain HTML/CSS/JavaScript with a small Node server. There's no build step and no
packages to install.

## Run it

You need [Node.js](https://nodejs.org) 23.6 or newer. From this folder, run:

```bash
npm start
```

It first asks you to **Sign in with publik** (a browser page opens; the terminal continues once
you're signed in). Then it serves the planner at http://localhost:8765 and opens it. Keep the
terminal open while you use it, and press Ctrl+C to stop.

Plans save automatically in the browser (localStorage). To move a plan to another
computer, use **⋯ → Save plan to a file**, then **⋯ → Open a saved plan** on the other machine.

## What it does

- **Welcome page** on a new plan: the student's name, graduation year and interests. It fills
  in the header and opens Course ideas for those interests.
- **Import courses already taken**, on the welcome page: upload a course history or transcript
  from the school's website (PDF, CSV, text or a screenshot), or paste its text. Course names are
  matched to the catalog, the grade comes from the school year, and the student checks each match
  before it's added. Screenshots and scanned PDFs are read by an AI model through publik API (or
  your own OpenAI-compatible key: `OPENAI_API_KEY=... npm start`).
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
| `server.ts` | Starts the app: Sign in with publik, then serves the planner locally |
| `import.js` | Course import on the welcome page: reading files, matching names to the catalog |
| `publik.ts` | publik module: sign-in gate, usage counting and publik API |
| `vendor/pdfjs/` | pdf.js by Mozilla (Apache-2.0), used to read PDFs |
| `AGENTS.md` | publik API notes for coding agents |
| `publik-app-token.txt` | publik app token (public by design) |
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
