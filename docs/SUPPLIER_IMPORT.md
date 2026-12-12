# Importing products from CJdropshipping or Doba

Short version: import the supplier's listing, then overwrite it with **our** copy, prices and photos from `store.json`. Never publish supplier descriptions or specs as they come; they often include claims we haven't verified.

## Before either supplier

1. **Order samples first.** One of each product to your own address. This is where the `[VERIFY WITH SAMPLE]` and `[ADD TEST RESULT]` placeholders get filled in, and where you measure real delivery time.
2. **Pick one supplier per product**, ideally with **US warehouse** stock: shorter, more predictable delivery, which makes the `[X–Y business days]` windows easier to keep.
3. **Check margins.** In `store.json`, put the supplier cost in `supplier.cost`. Rough target: (price − product cost − shipping cost − ~3% payment fees − ad cost per order) > 0. Re-price the placeholders if needed; bundle savings recalculate automatically.
4. **Ask about restrictions:** lithium batteries (jump starter, inflator, flares, work light, scraper, vacuum) and aerosols (de-icer) ship ground only and may not ship to AK, HI, PO boxes or APO addresses.
5. **Ask for documents:** battery safety data sheets / UN38.3 test summaries, de-icer SDS, and any certification you plan to mention. Don't mention a certification you don't have paperwork for.

## CJdropshipping

1. Shopify App Store → install **CJdropshipping** → connect your CJ account.
2. In CJ: find each product (filter **Warehouse: US**). Click **List** → choose your Shopify store.
3. In CJ's listing editor, before pushing:
   - Title, description, images: replace with ours (or push and edit in Shopify).
   - Price: set to the `store.json` price. **Leave "compare at price" empty.**
   - Variants: delete variants we don't sell; rename option values to match `store.json` (e.g. `Standard (most sedans)`).
4. Push as **draft** (unpublished).
5. **If you already imported our CSV:** use CJ → **Products → Connection** to connect each existing Shopify product/variant to a CJ variant instead of creating duplicates.
6. Bundles: connect the kit variant to **multiple CJ SKUs** (CJ supports one Shopify variant → several CJ variants). Otherwise use Shopify Bundles so each component maps on its own.
7. Settings → **Automatic order sync**: on. **Auto-pay**: off until the first test order works. **Tracking sync to Shopify**: on.
8. Shipping method per product: pick a US-warehouse method; note its time range for the shipping policy.

## Doba

1. Shopify App Store → install **Doba** → connect your Doba account.
2. Search the catalog, filter **Ships from: US**, check supplier rating and processing time.
3. Add to **Import List** → edit title, description, images and price there (no compare-at price) → **Push to Store** as draft.
4. Already imported our CSV? Use Doba's **link / map existing product** option so you don't get duplicates.
5. Orders: Doba pulls orders into **Orders** in its dashboard. Turn on auto-payment only after a successful test order. Make sure tracking syncs back to Shopify.
6. Bundles: Doba fulfills per SKU. Use Shopify Bundles so each component is its own Doba SKU.

## After either import

- [ ] Each product: our title, our description (`short`), benefits / specs / tested / FAQ metafields, real photos with alt text, real video if you have one.
- [ ] Price matches `store.json`. Compare-at price empty.
- [ ] Weight filled in (affects shipping rates).
- [ ] Tags: collection handle (`winter-essentials` …), plus `rechargeable` / `multi-pack` / `bundle`.
- [ ] `custom.battery_safety` = true on battery products.
- [ ] Each variant connected to a supplier SKU (check the supplier app shows no "unmapped" items).
- [ ] Copy the supplier SKUs back into `store.json → supplier.sku` so there's one record of truth.
- [ ] Place a test order (see SHOPIFY_SETUP.md, step 11).
