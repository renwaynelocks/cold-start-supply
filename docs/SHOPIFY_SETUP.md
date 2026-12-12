# Shopify version: structure and setup checklist

The theme in `shopify/theme/` is a standalone Online Store 2.0 theme that reuses the preview site's CSS (`theme.css` is generated from `site/assets/css/styles.css`). It passes Shopify Theme Check with no errors (only warnings about the Google Fonts links).

## How the static site maps to Shopify

| Static preview | Shopify |
|---|---|
| `data/store.json` products | Products (import `shopify/products_import.csv`) + metafields |
| `data/store.json` settings | Theme settings (Customize → Theme settings) + Season banner section |
| `index.html` | `templates/index.json`: hero, collection-tiles, featured-products, bundles, why-cold-start, newsletter |
| `collection.html` | `templates/collection.json` → `main-collection` (Shopify filters + sort) |
| `product.html` | `templates/product.json` → `main-product`, `product-video`, `product-faq`, `related-addons` |
| `landing.html` | `templates/product.landing.json` → link as `/products/HANDLE?view=landing` |
| `links.html` | `templates/page.links.json` → create page "Links", template `page.links` |
| Cart drawer | `snippets/cart-drawer.liquid` + `assets/theme.js` (Ajax Cart API) |
| `checkout.html` | Shopify Checkout (no theme code) |
| `upsell.html` | Post-purchase app (see step 9) |
| Policy pages | Settings → Policies (paste text from the `site/*-policy.html` and `terms.html` pages) |
| About / FAQ / Contact / Track order | Pages with templates `page`, `page.faq`, `page.contact`, `page.tracking` |
| `tracking.js` | Official apps **or** `shopify/custom-pixel.js` in Customer events |
| Cookie banner | Shopify's built-in banner (Settings → Customer privacy) |

### Metafields (Settings → Custom data → Products → Add definition)

| Name | Namespace and key | Type |
|---|---|---|
| Benefits | `custom.benefits` | Multi-line text (one benefit per line) |
| Specs | `custom.specs` | Multi-line text (`Label \| Value` per line) |
| How we tested | `custom.how_we_tested` | Multi-line text (one step per line) |
| FAQ | `custom.faq` | Multi-line text (`Question \| Answer` per line) |
| Battery safety | `custom.battery_safety` | True or false |
| Video URL | `custom.video_url` | Single line text (YouTube or .mp4) |
| Bundle components | `custom.bundle_components` | Product (list of products) |
| Related add-ons | `custom.related_addons` | Product (list of products) |

Create the definitions **before** importing the CSV so the metafield columns land. Set the two product-list fields by hand after import (CSV can't link products).

---

## Setup checklist

### 1. Domain
- [ ] Buy the domain (check the brand name isn't trademarked: search USPTO TESS).
- [ ] Shopify → Settings → Domains → Connect existing domain (or buy through Shopify).
- [ ] Set the primary domain to `www.` and confirm SSL shows "Active".
- [ ] Set up email on the domain (e.g. Google Workspace) for `support@`. Add SPF, DKIM and DMARC records.
- [ ] Settings → Notifications → Sender email: use the domain address and authenticate it.

### 2. Store
- [ ] Create the store; pick a plan before launch.
- [ ] Settings → General: store name, legal business name, address, currency USD, timezone, unit system imperial.
- [ ] Settings → Markets: United States only.
- [ ] Online Store → Themes → Add theme → Upload zip: zip the **contents** of `shopify/theme/` and upload.
- [ ] Create the metafield definitions (table above).
- [ ] Products → Import → `shopify/products_import.csv`. Products import as **drafts**.
- [ ] Upload real images and videos to each product (Shopify does not accept SVG product images).
- [ ] Set `bundle_components` and `related_addons` on each product.
- [ ] Collections: create `winter-essentials`, `roadside-ready`, `clean-cab`, `protect-secure`, `bundles` (automated: tag equals the handle), plus `all`.
- [ ] Bundles: use the free **Shopify Bundles** app, or keep them as standalone products mapped to several supplier SKUs (see SUPPLIER_IMPORT.md).
- [ ] Navigation: Main menu (Winter, Roadside, Clean Cab, Protect, Bundles), Footer Shop, Footer Help (FAQ, Track your order, Contact, About), Collection chips menu.
- [ ] Pages: About, FAQ (`page.faq`), Contact (`page.contact`), Track your order (`page.tracking`), Links (`page.links`).
- [ ] Customize: assign menus, set hero image, featured products, bundles collection, season banner on/off, theme settings (shipping text, threshold, contact email, socials, cart add-ons).
- [ ] Install **Search & Discovery** (free) → Filters: Price, Tag (rechargeable, multi-pack, bundle), Product type.
- [ ] Settings → Customer accounts: new customer accounts.

### 3. Payments
- [ ] Settings → Payments → Shopify Payments: business details, bank account, statement descriptor ("COLDSTART").
- [ ] Turn on Shop Pay, Apple Pay, Google Pay. Add PayPal if you want it.
- [ ] Settings → Checkout: require email, turn on address autocomplete, add the marketing opt-in (unchecked by default).

### 4. Tax
- [ ] Settings → Taxes and duties → United States: collect where you're registered. Shopify Tax tracks economic nexus by state.
- [ ] Register for a sales-tax permit in your home state (and others once you pass their thresholds). Ask an accountant.
- [ ] Product tax codes: assign a product category to each product so the right rates apply.
- [ ] Leave "All prices include tax" **off** (US convention; matches the "Sales tax calculated at checkout" note).

### 5. Shipping
- [ ] Settings → Shipping and delivery: US zone. Rates: Free over $50 (placeholder), $5.99 flat under (placeholder). Keep theme settings in sync.
- [ ] Confirm the real processing and delivery windows with your supplier, then replace every `[X–Y business days]`.
- [ ] Ask the supplier about aerosol (de-icer) and lithium-battery restrictions by state and for PO boxes.

### 6. Policies
- [ ] Settings → Policies: paste Refund (from `returns-policy.html`), Privacy, Terms of Service, Shipping, Contact info. Replace the bracketed items.
- [ ] Have a lawyer review Privacy and Terms, especially for California (CCPA/CPRA) and other state privacy laws.
- [ ] Footer shows them automatically (`shop.policies`).

### 7. Pixels and tracking (pick ONE path)
- [ ] **Path A (recommended):** install the **Facebook & Instagram** app (turn on Conversions API, data sharing "Maximum"), the **TikTok** app, and **Google & YouTube** (GA4). All four events fire automatically, checkout included.
- [ ] **Path B:** Settings → Customer events → Add custom pixel → paste `shopify/custom-pixel.js`, fill in the IDs, set permissions to Marketing + Analytics. Optionally deploy `server/meta-capi-worker.js` for CAPI.
- [ ] Never both: it double-counts.
- [ ] Settings → Customer privacy → turn on the cookie banner for the US with a "Do not sell or share" option.
- [ ] Verify the domain in Meta Business Manager (code goes in Theme settings → Tracking).
- [ ] Connect the Meta, TikTok and Google catalogs (the apps sync products).

### 8. Supplier connection
- [ ] Follow `docs/SUPPLIER_IMPORT.md` (CJdropshipping or Doba).
- [ ] Map every Shopify variant to a supplier SKU. Turn on auto-fulfillment only after a test order succeeds.
- [ ] Turn on automatic tracking-number sync so customers get shipping emails.

### 9. Post-purchase upsell
- [ ] Install a post-purchase app (e.g. AfterSell, ReConvert or Zipify OCU). Offer: Cleaning Gel Kit; fallback: Winter Survival Kit if the gel kit is already in the order.
- [ ] Rules: one offer, no countdown timer, no fake scarcity.
- [ ] Post-purchase upsells need Shopify Payments or another supported gateway.

### 10. Order tracking page
- [ ] Install a tracking app (e.g. a free tier of Parcel Panel, AfterShip or Track123) and add its block to the "Track your order" page. Until then the page tells customers to use their shipping email.

### 11. Test orders
- [ ] Settings → Payments → enable test mode (or use a Bogus Gateway on a dev store). Place an order with test card `4242 4242 4242 4242`.
- [ ] Place one **real** order with your own card for a cheap item, let the supplier fulfill it, and check: confirmation email, supplier order, tracking sync, shipping email, delivery time. Then refund it.
- [ ] Test the post-purchase offer and a refund and a return.
- [ ] Check every pixel in Meta Events Manager → Test events, TikTok Pixel Helper and GA4 DebugView.
- [ ] Run `docs/LAUNCH_QA.md` in full. Then remove the store password.
