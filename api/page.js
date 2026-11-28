// "/" (vercel.json rewrite): Google sign-in (Supabase), then Sign in with publik, then the planner.
import { readFileSync } from "node:fs";
import { ensureUser, gatePage, trackActive } from "../lib/publik.server.js";
import { currentUser, html, sessionClient } from "../lib/supabase.js";

const PAGE = readFileSync(new URL("../app/index.html", import.meta.url), "utf8");
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const safeJson = (v) => JSON.stringify(v).replace(/</g, "\\u003c").replace(/[\u2028\u2029]/g, "");

// Publik's gate page, in the app's look (Publik's words and script stay as they are).
const GATE_STYLE = `<style>
  body{margin:0;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;background:#f2f8f7;font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#1d2433;padding:24px;text-align:center}
  h1{margin:0;font-size:22px;color:#0f766e} p{max-width:440px;color:#4b5563;margin:8px 0}
  a#go,button{display:inline-block;margin-top:10px;padding:11px 22px;border-radius:10px;background:#0f766e;color:#fff;text-decoration:none;font:600 15px system-ui,sans-serif;border:0;cursor:pointer}
  a#go:hover,button:hover{background:#0b5f59} #note{color:#6b7280;font-size:13.5px}
</style>`;
const styledGate = (page) => page.replace("</title>", `</title>${GATE_STYLE}`);

function loginPage(error) {
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Sign in · CourseLocker</title>
<style>
  *{box-sizing:border-box}
  body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f2f8f7;font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#12302d}
  .card{background:#fff;border:1px solid #dcebe8;border-radius:16px;box-shadow:0 10px 40px rgba(15,23,42,.08);padding:32px 36px;width:min(420px,92vw);text-align:center}
  h1{margin:0 0 6px;font-size:24px;color:#0f766e;letter-spacing:-.02em} p{margin:0 0 22px;color:#6b7280}
  a.btn{display:inline-flex;gap:10px;align-items:center;justify-content:center;width:100%;padding:11px 16px;border:1px solid #d5d9e0;border-radius:10px;color:#1d2433;text-decoration:none;font-weight:600;background:#fff}
  a.btn:hover{background:#eef7f5} .err{color:#b42318;font-size:13.5px;margin:14px 0 0} small{display:block;margin-top:18px;color:#9aa1ad;font-size:12px}
</style>
<div class="card">
  <h1>🎓 CourseLocker</h1>
  <p>Plan your four years at Frisco ISD and track your graduation requirements.</p>
  <a class="btn" href="/api/auth/login"><svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>Continue with Google</a>
  ${error ? `<p class="err">${esc(error)}</p>` : ""}
  <small>Next you'll sign in with publik, which this app uses for accounts. · <a href="/privacy.html" style="color:inherit">Privacy</a></small>
</div></html>`;
}

export async function GET(request) {
  const url = new URL(request.url);
  const { supa, withCookies } = sessionClient(request);
  const user = await currentUser(supa);
  if (!user) return withCookies(html(loginPage(url.searchParams.has("login_error") ? "Sign-in didn't finish. Please try again." : "")));

  const s = await ensureUser(user.id);
  if (s.state !== "claimed") return withCookies(html(styledGate(gatePage(s, "/api/publik/status", "/")), s.state === "sign_in" ? 200 : 503));
  await trackActive(user.id); // quick; sends only when an event is due

  const { data } = await supa.from("plans").select("data").maybeSingle();
  const meta = user.user_metadata ?? {};
  const hosted = { email: user.email ?? "", name: String(meta.given_name ?? meta.full_name ?? meta.name ?? "").split(" ")[0], plan: data?.data ?? null, hasPlan: s.hasPlan, topUpUrl: s.topUpUrl };
  return withCookies(html(PAGE.replace("<script src=", `<script>window.HOSTED = ${safeJson(hosted)};</script>\n<script src=`)));
}
