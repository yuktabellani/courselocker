// Makes docs/listing/cover.png, CourseLocker's picture on its publik listing (1600x1000, the size publik covers use).
// publik shows the first image in README.md, so README.md opens with this file.
// It is the landing page's own hero (lib/landing.js) with its phone mock-up, so re-run it whenever the mock-up changes:
//   node docs/listing/make-cover.cjs
// Needs Playwright with Chromium (require('playwright')); not a dependency of the app.
const { chromium } = require("playwright");
const path = require("path");

(async () => {
  const root = path.join(__dirname, "..", "..");
  const { landingPage } = await import(path.join(root, "lib", "landing.js"));
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1 });
  await p.setContent(landingPage(""), { waitUntil: "load" });
  await p.addStyleTag({ content: `
    html,body{width:1600px;height:1000px;overflow:hidden}
    header.hero ~ *, dialog{display:none!important}
    header.hero{height:1000px;display:flex;flex-direction:column}
    nav{max-width:none;width:100%;padding:44px 96px 0}
    .logo{font-size:30px;gap:12px}
    .covernote{font:600 18px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#e7f7f4;opacity:.95}
    .hero-in{max-width:none;width:100%;flex:1;padding:0 96px 40px;grid-template-columns:1.3fr .7fr;gap:30px}
    .tag{font-size:17px;padding:7px 16px;margin-bottom:24px}
    h1{font-size:82px;line-height:1.04;margin-bottom:28px;white-space:nowrap}
    .lead{font-size:26px;max-width:660px;margin-bottom:34px}
    .btn,.fine{display:none!important}
    .pills{display:flex;gap:10px;flex-wrap:nowrap}
    .pills span{background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.32);color:#fff;border-radius:999px;padding:9px 16px;white-space:nowrap;font:600 17px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
    .stage{transform:scale(1.24);transform-origin:center center}
    .f1{left:-70px;top:420px}.f2{right:10px;bottom:-14px}
    .phone{transform:rotate(3deg)}
  ` });
  await p.evaluate(() => {
    document.querySelector(".signin").outerHTML = `<span class="covernote">Free · Open source · Runs in your browser</span>`;
    document.querySelector(".tag").textContent = "For high school students and parents";
    document.querySelector(".lead").textContent = "Plan high school from 8th grade to graduation, and watch every graduation requirement fill in as you add courses.";
    document.querySelector(".fine").insertAdjacentHTML("afterend", `<div class="pills"><span>📋 Graduation tracker</span><span>🧭 Step-by-step Pathfinder</span><span>💬 AI course assistant</span></div>`);
  });
  await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(__dirname, "cover.png"), clip: { x: 0, y: 0, width: 1600, height: 1000 } });
  await b.close();
  console.log("Wrote docs/listing/cover.png");
})();
