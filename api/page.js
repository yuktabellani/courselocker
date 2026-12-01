// "/" (vercel.json rewrite): the landing page and Google sign-in (Supabase), then the planner.
// Sign in with publik is only asked for when the student opens the AI assistant (api/chat.js, api/publik/status.js).
import { readFileSync } from "node:fs";
import { keyFor, trackActive } from "../lib/publik.server.js";
import { currentUser, html, sessionClient } from "../lib/supabase.js";
import { landingPage } from "../lib/landing.js";

const PAGE = readFileSync(new URL("../app/index.html", import.meta.url), "utf8");
const safeJson = (v) => JSON.stringify(v).replace(/</g, "\\u003c").replace(/[\u2028\u2029]/g, "");

export async function GET(request) {
  const url = new URL(request.url);
  const { supa, withCookies } = sessionClient(request);
  const user = await currentUser(supa);
  if (!user) return withCookies(html(landingPage(url.searchParams.has("login_error") ? "Sign-in didn't finish. Please try again." : "")));

  // No call to publik here: only students who already signed in with publik are counted (trackActive skips the rest).
  const publik = Boolean(await keyFor(user.id).catch(() => null));
  if (publik) await trackActive(user.id); // quick; sends only when an event is due

  const { data } = await supa.from("plans").select("data").maybeSingle();
  const meta = user.user_metadata ?? {};
  const hosted = { email: user.email ?? "", name: String(meta.given_name ?? meta.full_name ?? meta.name ?? "").split(" ")[0], plan: data?.data ?? null, publik };
  return withCookies(html(PAGE.replace("<script src=", `<script>window.HOSTED = ${safeJson(hosted)};</script>\n<script src=`)));
}
