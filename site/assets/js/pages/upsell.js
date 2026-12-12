/* Post-purchase upsell (preview). One offer, no timers, no fake scarcity.
   On Shopify use a post-purchase app (see docs/SHOPIFY_SETUP.md). */
CS.onPage = function (d) {
  var s = d.settings;
  var root = CS.$('#upsell');
  var order = null;
  try { order = JSON.parse(sessionStorage.getItem('css_last_order')); } catch (e) {}
  CS.seo({ title: 'Order received | Cold Start Supply', noindex: true });

  if (!order) {
    root.innerHTML = '<div class="empty"><h1>No recent order.</h1><p>Place a preview order from the cart to see this page.</p><a class="btn btn-primary" href="index.html">Back to the shop</a></div>';
    return;
  }

  // What does the customer already own (directly or inside a kit)?
  var owned = {};
  order.lines.concat(order.extras || []).forEach(function (l) {
    owned[l.slug] = true;
    var p = CS.product(l.slug);
    (p && p.components || []).forEach(function (c) { owned[c] = true; });
  });
  var rule = s.postPurchaseOffer;
  var offerSlug = !owned[rule.primary] ? rule.primary : (!owned[rule.fallback] ? rule.fallback : null);
  var offer = offerSlug && CS.product(offerSlug);

  var summary = '<h1>Order received.</h1>' +
    '<p>Order <strong>' + CS.esc(order.id) + '</strong> (preview). A confirmation email would go to the customer now. It ships in ' + CS.esc(s.processingTime) + '.</p>';

  if (!offer) {
    root.innerHTML = summary + '<p><a class="btn btn-secondary" href="index.html">Back to the shop</a></p>';
    return;
  }

  var img = CS.mainImage(offer);
  var savings = offer.type === 'bundle' && offer.savings > 0 ? '<p><span class="save-pill">Kit price saves ' + CS.money(offer.savings) + ' vs. buying separately</span></p>' : '';
  var variantPick = offer.options ? '<div class="field"><label for="offer-variant">' + CS.esc(offer.options.name) + '</label><select id="offer-variant">' +
    offer.options.values.map(function (v) { return '<option>' + CS.esc(v) + '</option>'; }).join('') + '</select></div>' : '';

  root.innerHTML = summary +
    '<section class="offer" aria-labelledby="offer-h">' +
    '<img src="' + CS.esc(img.src) + '" alt="' + CS.esc(img.alt) + '" width="240" height="240" loading="lazy">' +
    '<div><span class="eyebrow">One more thing</span><h2 id="offer-h">Add the ' + CS.esc(offer.name) + '?</h2>' +
    '<p>' + CS.esc(offer.short) + '</p>' +
    '<ul class="benefits">' + offer.benefits.map(function (b) { return '<li>' + CS.icons.check + '<span>' + CS.esc(b) + '</span></li>'; }).join('') + '</ul>' +
    savings + variantPick +
    '<p><strong>' + CS.money(offer.price) + '</strong>, ships with your order. One click, same payment method.</p>' +
    '<div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-primary" type="button" id="accept">Add to my order · ' + CS.money(offer.price) + '</button>' +
    '<button class="btn btn-secondary" type="button" id="decline">No thanks</button></div>' +
    '</div></section>';

  CS.$('#accept').onclick = function () {
    var v = CS.$('#offer-variant') ? CS.$('#offer-variant').value : '';
    window.CSTrack.event('purchase', {
      value: offer.price, currency: 'USD', orderId: order.id + '-UP',
      items: [CS.trackItem(offer, v, 1)]
    });
    order.extras = (order.extras || []).concat([{ slug: offer.slug, variant: v, qty: 1, total: offer.price }]);
    sessionStorage.setItem('css_last_order', JSON.stringify(order));
    CS.$('.offer').outerHTML = '<div class="notice notice--ok"><strong>Added.</strong> ' + CS.esc(offer.name) + ' ships with your order.</div><p><a class="btn btn-secondary" href="index.html">Back to the shop</a></p>';
  };
  CS.$('#decline').onclick = function () {
    CS.$('.offer').outerHTML = '<p>No problem. Your order is set.</p><p><a class="btn btn-secondary" href="index.html">Back to the shop</a></p>';
  };
};
