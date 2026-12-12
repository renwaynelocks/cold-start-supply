/* Preview checkout. On Shopify this page is replaced by Shopify Checkout.
   No payment details are collected here. */
CS.onPage = function (d) {
  var s = d.settings;
  var root = CS.$('#checkout');
  var lines = CS.cart.lines();
  CS.seo({ title: 'Checkout | Cold Start Supply', noindex: true });

  if (!lines.length) {
    root.innerHTML = '<div class="empty"><h1>Nothing to check out.</h1><p>Your cart is empty.</p><a class="btn btn-primary" href="collection.html?c=all">Shop all</a></div>';
    return;
  }

  var sub = CS.cart.subtotal();
  var ship = CS.cart.shipping(sub);
  var total = CS.fromCents(CS.cents(sub) + CS.cents(ship));

  root.innerHTML =
    '<div class="checkout">' +
    '<div><h1>Checkout</h1>' +
    '<div class="notice notice--warn"><strong>Preview checkout.</strong> No payment is taken and nothing ships. ' +
    'After launch, this step is Shopify Checkout (cards, Shop Pay, Apple Pay, Google Pay, PayPal; whatever you turn on).</div>' +
    CS.shipBar(sub) +
    '<p>Clicking the button fires the <code>purchase</code> tracking event and takes you to the post-purchase offer page, so you can test the full flow.</p>' +
    '<button class="btn btn-primary btn-block" type="button" id="place">Place preview order · ' + CS.money(total) + '</button>' +
    '<p class="form-note" style="margin-top:12px">' + CS.icons.lock.replace('<svg', '<svg style="width:16px;height:16px;display:inline;vertical-align:-3px"') + ' Real checkout runs on Shopify\'s secure, PCI-compliant payment pages.</p>' +
    '</div>' +
    '<aside class="summary" aria-label="Order summary"><h2 style="font-size:1.5rem">Order summary</h2>' +
    lines.map(function (l) {
      return '<div class="line"><img src="' + CS.esc(CS.mainImage(l.product).src) + '" alt="" width="56" height="56" loading="lazy"><div><div class="line__name">' + CS.esc(l.product.name) + '</div>' +
        (l.variant ? '<div class="line__variant">' + CS.esc(l.variant) + '</div>' : '') + '<div class="line__variant">Qty ' + l.qty + '</div></div><div class="line__price">' + CS.money(l.total) + '</div></div>';
    }).join('') +
    '<div class="summary-row" style="margin-top:12px"><span>Subtotal</span><span>' + CS.money(sub) + '</span></div>' +
    '<div class="summary-row"><span>Shipping (US, ' + CS.esc(s.shippingWindow) + ')</span><span>' + (ship === 0 ? 'Free' : CS.money(ship)) + '</span></div>' +
    '<div class="summary-row"><span>Sales tax</span><span>Calculated from your address</span></div>' +
    '<div class="summary-row summary-row--total"><span>Total before tax</span><span>' + CS.money(total) + '</span></div>' +
    '</aside></div>';

  // initiate_checkout: once per page view
  window.CSTrack.event('initiate_checkout', CS.cart.trackPayload());

  CS.$('#place').onclick = function () {
    var orderId = 'PREVIEW-' + Date.now().toString(36).toUpperCase();
    var payload = CS.cart.trackPayload();
    payload.value = sub;              // product revenue (excludes shipping/tax)
    payload.orderId = orderId;
    window.CSTrack.event('purchase', payload);
    sessionStorage.setItem('css_last_order', JSON.stringify({
      id: orderId,
      lines: lines.map(function (l) { return { slug: l.slug, variant: l.variant, qty: l.qty, total: l.total }; }),
      subtotal: sub, shipping: ship, extras: []
    }));
    CS.cart.clear();
    location.href = 'upsell.html';
  };
};
