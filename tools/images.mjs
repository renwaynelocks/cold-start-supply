#!/usr/bin/env node
/**
 * Renders product and collection images (JPG) from the illustrations in tools/product-art.mjs.
 *
 *   node tools/images.mjs
 *
 * Per product (only for image paths in store.json that end in -1.jpg / -2.jpg under assets/img/products/):
 *   <slug>-1.jpg  1200×1200, white background, product only (catalog / marketplace style)
 *   <slug>-2.jpg  1200×1200, ice-blue background, product + name + wordmark (social / ad style)
 * Per collection: assets/img/collections/<slug>.jpg, 800×800.
 * Replace with real photos later by pointing the image paths in store.json at your own files.
 * Needs Playwright (preinstalled in this environment; elsewhere: npm i playwright && npx playwright install chromium).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { ART, kitArt } from './product-art.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = path.join(ROOT, 'site');
const data = JSON.parse(fs.readFileSync(path.join(SITE, 'data/store.json'), 'utf8'));
const font = fs.readFileSync(path.join(ROOT, 'tools/fonts/BarlowCondensed-Bold.ttf')).toString('base64');
const { chromium } = createRequire(import.meta.url)('playwright');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const artFor = (p) => (p.type === 'bundle' ? kitArt(p.components) : ART[p.slug]);
const svg = (inner, size) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="${size}" height="${size}">${inner}</svg>`;

const page = (body, size, bg) => `<!DOCTYPE html><html><head><style>
@font-face { font-family: "Barlow Condensed"; font-weight: 700; src: url(data:font/ttf;base64,${font}) format("truetype"); }
html, body { margin: 0; }
#c { width: ${size}px; height: ${size}px; background: ${bg}; position: relative; overflow: hidden; font-family: "Barlow Condensed", sans-serif; }
#c svg { position: absolute; }
.name { position: absolute; left: 80px; right: 80px; bottom: 150px; text-align: center; color: #0B1F33; font-weight: 700; font-size: 84px; line-height: .98; text-transform: uppercase; }
.bar { position: absolute; left: 560px; width: 80px; height: 8px; bottom: 118px; background: #FF6B1A; border-radius: 4px; }
.brand { position: absolute; left: 0; right: 0; bottom: 56px; text-align: center; color: #4A5D70; font-size: 34px; letter-spacing: 10px; }
</style></head><body><div id="c">${body}</div></body></html>`;

const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1200, height: 1200 }, deviceScaleFactor: 1 });
async function shoot(html, file) {
  await tab.setContent(html);
  await tab.evaluate(() => document.fonts.ready);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  await tab.locator('#c').screenshot({ path: file, type: 'jpeg', quality: 82 });
}

let n = 0;
for (const p of data.products) {
  const art = artFor(p);
  if (!art) { console.warn('No illustration for', p.slug); continue; }
  for (const img of p.images) {
    const m = img.src.match(/^assets\/img\/products\/(.+)-(\d)\.jpg$/);
    if (!m || m[1] !== p.slug) continue;
    const out = path.join(SITE, img.src);
    if (m[2] === '1') {
      await shoot(page(svg(art, 1000).replace('<svg ', '<svg style="left:100px;top:110px" '), 1200, '#FFFFFF'), out);
    } else {
      await shoot(page(svg(art, 760).replace('<svg ', '<svg style="left:220px;top:40px" ') +
        `<div class="name">${esc(p.name).split(" ").map(w => `<span style="white-space:nowrap">${w}</span>`).join(" ")}</div><div class="bar"></div><div class="brand">COLD START SUPPLY</div>`, 1200, '#EAF4FF'), out);
    }
    n++;
  }
}

for (const c of data.collections) {
  const m = (c.image || '').match(/^assets\/img\/collections\/(.+)\.jpg$/);
  if (!m) continue;
  const items = c.slug === 'bundles'
    ? data.products.filter((p) => p.type === 'bundle').slice(0, 1).flatMap((p) => p.components)
    : data.products.filter((p) => p.collection === c.slug && p.type !== 'bundle').slice(0, 3).map((p) => p.slug);
  await shoot(page(svg(kitArt(items), 720).replace('<svg ', '<svg style="left:40px;top:0px" '), 800, '#CFE8FF'), path.join(SITE, c.image));
  n++;
}

await browser.close();
console.log(`Rendered ${n} images`);
