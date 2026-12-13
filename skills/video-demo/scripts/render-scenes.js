#!/usr/bin/env node
// render-scenes.js: one 1920x1080 PNG per scene in the spec, via playwright chromium.
// Frames are static; CSS animations are frozen by the screenshot, and the motion comes
// from the zoompan push-in in assemble.js.
//
// Usage: node render-scenes.js [scenes.json] [outdir]
//   scenes.json   default ./scenes.json
//   outdir        default ./frames
// Env:
//   CHROME_PATH   browser binary for playwright chromium.launch({ executablePath })
//                 (set it when the installed browser revision does not match the npm package;
//                  never download a browser to fix a mismatch)
//   WIDTH, HEIGHT viewport, default 1920x1080
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

function loadPlaywright() {
  try {
    return require('playwright');
  } catch (e) {
    console.error('playwright is not installed. Run: npm install playwright');
    process.exit(2);
  }
}

const SPEC = path.resolve(process.argv[2] || 'scenes.json');
const OUT = path.resolve(process.argv[3] || 'frames');
const WIDTH = Number(process.env.WIDTH || 1920);
const HEIGHT = Number(process.env.HEIGHT || 1080);
fs.mkdirSync(OUT, { recursive: true });

const [W, H] = [WIDTH, HEIGHT];

// The committed visual direction: two surfaces (ink / paper), one accent, a real serif.
// Change these five values and the whole deck changes; nothing else in the file hardcodes a colour.
const CSS = `
* { margin:0; padding:0; box-sizing:border-box; }
body { width:${W}px; height:${H}px; overflow:hidden; font-family: 'Georgia', 'Times New Roman', serif; }
.ink { background:#0d1b2a; color:#f5f1e8; }
.paper { background:#f5f1e8; color:#0d1b2a; }
.slide { width:${W}px; height:${H}px; display:flex; flex-direction:column; justify-content:center; padding:0 ${Math.round(W * 0.073)}px; position:relative; }
.slide .rule { position:absolute; left:${Math.round(W * 0.073)}px; right:${Math.round(W * 0.073)}px; top:${Math.round(H * 0.111)}px; height:2px; background:currentColor; opacity:.25; }
.slide .foot { position:absolute; bottom:${Math.round(H * 0.055)}px; left:${Math.round(W * 0.073)}px; right:${Math.round(W * 0.073)}px; display:flex; justify-content:space-between; font-size:${Math.round(H * 0.024)}px; opacity:.55; letter-spacing:.04em; }
.kicker { font-size:${Math.round(H * 0.028)}px; letter-spacing:.28em; text-transform:uppercase; opacity:.65; margin-bottom:${Math.round(H * 0.033)}px; }
h1 { font-size:${Math.round(W * 0.078)}px; line-height:1.02; font-weight:700; letter-spacing:-.01em; }
.subtitle { font-size:${Math.round(W * 0.029)}px; margin-top:${Math.round(H * 0.028)}px; font-weight:400; font-style:italic; opacity:.85; }
.statement { font-size:${Math.round(W * 0.046)}px; line-height:1.15; max-width:${Math.round(W * 0.78)}px; font-weight:400; }
.accentbar { width:${Math.round(W * 0.0625)}px; height:6px; background:#c86a4a; margin-top:${Math.round(H * 0.041)}px; border-radius:3px; }
.attribution { margin-top:${Math.round(H * 0.052)}px; font-size:${Math.round(W * 0.019)}px; font-style:italic; opacity:.6; }
h2.head { font-size:${Math.round(W * 0.044)}px; margin-bottom:${Math.round(H * 0.065)}px; font-weight:700; }
.cards { display:flex; gap:${Math.round(W * 0.019)}px; }
.card { flex:1; border:2px solid currentColor; padding:${Math.round(H * 0.041)}px ${Math.round(W * 0.019)}px; border-radius:6px; opacity:.96; }
.card .role { font-size:${Math.round(H * 0.024)}px; letter-spacing:.22em; text-transform:uppercase; opacity:.6; margin-bottom:${Math.round(H * 0.02)}px; }
.card .name { font-size:${Math.round(W * 0.023)}px; font-weight:700; margin-bottom:${Math.round(H * 0.019)}px; line-height:1.1; }
.card .desc { font-size:${Math.round(W * 0.0146)}px; line-height:1.4; opacity:.8; }
.verifier { display:flex; gap:${Math.round(W * 0.031)}px; }
.vpanel { flex:1; border:2px solid currentColor; border-radius:6px; padding:${Math.round(H * 0.046)}px ${Math.round(W * 0.023)}px; }
.vpanel .name { font-size:${Math.round(W * 0.027)}px; font-weight:700; margin-bottom:${Math.round(H * 0.015)}px; }
.vpanel .checks { font-size:${Math.round(W * 0.0177)}px; margin-bottom:${Math.round(H * 0.024)}px; color:#c86a4a; }
.vpanel .detail { font-size:${Math.round(W * 0.0156)}px; line-height:1.45; opacity:.8; }
.installbox { border:2px solid currentColor; border-radius:10px; padding:${Math.round(H * 0.052)}px ${Math.round(W * 0.033)}px; font-family:'SF Mono','Menlo',monospace; font-size:${Math.round(W * 0.027)}px; letter-spacing:.01em; }
.installbox .prompt { opacity:.45; margin-right:${Math.round(W * 0.0094)}px; }
.installsub { margin-top:${Math.round(H * 0.033)}px; font-size:${Math.round(W * 0.0177)}px; opacity:.65; font-style:italic; }
.accent { color:#c86a4a; }
.split { display:flex; gap:${Math.round(W * 0.031)}px; align-items:center; }
.split .copy { flex:1.25; }
.split .art { flex:1; }
.split .art img { width:100%; height:auto; border-radius:8px; }
`;

function esc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Footers are chrome, never debug: the left slot is the product name, the right slot is
// whatever the scene declares (the URL, usually). A scene id here is a shipped bug.
function chromeLine(sc, spec) {
  const left = spec.brand || spec.title || '';
  const right = sc.footer || spec.footer || '';
  if (left === right) return '';
  return `<div class="foot"><span>${esc(left)}</span><span>${esc(right)}</span></div>`;
}

function renderScene(sc, spec) {
  const bg = sc.bg === 'paper' ? 'paper' : 'ink';
  // kickers do not inherit: only a scene that names one gets one
  const kick = sc.kicker ? `<div class="kicker">${esc(sc.kicker)}</div>` : '';
  const foot = chromeLine(sc, spec);
  const bar = `<div class="accentbar"></div>`;
  const T = sc.template || 'statement';
  let inner = '';
  if (T === 'title') {
    inner = `${kick}<h1>${esc(sc.title)}</h1>${bar}<div class="subtitle">${esc(sc.subtitle)}</div>`;
  } else if (T === 'statement') {
    inner = `<div class="statement">${esc(sc.statement)}</div>${bar}<div class="attribution">${esc(sc.attribution)}</div>`;
  } else if (T === 'cards') {
    inner = `<h2 class="head">${esc(sc.heading)}</h2><div class="cards">` +
      (sc.cards || []).map((c) => `<div class="card"><div class="role">${esc(c.role)}</div><div class="name">${esc(c.name)}</div><div class="desc">${esc(c.desc)}</div></div>`).join('') +
      `</div>`;
  } else if (T === 'verifier' || T === 'compare') {
    inner = `<h2 class="head">${esc(sc.heading)}</h2><div class="verifier">` +
      [sc.left, sc.right].map((v) => `<div class="vpanel"><div class="name">${esc(v.name)}</div><div class="checks">${esc(v.checks)}</div><div class="detail">${esc(v.detail)}</div></div>`).join('') +
      `</div>`;
  } else if (T === 'install') {
    inner = `<h2 class="head">${esc(sc.heading)}</h2><div class="installbox"><span class="prompt">$</span>${esc(sc.cmd)}</div><div class="installsub">${esc(sc.sub)}</div>`;
  } else {
    throw new Error(`unknown template "${T}" on scene ${sc.id}; use title, statement, cards, verifier, compare or install`);
  }
  if (sc.image) {
    // relative paths resolve against the spec, so a spec folder is portable
    const src = pathToFileURL(path.resolve(path.dirname(SPEC), sc.image)).href;
    inner = `<div class="split"><div class="copy">${inner}</div><div class="art"><img src="${esc(src)}" alt=""></div></div>`;
  }
  return `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body class="${bg}"><div class="slide"><div class="rule"></div>${inner}${foot}</div></body></html>`;
}

(async () => {
  const spec = JSON.parse(fs.readFileSync(SPEC, 'utf8'));
  if (!Array.isArray(spec.scenes) || !spec.scenes.length) {
    console.error(`${SPEC}: no scenes array`);
    process.exit(2);
  }
  const ids = new Set();
  for (const sc of spec.scenes) {
    if (!sc.id) { console.error('every scene needs an id'); process.exit(2); }
    if (ids.has(sc.id)) { console.error(`duplicate scene id ${sc.id}`); process.exit(2); }
    ids.add(sc.id);
  }
  const { chromium } = loadPlaywright();
  const launchOpts = process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {};
  const browser = await chromium.launch(launchOpts);
  const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT } });
  for (const sc of spec.scenes) {
    const html = renderScene(sc, spec);
    const f = path.join(OUT, sc.id + '.html');
    fs.writeFileSync(f, html);
    await page.goto('file://' + f);
    await page.waitForTimeout(150); // let fonts settle before the shot
    await page.screenshot({ path: path.join(OUT, sc.id + '.png') });
    console.log('rendered', sc.id);
  }
  await browser.close();
  console.log('all frames in', OUT);
})().catch((e) => { console.error(e.message); process.exit(1); });
