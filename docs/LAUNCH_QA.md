# Launch QA checklist

Run on the live Shopify store (password on) before launch, and again after any theme change. Test on a real iPhone (Safari) and a real Android phone (Chrome), plus desktop Chrome and Safari.

## 1. Mobile
- [ ] Home loads with no horizontal scroll at 360px width.
- [ ] Menu opens, closes, and Esc / tapping outside closes it.
- [ ] Season banner shows (if on), closes, stays closed for the session.
- [ ] Tap targets are at least 44px; no buttons touching.
- [ ] Product gallery swipes; thumbnails switch images.
- [ ] **Sticky add-to-cart** appears after scrolling past the main button and adds the selected variant.
- [ ] Variant pills update price, SKU and URL; sold-out variants disable the button.
- [ ] Cart drawer: opens on add, qty +/- works, remove works, free-shipping bar moves, message flips at the threshold.
- [ ] Cart add-ons: show max 2, hide items already in the cart (and items inside a kit in the cart), add without closing the drawer.
- [ ] Landing page (`/products/HANDLE?view=landing`): video autoplays muted, one CTA, CTA goes straight to checkout.
- [ ] Link-in-bio page loads fast on cellular and every link works.
- [ ] Battery safety note shows on: jump starter, tire inflator, work light, road flares (plus scraper, vacuum and the kits that contain them).
- [ ] Forms (newsletter, contact) usable with the on-screen keyboard; email field brings up the email keyboard.

## 2. Checkout
- [ ] Test-mode order completes (card `4242 4242 4242 4242`).
- [ ] Shop Pay, Apple Pay (Safari) and Google Pay (Chrome) buttons appear.
- [ ] Shipping: free at/above threshold, flat rate below. Matches the cart bar and the policy.
- [ ] Sales tax calculates for a taxable state address; $0 where you don't collect.
- [ ] Marketing opt-in checkbox is **unchecked** by default.
- [ ] Order confirmation email arrives, from your domain, not spam. Shows correct items, prices, tax.
- [ ] Post-purchase offer shows once, one-click accept adds to the order and charges correctly; decline goes to thank-you. No timer.
- [ ] Order reaches the supplier app with the right SKUs (kits split correctly).
- [ ] One real order (your own card) ships, tracking syncs, shipping email sends. Measure real delivery days.
- [ ] Refund and cancel flows work.
- [ ] Discount code field works (if used) and never shows a fake "was" price.

## 3. Tracking events
Use Meta Events Manager → **Test events**, **TikTok Pixel Helper**, **GA4 DebugView**, and Shopify → Customer events → your pixel → **Test**.

| Action | Meta | TikTok | GA4 |
|---|---|---|---|
| Open a product page | ViewContent | ViewContent | view_item |
| Add to cart (product page, quick add, cart add-on, sticky bar) | AddToCart | AddToCart | add_to_cart |
| Click Checkout | InitiateCheckout | InitiateCheckout | begin_checkout |
| Complete order | Purchase | CompletePayment | purchase |
| Accept post-purchase offer | Purchase (upsell app) | per app | purchase |

- [ ] Each event fires **once** (not twice: check you didn't install both apps and the custom pixel).
- [ ] Purchase value = product subtotal, currency USD, correct content IDs.
- [ ] Meta shows browser + server events **deduplicated** (same event ID).
- [ ] With the cookie banner **declined** (or Global Privacy Control on), no marketing pixels load.
- [ ] Meta domain verified; Aggregated Event Measurement events prioritized (Purchase first).
- [ ] Catalog product IDs match the content IDs the pixel sends.

## 4. Policy and legal links
- [ ] Footer links work: Shipping, Refund/Returns, Privacy, Terms, Contact, FAQ, Track order, About.
- [ ] Checkout footer shows the policies (Shopify adds them once they're filled in).
- [ ] Returns policy says 30 days and who pays return shipping.
- [ ] Privacy policy lists Meta, TikTok, Google and your suppliers; the "Your privacy choices" / do-not-sell link works.
- [ ] Contact email is shown in the footer and works (send a test email).
- [ ] Every product page shows "Sales tax calculated at checkout"; cart shows the tax note.
- [ ] No `[` placeholder brackets anywhere: search the storefront and theme (see REPLACE_BEFORE_LAUNCH.md).
- [ ] No reviews, ratings, timers, stock counts or compare-at prices anywhere.
- [ ] Social links open the right profiles.

## 5. Page speed and SEO
- [ ] PageSpeed Insights (mobile) on home, a collection, a product: aim for LCP under 2.5s, CLS under 0.1, INP under 200ms.
- [ ] Hero image under ~250 KB (WebP), product images served by Shopify CDN with `srcset` (already in the theme).
- [ ] Images below the fold lazy-load; hero and first product image don't.
- [ ] No more than a few apps injecting scripts; remove unused apps (they slow every page).
- [ ] Optional: self-host the two fonts (upload to theme assets) to remove the Google Fonts request.
- [ ] Every page has a unique title and meta description (Shopify: edit in each product/collection/page "Search engine listing").
- [ ] Rich Results Test on a product URL: Product schema valid, no rating/review fields.
- [ ] Every image has alt text.
- [ ] Submit `https://YOURDOMAIN/sitemap.xml` in Google Search Console.
- [ ] `robots.txt` not blocking the store (Shopify default is fine).
- [ ] 404 page works (try `/products/nope`).
- [ ] Social share preview (paste a product URL into a Facebook/X post draft) shows the right image and title.
