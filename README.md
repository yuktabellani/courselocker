# CourseLocker

![CourseLocker: a high school course planner, from 8th grade to graduation](docs/listing/cover.png)

A free high school course planner (8th grade through 12th, plus summers), at https://courselocker.vercel.app.

A planner for high school students and their parents to build a High School Plan and see, as they
add courses, which graduation requirements are met and which are still open. Each plan uses its own school's
course catalog and graduation rules.

It's a website: students sign in with Google, and their plan is saved to their account. The AI
assistant (Ask AI) runs on [publik](https://publikhq.com); students sign in with publik only when they open it. The planner itself is plain HTML/CSS/JavaScript; the server side
is a few functions on [Vercel](https://vercel.com), with sign-in and storage on
[Supabase](https://supabase.com).

## How it's put together

| Part | Where |
|---|---|
| Google sign-in, student accounts, saved plans | Supabase (Auth + Postgres with row-level security) |
| Website and server functions (`api/`) | Vercel, deployed from GitHub's `main` |
| Sign in with publik (for Ask AI only), usage counting, the AI assistant | publik (`lib/publik.server.js`) |

Visiting `/` runs `api/page.js`: no Google session → the landing page (`lib/landing.js`), whose
**Get started** opens Google sign-in; otherwise the planner, with the student's saved plan. Opening
**Ask AI** checks `/api/publik/status`; a student not yet signed in with publik sees a "Sign in with
publik" button in the chat panel, and the chat opens once they're signed in.

## Set it up

1. **Supabase**: create a project. In **SQL Editor**, run `supabase/schema.sql`. In
   **Authentication → Sign In / Providers → Google**, turn Google on with a Google OAuth client.
   In **Authentication → URL Configuration**, set the Site URL to the Vercel address and add
   `https://<vercel address>/api/auth/callback` (and `http://localhost:8765/api/auth/callback` for
   local work) to the Redirect URLs.
2. **Vercel**: import this GitHub repo (no build settings needed; `vercel.json` has them) and set
   the environment variables listed in `.env.example`.
3. **publik**: the listing is a hosted web app pointing at the Vercel address; its app token goes
   in `PUBLIK_APP_TOKEN` (secret: never in the repo).

## Run it locally

Copy `.env.example` to `.env.local`, fill it in, then:

```bash
npm install
npm run dev
```

It runs the same `api/` functions as Vercel at http://localhost:8765.

## What it does

- **Saved to the student's account**: the plan follows them to any device they sign in on.
- **For a student or a parent:** the welcome page asks who the plan is for. A parent can add several
  children; each child gets their own plan, and a menu in the header switches between them.
- **Welcome page** on a new plan: the student's name, graduation year, school district (and high school, where
  courses differ by school) and interests. It fills
  in the header and opens Pathfinder on its Ideas tab for those interests.
- **Import courses already taken**, on the welcome page: upload a course history or transcript
  from the school's website (PDF, CSV or text), or paste its text. Course names are
  matched to the catalog, the grade comes from the school year (or the usual grade when the file
  doesn't say), and they're all added to the plan when the student continues. Anything in the wrong
  year can be dragged to the right one. Everything is read in the browser; pictures and scanned PDFs aren't supported.
- **Requirement tracker** for the school's graduation plan (e.g. a 26-credit Texas plan, or a 220-credit
  California one): the credits in each subject, counted the way the school counts them, and the required courses
  (e.g. Algebra II, Government, Economics). For California schools it also checks the UC/CSU a–g courses.
- **The student's own high school:** where courses differ between a district's high schools, the picker shows only
  the courses at the student's school, and other schools' courses are marked.
- **Five year columns** fill the main screen: Middle School and 9th–12th grade, each with
  **+ Add course** (search by name or an everyday word like "coding"). Optional **Summer**
  courses sit at the bottom of the year they follow (after 8th–11th grade). **Drag a course** to
  move it to another year or summer (press and hold on a phone).
- **Progress sidebar** on the right: the next step, credits, AP courses, each graduation
  requirement, and things to check.
- **Ask AI**: an AI assistant that knows the school's rules, pathways and catalog, sees the student's plan, and can
  add the courses it suggests (runs through publik; the only part of the app that needs a publik sign-in).
- **Pathfinder**: a side panel (from the Pathfinder button) with two tabs: **Next step**, one suggestion at a time for what
  the plan still needs, and **Ideas**, course pathways for the student's interests. It doesn't block the plan.
- Warnings for prerequisites, grade levels and class load (the school's periods a day, and any yearly minimum
  it sets).
- Where the school allows it, Computer Science courses can count for World Language.

## Files

| File | What's in it |
|---|---|
| `app/index.html` | The planner page: layout and all CSS (sent by `api/page.js`, never served directly) |
| `public/app.js` | Requirement engine, rendering, search, course picker, welcome page, saving |
| `public/districts/index.js` | The schools CourseLocker supports: each one's graduation requirements, GPA scale and rules; loads the chosen school's data |
| `public/districts/<school>/courses.js` | That school's course catalog, summer list, search keywords |
| `public/districts/<school>/interests.js` | That school's interest → recommended pathway data |
| `public/import.js` | Course import on the welcome page: reading files, matching names to the catalog |
| `public/vendor/pdfjs/` | pdf.js by Mozilla (Apache-2.0), used to read PDFs |
| `api/` | Vercel functions: the page, Google sign-in, publik status, saving plans, the AI assistant |
| `lib/publik.server.js` | publik module for hosted web apps: publik sign-in, usage counting, publik API |
| `lib/supabase.js`, `lib/chat.js` | Supabase sessions and storage; the assistant's prompt |
| `supabase/schema.sql` | Tables and row-level security, run once in Supabase |
| `vercel.json` | Vercel settings: static files from `public/`, `/` → `api/page.js` |
| `dev.js` | Local preview of the whole site (`npm run dev`) |
| `.env.example` | The settings the server needs |
| `CLAUDE.md`, `AGENTS.md` | Notes for AI coding agents |

## Sources and accuracy

The course data comes from each school's official high school course guide. Graduation requirements, credit
rules and course structures come straight from those guides. Which guide each school uses, and how its data was
built, is listed in [docs/districts/README.md](docs/districts/README.md), which also explains how to add a school.

Where a guide doesn't state them, **grade ranges and prerequisites are typical
sequences rather than official rules**, and the app words those warnings as "usually".
Always confirm a plan with the school counselor.
