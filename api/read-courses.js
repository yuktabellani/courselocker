// POST {image: data URL}: the welcome page's screenshot import. Signed-in students only.
import { ensureUser } from "../lib/publik.server.js";
import { readCourses } from "../lib/read-courses.js";
import { currentUser, fromThisSite, json, sessionClient } from "../lib/supabase.js";

export async function POST(request) {
  if (!fromThisSite(request)) return json({ error: { message: "Forbidden." } }, 403);
  const { supa, withCookies } = sessionClient(request);
  const user = await currentUser(supa);
  if (!user || (await ensureUser(user.id)).state !== "claimed") return withCookies(json({ error: { message: "Please sign in again." } }, 401));
  const text = await request.text();
  if (text.length > 4_000_000) return withCookies(json({ error: { message: "That image is too large. Try a smaller screenshot." } }, 413));
  let image;
  try { image = JSON.parse(text).image; } catch { image = null; }
  const { status, body } = await readCourses(user.id, image);
  return withCookies(json(body, status));
}
