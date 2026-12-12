/* =========================================================
   Cold Start Supply — Shopify Custom Pixel (fallback tracking path)
   ---------------------------------------------------------
   Where: Shopify admin → Settings → Customer events → Add custom pixel → paste this file.
   Customer privacy: set "Permission" to "Required: Marketing" and "Analytics",
   and "Data sale" to "Data collected qualifies as data sale" so Shopify's cookie banner gates it.

   Use this ONLY if you are NOT using the official Meta / TikTok / Google apps.
   Running both double-counts every event.

   Fires (all four on storefront AND checkout):
     product_viewed         → Meta ViewContent    / TikTok ViewContent       / GA4 view_item
     product_added_to_cart  → Meta AddToCart      / TikTok AddToCart         / GA4 add_to_cart
     checkout_started       → Meta InitiateCheckout / TikTok InitiateCheckout / GA4 begin_checkout
     checkout_completed     → Meta Purchase       / TikTok CompletePayment   / GA4 purchase
   Shopify's event.id is reused as the dedupe ID for the Meta Conversions API copy.
   ========================================================= */

const META_PIXEL_ID = '';        // PLACEHOLDER: e.g. '1234567890'
const TIKTOK_PIXEL_ID = '';      // PLACEHOLDER: e.g. 'C0ABCDEF12345'
const GA4_ID = '';               // PLACEHOLDER: e.g. 'G-XXXXXXXXXX'
const META_CAPI_ENDPOINT = '';   // PLACEHOLDER: your deployed server/meta-capi-worker.js URL (optional)

/* ---------- PLACEHOLDER SCRIPT SLOT: Meta Pixel ---------- */
if (META_PIXEL_ID) {
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
  n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
  n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
  t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
  document,'script','https://connect.facebook.net/en_US/fbevents.js');
  fbq('init', META_PIXEL_ID);
}

/* ---------- PLACEHOLDER SCRIPT SLOT: TikTok Pixel ---------- */
if (TIKTOK_PIXEL_ID) {
  !function (w, d, t) {
    w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie","holdConsent","revokeConsent","grantConsent"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},ttq.load=function(e,n){var r="https://analytics.tiktok.com/i18n/pixel/events.js";ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=r,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};var o=document.createElement("script");o.type="text/javascript",o.async=!0,o.src=r+"?sdkid="+e+"&lib="+t;var a=document.getElementsByTagName("script")[0];a.parentNode.insertBefore(o,a)};
    ttq.load(TIKTOK_PIXEL_ID);
  }(window, document, 'ttq');
}

/* ---------- PLACEHOLDER SCRIPT SLOT: Google Analytics 4 ---------- */
if (GA4_ID) {
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA4_ID;
  document.head.appendChild(s);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  gtag('js', new Date());
  gtag('config', GA4_ID, { send_page_view: false });
}

/* ---------- shared sender ---------- */
const MAP = {
  view_content:      { meta: 'ViewContent',      tiktok: 'ViewContent',      ga4: 'view_item' },
  add_to_cart:       { meta: 'AddToCart',        tiktok: 'AddToCart',        ga4: 'add_to_cart' },
  initiate_checkout: { meta: 'InitiateCheckout', tiktok: 'InitiateCheckout', ga4: 'begin_checkout' },
  purchase:          { meta: 'Purchase',         tiktok: 'CompletePayment',  ga4: 'purchase' }
};

function send(name, eventId, p, context) {
  const m = MAP[name];
  const ids = p.items.map((i) => i.id);
  if (window.fbq) {
    fbq('track', m.meta, {
      content_ids: ids, content_type: 'product',
      contents: p.items.map((i) => ({ id: i.id, quantity: i.quantity })),
      value: p.value, currency: p.currency
    }, { eventID: eventId });
  }
  if (window.ttq) {
    ttq.track(m.tiktok, {
      contents: p.items.map((i) => ({ content_id: i.id, content_type: 'product', content_name: i.name, quantity: i.quantity, price: i.price })),
      value: p.value, currency: p.currency
    }, { event_id: eventId });
  }
  if (window.gtag) {
    const ga = { currency: p.currency, value: p.value, items: p.items.map((i) => ({ item_id: i.id, item_name: i.name, price: i.price, quantity: i.quantity })) };
    if (p.orderId) ga.transaction_id = p.orderId;
    gtag('event', m.ga4, ga);
  }
  if (META_CAPI_ENDPOINT) {
    fetch(META_CAPI_ENDPOINT, {
      method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        event_name: m.meta, event_id: eventId, event_time: Math.floor(Date.now() / 1000),
        event_source_url: context && context.document && context.document.location && context.document.location.href,
        action_source: 'website',
        email: p.email, // hashed server-side, never stored in plain text
        custom_data: { currency: p.currency, value: p.value, content_type: 'product', content_ids: ids, order_id: p.orderId }
      })
    }).catch(() => {});
  }
}

const variantItem = (v, qty) => ({
  id: v.sku || String(v.id),          // match the IDs in your Meta/TikTok catalog
  name: v.product && v.product.title,
  price: v.price && v.price.amount,
  quantity: qty || 1
});

analytics.subscribe('page_viewed', () => {
  if (window.fbq) fbq('track', 'PageView');
  if (window.ttq) ttq.page();
  if (window.gtag) gtag('event', 'page_view');
});

analytics.subscribe('product_viewed', (event) => {
  const v = event.data.productVariant;
  send('view_content', event.id, { value: v.price.amount, currency: v.price.currencyCode, items: [variantItem(v, 1)] }, event.context);
});

analytics.subscribe('product_added_to_cart', (event) => {
  const line = event.data.cartLine;
  send('add_to_cart', event.id, {
    value: line.cost.totalAmount.amount, currency: line.cost.totalAmount.currencyCode,
    items: [variantItem(line.merchandise, line.quantity)]
  }, event.context);
});

function checkoutPayload(c) {
  return {
    value: (c.subtotalPrice || c.totalPrice).amount,   // product revenue
    currency: c.currencyCode,
    email: c.email,
    orderId: c.order && c.order.id,
    items: c.lineItems.map((li) => variantItem(li.variant, li.quantity))
  };
}
analytics.subscribe('checkout_started', (event) => send('initiate_checkout', event.id, checkoutPayload(event.data.checkout), event.context));
analytics.subscribe('checkout_completed', (event) => send('purchase', event.id, checkoutPayload(event.data.checkout), event.context));
