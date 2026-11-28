// "/" (vercel.json rewrite): the landing page and Google sign-in (Supabase), then Sign in with publik, then the planner.
import { readFileSync } from "node:fs";
import { ensureUser, gatePage, trackActive } from "../lib/publik.server.js";
import { currentUser, html, sessionClient } from "../lib/supabase.js";
import { landingPage } from "../lib/landing.js";

const PAGE = readFileSync(new URL("../app/index.html", import.meta.url), "utf8");
const safeJson = (v) => JSON.stringify(v).replace(/</g, "\\u003c").replace(/[\u2028\u2029]/g, "");

// Publik's gate page, in the app's look (Publik's words and script stay as they are).
const GATE_STYLE = `<style>
  body{margin:0;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;background:#f2f8f7;font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#1d2433;padding:24px;text-align:center}
  h1{margin:0;font-size:22px;color:#0f766e} p{max-width:440px;color:#4b5563;margin:8px 0}
  a#go,button{display:inline-block;margin-top:10px;padding:11px 22px;border-radius:10px;background:#0f766e;color:#fff;text-decoration:none;font:600 15px system-ui,sans-serif;border:0;cursor:pointer}
  a#go:hover,button:hover{background:#0b5f59} #note{color:#6b7280;font-size:13.5px}
</style>`;
const styledGate = (page) => page.replace("</title>", `</title>${GATE_STYLE}`);

export async function GET(request) {
  const url = new URL(request.url);
  const { supa, withCookies } = sessionClient(request);
  const user = await currentUser(supa);
  if (!user) return withCookies(html(landingPage(url.searchParams.has("login_error") ? "Sign-in didn't finish. Please try again." : "")));

  const s = await ensureUser(user.id);
  if (s.state !== "claimed") return withCookies(html(styledGate(gatePage(s, "/api/publik/status", "/")), s.state === "sign_in" ? 200 : 503));
  await trackActive(user.id); // quick; sends only when an event is due

  const { data } = await supa.from("plans").select("data").maybeSingle();
  const meta = user.user_metadata ?? {};
  const hosted = { email: user.email ?? "", name: String(meta.given_name ?? meta.full_name ?? meta.name ?? "").split(" ")[0], plan: data?.data ?? null, hasPlan: s.hasPlan, topUpUrl: s.topUpUrl };
  return withCookies(html(PAGE.replace("<script src=", `<script>window.HOSTED = ${safeJson(hosted)};</script>\n<script src=`)));
}
