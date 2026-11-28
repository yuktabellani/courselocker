// Import courses a student has already taken, from their school's website.
// Input: a PDF (pdf.js), CSV or text file, pasted text, or a screenshot / scanned PDF (read by an
// AI model through the local server, /api/read-courses). Every input becomes lines of text, and
// matchLines() matches each line to the catalog and finds its grade. The welcome page shows the
// matches for the student to check before anything is added. Loaded before app.js; uses its globals.

// ---------- matching ----------
// School printouts abbreviate ("ENG 2 ADV", "ALG I", "AP ENG LANG COMP"). Each word in a line
// expands to every name it may stand for; a course matches when all of its words are in the line.
const IMP_ABBR = {
  eng: "english", engl: "english", ela: "english", alg: "algebra", geom: "geometry", geo: "geometry",
  bio: "biology", biol: "biology", chem: "chemistry", phys: "physics", adv: "advanced", hist: "history",
  wrld: "world", wld: "world", geog: "geography", govt: "government", gov: "government", econ: "economics",
  span: "spanish", spn: "spanish", fr: "french", fren: "french", ger: "german", chin: "chinese", lat: "latin",
  cs: "computer science", compsci: "computer science", comp: "computer composition", sci: "science",
  prin: "principles", calc: "calculus", precal: "pre calculus", precalc: "pre calculus", stat: "statistics",
  stats: "statistics", hlth: "health", prof: "professional", comm: "communications", tech: "technology",
  dig: "digital", intro: "introduction", psych: "psychology", soc: "sociology", lit: "literature",
  lang: "language", asl: "american sign language", ush: "us history", ap: "ap", dc: "dc", amer: "american",
  env: "environmental", envir: "environmental", anat: "anatomy", physio: "physiology", lab: "lab",
  thtr: "theatre", theater: "theatre", orch: "orchestra", mus: "music", inst: "instruction",
};
const IMP_STOP = new Set(["and", "of", "the", "a", "an", "for", "in", "to"]);
const IMP_ROMAN = { 1: "i", 2: "ii", 3: "iii", 4: "iv", 5: "v" };
const impWords = (s) => s.toLowerCase().replace(/&/g, " and ").replace(/u\.s\./g, "us").replace(/united states/g, "us")
  .replace(/pre-?cal(culus|c)?/g, "pre calculus").split(/[^a-z0-9]+/).filter(Boolean);

function impLineTokens(text) {
  const out = new Set();
  impWords(text).forEach((w) => {
    if (IMP_ROMAN[w]) w = IMP_ROMAN[w];
    out.add(w);
    (IMP_ABBR[w] || "").split(" ").filter(Boolean).forEach((x) => out.add(x));
  });
  return out;
}
let IMP_INDEX = null; // [{ c, toks }]
function impIndex() {
  return (IMP_INDEX ||= CAT.map((c) => ({ c, toks: [...new Set(impWords(c.name.replace(/\([^)]*\)/g, " ")).map((w) => IMP_ROMAN[w] || w))].filter((w) => !IMP_STOP.has(w)) }))
    .filter((x) => x.toks.length));
}

// What a line says about when the course was taken: a grade ("Grade 09", "10th") or a school year ("2025-2026").
function impWhen(line) {
  const g = line.match(/\b(?:grade|gr\.?|grd)\s*0?(8|9|1[0-2])\b/i) || line.match(/\b(8|9|1[0-2])(?:th)\b/i);
  const y = line.match(/\b(20\d\d)\s*[-–\/]\s*(?:20)?\d\d\b/);
  return { grade: g ? +g[1] : null, year: y ? +y[1] : null };
}
// Remove what is not part of a course name, so stray numbers don't read as "I", "II" ...
const impClean = (line) => line
  .replace(/\b20\d\d\s*[-–\/]\s*(?:20)?\d\d\b/g, " ")
  .replace(/\b(?:grade|gr\.?|grd)\s*0?\d{1,2}\b/gi, " ").replace(/\b\d{1,2}(?:st|nd|rd|th)\b/gi, " ")
  .replace(/\b(?:sem(?:ester)?|term|quarter|qtr|period|per|pd|s|t|q)\s*\d\b/gi, " ").replace(/\b[stq][1-4]\b/gi, " ")
  .replace(/\b\d+\.\d+\b/g, " ").replace(/\b\d{3,}\b/g, " ");

/** Lines of text -> { found: [{ id, raw, grade, year }], missed: [raw] }. */
function matchLines(lines) {
  const found = [], missed = [];
  let ctx = { grade: null, year: null }; // a heading like "2025-2026  Grade 10" applies to the lines under it
  lines.map((l) => l.replace(/\s+/g, " ").trim()).filter((l) => l.length > 2 && l.length < 200).forEach((raw) => {
    const when = impWhen(raw);
    const toks = impLineTokens(impClean(raw));
    let best = null;
    for (const x of impIndex()) if (x.toks.every((t) => toks.has(t)) && (!best || x.toks.length > best.toks.length)) best = x;
    if (!best) {
      if (when.grade || when.year) ctx = when;
      // looks like a course row (has a credit or a mark) but nothing matched: show it to the student
      else if (/[a-z]{3}/i.test(raw) && /\b(?:0?\.5|1\.0|[A-F][+-]?|\d{2,3})\s*$/.test(raw)) missed.push(raw);
      return;
    }
    found.push({ id: best.c.id, raw, grade: when.grade ?? (when.year ? null : ctx.grade), year: when.year ?? (when.grade ? null : ctx.year) });
  });
  // one row per course and grade (two semesters of a course are one row); non-repeatable courses once
  const seen = new Set();
  return { found: found.filter((f) => { const k = BY_ID[f.id].rep ? `${f.id}@${f.grade ?? f.year}` : f.id; return !seen.has(k) && seen.add(k); }), missed: missed.slice(0, 20) };
}
/** The planner year (8 = middle school, 9-12) for a row, given the graduation class the student picked. */
function impGrade(row, start) {
  if (row.grade) return row.grade;
  if (!row.year) return null;
  const g = row.year - start + 9;
  return g < 9 ? 8 : g > 12 ? null : g;
}

// ---------- reading files ----------
async function impReadPdf(file) {
  const pdfjs = await import("./vendor/pdfjs/pdf.min.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = "./vendor/pdfjs/pdf.worker.min.mjs";
  const doc = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
  const lines = [], pages = [];
  for (let p = 1; p <= Math.min(doc.numPages, 20); p++) {
    const page = await doc.getPage(p);
    pages.push(page);
    const rows = new Map(); // y -> [{x, s}]
    (await page.getTextContent()).items.forEach((it) => {
      if (!it.str?.trim()) return;
      const y = Math.round(it.transform[5] / 3) * 3;
      (rows.get(y) || rows.set(y, []).get(y)).push({ x: it.transform[4], s: it.str });
    });
    [...rows.keys()].sort((a, b) => b - a).forEach((y) => lines.push(rows.get(y).sort((a, b) => a.x - b.x).map((r) => r.s).join(" ")));
  }
  if (lines.join("").replace(/\s/g, "").length > 40) return lines;
  // no text layer: a scanned PDF. Read the first pages as images.
  const out = [];
  for (const page of pages.slice(0, 4)) {
    const vp = page.getViewport({ scale: 1.6 });
    const cv = Object.assign(document.createElement("canvas"), { width: vp.width, height: vp.height });
    await page.render({ canvasContext: cv.getContext("2d"), viewport: vp }).promise;
    out.push(...(await impReadImage(cv)));
  }
  return out;
}
/** A File or canvas -> JPEG (at most 1800 px) -> the local server, which asks an AI model for the course lines. */
async function impReadImage(src) {
  let cv = src;
  if (!(src instanceof HTMLCanvasElement)) {
    const bmp = await createImageBitmap(src).catch(() => { throw new Error("This image type can't be opened here. Save it as PNG or JPG and try again."); });
    const k = Math.min(1, 1800 / Math.max(bmp.width, bmp.height));
    cv = Object.assign(document.createElement("canvas"), { width: Math.round(bmp.width * k), height: Math.round(bmp.height * k) });
    cv.getContext("2d").drawImage(bmp, 0, 0, cv.width, cv.height);
  }
  const res = await fetch("/api/read-courses", { method: "POST", headers: { "content-type": "application/json", "x-planner": "1" },
    body: JSON.stringify({ image: cv.toDataURL("image/jpeg", 0.85) }) }).catch(() => null);
  if (!res || res.status === 404 || res.status === 501) throw new Error("Reading screenshots needs the planner started with npm start. You can paste the text instead.");
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(body.error?.message || "The AI couldn't read this image. Try a clearer screenshot, or paste the text."), { ai: body.error });
  return body.lines || [];
}
async function impReadFile(file) {
  const name = file.name.toLowerCase();
  if (/\.pdf$/.test(name) || file.type === "application/pdf") return impReadPdf(file);
  if (/\.(xlsx?|numbers)$/.test(name)) throw new Error("Save the spreadsheet as CSV (File → Save As / Download → .csv), then upload that.");
  if (/\.(heic|heif)$/.test(name)) throw new Error("iPhone photos (HEIC) can't be opened here. Take a screenshot (PNG) or export as JPG.");
  if (file.type.startsWith("image/") || /\.(png|jpe?g|webp|gif|bmp)$/.test(name)) return impReadImage(file);
  if (file.size > 2_000_000) throw new Error("That file is too large to be a course list.");
  const text = await file.text();
  return (/\.csv$/.test(name) || /,.*,/.test(text.split("\n")[0]) ? text.replace(/[,;\t]/g, " | ") : text).split(/\r?\n/);
}

// ---------- the welcome page section ----------
let impRows = []; // [{ id, raw, grade, year, on, g }]  g: the student's choice of grade (overrides the guess)
let impMissed = []; // lines that look like courses but matched nothing, from every file so far
const IMP_GRADES = [[8, "Middle School"], [9, "9th"], [10, "10th"], [11, "11th"], [12, "12th"]];
const impStart = () => +$("#wGrad").value - 4;

function impStatus(html, kind = "") { const s = $("#impStatus"); s.className = `impstatus ${kind}`; s.innerHTML = html; s.hidden = !html; }
function impAiHelp(err) {
  if (!err) return "";
  const links = [];
  if (err.top_up_url) links.push(`<a href="${esc(err.top_up_url)}" target="_blank" rel="noopener">Get a plan</a>`);
  if (err.own_key) links.push(`<button type="button" class="sm" data-aichoice="own_key">Use my own key</button>`);
  if (err.use_publik) links.push(`<button type="button" class="sm" data-aichoice="publik">Use publik instead</button>`);
  return links.length ? `<div class="impai">${links.join(" ")}</div>` : "";
}
async function impRun(getLines, label) {
  impStatus(`⏳ Reading ${esc(label)}…`);
  try {
    const { found, missed } = matchLines(await getLines());
    const have = new Set(impRows.map((r) => `${r.id}@${r.grade ?? r.year}`));
    found.forEach((f) => have.has(`${f.id}@${f.grade ?? f.year}`) || impRows.push({ ...f, on: true, g: null }));
    impMissed = [...new Set([...impMissed, ...missed])].slice(0, 30);
    impStatus(found.length ? "" : `We couldn't find any courses in ${esc(label)}. Try another file, or paste the text from your school's website.`, found.length ? "" : "warn");
    impRender();
  } catch (e) {
    impStatus(`⚠️ ${esc(e.message || "Something went wrong reading that.")}${impAiHelp(e.ai)}`, "warn");
  }
}
function impRender() {
  const start = impStart(), missed = impMissed;
  const box = $("#impReview");
  if (!impRows.length) { box.innerHTML = ""; return; }
  const on = impRows.filter((r) => r.on).length;
  box.innerHTML = `
    <div class="imphead"><b>We found ${impRows.length} course${impRows.length > 1 ? "s" : ""}.</b> Check each one and its grade. Untick anything that's wrong.</div>
    <div class="implist">${impRows.map((r, i) => {
      const g = r.g ?? impGrade(r, start);
      return `<div class="improw ${r.on ? "" : "off"}">
        <label class="impc"><input type="checkbox" data-imp-on="${i}" ${r.on ? "checked" : ""}>
          <span><b>${esc(BY_ID[r.id].name)}</b><small title="From your file">“${esc(r.raw.slice(0, 80))}”</small></span></label>
        <select data-imp-g="${i}" class="${r.on && !g ? "need" : ""}" aria-label="Grade for ${esc(BY_ID[r.id].name)}">
          <option value="">Which grade?</option>${IMP_GRADES.map(([v, l]) => `<option value="${v}" ${g === v ? "selected" : ""}>${l}</option>`).join("")}
        </select></div>`;
    }).join("")}</div>
    ${missed.length ? `<details class="impmiss"><summary>${missed.length} line${missed.length > 1 ? "s" : ""} we couldn't match</summary>
      <div class="hint">Add these with the course search after you start.</div><ul>${missed.map((m) => `<li>${esc(m)}</li>`).join("")}</ul></details>` : ""}
    <div class="hint">${on} will be added to your plan.</div>`;
}
/** Called when the welcome form is submitted. Returns an error message, or adds the ticked courses. */
function impApply() {
  const start = impStart();
  const rows = impRows.filter((r) => r.on).map((r) => ({ ...r, gr: r.g ?? impGrade(r, start) }));
  if (rows.some((r) => !r.gr)) { impRender(); return "Pick a grade for each course you're keeping, or untick it."; }
  rows.forEach((r) => addCourse(r.id, r.gr));
  return rows.length;
}
function impReset() { impRows = []; impMissed = []; impStatus(""); $("#impReview").innerHTML = ""; $("#impPaste").hidden = true; $("#impText").value = ""; }

function setupImport() {
  $("#impFileBtn").onclick = () => $("#impFile").click();
  $("#impFile").onchange = (e) => { const f = e.target.files[0]; e.target.value = ""; if (f) impRun(() => impReadFile(f), f.name); };
  $("#impPasteBtn").onclick = () => { $("#impPaste").hidden = !$("#impPaste").hidden; if (!$("#impPaste").hidden) $("#impText").focus(); };
  $("#impFind").onclick = () => { const t = $("#impText").value; if (t.trim()) impRun(() => t.split(/\r?\n/), "the pasted text"); };
  $("#impReview").onchange = (e) => {
    const t = e.target;
    if (t.dataset.impOn) impRows[+t.dataset.impOn].on = t.checked;
    if (t.dataset.impG) impRows[+t.dataset.impG].g = t.value ? +t.value : null;
    impRender();
  };
  $("#impStatus").onclick = async (e) => {
    const c = e.target.closest("[data-aichoice]")?.dataset.aichoice; if (!c) return;
    const res = await fetch("/api/ai-choice", { method: "POST", headers: { "content-type": "application/json", "x-planner": "1" }, body: JSON.stringify({ choice: c }) }).catch(() => null);
    const b = await res?.json().catch(() => ({}));
    impStatus(esc(b?.message || "Saved. Upload the screenshot again."), b?.ok ? "" : "warn");
  };
  $("#wGrad").addEventListener("change", () => impRender());
}
