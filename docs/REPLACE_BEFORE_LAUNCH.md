# Replace before launch

Every placeholder in the project. Brackets `[ ]` mark them in text; they show **highlighted in yellow** on the preview while `previewMode` is `true`. `site/admin.html` counts what's left.

Quick check from the `cold-start-supply` folder:

```bash
grep -rno '\[[^]]*\]' site/*.html site/data/store.json shopify/theme | grep -v 'aria-\|\[\]' | less
```

## A. Business and brand

| Placeholder | Where | Replace with |
|---|---|---|
| `[Legal business name, e.g. Cold Start Supply LLC]` | store.json `legalName`; Shopify theme setting `legal_name` | Your registered entity |
| `[Business mailing address]` | store.json `businessAddress`; Shopify Settings → General | Real address (a mailbox service works; needed for CAN-SPAM in emails) |
| `support@coldstartsupply.com` | store.json `contactEmail`; theme setting | An inbox on a domain you own |
| `https://renwaynelocks.github.io/cold-start-supply/site` (temporary public preview on GitHub Pages) | store.json `siteUrl`, plus the canonical and og: tags at the top of every `site/*.html` (search and replace); then rerun `node tools/build.mjs` (sitemap, robots) | Your real domain |
| `[Mon–Fri, 9am–5pm ET]`, `[1 business day]` | store.json `supportHours`, `responseTime` | Hours and reply time you can keep |
| Social links `[yourhandle]` / `[yourpage]` | store.json `social`; theme settings → Social | Real profile URLs (delete any you won't use) |
| Social icons | `core.js` `SOCIAL`, `snippets/icon.liquid` | Simplified glyphs; swap in official brand marks if you prefer |
| Logo | Inline SVG in `core.js` `CS.logo` and `snippets/logo.liquid` | Keep, or replace with a designer-finished version |
| Favicon / OG image | `site/assets/img/favicon.svg`, `og-default.png`; Shopify theme setting `favicon` | Final versions (OG: 1200×630 JPG/PNG) |

## B. Products (`site/data/store.json`)

| Placeholder | Count | Action |
|---|---|---|
| **All 22 prices** | 22 | Re-price after supplier cost + shipping + fees + ad cost. Bundle prices must stay **below** the sum of their parts (admin page warns if not). |
| Product names and descriptions (`short`) | 22 | Edit to match the actual item you're shipping |
| Benefit bullets | 66 | Remove any your sample doesn't support |
| `[VERIFY WITH SAMPLE]` specs, benefits and FAQ answers | 155 | Measure or confirm each one on your sample. Delete a row rather than guess. |
| `[ADD TEST RESULT]`, `[__]`, `[__°F]`, `[__ in]`, `[__ mph]`, `[__ ft]`, `[vehicle model]`, `[vehicle and engine size]` in "How we tested it" | 48+ | Do the test, write what happened. Remove any test you didn't do. "Gear we test before we sell" must stay true. |
| Illustrated product images (`assets/img/products/*.jpg`, 2 per product) and collection tiles (`assets/img/collections/*.jpg`) | 49 | Drawn by `tools/images.mjs` so ad tools have something to scan. They are not photos of the real items: replace with real photos on white or ice-blue backgrounds, WebP/JPG, ≥1200px, and update `alt` text in `store.json` |
| Hero (`assets/img/hero-cold-morning.svg`) | 1 | Cold morning-light photo, ≥2000×1125, WebP, under ~250 KB |
| `video` fields (empty) | 22 | 15–30s vertical clips (MP4 or YouTube). Landing pages need them most. |
| Variants (`options`) | 6 products | Match what the supplier actually stocks |
| `supplier.name` `[CJdropshipping or Doba]`, `supplier.sku` `[SUPPLIER SKU]`, `supplier.cost` | 22 | From your supplier app |
| `sku` (CSS-WE-01…) | 22 | Keep or change. Use the same IDs in your ad catalogs. |
| Battery safety text `[VERIFY WITH SAMPLE: operating and charging temperature range]` | 1 | Real range from the manual |

## C. Shipping, returns, tax

| Placeholder | Where |
|---|---|
| `[X–Y business days]` processing time (delivery window is now "3–7 business days for US-stocked items, 7–15 for imported items": confirm it with your supplier) | store.json `processingTime` (and `shippingWindow` if delivery changes); theme settings; Why Cold Start block in `index.json`; product FAQ blocks; policy pages |
| `[warehouse location]` | store.json `shipsFrom` |
| `$50` free-shipping threshold, `$5.99` flat rate | store.json; theme settings; Shopify shipping rates (must all match) |
| `[all 50 states / contiguous 48 states only]`, PO box / APO note | shipping-policy.html |
| Aerosol and battery restrictions `[Confirm …]` | shipping-policy.html, returns-policy.html |
| `[5]` business days (stalled tracking), `[7]` days (damage claims), `[X]` refund days | shipping-policy.html, returns-policy.html, faq.html |
| Kit partial-return rule `[Confirm this rule]` | returns-policy.html |
| Return shipping: "Customer pays, unless damaged/defective/wrong" | store.json `returnShippingPaidBy`; theme setting; returns policy (change all together if you decide differently) |
| Payment methods `[Major credit and debit cards …]` | faq.html |

## D. Legal

| Placeholder | Where |
|---|---|
| `[Month DD, YYYY]` "Last updated" | all four policy pages |
| `[Shopify]`, email provider `[name]`, `[confirm: e.g. CJdropshipping]`, retention `[X] years` | privacy-policy.html |
| `[State]`, dispute resolution, warranty paragraph | terms.html |
| Whole Privacy Policy and Terms | Lawyer review (state privacy laws, arbitration, warranty) |

## E. Tracking and forms

| Placeholder | Where |
|---|---|
| `metaPixelId`, `tiktokPixelId`, `ga4MeasurementId` (empty) | store.json `settings.tracking` (static) or `shopify/custom-pixel.js` / official apps (Shopify) |
| `metaCapiEndpoint` (empty) | Deploy `server/meta-capi-worker.js`, paste URL |
| `debug: true` | Set `false` at launch |
| `newsletterEndpoint`, `contactEndpoint` (empty) | Static only: e.g. Klaviyo / Formspree endpoints. Shopify uses native forms. |
| Domain verification codes | Theme settings → Tracking |

## F. Switches to flip at launch

- [ ] `settings.previewMode` → `false` (stops highlighting; static checkout still a preview, so launch on Shopify)
- [ ] `settings.tracking.debug` → `false`
- [ ] `seasonBanner.enabled`: on or off as wanted (also a Shopify section setting)
- [ ] Shopify products: draft → active
- [ ] Shopify store password: off
