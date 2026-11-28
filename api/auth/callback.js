// Google → Supabase → here with ?code=: exchange it for the session cookies, then open the app.
import { sessionClient } from "../../lib/supabase.js";

export async function GET(request) {
  const code = new URL(request.url).searchParams.get("code");
  const { supa, withCookies } = sessionClient(request);
  const { error } = code ? await supa.auth.exchangeCodeForSession(code) : { error: true };
  return withCookies(new Response(null, { status: 302, headers: { location: error ? "/?login_error=1" : "/", "cache-control": "no-store" } }));
}
