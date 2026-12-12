/* Preview admin: read-only overview of store.json with launch warnings. Not linked from the site; noindex. */
CS.onPage = function (d) {
  var s = d.settings;
  var root = CS.$('#admin');
  var esc = CS.esc;
  var warnings = [];

  if (s.previewMode) warnings.push('previewMode is ON (placeholders highlighted, preview checkout). Set it to false at launch.');
  if (!s.tracking.metaPixelId) warnings.push('Meta Pixel ID is empty.');
  if (!s.tracking.metaCapiEndpoint) warnings.push('Meta Conversions API endpoint is empty.');
  if (!s.tracking.tiktokPixelId) warnings.push('TikTok Pixel ID is empty.');
  if (!s.tracking.ga4MeasurementId) warnings.push('GA4 Measurement ID is empty.');
  if (!s.forms.newsletterEndpoint) warnings.push('Newsletter form is not connected.');
  if (!s.forms.contactEndpoint) warnings.push('Contact form is not connected.');

  var json = JSON.stringify(d.products) + JSON.stringify(s);
  var verify = (json.match(/\[VERIFY WITH SAMPLE[^\]]*\]/g) || []).length;
  var tests = (json.match(/\[ADD TEST RESULT\]/g) || []).length;
  var other = (json.match(/\[[^\]]{2,80}\]/g) || []).length - verify - tests;

  d.products.forEach(function (p) {
    if (p.type === 'bundle' && !(p.savings > 0)) warnings.push(p.name + ': bundle price is not below the sum of its parts.');
    if (!p.video) { /* counted below */ }
  });
  var noVideo = d.products.filter(function (p) { return !p.video; }).length;
  if (noVideo) warnings.push(noVideo + ' products have no video.');

  root.innerHTML =
    '<h1>Store overview</h1>' +
    '<div class="notice notice--warn"><strong>Preview prices.</strong> Every product, price, image and description below is a placeholder for previewing the site. Edit them in <code>data/store.json</code>.</div>' +
    '<h2>Launch warnings</h2><ul>' + warnings.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('') + '</ul>' +
    '<p><span class="tag tag--warn">' + verify + ' × [VERIFY WITH SAMPLE]</span> <span class="tag tag--warn">' + tests + ' × [ADD TEST RESULT]</span> <span class="tag tag--warn">' + other + ' × other [bracketed] placeholders</span></p>' +
    '<h2>Settings</h2><table class="admin-table"><tbody>' +
    [['Season banner', s.seasonBanner.enabled ? 'ON: ' + s.seasonBanner.text : 'OFF'],
     ['Free shipping threshold', CS.money(s.freeShippingThreshold)],
     ['Flat shipping rate', CS.money(s.flatShippingRate)],
     ['Processing / delivery', s.processingTime + ' / ' + s.shippingWindow],
     ['Returns', s.returnWindowDays + ' days. ' + s.returnShippingPaidBy],
     ['Contact', s.contactEmail],
     ['Cart add-ons', s.cartAddons.join(', ')],
     ['Post-purchase offer', s.postPurchaseOffer.primary + ' (fallback: ' + s.postPurchaseOffer.fallback + ')']
    ].map(function (r) { return '<tr><th>' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td></tr>'; }).join('') + '</tbody></table>' +
    '<h2>Products (' + d.products.length + ')</h2><div style="overflow-x:auto"><table class="admin-table"><thead><tr><th>Product</th><th>Collection</th><th>SKU</th><th>Price</th><th>Bundle math</th><th>Variants</th><th>Flags</th><th>Supplier SKU</th></tr></thead><tbody>' +
    d.products.map(function (p) {
      var flags = [];
      if (p.battery) flags.push('battery note');
      if (s.homeFeatured.indexOf(p.slug) > -1) flags.push('featured');
      if (!p.video) flags.push('no video');
      return '<tr><td><a href="' + CS.productUrl(p.slug) + '">' + esc(p.name) + '</a></td><td>' + esc((d.colBySlug[p.collection] || {}).name) + '</td><td>' + esc(p.sku) + '</td>' +
        '<td class="num">' + CS.money(p.price) + '</td>' +
        '<td>' + (p.type === 'bundle' ? 'Parts ' + CS.money(p.separateTotal) + ', saves ' + CS.money(p.savings) : '') + '</td>' +
        '<td>' + (p.options ? esc(p.options.name + ': ' + p.options.values.join(' / ')) : '') + '</td>' +
        '<td>' + flags.map(function (f) { return '<span class="tag">' + esc(f) + '</span>'; }).join('') + '</td>' +
        '<td>' + esc(p.supplier && p.supplier.sku) + '</td></tr>';
    }).join('') + '</tbody></table></div>' +
    '<h2>Test the funnel</h2><ul>' +
    '<li><a href="index.html?debug=1">Turn on the tracking debug panel</a> (accept cookies to see events actually sent)</li>' +
    '<li><a href="landing.html?p=jump-starter-air-compressor">Landing page example</a></li>' +
    '<li><a href="links.html">Link-in-bio page</a></li>' +
    '<li><a href="upsell.html">Post-purchase page</a> (place a preview order first)</li></ul>';
};
