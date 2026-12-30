// The landing page shown at "/" before Google sign-in. "Get started" opens the sign-in dialog.
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const GOOGLE = `<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>`;

// The phone in the hero: a small, made-up 10th grade plan.
// c: the color bar; ct: the subject text (darker where c is too light to read, as in the app's --ct)
const card = (name, subj, c, gpa, ct = c) =>
  `<div class="pc" style="--c:${c};--ct:${ct}"><b>${name}</b><span>${subj}</span><i class="g g${gpa.replace(".", "")}">${gpa}</i></div>`;
const PHONE = `<div class="phone" aria-hidden="true"><div class="screen">
  <div class="ph-top"><span>🎓 CourseLocker</span><span class="ph-right"><span class="ph-bug"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 12a4 4 0 0 1 8 0v4a4 4 0 0 1-8 0Z M12 12v8 M9.5 8.3a2.5 2.5 0 0 1 5 0 M8 14H3.5 M20.5 14H16 M8.3 10.8 5 8.5 M15.7 10.8 19 8.5 M8.5 17.8 5.5 20 M15.5 17.8l3 2.2"/></svg></span><span class="ph-av">R</span></span></div>
  <div class="ph-sub">Rish · Class of 2031</div>
  <div class="ph-btns"><span class="ph-ai">💬 Ask AI</span><span class="ph-pf">🧭 Pathfinder <i>6</i></span></div>
  <div class="ph-tiles">
    <div class="ph-tile">
      <div class="ph-th"><div class="ring"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15.5" class="rb"/><circle cx="18" cy="18" r="15.5" class="rf" pathLength="100" stroke-dasharray="73 100"/></svg><b>19<small>/26</small></b></div>
        <div><b>Credits</b><em>Distinguished</em></div></div>
      <div class="ph-bar"><i style="width:73%"></i></div>
      <span>7 credits to go</span>
    </div>
    <div class="ph-tile">
      <div class="ph-th"><div class="ph-apn">3</div><div><b>AP courses</b><em class="ph-lv">Solid</em></div></div>
      <div class="ph-meter"><i class="on"></i><i class="on"></i><i></i><i></i></div>
      <span>3 more APs for <b>Strong</b></span>
    </div>
  </div>
  <div class="ph-year"><b>10th Grade</b><span>7 of 8 periods</span></div>
  ${card("English II Advanced", "English", "#2563eb", "5.5")}
  ${card("Algebra II Advanced", "Math", "#7c3aed", "5.5")}
  ${card("AP World History", "Social Studies", "#e0622f", "6.0", "#be5327")}
  ${card("Chemistry Advanced", "Science", "#0d9488", "5.5", "#0b8277")}
  <div class="ph-add">+ Add course</div>
</div></div>`;

export function landingPage(error = "") {
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>CourseLocker · Plan your high school courses</title>
<meta name="description" content="Build your High School Plan from 8th grade to graduation with your school district's own courses, track graduation requirements as you go, and get course ideas for your interests.">
<style>
  *{box-sizing:border-box}
  :root{--brand:#0f766e;--brand-d:#0b5f59;--ink:#12302d;--muted:#5b6b69;--coral:#f97362}
  body{margin:0;font:16px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--ink);background:#f6fbfa}
  a{color:inherit}
  .btn{display:inline-flex;align-items:center;gap:10px;border:0;border-radius:12px;padding:15px 30px;font:700 16px system-ui,sans-serif;cursor:pointer;text-decoration:none;letter-spacing:.02em}
  .btn-main{background:#fff;color:var(--brand);box-shadow:0 8px 24px rgba(4,47,46,.25)}
  .btn-main:hover{background:#effaf8;transform:translateY(-1px)}
  .btn-teal{background:var(--brand);color:#fff}.btn-teal:hover{background:var(--brand-d)}

  /* Hero */
  .hero{background:linear-gradient(165deg,#0c5f59 0%,#0f766e 38%,#4fb3a6 78%,#d8efeb 100%);color:#fff;overflow:hidden}
  nav{max-width:1180px;margin:0 auto;padding:20px 28px;display:flex;align-items:center;justify-content:space-between}
  .logo{font-weight:800;font-size:20px;letter-spacing:-.02em;display:flex;align-items:center;gap:8px}
  .signin{background:none;border:1px solid rgba(255,255,255,.5);color:#fff;border-radius:10px;padding:8px 16px;font:600 14px system-ui,sans-serif;cursor:pointer}
  .signin:hover{background:rgba(255,255,255,.12)}
  .hero-in{max-width:1180px;margin:0 auto;padding:40px 28px 90px;display:grid;grid-template-columns:1.15fr .85fr;gap:48px;align-items:center}
  .tag{display:inline-block;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.28);border-radius:999px;padding:5px 13px;font-size:13.5px;font-weight:600;margin-bottom:18px}
  h1{font-size:clamp(40px,6vw,68px);line-height:1.04;letter-spacing:-.035em;margin:0 0 22px;font-weight:800}
  h1 span{color:#ffd9d2}
  .lead{font-size:clamp(18px,2vw,22px);line-height:1.45;max-width:540px;margin:0 0 32px;color:#e7f7f4}
  .fine{margin-top:14px;font-size:13.5px;color:#d3efea}

  /* Phone */
  .stage{position:relative;display:flex;justify-content:center}
  .phone{width:290px;border-radius:44px;background:#0b1514;padding:11px;box-shadow:0 40px 80px rgba(4,40,38,.45),0 0 0 2px #24403d inset;transform:rotate(3deg)}
  .screen{--muted:#4f6664;border-radius:34px;background:#f4faf9;color:var(--ink);padding:16px 13px 18px;height:580px;overflow:hidden;font-size:12px;position:relative;text-align:left}
  .screen:before{content:"";position:absolute;top:8px;left:50%;width:84px;height:22px;margin-left:-42px;border-radius:14px;background:#0b1514}
  .ph-top{display:flex;justify-content:space-between;align-items:center;margin:26px 2px 12px;font-weight:800;color:var(--brand);font-size:14px}
  .ph-av{width:26px;height:26px;border-radius:50%;background:var(--coral);color:#fff;display:grid;place-items:center;font-size:12px}
  .ph-right{display:flex;align-items:center;gap:6px}
  .ph-bug{width:24px;height:24px;border-radius:50%;background:#eef5f3;color:var(--ink);display:grid;place-items:center}
  .ring{position:relative;width:50px;height:50px;flex:none}
  .ring svg{width:50px;height:50px;transform:rotate(-90deg)}
  .ring circle{fill:none;stroke-width:4}.rb{stroke:#e0efec}.rf{stroke:#14b8a6;stroke-linecap:round}
  .ring b{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:14px}.ring small{font-size:9px;color:var(--muted)}
  .ph-sub{margin:-6px 2px 9px;color:var(--muted);font-size:11px}
  .ph-btns{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-bottom:10px}
  .ph-btns span{display:flex;align-items:center;justify-content:center;gap:5px;border-radius:10px;padding:7px 4px;font-weight:700;font-size:11.5px}
  .ph-ai{background:#fff;border:1px solid #dcebe8}
  .ph-pf{background:linear-gradient(135deg,#0f766e,#0e8f86);color:#fff}
  .ph-pf i{font-style:normal;background:#fff;color:var(--brand);border-radius:999px;padding:0 6px;font-size:10px}
  .ph-tiles{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-bottom:12px}
  .ph-tile{background:#fff;border:1px solid #dcebe8;border-radius:12px;padding:8px;display:flex;flex-direction:column;gap:6px;min-width:0}
  .ph-tile > span{color:var(--muted);font-size:10px;line-height:1.3}
  .ph-th{display:flex;align-items:center;gap:6px;min-width:0}
  .ph-th b{display:block;font-size:11px;white-space:nowrap}
  .ph-th em{display:inline-block;font-style:normal;font-weight:700;font-size:7.5px;background:#eef5f3;color:var(--muted);border-radius:999px;padding:1px 5px;margin-top:2px;white-space:nowrap}
  .ph-th > div:last-child{min-width:0}
  .ph-th em.ph-lv{background:#dcf3ef;color:#0b5f59}
  .ph-tile .ring{width:30px;height:30px}.ph-tile .ring svg{width:30px;height:30px}
  .ph-tile .ring b{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:9px;white-space:nowrap}.ph-tile .ring small{font-size:6px}
  .ph-apn{flex:none;width:30px;height:30px;border-radius:9px;background:#dcf3ef;color:#0b5f59;display:grid;place-items:center;font-weight:800;font-size:16px}
  .ph-bar{height:5px;border-radius:3px;background:#e0efec;overflow:hidden}.ph-bar i{display:block;height:100%;background:linear-gradient(135deg,#0f766e,#0e8f86)}
  .ph-meter{display:grid;grid-template-columns:repeat(4,1fr);gap:3px}.ph-meter i{height:5px;border-radius:3px;background:#e0efec}.ph-meter i.on{background:linear-gradient(135deg,#0f766e,#0e8f86)}
  .ph-year small{font-size:9px;font-weight:700;color:#b42318;background:#ffe7e1;border-radius:999px;padding:1px 6px;margin-left:4px;vertical-align:2px}
  .ph-coach{background:linear-gradient(135deg,#0f766e,#14a090);color:#fff;border-radius:14px;padding:10px 12px;margin-bottom:12px}
  .ph-coach span{font-size:10px;text-transform:uppercase;letter-spacing:.08em;opacity:.8}
  .ph-coach b{display:block;font-size:12.5px;margin:2px 0 7px}
  .ph-chips{display:flex;gap:5px;flex-wrap:wrap}.ph-chips i{font-style:normal;background:rgba(255,255,255,.2);border-radius:999px;padding:3px 9px;font-size:10.5px}
  .ph-year{display:flex;justify-content:space-between;align-items:baseline;margin:2px 3px 7px}
  .ph-year b{font-size:13.5px}.ph-year span{color:var(--muted);font-size:10.5px}
  .pc{background:#fff;border:1px solid #e2ecea;border-radius:10px;padding:7px 10px 7px 13px;margin-bottom:6px;box-shadow:inset 3px 0 0 var(--c);position:relative}
  .pc .g{position:absolute;right:9px;bottom:8px;font-style:normal;font-size:9.5px;font-weight:700;padding:0 6px;border-radius:999px;border:1px solid}
  .g50{background:#f3f4f6;color:#4b5563;border-color:#e5e7eb}.g55{background:#dcf3ef;color:#0f766e;border-color:#b2e2d9}
  .g60{background:linear-gradient(135deg,#0b5f59,#0f8f84);color:#fff;border-color:transparent}
  .pc b{display:block;font-size:12px}.pc span{color:var(--ct);font-size:10.5px;font-weight:600}
  .ph-add{border-radius:10px;text-align:center;padding:9px;color:#fff;font-weight:700;background:linear-gradient(135deg,#0f766e,#0e8f86);box-shadow:0 4px 12px rgba(15,118,110,.25)}
  .float{position:absolute;background:#fff;color:var(--ink);border-radius:14px;padding:10px 14px;box-shadow:0 16px 40px rgba(4,40,38,.22);font-size:13px;display:flex;gap:9px;align-items:center;white-space:nowrap}
  .float b{display:block}.float span{color:var(--muted);font-size:12px}
  .float .ic{width:32px;height:32px;border-radius:10px;display:grid;place-items:center;font-size:16px;flex:none}
  .f1{left:-40px;top:300px}.f1 .ic{background:#e3f4f1}
  .f2{right:-24px;bottom:70px}.f2 .ic{background:#e3f4f1}
  .spark{color:#0f766e}

  /* Sections */
  section{max-width:1080px;margin:0 auto;padding:72px 28px}
  h2{font-size:clamp(28px,3.4vw,38px);letter-spacing:-.025em;margin:0 0 10px;text-align:center}
  .sub{text-align:center;color:var(--muted);max-width:620px;margin:0 auto 44px}
  .feats{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
  .feat{background:#fff;border:1px solid #dcebe8;border-radius:18px;padding:26px}
  .feat .ic{width:46px;height:46px;border-radius:13px;background:#e3f4f1;display:grid;place-items:center;font-size:22px;margin-bottom:14px}
  .feat h3{margin:0 0 6px;font-size:18px}.feat p{margin:0;color:var(--muted);font-size:15px}
  .steps{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;counter-reset:s}
  .step{text-align:center;padding:10px 14px}
  .step:before{counter-increment:s;content:counter(s);display:grid;place-items:center;width:44px;height:44px;margin:0 auto 14px;border-radius:50%;background:var(--brand);color:#fff;font-weight:800;font-size:18px}
  .step h3{margin:0 0 6px;font-size:18px}.step p{margin:0;color:var(--muted);font-size:15px}
  .cta{background:linear-gradient(135deg,#0f766e,#14a090);color:#fff;border-radius:24px;text-align:center;padding:52px 28px;max-width:1024px;margin:0 auto 72px}
  .cta h2{color:#fff}.cta p{color:#d8f3ee;margin:0 0 26px}
  footer{text-align:center;color:#56645f;font-size:13.5px;padding:0 20px 40px}

  /* Sign-in dialog */
  dialog{border:0;border-radius:20px;padding:34px 36px 28px;width:min(420px,92vw);text-align:center;box-shadow:0 30px 80px rgba(4,40,38,.35);color:var(--ink)}
  dialog::backdrop{background:rgba(8,40,37,.55);backdrop-filter:blur(3px)}
  dialog h2{font-size:24px;margin:0 0 6px;color:var(--brand)}
  dialog p{margin:0 0 22px;color:var(--muted);font-size:15px}
  .gbtn{display:flex;gap:10px;align-items:center;justify-content:center;width:100%;padding:12px 16px;border:1px solid #d5d9e0;border-radius:12px;color:#1d2433;text-decoration:none;font-weight:600;background:#fff}
  .gbtn:hover{background:#eef7f5}
  .err{color:#b42318;font-size:13.5px;margin:14px 0 0!important}
  dialog small{display:block;margin-top:18px;color:#8a9694;font-size:12px}
  .x{position:absolute;top:12px;right:14px;border:0;background:none;font-size:22px;color:#8a9694;cursor:pointer;line-height:1}

  @media (max-width:900px){
    .hero-in{grid-template-columns:1fr;text-align:center;padding-bottom:60px}
    .lead{margin-left:auto;margin-right:auto}
    .stage{margin-top:10px}
    .feats,.steps{grid-template-columns:1fr}
  }
  @media (max-width:520px){ .float{display:none} .phone{transform:none} }
  @media (prefers-reduced-motion:no-preference){ .btn-main{transition:transform .15s,background .15s} }
</style>

<header class="hero">
  <nav><div class="logo">🎓 CourseLocker</div><button class="signin" data-open>Sign in</button></nav>
  <div class="hero-in">
    <div>
      <div class="tag">For high school students and parents</div>
      <h1>Map your path.<br><span>Lock in your future.</span></h1>
      <p class="lead">Build your High School Plan, from 8th grade to graduation, right from your phone. See every graduation requirement fill in as you add courses.</p>
      <button class="btn btn-main" data-open>GET STARTED</button>
      <div class="fine">Free · Sign in with your Google account</div>
    </div>
    <div class="stage">
      ${PHONE}
      <div class="float f1"><div class="ic">✅</div><div><b>English I–IV</b><span>Requirement met</span></div></div>
      <div class="float f2"><div class="ic"><svg class="spark" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="9.2" fill="none" stroke="currentColor" stroke-width="2"/><path fill="currentColor" d="M15.8 8.2l-2.3 5.3-5.3 2.3 2.3-5.3z"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/></svg></div><div><b>Pathfinder</b><span>Next steps and course ideas</span></div></div>
    </div>
  </div>
</header>

<section>
  <h2>Everything you need to plan high school</h2>
  <p class="sub">Built around your school district's own course catalog, so your plan follows the real rules.</p>
  <div class="feats">
    <div class="feat"><div class="ic">📋</div><h3>Track every requirement</h3><p>Credits and required courses for your district's graduation plan update as you build.</p></div>
    <div class="feat"><div class="ic"><svg class="spark" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="currentColor"><path d="M12 2.2a6.8 6.8 0 0 0-4.1 12.2c.8.6 1.3 1.5 1.3 2.5v.4h5.6v-.4c0-1 .5-1.9 1.3-2.5A6.8 6.8 0 0 0 12 2.2z"/><rect x="9.2" y="18.3" width="5.6" height="1.7" rx=".85"/><rect x="10.2" y="20.8" width="3.6" height="1.6" rx=".8"/></svg></div><h3>Ideas for your interests</h3><p>Tell us what you love and get course pathways, AP options and electives that fit.</p></div>
    <div class="feat"><div class="ic">👨‍👩‍👧</div><h3>One plan per child</h3><p>Parents can plan for each of their children and switch between them anytime.</p></div>
  </div>
</section>

<section style="padding-top:0">
  <h2>How it works</h2>
  <p class="sub">From sign-in to a full High School Plan in three steps.</p>
  <div class="steps">
    <div class="step"><h3>Sign in with Google</h3><p>Your plan is saved to your account and follows you to any device.</p></div>
    <div class="step"><h3>Answer a few questions</h3><p>Your grade, your interests, and who the plan is for.</p></div>
    <div class="step"><h3>Build your plan</h3><p>Add courses year by year, with a next step to guide you.</p></div>
  </div>
</section>

<div class="cta">
  <h2>Ready to build your High School Plan?</h2>
  <p>It takes about five minutes to get started.</p>
  <button class="btn btn-main" data-open>GET STARTED</button>
</div>

<footer>CourseLocker isn't affiliated with any school district. Always confirm your plan with your school counselor. · <a href="/privacy.html">Privacy</a></footer>

<dialog id="signin" aria-labelledby="siTitle">
  <button class="x" aria-label="Close" data-close>×</button>
  <h2 id="siTitle">🎓 Welcome to CourseLocker</h2>
  <p>Sign in to start your plan. It's saved to your account.</p>
  <a class="gbtn" href="/api/auth/login">${GOOGLE}Continue with Google</a>
  ${error ? `<p class="err" role="alert">${esc(error)}</p>` : ""}
  <small><a href="/privacy.html">Privacy</a></small>
</dialog>
<script src="/publik-report.js?v=1"></script>
<script>
  // publik's "Report a Bug" button, there before the sign-in too: left of Sign in
  window.PublikReport?.mount({ app: "CourseLocker", version: "1.0.0", platform: "web", before: ".signin",
    colors: { bg: "#ffffff", surface: "#eef5f3", text: "#12302d", muted: "#4f6664", line: "#dcebe8" },
    lang: { emailHint: "So we can reply to you", reply: "We'll reply to the email you gave." } });
  const d = document.getElementById("signin");
  document.querySelectorAll("[data-open]").forEach((b) => b.addEventListener("click", () => d.showModal()));
  d.querySelector("[data-close]").addEventListener("click", () => d.close());
  d.addEventListener("click", (e) => { const r = d.getBoundingClientRect(); if (e.target === d && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) d.close(); });
  ${error ? `d.showModal();` : ""}
</script>
</html>`;
}
