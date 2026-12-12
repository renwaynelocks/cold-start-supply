/* Single-product landing page for social traffic: landing.html?p=<slug>
   Video on top, 3 benefits, one call to action. Canonical points at the product page. */
CS.onPage = function (d) {
  var s = d.settings;
  var p = CS.product(CS.qs('p') || 'electric-ice-scraper');
  var root = CS.$('#lp');
  if (!p) { root.innerHTML = '<div class="empty"><h1>Not found.</h1><a class="btn btn-primary" href="index.html">Go to the shop</a></div>'; return; }

  CS.seo({ title: p.name + ' | Cold Start Supply', description: p.short, path: CS.productUrl(p.slug), image: CS.mainImage(p).src, type: 'product' });

  var variants = p.options ? '<fieldset class="variant-group" style="text-align:center"><legend style="margin:0 auto 8px">' + CS.esc(p.options.name) + '</legend><div class="pills" style="justify-content:center">' +
    p.options.values.map(function (v, i) { return '<label class="pill"><input type="radio" name="variant" value="' + CS.esc(v) + '"' + (i === 0 ? ' checked' : '') + '><span>' + CS.esc(v) + '</span></label>'; }).join('') +
    '</div></fieldset>' : '';

  root.innerHTML =
    '<div style="margin-top:16px">' + CS.videoSlot(p.video, { vertical: true, autoplay: true }) + '</div>' +
    '<h1>' + CS.esc(p.name) + '</h1>' +
    '<p class="lp__price">' + CS.money(p.price) + (p.type === 'bundle' && p.savings > 0 ? ' <span class="save-pill">Save ' + CS.money(p.savings) + ' vs. separately</span>' : '') + '</p>' +
    '<ul class="benefits">' + p.benefits.slice(0, 3).map(function (b) { return '<li>' + CS.icons.check + '<span>' + CS.esc(b) + '</span></li>'; }).join('') + '</ul>' +
    variants +
    (p.battery ? CS.safetyNote() : '') +
    '<p class="lp__fine">Free US shipping over ' + CS.money(s.freeShippingThreshold) + '. Ships in ' + CS.esc(s.processingTime) + '. ' + s.returnWindowDays + '-day returns. Sales tax calculated at checkout.<br><a href="' + CS.productUrl(p.slug) + '">Full specs and FAQ</a></p>' +
    '<div class="lp-cta"><button class="btn btn-primary" type="button" id="lp-buy">Get yours · ' + CS.money(p.price) + '</button></div>';

  CS.$('#lp-buy').onclick = function () {
    var r = CS.$('input[name="variant"]:checked');
    CS.cart.add(p.slug, r ? r.value : '', 1, { silent: true });
    location.href = 'checkout.html';
  };

  window.CSTrack.event('view_content', { value: p.price, currency: 'USD', items: [CS.trackItem(p, '', 1)] });
  CS.jsonld(CS.productSchema(p));
};
