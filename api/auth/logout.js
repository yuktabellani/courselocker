// Sign out of the app (the Supabase session). The ⋯ menu calls it, then opens "/".
import { fromThisSite, json, sessionClient } from "../../lib/supabase.js";

export async function POST(request) {
  if (!fromThisSite(request)) return json({ error: { message: "Forbidden." } }, 403);
  const { supa, withCookies } = sessionClient(request);
  await supa.auth.signOut();
  return withCookies(json({ ok: true }));
}
