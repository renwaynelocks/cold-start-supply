/* Cold Start Supply: profile-picture logo explorations.
   Writes brand/logos/NN_style_{navy,white,mono}.svg and brand/logos/index.html (preview).
     node tools/logos.mjs          # SVGs + preview page
     node tools/logos.mjs --png    # also PNG exports of the recommended options (needs Playwright)

   Rules followed: 1000x1000 viewBox, key artwork inside the centre circle (r = 400),
   flat shapes only, no strokes thinner than 18 at 1000 px, text as outlined paths
   (Barlow Condensed Bold glyphs, OFL, stored in tools/fonts/barlow-condensed-bold-glyphs.json). */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'brand/logos');
const FONT = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/fonts/barlow-condensed-bold-glyphs.json'), 'utf8'));

const NAVY = '#0B2545', ICE = '#7FD1F5', WHITE = '#FFFFFF', INK = '#0A0F1A', ORANGE = '#FF7A1A';
const C = 500; // centre

/* ---------- geometry helpers (math angles: 0 = right, 90 = up) ---------- */
const r2 = (n) => Math.round(n * 10) / 10;
const pt = (cx, cy, R, a) => [r2(cx + R * Math.cos(a * Math.PI / 180)), r2(cy - R * Math.sin(a * Math.PI / 180))];
const circle = (cx, cy, R) => `M${cx - R} ${cy}a${R} ${R} 0 1 0 ${2 * R} 0a${R} ${R} 0 1 0 ${-2 * R} 0Z`;
const rr = (x, y, w, h, r) => `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
const poly = (pts) => 'M' + pts.map((p) => p.join(' ')).join('L') + 'Z';
/* filled ring segment from angle a0 to a1 (counter-clockwise) */
function annulus(cx, cy, R, r, a0, a1) {
  const big = (a1 - a0) % 360 > 180 ? 1 : 0;
  const [x0, y0] = pt(cx, cy, R, a0), [x1, y1] = pt(cx, cy, R, a1), [x2, y2] = pt(cx, cy, r, a1), [x3, y3] = pt(cx, cy, r, a0);
  return `M${x0} ${y0}A${R} ${R} 0 ${big} 0 ${x1} ${y1}L${x2} ${y2}A${r} ${r} 0 ${big} 1 ${x3} ${y3}Z`;
}
function sector(cx, cy, R, a0, a1) {
  const big = (a1 - a0) > 180 ? 1 : 0;
  const [x0, y0] = pt(cx, cy, R, a0), [x1, y1] = pt(cx, cy, R, a1);
  return `M${cx} ${cy}L${x0} ${y0}A${R} ${R} 0 ${big} 0 ${x1} ${y1}Z`;
}
/* six-arm snowflake as an open path (stroke it) */
function snowflake(cx, cy, R, branch = 0.34, at = 0.56) {
  let d = '';
  for (let k = 0; k < 6; k++) {
    const a = 90 + k * 60;
    const [ex, ey] = pt(cx, cy, R, a);
    d += `M${cx} ${cy}L${ex} ${ey}`;
    const [bx, by] = pt(cx, cy, R * at, a);
    for (const s of [-1, 1]) { const [qx, qy] = pt(bx, by, R * branch, a + s * 50); d += `M${bx} ${by}L${qx} ${qy}`; }
  }
  return d;
}
function star(cx, cy, n, R, r, rot = 90) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) pts.push(pt(cx, cy, i % 2 ? r : R, rot + i * 180 / n));
  return poly(pts);
}
/* text → outlined path: returns {d, width} with the baseline at y */
function textPath(str, size, x, y, tracking = 0) {
  const s = size / FONT.unitsPerEm;
  let pen = 0, d = '';
  for (let i = 0; i < str.length; i++) {
    const g = FONT.glyphs[str[i]];
    d += `<path transform="translate(${r2(x + pen * s)} ${y}) scale(${s})" d="${g.d}"/>`;
    pen += g.adv + (FONT.kern[str[i] + str[i + 1]] || 0) + (i < str.length - 1 ? tracking : 0);
  }
  return { markup: d, width: pen * s };
}
function centeredText(str, size, cx, baseline, tracking = 0) {
  const w = textPath(str, size, 0, 0, tracking).width;
  return textPath(str, size, cx - w / 2, baseline, tracking).markup;
}

/* ---------- renderer ----------
   item: { d | g (raw group markup), fill, stroke, sw, mono, clip }
   fill/stroke: a colour, or [colourOnNavy, colourOnWhite]
   mono: 'white' (draw white), 'none' (skip), 'hole' (cut everything drawn before it) */
const pick = (v, mode) => Array.isArray(v) ? (mode === 'navy' ? v[0] : v[1]) : v;
function shape(it, fill, stroke) {
  const a = `fill="${fill || 'none'}"` + (stroke ? ` stroke="${stroke}" stroke-width="${it.sw}" stroke-linecap="round" stroke-linejoin="round"` : '');
  return it.g ? `<g ${a}>${it.g}</g>` : `<path ${a} d="${it.d}"/>`;
}
function render(opt, mode) {
  let defs = '', body = '', n = 0;
  for (const it of opt.items) {
    let s;
    if (mode === 'mono') {
      if (it.mono === 'none') continue;
      if (it.mono === 'hole') {
        const id = `cut${++n}`;
        defs += `<mask id="${id}" maskUnits="userSpaceOnUse" x="-500" y="-500" width="2000" height="2000"><rect x="-500" y="-500" width="2000" height="2000" fill="#fff"/>${shape(it, it.fill ? '#000' : null, it.stroke ? '#000' : null)}</mask>`;
        body = `<g mask="url(#${id})">${body}</g>`;
        continue;
      }
      s = shape(it, it.fill ? WHITE : null, it.stroke ? WHITE : null);
    } else {
      s = shape(it, pick(it.fill, mode), pick(it.stroke, mode));
    }
    body += it.clip ? `<g clip-path="url(#clip)">${s}</g>` : s;
  }
  if (opt.clip) defs += `<clipPath id="clip"><path d="${opt.clip}"/></clipPath>`;
  const bg = mode === 'navy' ? `<rect width="1000" height="1000" fill="${NAVY}"/>` : mode === 'white' ? `<rect width="1000" height="1000" fill="${WHITE}"/>` : '';
  const label = `Cold Start Supply logo, option ${opt.num}: ${opt.title}${mode === 'mono' ? ' (one-color white)' : mode === 'white' ? ' (on white)' : ' (on navy)'}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1000" height="1000" role="img" aria-label="${label}">` +
    `<title>${label}</title>${defs ? `<defs>${defs}</defs>` : ''}${bg}<g${opt.rotate ? ` transform="rotate(${opt.rotate} ${C} ${C})"` : ''}>${body}</g></svg>\n`;
}

/* ---------- the six options ---------- */
const OPTIONS = [];

/* 1. Monogram: CS in a rounded square, small snowflake */
{
  const letters = centeredText('CS', 470, C, 676, -6);
  OPTIONS.push({
    num: '01', slug: 'monogram', title: 'Monogram',
    items: [
      { d: rr(188, 188, 624, 624, 132), fill: NAVY, mono: 'none' },
      { d: rr(226, 226, 548, 548, 98), stroke: ICE, sw: 22, mono: 'white' },
      { d: circle(714, 286, 76), fill: NAVY, mono: 'hole' },
      { g: letters, fill: WHITE, mono: 'white' },
      { d: snowflake(714, 286, 58, 0.34, 0.58), stroke: ICE, sw: 22, mono: 'white' }
    ]
  });
}

/* 2. Snowflake key: the key's round bow is a snowflake */
{
  const bladeTop = 452, bladeBot = 548;
  const blade = poly([[520, bladeTop], [598, bladeTop], [626, bladeTop + 34], [654, bladeTop], [688, bladeTop], [718, bladeTop + 44], [748, bladeTop], [772, bladeTop], [798, bladeTop + 28], [824, bladeTop], [842, bladeTop], [884, 506], [884, bladeBot], [520, bladeBot]]);
  OPTIONS.push({
    num: '02', slug: 'snowflake-key', title: 'Snowflake key', rotate: 45,
    items: [
      { d: rr(444, 426, 110, 148, 30) + blade, fill: [WHITE, NAVY], mono: 'white' },
      { d: circle(292, C, 182), fill: ICE, mono: 'white' },
      { d: snowflake(292, C, 128, 0.36, 0.56), stroke: NAVY, sw: 30, mono: 'hole' }
    ]
  });
}

/* 3. Wiper badge: half frosted, half cleared by the wiper's sweep */
{
  const P = [C, 818], R = 378, armA = 118;
  const [ax, ay] = pt(P[0], P[1], 520, armA), [b0x, b0y] = pt(P[0], P[1], 230, armA);
  OPTIONS.push({
    num: '03', slug: 'wiper-badge', title: 'Wiper badge', clip: circle(C, C, R),
    items: [
      { d: circle(C, C, R), fill: ICE, mono: 'white' },
      { d: sector(P[0], P[1], 560, 14, 126), fill: NAVY, mono: 'hole', clip: true },
      { d: `M${P[0]} ${P[1]}L${ax} ${ay}`, stroke: WHITE, sw: 30, mono: 'white', clip: true },
      { d: `M${b0x} ${b0y}L${ax} ${ay}`, stroke: WHITE, sw: 52, mono: 'white', clip: true },
      { d: circle(P[0], P[1], 46), fill: WHITE, mono: 'white' },
      { d: circle(C, C, R), stroke: [WHITE, NAVY], sw: 30, mono: 'white' }
    ]
  });
}

/* 4. Ignition and cold: a car key turned in a frosted ignition, orange turn arrow */
{
  const keyRot = 'rotate(32 500 500) translate(500 500) scale(.86) translate(-500 -500)';
  /* key drawn upright (head on top, blade down into the cylinder centre), then turned */
  const blade = poly([[458, 340], [542, 340], [542, 392], [520, 414], [542, 436], [542, 470], [520, 492], [520, 530], [500, 556], [458, 530]]);
  const key = rr(386, 182, 228, 172, 70) + blade;
  const [a0x, a0y] = pt(C, C, 286, 14), [a1x, a1y] = pt(C, C, 286, -52);
  const head = [pt(C, C, 286, -76), pt(C, C, 244, -52), pt(C, C, 328, -52)];
  OPTIONS.push({
    num: '04', slug: 'ignition-frost', title: 'Ignition and cold',
    items: [
      { d: star(C, C, 16, 396, 344), fill: ICE, mono: 'white' },
      { d: circle(C, C, 326), fill: NAVY, mono: 'hole' },
      { d: circle(C, C, 96), stroke: ICE, sw: 26, mono: 'white' },
      { g: `<path transform="${keyRot}" d="${key}"/>`, fill: WHITE, mono: 'white' },
      { g: `<path transform="${keyRot}" d="${circle(C, 262, 38)}"/>`, fill: NAVY, mono: 'hole' },
      { d: `M${a0x} ${a0y}A286 286 0 0 1 ${a1x} ${a1y}`, stroke: ORANGE, sw: 34, mono: 'white' },
      { d: poly(head), fill: ORANGE, mono: 'white' }
    ]
  });
}

/* 5. Minimal lettermark: a single C whose top edge carries key-blade cuts */
{
  const R = 340, r = 186;
  /* square-bottomed key cuts biting into the C from its inner edge */
  const cut = (a0, a1, depth) => annulus(C, C, r + depth, r - 30, a0, a1);
  OPTIONS.push({
    num: '05', slug: 'c-lettermark', title: 'Minimal lettermark',
    items: [
      { d: annulus(C, C, R, r, 42, 318), fill: [ICE, NAVY], mono: 'white' },
      { d: cut(50, 66, 56) + cut(78, 96, 84) + cut(108, 124, 46), fill: [NAVY, WHITE], mono: 'hole' }
    ]
  });
}

/* 6. Bold sticker: COLD START in a die-cut tag (the only option with words) */
{
  const box = [180, 262, 640, 476, 112];
  const cold = centeredText('COLD', 262, C, 494, 4);
  const start = centeredText('START', 212, C, 678, 2);
  OPTIONS.push({
    num: '06', slug: 'sticker', title: 'Bold sticker', rotate: -6,
    items: [
      { d: rr(box[0] + 20, box[1] + 26, box[2], box[3], box[4]), fill: [INK, ICE], mono: 'none' },
      { d: rr(...box), fill: NAVY, stroke: [WHITE, NAVY], sw: 30, mono: 'none' },
      { d: rr(...box), stroke: WHITE, sw: 30, mono: 'white', monoOnly: true },
      { g: cold, fill: ICE, mono: 'white' },
      { g: start, fill: ORANGE, mono: 'white' }
    ]
  });
}
export { OPTIONS, render };

/* ---------- write files ---------- */
fs.mkdirSync(OUT, { recursive: true });
const files = [];
for (const o of OPTIONS) {
  for (const mode of ['navy', 'white', 'mono']) {
    const items = o.items.filter((it) => mode === 'mono' ? true : !it.monoOnly);
    const name = `${o.num}_${o.slug.replace(/-/g, '_')}_${mode}.svg`;
    fs.writeFileSync(path.join(OUT, name), render({ ...o, items }, mode));
    files.push(name);
  }
}
console.log('Wrote ' + files.length + ' SVGs to brand/logos/');

/* ---------- notes, recommendations, preview page ---------- */
const NOTES = {
  '01': ['Says: an established, organized company. Clean, easy to read and works as a stamp on boxes and labels.',
         'Weakness: "CS" monograms are common and say nothing about cars or winter until people know the brand. The snowflake turns into a dot at 40px.'],
  '02': ['Says: winter plus keys, the locksmith-backed trust story in one shape. The silhouette is distinctive and still reads as a key at 40px.',
         'Weakness: the diagonal key leaves two empty corners in the circle, and the snowflake becomes texture at the smallest size. It can hint "locksmith" more than "car gear store".'],
  '03': ['Says: a frosty windshield on a winter morning, cleared. Built for a circle crop, and the bold shapes survive 40px.',
         'Weakness: no key or locksmith story, and at tiny sizes it can read as a gauge or pie chart.'],
  '04': ['Says: the name, literally: turn the key on a frosty morning. The orange turn arrow adds the roadside feel.',
         'Weakness: the most detailed option. Key and arrow get small at 40px, and the frost ring can look like a seal or award badge.'],
  '05': ['Says: simple and confident. The easiest to stamp, embroider or use as a site icon; the key cuts inside the C are a quiet locksmith nod.',
         'Weakness: the cuts can read as a gear or cog, and a single "C" means nothing until the brand is known.'],
  '06': ['Says: the name, loudly. Bold, a bit playful, and ready for stickers and merch. The only option with words.',
         'Weakness: "COLD START" gets hard to read at 40px, it repeats the account name shown next to it, and the tilt and shadow are busy in a small circle.']
};
const TOP = ['02', '03'];
const REASONS = {
  '02': 'Best overall. It joins the two things that make you different, winter car gear and a locksmith behind it, in one silhouette nobody else has, and it still reads as a key at 40px.',
  '03': 'Best pure profile picture. It is already a circle, so nothing is lost to the crop, and "frosted windshield" is understood at a glance even at 40px.'
};
const fileOf = (o, mode) => `${o.num}_${o.slug.replace(/-/g, '_')}_${mode}.svg`;

function previewHtml() {
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const sizes = (src, cls, alt) => [400, 110, 40].map((w) => `<figure><img class="${cls}" src="${src}" width="${w}" height="${w}" alt="${esc(alt)} at ${w}px"><figcaption>${w}px</figcaption></figure>`).join('');
  const cards = OPTIONS.map((o) => {
    const [says, weak] = NOTES[o.num];
    const top = TOP.indexOf(o.num);
    return `<section class="opt" id="o${o.num}">
  <header><h2><span>${o.num}</span> ${esc(o.title)}${top > -1 ? ` <em class="pick">Pick #${top + 1}</em>` : ''}</h2>
  <p>${esc(says)}</p><p class="weak">${esc(weak)}</p>
  <p class="files">Files: ${['navy', 'white', 'mono'].map((m) => `<a href="${fileOf(o, m)}" download>${fileOf(o, m)}</a>`).join(' · ')}</p></header>
  <div class="panel light"><h3>On a light background</h3><div class="row">${sizes(fileOf(o, 'white'), 'sq', o.title + ', white background')}</div></div>
  <div class="panel dark"><h3>On a dark background</h3><div class="row">${sizes(fileOf(o, 'navy'), 'sq', o.title + ', navy background')}</div>
    <div class="row mono"><span>One-color white:</span>${[110, 40].map((w) => `<figure><img src="${fileOf(o, 'mono')}" width="${w}" height="${w}" alt="${esc(o.title)}, one-color white at ${w}px"><figcaption>${w}px</figcaption></figure>`).join('')}</div></div>
  <div class="panel crop"><h3>Circle crop, as Instagram, TikTok, Facebook, YouTube and X show it</h3><div class="row">
    <figure class="guide"><img class="circ" src="${fileOf(o, 'navy')}" width="400" height="400" alt="${esc(o.title)} circle crop at 400px"><figcaption>400px, dashed line = 80% safe area</figcaption></figure>
    ${[110, 40].map((w) => `<figure><img class="circ" src="${fileOf(o, 'navy')}" width="${w}" height="${w}" alt=""><figcaption>${w}px</figcaption></figure>`).join('')}
    ${[110, 40].map((w) => `<figure><img class="circ ring" src="${fileOf(o, 'white')}" width="${w}" height="${w}" alt=""><figcaption>${w}px, white</figcaption></figure>`).join('')}
  </div></div>
</section>`;
  }).join('\n');
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Cold Start Supply: profile picture logo options</title>
<meta name="robots" content="noindex">
<style>
:root{--navy:#0B2545;--ice:#7FD1F5;--ink:#0A0F1A;--line:#d5dde6}
*{box-sizing:border-box}body{margin:0;font:16px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--ink);background:#f4f6f9}
.wrap{max-width:1180px;margin:0 auto;padding:24px 16px 64px}
h1{font-size:2rem;line-height:1.1;margin:0 0 4px;color:var(--navy)}.tag{margin:0 0 20px;color:#3d4b5c}
.summary{background:#fff;border:1px solid var(--line);border-radius:12px;padding:16px 20px;margin-bottom:28px}
.summary h2{margin:0 0 8px;font-size:1.2rem}.summary ol{margin:0;padding-left:20px}.summary li{margin-bottom:6px}
.tops{display:flex;gap:16px;flex-wrap:wrap;margin-top:12px}.tops img{border-radius:50%}
.opt{background:#fff;border:1px solid var(--line);border-radius:14px;padding:20px;margin-bottom:28px}
.opt h2{margin:0 0 6px;font-size:1.45rem;color:var(--navy)}.opt h2 span{color:#6a7a8c;font-weight:600}
.pick{font-style:normal;font-size:.8rem;background:var(--navy);color:#fff;border-radius:999px;padding:3px 10px;vertical-align:middle}
.weak{color:#5b3a12}.files{font-size:.85rem;color:#3d4b5c;word-break:break-word}
.panel{border-radius:10px;padding:14px;margin-top:14px}.panel h3{margin:0 0 10px;font-size:.95rem}
.light{background:#fff;border:1px solid var(--line)}.dark{background:var(--ink);color:#fff}.crop{background:#e9eef4}
.row{display:flex;flex-wrap:wrap;gap:20px;align-items:flex-end}.row.mono{margin-top:12px;align-items:center}
figure{margin:0;text-align:center}figcaption{font-size:.75rem;opacity:.75;margin-top:4px}
img{display:block;max-width:100%;height:auto}.sq{border:1px solid rgba(127,127,127,.25)}
.circ{border-radius:50%}.ring{box-shadow:0 0 0 1px var(--line)}
.guide{position:relative}.guide::after{content:"";position:absolute;left:10%;top:10%;width:80%;aspect-ratio:1;border:2px dashed #ff3d7f;border-radius:50%;pointer-events:none}
.notes{background:#fff;border:1px solid var(--line);border-radius:12px;padding:16px 20px}
</style></head><body><div class="wrap">
<h1>Cold Start Supply: profile picture options</h1>
<p class="tag">Ready before you turn the key.</p>
<div class="summary"><h2>Top 2 for the profile picture</h2><ol>${TOP.map((n) => { const o = OPTIONS.find((x) => x.num === n); return `<li><strong>${n} ${esc(o.title)}.</strong> ${esc(REASONS[n])} PNGs: <a href="png/${o.num}_${o.slug.replace(/-/g, '_')}_navy_1000.png" download>1000px</a> · <a href="png/${o.num}_${o.slug.replace(/-/g, '_')}_navy_400.png" download>400px</a> (white background: <a href="png/${o.num}_${o.slug.replace(/-/g, '_')}_white_1000.png" download>1000</a> · <a href="png/${o.num}_${o.slug.replace(/-/g, '_')}_white_400.png" download>400</a>)</li>`; }).join('')}</ol>
<div class="tops">${TOP.map((n) => { const o = OPTIONS.find((x) => x.num === n); return `<img src="${fileOf(o, 'navy')}" width="110" height="110" alt="${esc(o.title)}">`; }).join('')}</div></div>
${cards}
<div class="notes"><h2>Assumptions</h2><ul>
<li>Colors are the ones in this brief (navy #0B2545, ice #7FD1F5, white, near-black #0A0F1A). The website still uses its earlier palette; switching it is a separate decision.</li>
<li>Safety orange #FF7A1A appears in two options only: 04 (turn arrow) and 06 ("START").</li>
<li>All lettering is Barlow Condensed Bold, the site's heading font, converted to outlines. No font needs to be installed.</li>
<li>The one-color versions are white on a transparent background, with cut-outs as real holes.</li>
<li>The tagline appears only on this page, never inside a profile icon.</li>
</ul></div>
</div></body></html>
`;
}
fs.writeFileSync(path.join(OUT, 'index.html'), previewHtml());
console.log('Wrote brand/logos/index.html');

/* ---------- PNG exports of the top picks ---------- */
if (process.argv.includes('--png')) {
  const { chromium } = createRequire(import.meta.url)('playwright');
  fs.mkdirSync(path.join(OUT, 'png'), { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1000, height: 1000 } });
  for (const n of TOP) {
    const o = OPTIONS.find((x) => x.num === n);
    for (const mode of ['navy', 'white']) {
      const svg = fs.readFileSync(path.join(OUT, fileOf(o, mode)), 'utf8');
      for (const size of [1000, 400]) {
        await page.setViewportSize({ width: size, height: size });
        await page.setContent(`<style>html,body{margin:0;padding:0}svg{display:block;width:${size}px;height:${size}px}</style>${svg}`);
        const out = path.join(OUT, 'png', fileOf(o, mode).replace('.svg', `_${size}.png`));
        await page.screenshot({ path: out, clip: { x: 0, y: 0, width: size, height: size } });
      }
    }
  }
  await browser.close();
  console.log('Wrote PNGs to brand/logos/png/');
}
