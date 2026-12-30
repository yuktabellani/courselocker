// The planner assistant: answers questions from the knowledge base and the student's own plan, through publik API,
// billed to the student's publik account.
import { MODELS, resolveProvider, topUpUrlFrom402 } from "./publik.server.js";
import { knowledge } from "./knowledge.js";

const MAX_TURNS = 12, MAX_CHARS = 2000, MAX_PLAN = 6000;

const INSTRUCTIONS = `You are the course planning assistant inside "CourseLocker", a free high school course planner (districts in Texas and California). This student's district is named in the rules below; use only its rules, never another district's. You help a student (and their family) understand their district's course rules and choose courses for their 4-year plan.

How to answer:
- Use only the district rules, pathways and course catalog below, and the student's plan. If something isn't covered (campus-specific offerings the catalog doesn't list, deadlines, exceptions, college admissions specifics), say you don't know and suggest asking their school counselor. Never invent courses, rules or numbers.
- Be short, friendly and concrete: a few sentences or a short list. Write for a high school student. No headings.
- Look at the student's plan: what's planned, which requirements are still short, open periods each year, prerequisites already planned, and their interests. Point out a better sequence or a missing prerequisite when you see one.
- Prefer the next step in a recommended pathway for their interests, and keep required courses on track.
- When you recommend adding a specific course to a specific year, put an action tag on its own line: [[add:COURSE_ID:YEAR]] where COURSE_ID is the exact id from the catalog and YEAR is 8 (middle school), 9, 10, 11, 12, or a summer: 8.5 (summer after 8th), 9.5, 10.5, 11.5. The app turns each tag into an "Add" button. Only tag courses the student can take in that year (grade range, prerequisites planned in an earlier year, summer list) and that aren't already in their plan. At most 4 tags per answer.
- Course names in your text should match the catalog. Don't show ids except inside tags.
- You're not a counselor: for final decisions, remind them to confirm with their counselor when it matters.`;

const clip = (s, n) => (typeof s === "string" ? s.slice(0, n) : "");

/** history: [{role: "user"|"assistant", content}], plan: text summary from the page. -> { status, body } */
export async function chat(userId, history, plan, isd) {
  if (!Array.isArray(history) || !history.length) return { status: 400, body: { error: { message: "Ask a question first." } } };
  const turns = history.slice(-MAX_TURNS)
    .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .map((m) => ({ role: m.role, content: clip(m.content, MAX_CHARS) }));
  if (!turns.length || turns[turns.length - 1].role !== "user") return { status: 400, body: { error: { message: "Ask a question first." } } };
  const p = await resolveProvider(userId);
  if (p.kind !== "publik") return { status: 401, body: { error: { message: "Sign in with Publik first, then try again." } } };
  const kb = knowledge(isd);
  const system = `${INSTRUCTIONS}\n\n${kb.text}\n\nTHE STUDENT'S CURRENT PLAN (from the planner):\n${clip(plan, MAX_PLAN) || "(empty)"}`;
  try {
    const r = await fetch(`${p.baseURL}/chat/completions`, {
      method: "POST", signal: AbortSignal.timeout(60_000),
      headers: { "content-type": "application/json", authorization: `Bearer ${p.apiKey}` },
      body: JSON.stringify({ model: MODELS.fast, temperature: 0.2, max_tokens: 900, messages: [{ role: "system", content: system }, ...turns] }),
    });
    const body = await r.json().catch(() => ({}));
    if (r.status === 402) { const { message, url } = topUpUrlFrom402(body); return { status: 402, body: { error: { message, top_up_url: url } } }; }
    if (!r.ok) return { status: 502, body: { error: { message: body.error?.message ? `The AI service said: ${body.error.message}` : `The AI service answered ${r.status}. Try again in a moment.` } } };
    let text = (body.choices?.[0]?.message?.content ?? "").trim();
    // keep only action tags for real courses
    text = text.replace(/\[\[add:([a-z0-9]+):([0-9.]+)\]\]/gi, (m, id) => (kb.ids.has(id) ? m : ""));
    return { status: 200, body: { reply: text || "Sorry, I couldn't come up with an answer. Try asking another way." } };
  } catch (e) {
    const offline = e instanceof TypeError || (e instanceof Error && /abort|timeout/i.test(e.name));
    return { status: 502, body: { error: { message: offline ? "Couldn't reach the AI service. Try again in a moment." : "Something went wrong. Try again." } } };
  }
}
