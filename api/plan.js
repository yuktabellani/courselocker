// PUT the student's plan ({data}) into Supabase. Row-level security limits it to their own row.
import { ensureUser } from "../lib/publik.server.js";
import { currentUser, fromThisSite, json, sessionClient } from "../lib/supabase.js";

export async function PUT(request) {
  if (!fromThisSite(request)) return json({ error: { message: "Forbidden." } }, 403);
  const { supa, withCookies } = sessionClient(request);
  const user = await currentUser(supa);
  if (!user) return withCookies(json({ error: { message: "Signed out." } }, 401));
  if ((await ensureUser(user.id)).state !== "claimed") return withCookies(json({ error: { message: "Sign in with publik first." } }, 401));
  const text = await request.text();
  if (text.length > 500_000) return withCookies(json({ error: { message: "That plan is too large." } }, 413));
  let data;
  try { data = JSON.parse(text).data; } catch { data = null; }
  if (!data || typeof data !== "object" || !data.years) return withCookies(json({ error: { message: "That isn't a plan." } }, 400));
  const { error } = await supa.from("plans").upsert({ user_id: user.id, data, updated_at: new Date().toISOString() });
  return withCookies(error ? json({ error: { message: "Couldn't save the plan." } }, 500) : json({ ok: true }));
}
