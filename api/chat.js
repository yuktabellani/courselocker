// POST {messages: [{role, content}], plan: text}: the planner assistant. Signed-in students only.
import { ensureUser } from "../lib/publik.server.js";
import { chat } from "../lib/chat.js";
import { currentUser, fromThisSite, json, sessionClient } from "../lib/supabase.js";

export async function POST(request) {
  if (!fromThisSite(request)) return json({ error: { message: "Forbidden." } }, 403);
  const { supa, withCookies } = sessionClient(request);
  const user = await currentUser(supa);
  if (!user || (await ensureUser(user.id)).state !== "claimed") return withCookies(json({ error: { message: "Please sign in again." } }, 401));
  const text = await request.text();
  if (text.length > 60_000) return withCookies(json({ error: { message: "That conversation is too long. Start a new one." } }, 413));
  let msg;
  try { msg = JSON.parse(text); } catch { msg = {}; }
  const { status, body } = await chat(user.id, msg.messages, msg.plan);
  return withCookies(json(body, status));
}
