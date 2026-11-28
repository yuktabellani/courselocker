// Read a screenshot of a course history with an AI model through publik API, for one student.
import { MODELS, resolveProvider, topUpUrlFrom402 } from "./publik.server.js";

const PROMPT = `This image is part of a US high school student's course history, transcript or schedule.
List every course in it, one per line, in this form:
course name | school year or grade (if shown) | credit (if shown)
Copy each course name exactly as written. Leave out names, ID numbers, addresses, grades earned, GPA and headings.
If there are no courses in the image, answer NONE. Answer with the lines only.`;

/** -> { status, body }: body is { lines } or { error: { message, top_up_url? } }. */
export async function readCourses(userId, image) {
  if (typeof image !== "string" || !/^data:image\/(png|jpeg|webp|gif);base64,/.test(image)) return { status: 400, body: { error: { message: "That isn't an image." } } };
  const p = await resolveProvider(userId);
  if (p.kind !== "publik") return { status: 401, body: { error: { message: "Sign in with publik first, then try again." } } };
  try {
    const r = await fetch(`${p.baseURL}/chat/completions`, {
      method: "POST", signal: AbortSignal.timeout(90_000),
      headers: { "content-type": "application/json", authorization: `Bearer ${p.apiKey}` },
      body: JSON.stringify({ model: MODELS.fast, temperature: 0, max_tokens: 2000,
        messages: [{ role: "user", content: [{ type: "text", text: PROMPT }, { type: "image_url", image_url: { url: image } }] }] }),
    });
    const body = await r.json().catch(() => ({}));
    if (r.status === 402) { const { message, url } = topUpUrlFrom402(body); return { status: 402, body: { error: { message, top_up_url: url } } }; }
    if (!r.ok) return { status: 502, body: { error: { message: body.error?.message ? `The AI service said: ${body.error.message}` : `The AI service answered ${r.status}. Try again, or paste the text instead.` } } };
    const text = body.choices?.[0]?.message?.content ?? "";
    const lines = /^\s*NONE\s*$/i.test(text) ? [] : text.split("\n").map((l) => l.replace(/^[-*•\d.)\s]+(?=[A-Za-z])/, "").trim()).filter(Boolean);
    return { status: 200, body: { lines } };
  } catch (e) {
    const offline = e instanceof TypeError || (e instanceof Error && /abort|timeout/i.test(e.name));
    return { status: 502, body: { error: { message: offline ? "Couldn't reach the AI service. Try again in a moment." : "The AI couldn't read this image. Try again, or paste the text instead." } } };
  }
}
