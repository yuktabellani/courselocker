// Google → Supabase → here with ?code=: exchange it for the session cookies, then open the app.
import { sessionClient } from "../../lib/supabase.js";

export async function GET(request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const flowId = url.searchParams.get("sb_flow_id");
  const { supa, withCookies } = sessionClient(request);
  let problem = url.searchParams.get("error_description") || url.searchParams.get("error");
  if (!problem && !code) problem = "no code in the callback";
  if (!problem) {
    const { error } = await supa.auth.exchangeCodeForSession(code, flowId ? { flowId } : undefined);
    if (error) problem = `${error.name ?? "AuthError"}: ${error.message}`;
  }
  // Logged without the code or any token, so Vercel → Logs shows why a sign-in failed.
  if (problem) console.error("sign-in callback failed:", problem, "| cookies:", (request.headers.get("cookie") ?? "").split(";").map((c) => c.split("=")[0].trim()).filter((n) => n.startsWith("sb-")).join(","));
  return withCookies(new Response(null, { status: 302, headers: { location: problem ? "/?login_error=1" : "/", "cache-control": "no-store" } }));
}
