// Starts the planner: Sign in with publik first, then serves the app on this computer only
// and opens it in the browser. Run with `npm start` (or `node server.ts`).
// It also reads screenshots of a course history for the welcome page (POST /api/read-courses),
// with an AI model through publik API, or the student's own OpenAI-compatible key.
import { createReadStream, statSync } from "node:fs";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { ensureSignedIn, MODELS, resolveProvider, setChoice, terminalUI, topUpUrlFrom402 } from "./publik.ts";

const ROOT = fileURLToPath(new URL(".", import.meta.url));
const PORT = Number(process.env.PORT) || 8765;
// Only the app's own files are served; nothing else in the folder (token, git, notes).
const FILES = new Set(["index.html", "app.js", "courses.js", "interests.js", "import.js",
  "vendor/pdfjs/pdf.min.mjs", "vendor/pdfjs/pdf.worker.min.mjs"]);
const TYPES: Record<string, string> = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8" };
// "Use my own key": any OpenAI-compatible API, set in the environment before npm start.
const OWN_KEY = process.env.OPENAI_API_KEY ? { baseURL: process.env.OPENAI_BASE_URL || "https://api.openai.com/v1", apiKey: process.env.OPENAI_API_KEY } : null;
const OWN_MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";

const ui = terminalUI();
await ensureSignedIn(ui);

const json = (res: ServerResponse, status: number, body: unknown) =>
  res.writeHead(status, { "content-type": "application/json", "cache-control": "no-store" }).end(JSON.stringify(body));
async function readBody(req: IncomingMessage, limit: number): Promise<any> {
  const parts: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) { size += chunk.length; if (size > limit) throw new Error("too_large"); parts.push(chunk); }
  return JSON.parse(Buffer.concat(parts).toString("utf8"));
}

const PROMPT = `This image is part of a US high school student's course history, transcript or schedule.
List every course in it, one per line, in this form:
course name | school year or grade (if shown) | credit (if shown)
Copy each course name exactly as written. Leave out names, ID numbers, addresses, grades earned, GPA and headings.
If there are no courses in the image, answer NONE. Answer with the lines only.`;

/** POST /api/read-courses {image: data URL} -> {lines} or {error: {message, top_up_url?, own_key?, use_publik?}} */
async function readCourses(req: IncomingMessage, res: ServerResponse) {
  let image: string;
  try { image = (await readBody(req, 8_000_000)).image; } catch (e) {
    return json(res, 413, { error: { message: (e as Error).message === "too_large" ? "That image is too large. Try a smaller screenshot." : "Bad request." } });
  }
  if (typeof image !== "string" || !/^data:image\/(png|jpeg|webp|gif);base64,/.test(image)) return json(res, 400, { error: { message: "That isn't an image." } });

  const p = resolveProvider(OWN_KEY);
  if (p.kind === "needs_own_key") return json(res, 402, { error: { use_publik: true,
    message: "You chose to use your own key. Quit the planner, then start it with OPENAI_API_KEY=your-key npm start. Or use publik instead." } });
  try {
    const r = await fetch(`${p.baseURL}/chat/completions`, {
      method: "POST", signal: AbortSignal.timeout(90_000),
      headers: { "content-type": "application/json", authorization: `Bearer ${p.apiKey}` },
      body: JSON.stringify({ model: p.kind === "publik" ? MODELS.fast : OWN_MODEL, temperature: 0, max_tokens: 2000,
        messages: [{ role: "user", content: [{ type: "text", text: PROMPT }, { type: "image_url", image_url: { url: image } }] }] }),
    });
    const body = (await r.json().catch(() => ({}))) as any;
    if (r.status === 402) {
      const { message, url } = topUpUrlFrom402(body);
      return json(res, 402, { error: { message, top_up_url: url, own_key: true } });
    }
    if (!r.ok) return json(res, 502, { error: { message: body.error?.message ? `The AI service said: ${body.error.message}` : `The AI service answered ${r.status}. Try again, or paste the text instead.`, own_key: p.kind === "publik" } });
    const text: string = body.choices?.[0]?.message?.content ?? "";
    const lines = /^\s*NONE\s*$/i.test(text) ? [] : text.split("\n").map((l) => l.replace(/^[-*•\d.)\s]+(?=[A-Za-z])/, "").trim()).filter(Boolean);
    return json(res, 200, { lines });
  } catch (e) {
    const offline = e instanceof TypeError || (e instanceof Error && /abort|timeout/i.test(e.name));
    return json(res, 502, { error: { message: offline ? "Couldn't reach the AI service. Check your connection and try again." : "The AI couldn't read this image. Try again, or paste the text instead." } });
  }
}
/** POST /api/ai-choice {choice: "publik" | "own_key"}: the "Use my own key" / "Use publik instead" buttons. */
async function aiChoice(req: IncomingMessage, res: ServerResponse) {
  const choice = await readBody(req, 1_000).then((b) => b.choice, () => null);
  if (choice !== "publik" && choice !== "own_key") return json(res, 400, { ok: false, message: "Bad request." });
  setChoice(choice);
  return json(res, 200, { ok: true, message: choice === "publik" ? "Saved: the planner uses publik. Upload the screenshot again."
    : OWN_KEY ? "Saved: the planner uses your own key. Upload the screenshot again."
    : "Saved. Quit the planner, then start it with OPENAI_API_KEY=your-key npm start, and upload the screenshot again." });
}

const server = createServer((req, res) => {
  const url = new URL(req.url ?? "/", "http://localhost");
  if (req.method === "POST" && url.pathname.startsWith("/api/")) {
    // Only this page may call the API: other websites can't send this header to localhost without a preflight we don't answer.
    const origin = req.headers.origin;
    if (req.headers["x-planner"] !== "1" || (origin && !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin))) return json(res, 403, { error: { message: "Forbidden." } });
    if (url.pathname === "/api/read-courses") return void readCourses(req, res);
    if (url.pathname === "/api/ai-choice") return void aiChoice(req, res);
    return json(res, 404, { error: { message: "Not found." } });
  }
  const path = decodeURIComponent(url.pathname).replace(/^\/+/, "") || "index.html";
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
