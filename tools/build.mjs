#!/usr/bin/env node
/**
 * Cold Start Supply build helper. Run after editing site/data/store.json:
 *
 *   node tools/build.mjs          # placeholders, sitemap, robots, Shopify CSV, theme CSS
 *   node tools/build.mjs --og     # also renders assets/img/og-default.png (needs Playwright)
 *
 * Outputs
 *   site/assets/img/products/*.svg   placeholder images (only for images still pointing at placeholder paths)
 *   site/assets/img/hero-cold-morning.svg, favicon.svg
 *   site/sitemap.xml, site/robots.txt
 *   shopify/products_import.csv      Shopify product CSV (drafts, no compare-at prices)
 *   shopify/theme/assets/theme.css   copy of site/assets/css/styles.css
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = path.join(ROOT, 'site');
const data = JSON.parse(fs.readFileSync(path.join(SITE, 'data/store.json'), 'utf8'));
const { settings, collections, products } = data;
const base = settings.siteUrl.replace(/\/$/, '');
const write = (p, s) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };
const xml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));

/* ---------- placeholder product images ---------- */
const GLYPHS = {
  'winter-essentials': '<path d="M50 10v80M15.4 30l69.2 40M15.4 70l69.2-40M50 22l-8-8M50 22l8-8M50 78l-8 8M50 78l8 8M24 35l-11 3M24 35l-3-11M76 65l11-3M76 65l3 11M24 65l-11-3M24 65l-3 11M76 35l11 3M76 35l3-11"/>',
  'roadside-ready': '<path d="M50 12L92 86H8z"/><path d="M50 40v22M50 72v2"/>',
  'clean-cab': '<path d="M50 10c4 22 18 36 40 40-22 4-36 18-40 40-4-22-18-36-40-40 22-4 36-18 40-40z"/><path d="M82 12c1.5 6 4.5 9 10 10-5.5 1-8.5 4-10 10-1.5-6-4.5-9-10-10 5.5-1 8.5-4 10-10z"/>',
  'protect-secure': '<path d="M50 8l34 12v26c0 22-14 38-34 46-20-8-34-24-34-46V20z"/><path d="M36 50l10 10 18-20"/>',
  bundles: '<path d="M10 30l40-18 40 18v42L50 90 10 72z"/><path d="M10 30l40 18 40-18M50 48v42M30 21l40 18"/>'
};
const VIEWS = ['Product photo', 'In use', 'Detail'];

function wrap(text, max = 22) {
  const words = text.split(' '); const lines = []; let line = '';
  for (const w of words) {
    if ((line + ' ' + w).trim().length > max && line) { lines.push(line); line = w; } else line = (line + ' ' + w).trim();
  }
  if (line) lines.push(line);
  return lines.slice(0, 3);
}

function productSvg(p, i) {
  const bg = (i % 2 === 0) ? '#FFFFFF' : '#CFE8FF';
  const glyph = GLYPHS[p.collection] || GLYPHS.bundles;
  const lines = wrap(p.name);
  const tspans = lines.map((l, n) => `<tspan x="450" dy="${n === 0 ? 0 : 52}">${xml(l)}</tspan>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 900" width="900" height="900" role="img" aria-label="${xml(p.name)} placeholder image">
<rect width="900" height="900" fill="${bg}"/>
<rect x="24" y="24" width="852" height="852" fill="none" stroke="#0B1F33" stroke-opacity=".12" stroke-width="2" stroke-dasharray="10 10"/>
<rect x="48" y="48" rx="18" width="300" height="44" fill="#FF6B1A"/>
<text x="198" y="78" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="20" fill="#0B1F33" letter-spacing="2">PLACEHOLDER IMAGE</text>
<g transform="translate(330 210) scale(2.4)" fill="none" stroke="#0B1F33" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">${glyph}</g>
<text x="450" y="${lines.length > 2 ? 560 : 590}" text-anchor="middle" font-family="'Arial Narrow', Arial, sans-serif" font-weight="700" font-size="46" fill="#0B1F33">${tspans}</text>
<text x="450" y="820" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" fill="#4A5D70">${VIEWS[i] || 'Image'} · replace before launch</text>
</svg>
`;
}

let imgCount = 0;
for (const p of products) {
  p.images.forEach((img, i) => {
    if (!/^assets\/img\/products\/.+\.svg$/.test(img.src)) return; // real photo: leave alone
    write(path.join(SITE, img.src), productSvg(p, i));
    imgCount++;
  });
}

/* ---------- placeholder collection images ---------- */
for (const c of collections) {
  if (!/^assets\/img\/collections\/.+\.svg$/.test(c.image || '')) continue;
  write(path.join(SITE, c.image), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600" role="img" aria-label="${xml(c.name)} placeholder image">
<rect width="600" height="600" fill="#CFE8FF"/>
<rect x="20" y="20" rx="14" width="250" height="38" fill="#FF6B1A"/>
<text x="145" y="46" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="17" fill="#0B1F33" letter-spacing="2">PLACEHOLDER IMAGE</text>
<g transform="translate(200 150) scale(2)" fill="none" stroke="#0B1F33" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">${GLYPHS[c.slug] || GLYPHS.bundles}</g>
</svg>
`);
  imgCount++;
}

/* ---------- hero (cold morning light) ---------- */
const flakes = Array.from({ length: 70 }, (_, k) => {
  const x = (k * 233) % 1600, y = (k * 137) % 640, r = 1 + (k % 3);
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity="${0.25 + (k % 4) * 0.12}"/>`;
}).join('');
write(path.join(SITE, 'assets/img/hero-cold-morning.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1600" height="900" preserveAspectRatio="xMidYMid slice">
<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0B1F33"/><stop offset=".45" stop-color="#2B5578"/><stop offset=".72" stop-color="#9CC7EC"/><stop offset=".86" stop-color="#FFE2C6"/></linearGradient>
<radialGradient id="sun" cx="1220" cy="700" r="420" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFF4E0" stop-opacity=".95"/><stop offset=".25" stop-color="#FFD2A8" stop-opacity=".55"/><stop offset="1" stop-color="#FFD2A8" stop-opacity="0"/></radialGradient>
<linearGradient id="snow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EAF4FF"/><stop offset="1" stop-color="#CFE8FF"/></linearGradient>
<linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E8F3FF"/><stop offset="1" stop-color="#A9CBEA"/></linearGradient>
</defs>
<rect width="1600" height="900" fill="url(#sky)"/>
<rect width="1600" height="900" fill="url(#sun)"/>
<path d="M0 640 L180 600 L360 625 L560 585 L760 620 L980 590 L1200 615 L1420 595 L1600 610 V720 H0Z" fill="#40698C" opacity=".55"/>
<rect y="700" width="1600" height="200" fill="url(#snow)"/>
<g transform="translate(140 0)">
<ellipse cx="840" cy="790" rx="380" ry="22" fill="#0B1F33" opacity=".18"/>
<path d="M500 770 L512 712 Q530 680 585 672 L690 662 L780 600 Q805 586 840 586 L990 586 Q1025 586 1050 604 L1130 662 L1170 670 Q1205 678 1210 712 L1214 770 Z" fill="#0B1F33"/>
<path d="M705 662 L788 606 Q808 596 838 596 L905 596 L905 662 Z M920 662 L920 596 L988 596 Q1015 596 1035 610 L1104 662 Z" fill="url(#glass)" opacity=".9"/>
<path d="M705 662 L788 606 Q808 596 838 596 L905 596 L905 662 Z M920 662 L920 596 L988 596 Q1015 596 1035 610 L1104 662 Z" fill="#fff" opacity=".35"/>
<path d="M786 590 Q840 572 1000 578 Q1040 582 1056 600 L1000 592 Q900 584 786 600Z" fill="#fff"/>
<circle cx="610" cy="772" r="44" fill="#0B1F33" stroke="#13304d" stroke-width="8"/>
<circle cx="1100" cy="772" r="44" fill="#0B1F33" stroke="#13304d" stroke-width="8"/>
<rect x="1186" y="694" width="22" height="12" rx="4" fill="#FF6B1A"/>
</g>
${flakes}
<text x="24" y="880" font-family="Arial, sans-serif" font-size="18" fill="#0B1F33" opacity=".6">PLACEHOLDER HERO · replace with a cold morning-light photo (min 2000×1125, WebP/JPG)</text>
</svg>
`);

/* ---------- favicon ---------- */
write(path.join(SITE, 'assets/img/favicon.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" rx="10" fill="#0B1F33"/><path d="M11.27 36.73A18 18 0 1 1 36.73 36.73" fill="none" stroke="#CFE8FF" stroke-width="3.4" stroke-linecap="round"/><path d="M11.27 36.73A18 18 0 0 1 6 24" fill="none" stroke="#FF6B1A" stroke-width="3.4" stroke-linecap="round"/><path d="M24 15.5v17M16.64 19.75l14.72 8.5M16.64 28.25l14.72-8.5" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>
`);

/* ---------- sitemap + robots ---------- */
const today = new Date().toISOString().slice(0, 10);
const urls = [
  'index.html', 'collection.html?c=all',
  ...collections.map((c) => `collection.html?c=${c.slug}`),
  ...products.map((p) => `product.html?p=${p.slug}`),
  'about.html', 'contact.html', 'faq.html', 'track-order.html', 'links.html',
  'shipping-policy.html', 'returns-policy.html', 'privacy-policy.html', 'terms.html'
];
write(path.join(SITE, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${xml(base + '/' + (u === 'index.html' ? '' : u))}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`);
write(path.join(SITE, 'robots.txt'), `User-agent: *
Disallow: /checkout.html
Disallow: /upsell.html
Disallow: /admin.html
Disallow: /landing.html

Sitemap: ${base}/sitemap.xml
`);

/* ---------- Shopify product CSV ---------- */
const HEAD = [
  'Handle', 'Title', 'Body (HTML)', 'Vendor', 'Product Category', 'Type', 'Tags', 'Published',
  'Option1 Name', 'Option1 Value', 'Variant SKU', 'Variant Grams', 'Variant Inventory Tracker', 'Variant Inventory Qty',
  'Variant Inventory Policy', 'Variant Fulfillment Service', 'Variant Price', 'Variant Compare At Price',
  'Variant Requires Shipping', 'Variant Taxable', 'Image Src', 'Image Position', 'Image Alt Text',
  'SEO Title', 'SEO Description', 'Status',
  'Benefits (product.metafields.custom.benefits)',
  'Specs (product.metafields.custom.specs)',
  'How we tested (product.metafields.custom.how_we_tested)',
  'FAQ (product.metafields.custom.faq)',
  'Battery safety (product.metafields.custom.battery_safety)',
  'Video URL (product.metafields.custom.video_url)'
];
const csvCell = (v) => {
  const s = v == null ? '' : String(v);
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
};
const rows = [HEAD];
for (const p of products) {
  const col = collections.find((c) => c.slug === p.collection);
  const values = p.options ? p.options.values : ['Default Title'];
  values.forEach((v, i) => {
    const first = i === 0;
    const row = Object.fromEntries(HEAD.map((h) => [h, '']));
    row['Handle'] = p.slug;
    if (first) {
      Object.assign(row, {
        'Title': p.name,
        'Body (HTML)': `<p>${p.short}</p>`,
        'Vendor': settings.storeName,
        'Type': col ? col.name : '',
        'Tags': [p.collection, p.type === 'bundle' ? 'bundle' : '', ...p.tags].filter(Boolean).join(', '),
        'Published': 'FALSE',
        'SEO Title': `${p.name} | ${settings.storeName}`,
        'SEO Description': p.short.slice(0, 320),
        'Status': 'draft',
        'Benefits (product.metafields.custom.benefits)': p.benefits.join('\n'),
        'Specs (product.metafields.custom.specs)': p.specs.map((r) => `${r[0]} | ${r[1]}`).join('\n'),
        'How we tested (product.metafields.custom.how_we_tested)': p.tested.join('\n'),
        'FAQ (product.metafields.custom.faq)': p.faq.map((q) => `${q[0]} | ${q[1]}`).join('\n'),
        'Battery safety (product.metafields.custom.battery_safety)': p.battery ? 'true' : 'false',
        'Video URL (product.metafields.custom.video_url)': p.video || ''
      });
    }
    Object.assign(row, {
      'Option1 Name': first ? (p.options ? p.options.name : 'Title') : '',
      'Option1 Value': v,
      'Variant SKU': p.options ? `${p.sku}-${i + 1}` : p.sku,
      'Variant Grams': '0',
      'Variant Inventory Policy': 'deny',
      'Variant Fulfillment Service': 'manual',
      'Variant Price': p.price.toFixed(2),
      'Variant Compare At Price': '',
      'Variant Requires Shipping': 'TRUE',
      'Variant Taxable': 'TRUE'
    });
    rows.push(HEAD.map((h) => row[h]));
  });
}
write(path.join(ROOT, 'shopify/products_import.csv'), rows.map((r) => r.map(csvCell).join(',')).join('\n') + '\n');

/* ---------- theme CSS ---------- */
const css = fs.readFileSync(path.join(SITE, 'assets/css/styles.css'), 'utf8');
write(path.join(ROOT, 'shopify/theme/assets/theme.css'), '/* Generated by tools/build.mjs from site/assets/css/styles.css. Edit the source, then rebuild. */\n' + css);

/* ---------- OG image (optional) ---------- */
if (process.argv.includes('--og')) {
  const { createRequire } = await import('node:module');
  const require = createRequire(import.meta.url);
  try {
    const { chromium } = require('playwright');
    const browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
    const hero = fs.readFileSync(path.join(SITE, 'assets/img/hero-cold-morning.svg'), 'utf8');
    await page.setContent(`<html><body style="margin:0;width:1200px;height:630px;position:relative;overflow:hidden;font-family:Arial Narrow,Arial,sans-serif">
      <div style="position:absolute;inset:0">${hero.replace('<svg ', '<svg style="width:100%;height:100%" ')}</div>
      <div style="position:absolute;inset:0;background:linear-gradient(90deg,rgba(11,31,51,.9),rgba(11,31,51,.2))"></div>
      <div style="position:absolute;left:64px;top:170px;color:#fff">
        <div style="font-size:30px;letter-spacing:6px;color:#CFE8FF;font-weight:700">COLD START SUPPLY</div>
        <div style="font-size:76px;font-weight:700;line-height:1;margin-top:16px;text-transform:uppercase">Ready before<br>you turn the key.</div>
        <div style="margin-top:28px;display:inline-block;background:#FF6B1A;color:#0B1F33;font-weight:700;font-size:24px;padding:12px 22px;border-radius:6px">PLACEHOLDER SOCIAL IMAGE</div>
      </div></body></html>`);
    await page.screenshot({ path: path.join(SITE, 'assets/img/og-default.png') });
    await browser.close();
    console.log('og-default.png rendered');
  } catch (e) {
    console.warn('Skipped OG image (Playwright not available):', e.message);
  }
}

console.log(`Built: ${imgCount} placeholder images, sitemap (${urls.length} URLs), robots.txt, Shopify CSV (${rows.length - 1} rows), theme.css`);
