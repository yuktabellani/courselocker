// Local preview of the hosted site: the same api/ handlers Vercel runs, plus the files in public/.
// `npm run dev` with a .env.local (see .env.example). Add http://localhost:8765/api/auth/callback
// to Supabase → Authentication → URL Configuration → Redirect URLs to sign in locally.
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = fileURLToPath(new URL(".", import.meta.url));
const PUBLIC = join(ROOT, "public") + sep;
if (existsSync(join(ROOT, ".env.local"))) process.loadEnvFile(join(ROOT, ".env.local"));
const PORT = Number(process.env.PORT) || 8765;
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".txt": "text/plain; charset=utf-8" };

/** "/api/auth/login" -> api/auth/login.js, the way Vercel maps them; "/" is rewritten to /api/page (vercel.json). */
async function handler(pathname, method) {
  const path = pathname === "/" ? "/api/page" : pathname;
  if (!/^\/api\/[a-z/-]+$/.test(path)) return null;
  const file = join(ROOT, `${path}.js`);
  if (!existsSync(file)) return null;
  const mod = await import(pathToFileURL(file).href);
  return mod[method] ?? (() => new Response("Method not allowed", { status: 405 }));
}

createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? "/", `http://${req.headers.host ?? `localhost:${PORT}`}`);
    const fn = await handler(url.pathname, req.method ?? "GET");
    if (fn) {
      const body = req.method === "GET" || req.method === "HEAD" ? undefined : Buffer.concat(await Array.fromAsync(req));
      const r = await fn(new Request(url, { method: req.method, headers: req.headers, body }));
      const headers = Object.fromEntries([...r.headers].filter(([k]) => k !== "set-cookie"));
      const cookies = r.headers.getSetCookie();
      if (cookies.length) headers["set-cookie"] = cookies;
      res.writeHead(r.status, headers).end(Buffer.from(await r.arrayBuffer()));
      return;
    }
    const file = normalize(join(PUBLIC, decodeURIComponent(url.pathname)));
    if (!file.startsWith(PUBLIC) || !existsSync(file) || !statSync(file).isFile()) { res.writeHead(404, { "content-type": "text/plain" }).end("Not found"); return; }
    res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream", "cache-control": "no-cache" });
    createReadStream(file).pipe(res);
  } catch (e) {
    console.error(e);
    if (!res.headersSent) res.writeHead(500, { "content-type": "text/plain" });
    res.end(`Server error: ${e instanceof Error ? e.message : e}`);
  }
}).listen(PORT, "127.0.0.1", () => console.log(`Local preview: http://localhost:${PORT}  (Ctrl+C to stop)`));
