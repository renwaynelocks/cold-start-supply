/* Collection page: collection.html?c=<slug>&sort=<key>&f=<filter,filter> */
CS.onPage = function (d) {
  var slug = CS.qs('c') || 'all';
  var col = slug === 'all'
    ? { slug: 'all', name: 'Shop All', description: 'Everything we sell. Every piece tested before it goes on the shelf.' }
    : d.colBySlug[slug];
  var root = CS.$('#collection');

  if (!col) {
    CS.seo({ title: 'Collection not found | Cold Start Supply', noindex: true });
    root.innerHTML = '<div class="container empty"><h1>Not here.</h1><p>That collection doesn\'t exist. Try one of these.</p><p><a class="btn btn-secondary" href="collection.html?c=all">Shop all</a></p></div>';
    return;
  }

  var all = slug === 'all' ? d.products.slice() : d.products.filter(function (p) { return p.collection === slug; });

  var FILTERS = [
    { key: 'rechargeable', label: 'Rechargeable', test: function (p) { return p.tags.indexOf('rechargeable') > -1; } },
    { key: 'multi-pack', label: 'Multi-packs', test: function (p) { return p.tags.indexOf('multi-pack') > -1; } },
    { key: 'kits', label: 'Kits', test: function (p) { return p.type === 'bundle'; } },
    { key: 'under-20', label: 'Under $20', test: function (p) { return p.price < 20; } },
    { key: '20-40', label: '$20–$40', test: function (p) { return p.price >= 20 && p.price <= 40; } },
    { key: 'over-40', label: 'Over $40', test: function (p) { return p.price > 40; } }
  ].filter(function (f) {
    var n = all.filter(f.test).length;
    return n > 0 && n < all.length; // only show filters that actually narrow the list
  });

  var state = {
    sort: CS.qs('sort') || 'featured',
    filters: (CS.qs('f') || '').split(',').filter(Boolean)
  };

  CS.seo({
    title: col.name + ' | Cold Start Supply',
    description: col.description,
    path: 'collection.html?c=' + slug,
    type: 'website'
  });

  root.innerHTML =
    '<section class="collection-hero"><div class="container">' +
    '<nav class="breadcrumbs" aria-label="Breadcrumb"><ol><li><a href="index.html">Home</a></li><li aria-current="page">' + CS.esc(col.name) + '</li></ol></nav>' +
    '<h1>' + CS.esc(col.name) + '</h1><p>' + CS.esc(col.description) + '</p></div></section>' +
    '<div class="container">' +
    '<nav class="collection-nav" aria-label="Collections">' +
    [{ slug: 'all', name: 'Shop all' }].concat(d.collections).map(function (c) {
      return '<a class="chip" href="' + CS.collectionUrl(c.slug) + '"' + (c.slug === slug ? ' aria-current="page"' : '') + '>' + CS.esc(c.name) + '</a>';
    }).join('') + '</nav>' +
    '<div class="toolbar">' +
    '<div class="filters" role="group" aria-label="Filter products">' +
    FILTERS.map(function (f) { return '<button class="chip" type="button" data-filter="' + f.key + '" aria-pressed="false">' + f.label + '</button>'; }).join('') +
    '</div>' +
    '<div class="sort"><label for="sort">Sort</label><select id="sort">' +
    '<option value="featured">Featured</option><option value="price-asc">Price, low to high</option><option value="price-desc">Price, high to low</option><option value="name">Name, A–Z</option>' +
    '</select></div></div>' +
    '<h2 class="visually-hidden">Products</h2>' +
    '<p class="result-count" id="count" aria-live="polite"></p>' +
    '<div class="grid grid--4" id="grid"></div>' +
    '</div>';

  var sortEl = CS.$('#sort');
  sortEl.value = state.sort;

  function render() {
    var list = all.filter(function (p) {
      return state.filters.every(function (key) {
        var f = FILTERS.find(function (x) { return x.key === key; });
        return !f || f.test(p);
      });
    });
    if (state.sort === 'price-asc') list.sort(function (a, b) { return a.price - b.price; });
    if (state.sort === 'price-desc') list.sort(function (a, b) { return b.price - a.price; });
    if (state.sort === 'name') list.sort(function (a, b) { return a.name.localeCompare(b.name); });

    CS.$$('[data-filter]').forEach(function (b) {
      b.setAttribute('aria-pressed', state.filters.indexOf(b.getAttribute('data-filter')) > -1 ? 'true' : 'false');
    });
    CS.$('#count').textContent = list.length + (list.length === 1 ? ' product' : ' products');
    CS.$('#grid').innerHTML = list.length
      ? list.map(CS.card).join('')
      : '<div class="empty" style="grid-column:1/-1"><p>Nothing matches those filters.</p><button class="btn btn-secondary" type="button" id="clear-filters">Clear filters</button></div>';
    var clear = CS.$('#clear-filters');
    if (clear) clear.onclick = function () { state.filters = []; update(); };
  }

  function update() {
    var q = new URLSearchParams();
    q.set('c', slug);
    if (state.sort !== 'featured') q.set('sort', state.sort);
    if (state.filters.length) q.set('f', state.filters.join(','));
    history.replaceState(null, '', 'collection.html?' + q.toString());
    render();
  }

  sortEl.onchange = function () { state.sort = sortEl.value; update(); };
  CS.$$('[data-filter]').forEach(function (b) {
    b.onclick = function () {
      var k = b.getAttribute('data-filter');
      var i = state.filters.indexOf(k);
      if (i > -1) state.filters.splice(i, 1); else state.filters.push(k);
      update();
    };
  });

  render();

  CS.jsonld({
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: col.name,
    itemListElement: all.map(function (p, i) {
      return { '@type': 'ListItem', position: i + 1, url: d.settings.siteUrl + '/' + CS.productUrl(p.slug), name: p.name };
    })
  });
};
