/* Link-in-bio page: top products and bundles from settings.linkInBio */
CS.onPage = function (d) {
  var s = d.settings;
  var items = s.linkInBio.map(CS.product).filter(Boolean);
  var kits = items.filter(function (p) { return p.type === 'bundle'; });
  var singles = items.filter(function (p) { return p.type !== 'bundle'; });

  function item(p) {
    var img = CS.mainImage(p);
    var sub = p.type === 'bundle' && p.savings > 0 ? 'Save ' + CS.money(p.savings) + ' vs. separately' : (CS.data.colBySlug[p.collection] || {}).name;
    return '<li><a class="lib__item" href="' + CS.productUrl(p.slug) + '&utm_source=bio">' +
      '<img src="' + CS.esc(img.src) + '" alt="" width="64" height="64" loading="lazy">' +
      '<div><strong>' + CS.esc(p.name) + '</strong><span>' + CS.esc(sub) + '</span></div>' +
      '<div class="lib__price">' + CS.money(p.price) + '</div></a></li>';
  }

  CS.$('#lib').innerHTML =
    '<a class="logo" href="index.html">' + CS.logo() + '</a>' +
    '<p class="lib__tag">' + CS.esc(s.tagline) + '</p>' +
    (s.seasonBanner.enabled ? '<a class="btn btn-primary btn-block" href="' + CS.esc(s.seasonBanner.link) + '">' + CS.esc(s.seasonBanner.linkText) + '</a>' : '') +
    (kits.length ? '<h2>Kits</h2><ul class="lib__list">' + kits.map(item).join('') + '</ul>' : '') +
    (singles.length ? '<h2>Our picks</h2><ul class="lib__list">' + singles.map(item).join('') + '</ul>' : '') +
    '<a class="btn btn-secondary btn-block" href="collection.html?c=all">Shop everything</a>' +
    '<div class="socials" style="margin-top:24px">' + CS.socialsHtml() + '</div>';
};
