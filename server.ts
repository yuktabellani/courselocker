// Starts the planner: Sign in with publik first, then serves the app on this computer only
// and opens it in the browser. Run with `npm start` (or `node server.ts`).
import { createReadStream, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { ensureSignedIn, terminalUI } from "./publik.ts";

const ROOT = fileURLToPath(new URL(".", import.meta.url));
const PORT = Number(process.env.PORT) || 8765;
// Only the app's own files are served; nothing else in the folder (token, git, notes).
const FILES = new Set(["index.html", "app.js", "courses.js", "interests.js"]);
const TYPES: Record<string, string> = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8" };

const ui = terminalUI();
await ensureSignedIn(ui);

const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url ?? "/", "http://localhost").pathname).replace(/^\/+/, "") || "index.html";
  const file = normalize(join(ROOT, path));
  if (!FILES.has(path) || !file.startsWith(ROOT.endsWith(sep) ? ROOT : ROOT + sep)) {
    res.writeHead(404, { "content-type": "text/plain" }).end("Not found");
    return;
  }
  try {
    const { size } = statSync(file);
    res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream", "content-length": size, "cache-control": "no-cache" });
    createReadStream(file).pipe(res);
  } catch {
    res.writeHead(404, { "content-type": "text/plain" }).end("Not found");
  }
});

server.on("error", (e: NodeJS.ErrnoException) => {
  console.error(e.code === "EADDRINUSE" ? `Port ${PORT} is in use. Close the other copy, or run with PORT=8766 npm start.` : e.message);
  process.exit(1);
});

server.listen(PORT, "127.0.0.1", () => {
  const url = `http://localhost:${PORT}`;
  console.log(`\nFISD 4-Year Planner is running at ${url}\nKeep this window open while you use it. Press Ctrl+C to stop.`);
  ui.openUrl(url);
});
