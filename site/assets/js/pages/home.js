/* Home page */
CS.onPage = function (d) {
  var s = d.settings;

  // 4 collection tiles (bundles get their own section)
  var tiles = d.collections.filter(function (c) { return c.slug !== 'bundles'; });
  CS.$('#tiles').innerHTML = tiles.map(function (c) {
    return '<a class="tile" href="' + CS.collectionUrl(c.slug) + '">' +
      '<img src="' + CS.esc(c.image) + '" alt="" width="600" height="600" loading="lazy" decoding="async">' +
      '<div class="tile__body"><h3>' + CS.esc(c.name) + '</h3><p>' + CS.esc(c.short) + '</p></div></a>';
  }).join('');

  // Featured products
  CS.$('#featured').innerHTML = s.homeFeatured.map(CS.product).filter(Boolean).map(CS.card).join('');

  // Bundles
  CS.$('#bundles').innerHTML = d.products.filter(function (p) { return p.type === 'bundle'; }).map(CS.bundleCard).join('');

  // Structured data
  CS.jsonld({
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: s.storeName,
    url: s.siteUrl,
    logo: s.siteUrl + '/assets/img/favicon.svg',
    email: s.contactEmail,
    sameAs: Object.keys(s.social).map(function (k) { return s.social[k]; }).filter(function (u) { return u.indexOf('[') === -1; })
  });
  CS.jsonld({ '@context': 'https://schema.org', '@type': 'WebSite', name: s.storeName, url: s.siteUrl });
};
