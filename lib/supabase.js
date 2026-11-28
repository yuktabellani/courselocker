// Supabase on the server: the student's own session (from cookies) and an admin client for
// Publik's per-student records. Environment (Vercel → Settings → Environment Variables):
//   SUPABASE_URL, SUPABASE_ANON_KEY      the project's URL and anon (publishable) key
//   SUPABASE_SERVICE_ROLE_KEY            server only: reads/writes the publik_users table
import { createServerClient, parseCookieHeader, serializeCookieHeader } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { useStore } from "./publik.server.js";

const env = (k) => {
  const v = process.env[k];
  if (!v) throw new Error(`Set ${k} in the server's environment.`);
  return v;
};

/**
 * The signed-in student's Supabase client for one request. Cookies Supabase sets (sign-in, token
 * refresh, sign-out) are collected in `cookies`; pass every Response through `withCookies()`.
 */
export function sessionClient(request) {
  const cookies = [];
  const supa = createServerClient(env("SUPABASE_URL"), env("SUPABASE_ANON_KEY"), {
    cookies: {
      getAll: () => parseCookieHeader(request.headers.get("cookie") ?? "").map((c) => ({ name: c.name, value: c.value ?? "" })),
      setAll: (list) => list.forEach(({ name, value, options }) => cookies.push(serializeCookieHeader(name, value, { ...options, path: "/", sameSite: "lax", secure: isHttps(request), httpOnly: true }))),
    },
  });
  const withCookies = (res) => { cookies.forEach((c) => res.headers.append("set-cookie", c)); return res; };
  return { supa, withCookies };
}
const isHttps = (request) => new URL(request.url).protocol === "https:";

/** The student signed in with Supabase (verified with Supabase's server), or null. */
export async function currentUser(supa) {
  const { data, error } = await supa.auth.getUser();
  return error ? null : data.user;
}

let admin = null;
function adminClient() {
  return (admin ||= createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false, autoRefreshToken: false } }));
}

/** Publik keeps one record per student, with that student's secret publik key: server only, never in a page. */
useStore({
  async get(userId) {
    const { data, error } = await adminClient().from("publik_users").select("record").eq("user_id", userId).maybeSingle();
    if (error) throw new Error(`publik_users: ${error.message}`);
    return data?.record ?? null;
  },
  async set(userId, record) {
    const { error } = await adminClient().from("publik_users").upsert({ user_id: userId, record, updated_at: new Date().toISOString() });
    if (error) throw new Error(`publik_users: ${error.message}`);
  },
  async delete(userId) {
    const { error } = await adminClient().from("publik_users").delete().eq("user_id", userId);
    if (error) throw new Error(`publik_users: ${error.message}`);
  },
});

export const html = (body, status = 200) => new Response(body, { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
export const json = (body, status = 200) => Response.json(body, { status, headers: { "cache-control": "no-store" } });
/** Requests from other websites can't add this header without a CORS preflight, which we never answer. */
export const fromThisSite = (request) => request.headers.get("x-planner") === "1";
