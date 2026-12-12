/* Product page: product.html?p=<slug> */
CS.onPage = function (d) {
  var s = d.settings;
  var p = CS.product(CS.qs('p'));
  var root = CS.$('#product');

  if (!p) {
    CS.seo({ title: 'Product not found | Cold Start Supply', noindex: true });
    root.innerHTML = '<div class="container empty"><h1>Not on the shelf.</h1><p>We couldn\'t find that product.</p><p><a class="btn btn-secondary" href="collection.html?c=all">Shop all</a></p></div>';
    return;
  }

  var col = d.colBySlug[p.collection];
  var I = CS.icons;
  var esc = CS.esc;

  CS.seo({
    title: p.name + ' | Cold Start Supply',
    description: p.short,
    path: CS.productUrl(p.slug),
    image: CS.mainImage(p).src,
    type: 'product'
  });

  /* ---- gallery ---- */
  var gallery =
    '<div class="product__gallery"><div class="gallery__track" id="g-track" tabindex="0" aria-label="Product images">' +
    p.images.map(function (img, i) {
      return '<div class="gallery__slide"><img src="' + esc(img.src) + '" alt="' + esc(img.alt) + '" width="900" height="900"' + (i === 0 ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async"></div>';
    }).join('') + '</div>' +
    (p.images.length > 1 ? '<div class="gallery__thumbs">' + p.images.map(function (img, i) {
      return '<button class="gallery__thumb" type="button" data-slide="' + i + '" aria-label="Show image ' + (i + 1) + '"' + (i === 0 ? ' aria-current="true"' : '') + '><img src="' + esc(img.src) + '" alt="" width="72" height="72" loading="lazy"></button>';
    }).join('') + '</div>' : '') + '</div>';

  /* ---- kit contents (real savings only) ---- */
  var kit = '';
  if (p.type === 'bundle') {
    kit = '<div class="kit-contents"><h2>What\'s in the kit</h2><ul>' +
      p.components.map(function (slug) {
        var c = CS.product(slug);
        return c ? '<li><a href="' + CS.productUrl(slug) + '">' + esc(c.name) + '</a><span>' + CS.money(c.price) + '</span></li>' : '';
      }).join('') + '</ul>' +
      '<div class="kit-total"><span>Bought separately</span><span>' + CS.money(p.separateTotal) + '</span></div>' +
      '<div class="kit-total"><span>Kit price</span><strong>' + CS.money(p.price) + '</strong></div>' +
      (CS.saveText(p) ? '<div class="kit-total kit-save"><span>' + CS.saveText(p) + '</span></div>' : '') +
      '</div>';
  }

  /* ---- variants ---- */
  var variants = '';
  if (p.options) {
    variants = '<fieldset class="variant-group"><legend>' + esc(p.options.name) + ': <span id="v-label">' + esc(p.options.values[0]) + '</span></legend><div class="pills">' +
      p.options.values.map(function (v, i) {
        return '<label class="pill"><input type="radio" name="variant" value="' + esc(v) + '"' + (i === 0 ? ' checked' : '') + '><span>' + esc(v) + '</span></label>';
      }).join('') + '</div></fieldset>';
  }

  var assurances = '<ul class="assurances">' +
    '<li>' + I.truck + '<span>Ships from ' + esc(s.shipsFrom) + ' in ' + esc(s.processingTime) + '. Free US shipping over ' + CS.money(s.freeShippingThreshold) + '.</span></li>' +
    '<li>' + I.returns + '<span>' + s.returnWindowDays + '-day returns. <a href="returns-policy.html">See how</a>.</span></li>' +
    '<li>' + I.tested + '<span>Gear we test before we sell.</span></li></ul>';

  var info =
    '<div class="product__info">' +
    '<span class="eyebrow">' + esc(col ? col.name : '') + '</span>' +
    '<h1>' + esc(p.name) + '</h1>' +
    '<div class="product__price" id="price">' + CS.money(p.price) + '</div>' +
    '<p class="product__tax">Sales tax calculated at checkout.</p>' +
    '<p class="product__short">' + esc(p.short) + '</p>' +
    '<ul class="benefits">' + p.benefits.map(function (b) { return '<li>' + I.check + '<span>' + esc(b) + '</span></li>'; }).join('') + '</ul>' +
    kit + variants +
    '<div class="buy-row" id="buy-row"><div class="qty"><button type="button" id="q-dec" aria-label="Decrease quantity">−</button><input id="qty" type="number" inputmode="numeric" min="1" max="99" value="1" aria-label="Quantity"><button type="button" id="q-inc" aria-label="Increase quantity">+</button></div>' +
    '<button class="btn btn-primary" type="button" id="atc">Add to cart</button></div>' +
    assurances +
    (p.battery ? CS.safetyNote() : '') +
    '</div>';

  /* ---- details ---- */
  var faq = (p.faq || []).concat(s.productFaq || []);
  var details =
    '<section class="details" aria-label="Product details">' +
    '<details class="acc" open><summary>Specs</summary><div class="acc__body"><table class="specs"><tbody>' +
    p.specs.map(function (r) { return '<tr><th scope="row">' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td></tr>'; }).join('') +
    '<tr><th scope="row">SKU</th><td>' + esc(p.sku) + '</td></tr></tbody></table></div></details>' +
    '<details class="acc"><summary>How we tested it</summary><div class="acc__body"><p>Gear we test before we sell. Here\'s what we did with this one.</p><ul class="tested-list">' +
    p.tested.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div></details>' +
    '<details class="acc"><summary>Shipping and returns</summary><div class="acc__body">' +
    '<p><strong>Shipping:</strong> Orders leave our warehouse in ' + esc(s.processingTime) + '. US delivery takes ' + esc(s.shippingWindow) + ' after that. Free US shipping on orders over ' + CS.money(s.freeShippingThreshold) + '; otherwise ' + CS.money(s.flatShippingRate) + ' flat. <a href="shipping-policy.html">Shipping Policy</a></p>' +
    '<p><strong>Returns:</strong> ' + s.returnWindowDays + ' days from delivery. ' + esc(s.returnShippingPaidBy) + ' <a href="returns-policy.html">Returns Policy</a></p>' +
    '</div></details></section>';

  var faqHtml = '<section class="section" aria-labelledby="faq-h"><div class="container" style="max-width:820px"><h2 id="faq-h">Questions</h2><div class="details">' +
    faq.map(function (q) { return '<details class="acc acc--q"><summary>' + esc(q[0]) + '</summary><div class="acc__body"><p>' + esc(q[1]) + '</p></div></details>'; }).join('') +
    '</div></div></section>';

  var videoHtml = '<section class="section section--ice" aria-labelledby="video-h"><div class="container" style="max-width:820px"><h2 id="video-h">See it work</h2>' + CS.videoSlot(p.video) + '</div></section>';

  var addons = (p.addons || []).map(CS.product).filter(Boolean);
  var addonsHtml = addons.length
    ? '<section class="section" aria-labelledby="addons-h"><div class="container"><div class="section-head"><div><h2 id="addons-h">Goes well with</h2><p>Add-ons that make this one more useful.</p></div></div><div class="grid grid--4">' + addons.map(CS.card).join('') + '</div></div></section>'
    : '';

  root.innerHTML =
    '<div class="container"><nav class="breadcrumbs" aria-label="Breadcrumb"><ol><li><a href="index.html">Home</a></li>' +
    (col ? '<li><a href="' + CS.collectionUrl(col.slug) + '">' + esc(col.name) + '</a></li>' : '') +
    '<li aria-current="page">' + esc(p.name) + '</li></ol></nav>' +
    '<div class="product">' + gallery + '<div>' + info + details + '</div></div></div>' +
    videoHtml + faqHtml + addonsHtml +
    '<div class="sticky-atc" id="sticky-atc" aria-hidden="true"><div class="sticky-atc__info"><div class="sticky-atc__name">' + esc(p.name) + '</div><div class="sticky-atc__price">' + CS.money(p.price) + '</div></div>' +
    '<button class="btn btn-primary" type="button" id="sticky-btn" tabindex="-1">Add to cart</button></div>';

  /* ---- behavior ---- */
  var track = CS.$('#g-track');
  CS.$$('.gallery__thumb').forEach(function (b) {
    b.onclick = function () {
      var i = +b.getAttribute('data-slide');
      track.scrollTo({ left: i * track.clientWidth, behavior: 'smooth' });
    };
  });
  track.addEventListener('scroll', function () {
    var i = Math.round(track.scrollLeft / track.clientWidth);
    CS.$$('.gallery__thumb').forEach(function (b, j) { b.setAttribute('aria-current', i === j ? 'true' : 'false'); });
  }, { passive: true });

  var qty = CS.$('#qty');
  // Quantity is always a whole number from 1 to 99 (typed values like 0, -3, 2.5 or "abc" are corrected)
  function cleanQty() { var n = Math.floor(Number(qty.value)); return isFinite(n) ? Math.min(99, Math.max(1, n)) : 1; }
  CS.$('#q-dec').onclick = function () { qty.value = Math.max(1, cleanQty() - 1); };
  CS.$('#q-inc').onclick = function () { qty.value = Math.min(99, cleanQty() + 1); };
  qty.addEventListener('change', function () { qty.value = cleanQty(); });

  function selectedVariant() {
    var r = CS.$('input[name="variant"]:checked');
    return r ? r.value : '';
  }
  CS.$$('input[name="variant"]').forEach(function (r) {
    r.onchange = function () { CS.$('#v-label').textContent = r.value; };
  });

  function add() { qty.value = cleanQty(); CS.cart.add(p.slug, selectedVariant(), +qty.value); }
  CS.$('#atc').onclick = add;
  CS.$('#sticky-btn').onclick = add;

  // Sticky add-to-cart appears once the main button scrolls out of view
  var sticky = CS.$('#sticky-atc');
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      var e = entries[0];
      var show = !e.isIntersecting && e.boundingClientRect.top < 0;
      sticky.classList.toggle('is-visible', show);
      sticky.setAttribute('aria-hidden', show ? 'false' : 'true');
      CS.$('#sticky-btn').tabIndex = show ? 0 : -1;
    }).observe(CS.$('#buy-row'));
  }

  /* ---- tracking + structured data ---- */
  window.CSTrack.event('view_content', { value: p.price, currency: 'USD', items: [CS.trackItem(p, '', 1)] });
  CS.jsonld(CS.productSchema(p));
  CS.jsonld({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: s.siteUrl + '/' },
      col ? { '@type': 'ListItem', position: 2, name: col.name, item: s.siteUrl + '/' + CS.collectionUrl(col.slug) } : null,
      { '@type': 'ListItem', position: col ? 3 : 2, name: p.name, item: s.siteUrl + '/' + CS.productUrl(p.slug) }
    ].filter(Boolean)
  });
};
