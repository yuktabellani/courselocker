// Starts Google sign-in through Supabase (PKCE; the verifier rides in a cookie).
import { sessionClient } from "../../lib/supabase.js";

export async function GET(request) {
  const origin = new URL(request.url).origin;
  const { supa, withCookies } = sessionClient(request);
  const { data, error } = await supa.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${origin}/api/auth/callback`, skipBrowserRedirect: true, queryParams: { prompt: "select_account" } },
  });
  const to = error || !data?.url ? "/?login_error=1" : data.url;
  return withCookies(new Response(null, { status: 302, headers: { location: to, "cache-control": "no-store" } }));
}
