# Cold Start Supply: storefront

**Live store:** https://renwaynelocks.github.io/cold-start-supply/site/

> **Preview prices.** Every product, price, image, description and spec in this project is a **placeholder** for previewing the site. Nothing has been confirmed with a supplier. Edit everything in one file: `site/data/store.json`. The live site never shows this note; the preview admin page (`site/admin.html`) does.

*Ready before you turn the key.* A US dropshipping store for car gear: winter mornings, roadside emergencies and a clean cab.

## 1. Preview the static site (2 minutes)

Public preview (GitHub Pages, once switched on): https://renwaynelocks.github.io/cold-start-supply/site/

To run it on your own computer:

```bash
cd site
npx serve .            # or: python3 -m http.server 8080
```

Open the address it prints. (Opening `index.html` straight from disk won't work: browsers block the JSON data file from `file://` pages.)

Useful preview URLs:

| URL | What it shows |
|---|---|
| `/` | Home |
| `/collection.html?c=winter-essentials` | Collection with sort and filters (also `roadside-ready`, `clean-cab`, `protect-secure`, `bundles`, `all`) |
| `/product.html?p=jump-starter-air-compressor` | Product page (battery safety note, sticky add-to-cart on mobile) |
| `/product.html?p=winter-survival-kit` | Bundle page with real savings math |
| `/landing.html?p=electric-ice-scraper` | Social landing page: video, 3 benefits, one CTA |
| `/links.html` | Link-in-bio page |
| `/checkout.html` → `/upsell.html` | Preview checkout → post-purchase offer (no payment taken) |
| `/admin.html` | Preview admin: "Preview prices" note, product table, launch warnings, placeholder counts |
| `?debug=1` on any URL | Tracking debug panel showing every event (accept cookies to see them sent) |

Yellow highlights mark placeholders while `settings.previewMode` is `true`.

## 2. Edit products and settings

Everything lives in **`site/data/store.json`**:

- `settings`: free-shipping threshold, flat rate, shipping windows, return terms, contact email, **season banner on/off** (`seasonBanner.enabled`), cart add-ons, post-purchase offer, social links, tracking IDs, form endpoints.
- `collections`: names, descriptions, tile images.
- `products`: name, price, variants (`options`), 2–3 line description (`short`), 3 `benefits`, `specs`, `tested` notes, `faq`, `video`, `images` (src + alt), `addons`, `battery` (shows the safety note), `components` (bundles).

Bundle savings are **calculated** (sum of component prices − kit price), so they stay honest when you change prices. There are no compare-at prices anywhere.

After editing, run:

```bash
node tools/images.mjs       # product + collection illustrations (JPG, needs Playwright)
node tools/build.mjs        # hero/favicon, sitemap.xml, robots.txt, Shopify CSV, theme CSS
node tools/build.mjs --og   # also renders the social share image (needs Playwright)
```

## 3. File tree

```
cold-start-supply/
├── README.md                      ← you are here
├── docs/
│   ├── SHOPIFY_SETUP.md           ← Shopify structure + setup checklist
│   ├── SUPPLIER_IMPORT.md         ← CJdropshipping / Doba import guide
│   ├── REPLACE_BEFORE_LAUNCH.md   ← every placeholder
│   └── LAUNCH_QA.md               ← launch QA checklist
├── site/                          ← static preview site (HTML/CSS/vanilla JS)
│   ├── data/store.json            ← THE single source for products + settings
│   ├── index.html                 home
│   ├── collection.html            ?c=<collection> (sort + filters)
│   ├── product.html               ?p=<product>
│   ├── landing.html               ?p=<product> social landing page
│   ├── links.html                 link-in-bio
│   ├── checkout.html              preview checkout (no payment)
│   ├── upsell.html                post-purchase offer
│   ├── about.html  contact.html  faq.html  track-order.html
│   ├── shipping-policy.html  returns-policy.html  privacy-policy.html  terms.html
│   ├── admin.html                 preview admin (noindex)
│   ├── 404.html  sitemap.xml  robots.txt
│   └── assets/
│       ├── css/styles.css
│       ├── js/core.js             header, footer, cart drawer, cookie banner, helpers
│       ├── js/tracking.js         Meta Pixel + CAPI, TikTok, GA4 slots (consent-gated)
│       ├── js/pages/*.js          one script per page type
│       └── img/                   hero, favicon, OG image, product/collection illustrations (JPG)
├── server/meta-capi-worker.js     Meta Conversions API relay (Cloudflare Worker)
├── shopify/
│   ├── products_import.csv        generated from store.json (drafts)
│   ├── custom-pixel.js            Customer Events pixel (fallback tracking path)
│   └── theme/                     Online Store 2.0 theme
│       ├── layout/  theme.liquid, password.liquid
│       ├── templates/  index, collection, product, product.landing, page(.contact/.faq/.links/.tracking), cart, search, 404, blog, article, password, gift_card
│       ├── sections/  header, footer, season-banner, hero, collection-tiles, featured-products, bundles, why-cold-start, newsletter,
│       │              main-collection, main-product, product-video, product-faq, related-addons, landing-product, link-in-bio,
│       │              main-page, main-faq, main-contact, main-tracking, main-cart, main-search, main-404, main-blog, main-article, main-password
│       ├── snippets/  logo, icon, product-card, bundle-savings, battery-safety, cart-drawer, shipping-summary, meta-tags, product-schema, tracking
│       ├── assets/    theme.css (generated), theme.js
│       ├── config/    settings_schema.json, settings_data.json
│       └── locales/   en.default.json
└── tools/                       build.mjs, images.mjs + product-art.mjs (illustrations), fonts/ (Barlow, OFL)
```

## 4. What's honest by design

- No reviews, ratings, sales counts, timers or stock counts anywhere.
- No compare-at or strikethrough prices. Only real, computed kit savings.
- Unconfirmed specs say **[VERIFY WITH SAMPLE]**. Test notes say **[ADD TEST RESULT]**. Shipping windows say **[X–Y business days]**.
- Battery products show a safety note. Prices show a sales-tax note.
- Tracking loads only after cookie consent. Global Privacy Control is honored.

## 5. Next steps

1. `docs/REPLACE_BEFORE_LAUNCH.md`: swap every placeholder.
2. `docs/SHOPIFY_SETUP.md`: build the real store.
3. `docs/SUPPLIER_IMPORT.md`: connect CJdropshipping or Doba.
4. `docs/LAUNCH_QA.md`: test before you take real money.

The static site is a full working preview. Production checkout runs on Shopify.
