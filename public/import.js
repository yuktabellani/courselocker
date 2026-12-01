// Import courses a student has already taken, from their school's website.
// Input: a PDF with text in it (pdf.js), a CSV or text file, or pasted text; all read in the browser, no AI.
// Every input becomes lines of text, and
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
  const g = line.match(/\b(?:grade|gr\.?|grd)\s*0?(8|9|1[0-2])\b/i) || line.match(/\b(8|9|1[0-2])(?:th)\b/i)
    || line.match(/\|\s*0?(8|9|1[0-2])\s*(?=\||$)/); // a CSV "Grade" column holding just the number
  const y = line.match(/\b(20\d\d)\s*[-–\/]\s*(?:20)?\d\d\b/);
  return { grade: g ? +g[1] : null, year: y ? +y[1] : null };
}
// Remove what is not part of a course name, so stray numbers don't read as "I", "II" ...
const impClean = (line) => line
  .replace(/\|\s*\d{1,2}(?:\.\d+)?\s*(?=\||$)/g, " | ") // CSV cells holding only a number (grade, credit)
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
    // "AP Psychology" when the catalog's AP name is longer ("AP Psychology w/ Social Studies Research"): the AP version
    if (best && toks.has("ap") && best.c.lv !== "AP") {
      const ap = impIndex().filter((x) => x.c.lv === "AP" && best.toks.every((t) => x.toks.includes(t))).sort((a, b) => a.toks.length - b.toks.length)[0];
      if (ap) best = ap;
    }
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
/** No grade or school year in the file: the course's usual grade, but not later than the grade the student is in now.
 *  Only a starting point; the student drags the card if it's wrong. */
function impGuess(id, start) {
  const c = BY_ID[id], now = Math.min(12, Math.max(8, 9 + SY_NOW - start));
  if (now <= 8) return 8;
  return Math.min(Math.max(9, c.gmin), now);
}
/** Where a row goes: its grade from the file, else the guess. guessed: true when it's the guess. */
function impWhere(r, start) {
  const g = r.g ?? impGrade(r, start);
  return g ? { gr: g, guessed: false } : { gr: impGuess(r.id, start), guessed: true };
}

// ---------- reading files ----------
async function impReadPdf(file) {
  const pdfjs = await import("./vendor/pdfjs/pdf.min.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = "./vendor/pdfjs/pdf.worker.min.mjs";
  const doc = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
  const lines = [];
  for (let p = 1; p <= Math.min(doc.numPages, 20); p++) {
    const page = await doc.getPage(p);
    const rows = new Map(); // y -> [{x, s}]
    (await page.getTextContent()).items.forEach((it) => {
      if (!it.str?.trim()) return;
      const y = Math.round(it.transform[5] / 3) * 3;
      (rows.get(y) || rows.set(y, []).get(y)).push({ x: it.transform[4], s: it.str });
    });
    [...rows.keys()].sort((a, b) => b - a).forEach((y) => lines.push(rows.get(y).sort((a, b) => a.x - b.x).map((r) => r.s).join(" ")));
  }
  if (lines.join("").replace(/\s/g, "").length > 40) return lines;
  // no text layer: a scanned PDF or a picture saved as PDF
  throw new Error("This PDF is a picture of the page, so its text can't be read. Copy the course list from your school's website and paste it instead.");
}
async function impReadFile(file) {
  const name = file.name.toLowerCase();
  if (/\.pdf$/.test(name) || file.type === "application/pdf") return impReadPdf(file);
  if (/\.(xlsx?|numbers)$/.test(name)) throw new Error("Save the spreadsheet as CSV (File → Save As / Download → .csv), then upload that.");
  if (file.type.startsWith("image/") || /\.(png|jpe?g|webp|gif|bmp|heic|heif)$/.test(name)) throw new Error("Pictures and screenshots can't be read. Upload a PDF or CSV, or paste the text from your school's website.");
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
    impStatus(`⚠️ ${esc(e.message || "Something went wrong reading that.")}`, "warn");
  }
}
function impRender() {
  const start = impStart(), missed = impMissed;
  const box = $("#impReview");
  if (!impRows.length) { box.innerHTML = ""; return; }
  const on = impRows.filter((r) => r.on).length;
  box.innerHTML = `
    <div class="imphead"><b>${impRows.length} course${impRows.length > 1 ? "s" : ""} to add.</b> Check the grade for each. Untick anything that isn't right.</div>
    <div class="implist">${impRows.map((r, i) => {
      const { gr: g, guessed } = impWhere(r, start);
      const ask = r.typed && r.g == null; // searched for: the student picks the grade (else the usual grade is used)
      return `<div class="improw ${r.on ? "" : "off"}">
        <label class="impc"><input type="checkbox" data-imp-on="${i}" ${r.on ? "checked" : ""}>
          <span><b>${esc(BY_ID[r.id].name)}</b>${r.typed ? "" : `<small title="From your file">“${esc(r.raw.slice(0, 80))}”</small>`}</span></label>
        <select data-imp-g="${i}" class="${ask && r.on ? "need" : ""}" aria-label="Grade ${esc(BY_ID[r.id].name)} was taken in" title="${ask ? "Which grade was it taken in?" : guessed ? "Our best guess: the file didn't say which grade" : "From your file"}">
          ${ask ? `<option value="" selected>Which grade?</option>` : ""}
          ${IMP_GRADES.map(([v, l]) => `<option value="${v}" ${!ask && g === v ? "selected" : ""}>${l}${!ask && guessed && g === v ? " (guess)" : ""}</option>`).join("")}
        </select></div>`;
    }).join("")}</div>
    ${missed.length ? `<details class="impmiss"><summary>${missed.length} line${missed.length > 1 ? "s" : ""} we couldn't match</summary>
      <div class="hint">Add these with the course search after you start.</div><ul>${missed.map((m) => `<li>${esc(m)}</li>`).join("")}</ul></details>` : ""}
    <div class="hint">${on} will be added to your plan. Wrong year? After you continue, drag the course card to the right one.</div>`;
}
/** Called when the welcome form is submitted: adds every ticked course to the plan. A course whose grade the file
 *  didn't give goes in its usual grade; one whose year is full goes in the nearest year with room. Returns how many
 *  were added; a toast says what went where, so the student can drag any card to the right year. */
function impApply() {
  const start = state.start;
  const rows = impRows.filter((r) => r.on).map((r) => ({ ...r, ...impWhere(r, start) }));
  const planned = new Set(Object.values(state.years).flat().map((e) => e.id));
  let added = 0, guessed = 0; const moved = [], skipped = [];
  // file grades first, so guesses don't take their periods; guesses by usual grade, so a prerequisite is placed first
  rows.sort((a, b) => a.guessed - b.guessed || (a.guessed && BY_ID[a.id].gmin - BY_ID[b.id].gmin)).forEach((r) => {
    const c = BY_ID[r.id];
    if (r.guessed && c.pre.length) {
      // a guessed course goes after its prerequisite's year (Spanish II after Spanish I)
      const preY = Math.max(-1, ...[8, 9, 10, 11, 12].filter((y) => state.years[y].some((e) => BY_ID[e.id]?.tags.some((t) => c.pre.includes(t)))));
      if (preY >= r.gr) r.gr = Math.min(12, preY + 1);
    }
    if (!c.rep && planned.has(r.id)) return; // already in the plan
    // its year, else the nearest year with an open period (middle school only for courses offered there)
    const tryYears = [r.gr, ...[8, 9, 10, 11, 12].filter((y) => y !== r.gr && (y > 8 || c.ms)).sort((a, b) => Math.abs(a - r.gr) - Math.abs(b - r.gr) || b - a)];
    const y = tryYears.find((y) => fits(y, c.credit));
    if (y == null) return skipped.push(c.name);
    state.years[y].push({ uid: uid(), id: r.id });
    planned.add(r.id); added++;
    if (y !== r.gr) moved.push(`${c.name} → ${GRADE_NAME[y]}`);
    else if (r.guessed) guessed++;
  });
  const notes = [];
  if (guessed) notes.push(`${guessed} course${guessed > 1 ? "s" : ""} didn't say which grade, so we put ${guessed > 1 ? "them" : "it"} in the usual one.`);
  if (moved.length) notes.push(`No room in the year from your file, so we moved: ${moved.map(esc).join("; ")}.`);
  if (skipped.length) notes.push(`Every year was full, so these weren't added: ${skipped.map(esc).join("; ")}.`);
  if (notes.length) setTimeout(() => toast(`${notes.join(" ")} Drag any course card to move it to the right year.`), 4600);
  return added;
}
function impReset() { impRows = []; impMissed = []; impStatus(""); $("#impReview").innerHTML = ""; $("#impPaste").hidden = true; $("#impText").value = ""; $("#impSearch").value = ""; $("#impSug").hidden = true; }

// ---------- search the catalog (type-ahead) ----------
let impSugList = [], impSugAt = 0;
function impSuggest() {
  const q = $("#impSearch").value.trim(), box = $("#impSug");
  if (q.length < 2) { box.hidden = true; impSugList = []; return; }
  impSugList = suggestCourses(q).list; impSugAt = 0;
  const have = new Set(impRows.map((r) => r.id));
  box.innerHTML = impSugList.length ? impSugList.map((c, i) => `<button type="button" role="option" data-sug="${c.id}" class="${i === impSugAt ? "act" : ""}">
      <span>${esc(c.name)}</span><small>${have.has(c.id) ? "✓ added" : `${c.dept} · ${c.gmin === c.gmax ? `gr ${c.gmin}` : `gr ${c.gmin}–${c.gmax}`}`}</small></button>`).join("")
    : `<div class="none">No course found. Try another word, like “algebra” or “spanish”.</div>`;
  box.hidden = false;
}
function impPick(id) {
  if (!id) return;
  if (!impRows.some((r) => r.id === id && r.typed)) impRows.push({ id, raw: "", grade: null, year: null, on: true, g: null, typed: true });
  $("#impSearch").value = ""; $("#impSug").hidden = true;
  impRender();
  // straight to that course's grade
  const sel = [...document.querySelectorAll("#impReview [data-imp-g]")].pop();
  sel?.focus();
}

function setupImport() {
  $("#impSearch").oninput = impSuggest;
  $("#impSearch").onkeydown = (e) => {
    if (e.key === "Enter") { e.preventDefault(); impPick(impSugList[impSugAt]?.id); }
    else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault(); if (!impSugList.length) return;
      impSugAt = (impSugAt + (e.key === "ArrowDown" ? 1 : -1) + impSugList.length) % impSugList.length;
      document.querySelectorAll("#impSug [data-sug]").forEach((b, i) => b.classList.toggle("act", i === impSugAt));
    } else if (e.key === "Escape") $("#impSug").hidden = true;
  };
  $("#impSug").onmousedown = (e) => e.preventDefault(); // keep focus in the search box
  $("#impSug").onclick = (e) => impPick(e.target.closest("[data-sug]")?.dataset.sug);
  $("#impSearch").onblur = () => setTimeout(() => ($("#impSug").hidden = true), 150);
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
  $("#wGrad").addEventListener("change", () => impRender());
}
