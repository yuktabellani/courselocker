// The AI assistant's Sign in with publik step: {"state": "claimed" | "sign_in" | "unreachable" | "signed_out"},
// plus claimUrl (the publik sign-in page for this student) and embedUrl (the same sign-in for publik's frame,
// publikhq.com/embed.js; not a secret) while state is "sign_in", and message when "unreachable".
// The first call for a student sets up their publik install; students who never open the assistant never reach it.
import { ensureUser } from "../../lib/publik.server.js";
import { currentUser, json, sessionClient } from "../../lib/supabase.js";

export async function GET(request) {
  const { supa, withCookies } = sessionClient(request);
  const user = await currentUser(supa);
  if (!user) return withCookies(json({ state: "signed_out" }));
  const s = await ensureUser(user.id);
  return withCookies(json(s.state === "sign_in" ? { state: s.state, claimUrl: s.claimUrl, embedUrl: s.embedUrl }
    : s.state === "unreachable" ? { state: s.state, message: String(s.message ?? "").replace(/\bpublik\b(?!\.)/g, "Publik") } : { state: s.state }));
}
