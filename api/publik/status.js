// Polled by the Sign in with publik page: {"state": "claimed" | "sign_in" | "unreachable" | "signed_out"}.
import { ensureUser } from "../../lib/publik.server.js";
import { currentUser, json, sessionClient } from "../../lib/supabase.js";

export async function GET(request) {
  const { supa, withCookies } = sessionClient(request);
  const user = await currentUser(supa);
  return withCookies(json({ state: user ? (await ensureUser(user.id)).state : "signed_out" }));
}
