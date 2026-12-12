/* =========================================================
   Cold Start Supply — core (loaded on every page)
   Data:     data/store.json (single source for products + settings)
   Exposes:  window.CS  (helpers, cart, renderers)
   Pages set CS.onPage = async (data) => { ... } before DOMContentLoaded.
   ========================================================= */
(function () {
  'use strict';

  var CS = (window.CS = window.CS || {});
  var CART_KEY = 'css_cart_v1';
  var BANNER_KEY = 'css_banner_closed';

  /* ---------------- utilities ---------------- */
  var fmt = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
  CS.money = function (n) { return fmt.format(Math.round((Number(n) || 0) * 100) / 100); };
  CS.round = function (n) { return Math.round(n * 100) / 100; };
  /* Money math runs in whole cents so sums never drift (0.1 + 0.2 problems). */
  CS.cents = function (n) { var c = Math.round(Number(n) * 100); return isFinite(c) ? c : 0; };
  CS.fromCents = function (c) { return c / 100; };
  CS.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  CS.qs = function (k) { return new URLSearchParams(location.search).get(k); };
  CS.$ = function (sel, root) { return (root || document).querySelector(sel); };
  CS.$$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  CS.productUrl = function (slug) { return 'product.html?p=' + encodeURIComponent(slug); };
  CS.collectionUrl = function (slug) { return 'collection.html?c=' + encodeURIComponent(slug); };

  CS.toast = function (msg) {
    var el = document.createElement('div');
    el.className = 'toast';
    el.setAttribute('role', 'status');
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 2600);
  };

  /* ---------------- data ---------------- */
  CS.load = function () {
    if (CS._loading) return CS._loading;
    CS._loading = fetch('data/store.json', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (d) {
        // Null-prototype maps: ?p=constructor or ?c=__proto__ must not match anything
        d.bySlug = Object.create(null);
        d.colBySlug = Object.create(null);
        d.products.forEach(function (p) { d.bySlug[p.slug] = p; });
        d.collections.forEach(function (c) { d.colBySlug[c.slug] = c; });
        // Real bundle savings = sum of component prices − bundle price, computed in cents
        // from the same price data, so the numbers can't drift from the prices.
        d.products.forEach(function (p) {
          if (p.type !== 'bundle') return;
          var sumCents = (p.components || []).reduce(function (s, slug) {
            var c = d.bySlug[slug]; return s + (c ? CS.cents(c.price) : 0);
          }, 0);
          p.separateTotal = CS.fromCents(sumCents);
          p.savings = CS.fromCents(sumCents - CS.cents(p.price));
        });
        CS.data = d;
        return d;
      });
    return CS._loading;
  };

  CS.product = function (slug) { return CS.data && CS.data.bySlug[slug]; };
  /* The one savings line used everywhere: "Save $X.XX vs. separately" ('' if no real saving) */
  CS.saveText = function (p) {
    return p && p.type === 'bundle' && p.savings > 0 ? 'Save ' + CS.money(p.savings) + ' vs. separately' : '';
  };
  CS.unitPrice = function (p) { return p.price; };
  CS.trackItem = function (p, variant, qty) {
    var col = CS.data.colBySlug[p.collection];
    return { id: p.sku || p.slug, name: p.name, price: p.price, quantity: qty || 1, category: col ? col.name : '', variant: variant || '' };
  };
  CS.mainImage = function (p) { return (p.images && p.images[0]) || { src: '', alt: p.name }; };

  /* ---------------- SEO helpers ---------------- */
  function setMetaTag(attr, key, content) {
    var el = document.head.querySelector('meta[' + attr + '="' + key + '"]');
    if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el); }
    el.setAttribute('content', content);
  }
  CS.seo = function (o) {
    var s = CS.data.settings;
    if (o.title) { document.title = o.title; setMetaTag('property', 'og:title', o.title); }
    if (o.description) { setMetaTag('name', 'description', o.description); setMetaTag('property', 'og:description', o.description); }
    if (o.path) {
      var href = s.siteUrl.replace(/\/$/, '') + '/' + o.path;
      var link = document.head.querySelector('link[rel="canonical"]');
      if (!link) { link = document.createElement('link'); link.rel = 'canonical'; document.head.appendChild(link); }
      link.href = href;
      setMetaTag('property', 'og:url', href);
    }
    if (o.image) setMetaTag('property', 'og:image', s.siteUrl.replace(/\/$/, '') + '/' + o.image);
    if (o.type) setMetaTag('property', 'og:type', o.type);
    if (o.noindex) setMetaTag('name', 'robots', 'noindex');
  };
  CS.jsonld = function (obj) {
    var el = document.createElement('script');
    el.type = 'application/ld+json';
    el.textContent = JSON.stringify(obj);
    document.head.appendChild(el);
  };

  /* ---------------- icons ---------------- */
  var I = (CS.icons = {
    cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6.2"/><circle cx="10" cy="20" r="1.3"/><circle cx="17" cy="20" r="1.3"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" stroke-width="2"/><path d="M7.5 12.5l3 3 6-6.5"/></svg>',
    truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 6h11v10H2zM13 9h4.5l3.5 3.5V16h-8"/><circle cx="6" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/></svg>',
    returns: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h11a5 5 0 0 1 0 10H8"/><path d="M8 5L4 9l4 4"/></svg>',
    tested: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3h6M10 3v6L4.5 18.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3"/><path d="M7.5 14h9"/></svg>',
    warn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10 8l6 4-6 4z"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'
  });

  var SOCIAL = {
    instagram: ['Instagram', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" stroke="none"/></svg>'],
    tiktok: ['TikTok', '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 3h3a4.5 4.5 0 0 0 4 4v3.2a7.6 7.6 0 0 1-4-1.3v6.3a6 6 0 1 1-6-6v3.2a2.8 2.8 0 1 0 3 2.8z"/></svg>'],
    facebook: ['Facebook', '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M15 3h-2.5A4.5 4.5 0 0 0 8 7.5V10H5.5v3.5H8V21h3.5v-7.5H14l.6-3.5h-3.1V8a1 1 0 0 1 1-1H15z"/></svg>'],
    youtube: ['YouTube', '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M6 5h12a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V9a4 4 0 0 1 4-4zm4 3.8v6.4l5.5-3.2z"/></svg>'],
    pinterest: ['Pinterest', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M11.2 21.3l2.1-9.2M9.6 9c.9-1.2 2.2-1.8 3.5-1.8 2.2 0 3.8 1.5 3.8 3.6 0 2.4-1.6 4.3-3.8 4.3-1 0-1.9-.5-2.2-1.2"/></svg>'],
    x: ['X', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h4.6l11.4 16h-4.6z" fill="currentColor"/><path d="M19.6 4l-6.2 7M10.6 13L4.4 20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>']
  };

  /* Logo: wordmark + snowflake-in-a-gauge icon (inline SVG). Orange arc = the "cold" end of the gauge. */
  CS.logo = function (label) {
    return '<svg class="logo-svg" viewBox="0 0 168 48" role="img" aria-label="' + CS.esc(label || 'Cold Start Supply') + '">' +
      '<path d="M11.27 36.73A18 18 0 1 1 36.73 36.73" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/>' +
      '<path d="M11.27 36.73A18 18 0 0 1 6 24" fill="none" stroke="#FF6B1A" stroke-width="3.4" stroke-linecap="round"/>' +
      '<path d="M24 24L24 15.5M24 18.4L21.96 16.2M24 18.4L26.04 16.2M24 24L31.36 19.75M28.85 21.2L29.73 18.33M28.85 21.2L31.77 21.87M24 24L31.36 28.25M28.85 26.8L31.77 26.13M28.85 26.8L29.73 29.67M24 24L24 32.5M24 29.6L26.04 31.8M24 29.6L21.96 31.8M24 24L16.64 28.25M19.15 26.8L18.27 29.67M19.15 26.8L16.23 26.13M24 24L16.64 19.75M19.15 21.2L16.23 21.87M19.15 21.2L18.27 18.33" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M18 41h12" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>' +
      '<text x="52" y="26" font-family="\'Barlow Condensed\', \'Arial Narrow\', sans-serif" font-weight="700" font-size="26" textLength="112" lengthAdjust="spacingAndGlyphs" fill="currentColor">COLD START</text>' +
      '<text x="53" y="41" font-family="Inter, Arial, sans-serif" font-weight="600" font-size="10.5" textLength="110" lengthAdjust="spacing" fill="currentColor">SUPPLY</text>' +
      '</svg>';
  };

  /* ---------------- placeholder highlighting (preview only) ---------------- */
  var PH = /\[[^\[\]\n]{2,140}\]/g;
  CS.highlight = function (root) {
    if (!CS.data || !CS.data.settings.previewMode) return;
    var walker = document.createTreeWalker(root || document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentNode;
        if (!p || /^(SCRIPT|STYLE|TEXTAREA|MARK|OPTION|TITLE)$/.test(p.nodeName)) return NodeFilter.FILTER_REJECT;
        PH.lastIndex = 0;
        return PH.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
      }
    });
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (n) {
      var frag = document.createDocumentFragment();
      var text = n.nodeValue, last = 0, m;
      PH.lastIndex = 0;
      while ((m = PH.exec(text))) {
        frag.appendChild(document.createTextNode(text.slice(last, m.index)));
        var mk = document.createElement('mark');
        mk.className = 'ph';
        mk.textContent = m[0];
        frag.appendChild(mk);
        last = m.index + m[0].length;
      }
      frag.appendChild(document.createTextNode(text.slice(last)));
      n.parentNode.replaceChild(frag, n);
    });
  };

  /* ---------------- settings → static pages ---------------- */
  function fillSettings(s) {
    CS.$$('[data-s]').forEach(function (el) {
      var key = el.getAttribute('data-s');
      var v = key === 'year' ? new Date().getFullYear() : s[key];
      if (v == null) return;
      el.textContent = el.getAttribute('data-fmt') === 'money' ? CS.money(v) : v;
    });
    CS.$$('[data-s-mailto]').forEach(function (el) {
      el.href = 'mailto:' + s.contactEmail;
      if (!el.textContent.trim()) el.textContent = s.contactEmail;
    });
  }

  /* ---------------- chrome: banner, header, footer ---------------- */
  var NAV = [
    ['winter-essentials', 'Winter'],
    ['roadside-ready', 'Roadside'],
    ['clean-cab', 'Clean Cab'],
    ['protect-secure', 'Protect'],
    ['bundles', 'Bundles']
  ];

  function renderBanner(s) {
    var el = document.getElementById('season-banner');
    if (!el) return;
    var b = s.seasonBanner || {};
    if (!b.enabled || sessionStorage.getItem(BANNER_KEY) === '1') { el.remove(); return; }
    el.className = 'season-banner';
    el.setAttribute('role', 'region');
    el.setAttribute('aria-label', 'Announcement');
    el.innerHTML = '<div class="container"><p class="season-banner__text" style="margin:0">' + CS.esc(b.text) +
      (b.link ? ' <a href="' + CS.esc(b.link) + '">' + CS.esc(b.linkText || 'Shop now') + '</a>' : '') +
      '</p><button class="season-banner__close" type="button" aria-label="Close banner">&times;</button></div>';
    el.querySelector('button').onclick = function () { sessionStorage.setItem(BANNER_KEY, '1'); el.remove(); };
  }

  function renderHeader(s) {
    var el = document.getElementById('site-header');
    if (!el) return;
    var current = CS.qs('c');
    var minimal = document.body.getAttribute('data-chrome') === 'minimal';
    el.className = 'site-header';
    if (minimal) {
      el.innerHTML = '<div class="container" style="justify-content:center"><a class="logo" href="index.html">' + CS.logo() + '</a></div>';
      return;
    }
    var links = NAV.map(function (n) {
      return '<li><a href="' + CS.collectionUrl(n[0]) + '"' + (current === n[0] ? ' aria-current="page"' : '') + '>' + n[1] + '</a></li>';
    }).join('');
    el.innerHTML =
      '<div class="container">' +
      '<button class="icon-btn menu-toggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="mobile-nav">' + I.menu + '</button>' +
      '<a class="logo" href="index.html">' + CS.logo('Cold Start Supply home') + '</a>' +
      '<nav class="nav" aria-label="Main"><ul>' + links + '</ul></nav>' +
      '<div class="header-actions">' +
      '<button class="icon-btn cart-toggle" type="button" aria-label="Open cart" aria-controls="cart-drawer">' + I.cart + '<span class="cart-count" hidden>0</span></button>' +
      '</div></div>';

    var mob = document.createElement('div');
    mob.className = 'mobile-nav';
    mob.id = 'mobile-nav';
    mob.innerHTML = '<div class="overlay is-open" data-close-nav></div><div class="mobile-nav__panel" role="dialog" aria-modal="true" aria-label="Menu">' +
      '<button class="icon-btn" type="button" data-close-nav aria-label="Close menu">' + I.close + '</button>' +
      '<ul>' + NAV.map(function (n) { var c = CS.data.colBySlug[n[0]]; return '<li><a href="' + CS.collectionUrl(n[0]) + '">' + CS.esc(c ? c.name : n[1]) + '</a></li>'; }).join('') +
      '<li><a href="collection.html?c=all">Shop all</a></li></ul>' +
      '<p><a href="faq.html">FAQ</a> · <a href="track-order.html">Track order</a> · <a href="contact.html">Contact</a></p></div>';
    document.body.appendChild(mob);

    var toggle = el.querySelector('.menu-toggle');
    toggle.onclick = function () { mob.classList.add('is-open'); toggle.setAttribute('aria-expanded', 'true'); document.body.classList.add('no-scroll'); mob.querySelector('[data-close-nav].icon-btn').focus(); };
    CS.$$('[data-close-nav]', mob).forEach(function (b) {
      b.onclick = function () { mob.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false'); document.body.classList.remove('no-scroll'); toggle.focus(); };
    });
    el.querySelector('.cart-toggle').onclick = function () { CS.cart.open(this); };
  }

  CS.socialsHtml = function () {
    var s = CS.data.settings;
    return Object.keys(SOCIAL).filter(function (k) { return s.social && s.social[k]; }).map(function (k) {
      return '<a href="' + CS.esc(s.social[k]) + '" rel="noopener" target="_blank" aria-label="Cold Start Supply on ' + SOCIAL[k][0] + '">' + SOCIAL[k][1] + '</a>';
    }).join('');
  };

  function renderFooter(s) {
    var el = document.getElementById('site-footer');
    if (!el) return;
    var minimal = document.body.getAttribute('data-chrome') === 'minimal';
    el.className = 'site-footer';
    var socials = CS.socialsHtml();
    var bottom = '<div class="footer-bottom"><span>&copy; ' + new Date().getFullYear() + ' ' + CS.esc(s.storeName) + '. ' + CS.esc(s.legalName) + '</span>' +
      '<span>Prices in USD. Sales tax is calculated at checkout based on your shipping address.</span>' +
      '<span><button class="link-btn" type="button" data-cookie-settings>Cookie settings</button> · <button class="link-btn" type="button" data-cookie-settings>Do Not Sell or Share My Personal Information</button></span></div>';
    if (minimal) {
      el.innerHTML = '<div class="container"><p style="margin:0"><a href="shipping-policy.html">Shipping</a> · <a href="returns-policy.html">Returns</a> · <a href="privacy-policy.html">Privacy</a> · <a href="terms.html">Terms</a> · <a href="contact.html">Contact</a></p>' + bottom + '</div>';
    } else {
      el.innerHTML = '<div class="container"><div class="footer-grid">' +
        '<div class="footer-brand"><a class="logo" href="index.html">' + CS.logo('Cold Start Supply home') + '</a>' +
        '<p>' + CS.esc(s.tagline) + ' Practical car gear for winter mornings, roadside surprises and a clean cab. Gear we test before we sell.</p>' +
        '<p>Questions? <a data-s-mailto href="#"></a><br><span class="small">' + CS.esc(s.supportHours) + '</span></p>' +
        '<div class="socials">' + socials + '</div></div>' +
        '<div><h2>Shop</h2><ul>' + CS.data.collections.map(function (c) { return '<li><a href="' + CS.collectionUrl(c.slug) + '">' + CS.esc(c.name) + '</a></li>'; }).join('') + '<li><a href="collection.html?c=all">Shop all</a></li></ul></div>' +
        '<div><h2>Help</h2><ul><li><a href="faq.html">FAQ</a></li><li><a href="track-order.html">Track your order</a></li><li><a href="shipping-policy.html">Shipping Policy</a></li><li><a href="returns-policy.html">Returns Policy</a></li><li><a href="contact.html">Contact</a></li></ul></div>' +
        '<div><h2>Company</h2><ul><li><a href="about.html">About</a></li><li><a href="privacy-policy.html">Privacy Policy</a></li><li><a href="terms.html">Terms of Service</a></li><li><a href="links.html">Links</a></li></ul></div>' +
        '</div>' + bottom + '</div>';
    }
  }

  /* ---------------- cookie banner ---------------- */
  function renderCookie() {
    var el = document.createElement('div');
    el.className = 'cookie';
    el.id = 'cookie-banner';
    el.setAttribute('role', 'region');
    el.setAttribute('aria-label', 'Cookie consent');
    el.innerHTML = '<p><strong>Cookies, briefly.</strong> We use essential cookies to run the cart. With your OK, we also use analytics and advertising cookies (Meta, TikTok, Google) to see what works and show relevant ads. See our <a href="privacy-policy.html">Privacy Policy</a>.</p>' +
      '<div class="cookie__actions"><button class="btn btn-primary" type="button" data-consent="granted">Accept</button><button class="btn btn-light" type="button" data-consent="denied">Decline</button></div>';
    el.hidden = !!window.CSTrack.getConsent();
    document.body.appendChild(el);
    CS.$$('[data-consent]', el).forEach(function (b) {
      b.onclick = function () { window.CSTrack.setConsent(b.getAttribute('data-consent')); el.hidden = true; };
    });
    document.addEventListener('click', function (e) {
      if (e.target.closest('[data-cookie-settings]')) { el.hidden = false; el.querySelector('button').focus(); }
    });
  }

  /* ---------------- cart ---------------- */
  var cart = (CS.cart = {});
  /* Stored cart is untrusted (old versions, hand edits): keep only known products,
     whole quantities 1–99 and a variant the product actually offers. */
  cart.get = function () {
    var raw;
    try { raw = JSON.parse(localStorage.getItem(CART_KEY)); } catch (e) { raw = null; }
    if (!Array.isArray(raw)) return [];
    return raw.map(function (i) {
      if (!i || typeof i.slug !== 'string') return null;
      var p = CS.product(i.slug);
      if (CS.data && !p) return null;
      var qty = Math.floor(Number(i.qty));
      if (!isFinite(qty) || qty < 1) return null;
      var variant = typeof i.variant === 'string' ? i.variant : '';
      if (p && p.options && p.options.values.indexOf(variant) === -1) variant = p.options.values[0];
      if (p && !p.options) variant = '';
      return { slug: i.slug, variant: variant, qty: Math.min(99, qty) };
    }).filter(Boolean);
  };
  cart.save = function (items) {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    cart.render();
  };
  cart.key = function (slug, variant) { return slug + '|' + (variant || ''); };
  cart.lines = function () {
    return cart.get().map(function (it) {
      var p = CS.product(it.slug);
      if (!p) return null;
      var totalCents = CS.cents(p.price) * it.qty;
      return { key: cart.key(it.slug, it.variant), slug: it.slug, variant: it.variant, qty: it.qty, product: p, unit: p.price, totalCents: totalCents, total: CS.fromCents(totalCents) };
    }).filter(Boolean);
  };
  cart.subtotalCents = function () { return cart.lines().reduce(function (s, l) { return s + l.totalCents; }, 0); };
  cart.subtotal = function () { return CS.fromCents(cart.subtotalCents()); };
  cart.count = function () { return cart.get().reduce(function (n, i) { return n + i.qty; }, 0); };
  cart.add = function (slug, variant, qty, opts) {
    var p = CS.product(slug);
    if (!p) return;
    qty = Math.min(99, Math.max(1, parseInt(qty, 10) || 1));
    if (p.options && p.options.values.indexOf(variant) === -1) variant = p.options.values[0];
    if (!p.options) variant = '';
    var items = cart.get();
    var k = cart.key(slug, variant);
    var found = items.find(function (i) { return cart.key(i.slug, i.variant) === k; });
    if (found) found.qty = Math.min(99, found.qty + qty); else items.push({ slug: slug, variant: variant || '', qty: qty });
    cart.save(items);
    window.CSTrack.event('add_to_cart', { value: CS.fromCents(CS.cents(p.price) * qty), currency: 'USD', items: [CS.trackItem(p, variant, qty)] });
    if (!(opts && opts.silent)) cart.open();
  };
  cart.setQty = function (key, qty) {
    var items = cart.get();
    qty = Math.floor(Number(qty));
    if (!isFinite(qty)) return;
    items.forEach(function (i) { if (cart.key(i.slug, i.variant) === key) i.qty = Math.max(0, Math.min(99, qty)); });
    cart.save(items.filter(function (i) { return i.qty > 0; }));
  };
  cart.clear = function () { cart.save([]); };
  /* Free-shipping rule: the ONE threshold is settings.freeShippingThreshold (store.json).
     Cart bar, checkout, banner copy and policy pages all read it from there. */
  cart.shipping = function (subtotal) {
    var s = CS.data.settings, c = CS.cents(subtotal);
    if (c <= 0) return 0;
    return c >= CS.cents(s.freeShippingThreshold) ? 0 : s.flatShippingRate;
  };
  cart.trackPayload = function () {
    var lines = cart.lines();
    return { value: cart.subtotal(), currency: 'USD', items: lines.map(function (l) { return CS.trackItem(l.product, l.variant, l.qty); }) };
  };

  var lastOpener = null;
  cart.open = function (opener) {
    lastOpener = opener || document.activeElement;
    var d = document.getElementById('cart-drawer');
    d.classList.add('is-open');
    d.setAttribute('aria-hidden', 'false');
    document.getElementById('cart-overlay').classList.add('is-open');
    document.body.classList.add('no-scroll');
    d.querySelector('.drawer__close').focus();
  };
  cart.close = function () {
    var d = document.getElementById('cart-drawer');
    d.classList.remove('is-open');
    d.setAttribute('aria-hidden', 'true');
    document.getElementById('cart-overlay').classList.remove('is-open');
    document.body.classList.remove('no-scroll');
    if (lastOpener && lastOpener.focus) lastOpener.focus();
  };

  function renderDrawerShell() {
    if (document.body.getAttribute('data-cart') === 'off') return;
    var ov = document.createElement('div');
    ov.className = 'overlay';
    ov.id = 'cart-overlay';
    ov.onclick = cart.close;
    var d = document.createElement('aside');
    d.className = 'drawer';
    d.id = 'cart-drawer';
    d.setAttribute('role', 'dialog');
    d.setAttribute('aria-modal', 'true');
    d.setAttribute('aria-labelledby', 'cart-title');
    d.setAttribute('aria-hidden', 'true');
    d.innerHTML = '<div class="drawer__head"><h2 id="cart-title">Your cart</h2><button class="icon-btn drawer__close" type="button" aria-label="Close cart">' + I.close + '</button></div>' +
      '<div class="drawer__body" id="cart-body"></div><div class="drawer__foot" id="cart-foot"></div>';
    document.body.appendChild(ov);
    document.body.appendChild(d);
    d.querySelector('.drawer__close').onclick = cart.close;
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && d.classList.contains('is-open')) cart.close(); });

    d.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      var key = b.getAttribute('data-key');
      if (b.hasAttribute('data-inc')) cart.setQty(key, lineQty(key) + 1);
      if (b.hasAttribute('data-dec')) cart.setQty(key, lineQty(key) - 1);
      if (b.hasAttribute('data-remove')) cart.setQty(key, 0);
      if (b.hasAttribute('data-addon')) cart.add(b.getAttribute('data-addon'), null, 1, { silent: true });
      if (b.hasAttribute('data-close-cart')) cart.close();
    });
  }
  function lineQty(key) {
    var l = cart.get().find(function (i) { return cart.key(i.slug, i.variant) === key; });
    return l ? l.qty : 0;
  }

  CS.shipBar = function (subtotal) {
    var tc = CS.cents(CS.data.settings.freeShippingThreshold), sc = Math.max(0, CS.cents(subtotal));
    var pct = tc > 0 ? Math.min(100, Math.floor((sc / tc) * 100)) : 100;
    var leftCents = tc - sc;
    var text = leftCents > 0
      ? 'You\'re <strong>' + CS.money(CS.fromCents(leftCents)) + '</strong> away from free US shipping.'
      : '<strong>Free US shipping unlocked.</strong> Nice.';
    return '<div class="ship-bar"><p class="ship-bar__text">' + text + '</p><div class="ship-bar__track" role="progressbar" aria-label="Progress to free shipping" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><div class="ship-bar__fill" style="width:' + pct + '%"></div></div></div>';
  };

  cart.render = function () {
    var count = cart.count();
    CS.$$('.cart-count').forEach(function (el) { el.textContent = count; el.hidden = count === 0; });
    var body = document.getElementById('cart-body');
    var foot = document.getElementById('cart-foot');
    if (!body || !CS.data) return;
    var lines = cart.lines();
    var sub = cart.subtotal();
    if (!lines.length) {
      body.innerHTML = CS.shipBar(0) + '<div class="empty"><p>Your cart is empty. Your trunk probably is too.</p><a class="btn btn-secondary" href="collection.html?c=bundles">See the kits</a></div>';
      foot.innerHTML = '';
      return;
    }
    var inCart = {};
    lines.forEach(function (l) {
      inCart[l.slug] = true;
      (l.product.components || []).forEach(function (c) { inCart[c] = true; });
    });
    var addons = (CS.data.settings.cartAddons || []).filter(function (s) { return !inCart[s] && CS.product(s); }).slice(0, 2);

    body.innerHTML = CS.shipBar(sub) +
      '<div>' + lines.map(function (l) {
        var img = CS.mainImage(l.product);
        return '<div class="line">' +
          '<img src="' + CS.esc(img.src) + '" alt="" width="72" height="72" loading="lazy">' +
          '<div><a class="line__name" href="' + CS.productUrl(l.slug) + '">' + CS.esc(l.product.name) + '</a>' +
          (l.variant ? '<div class="line__variant">' + CS.esc(l.product.options ? l.product.options.name : '') + ': ' + CS.esc(l.variant) + '</div>' : '') +
          '<div class="line__controls"><div class="qty qty--sm"><button type="button" data-dec data-key="' + CS.esc(l.key) + '" aria-label="Decrease quantity of ' + CS.esc(l.product.name) + '">−</button><input type="text" inputmode="numeric" value="' + l.qty + '" aria-label="Quantity" readonly><button type="button" data-inc data-key="' + CS.esc(l.key) + '" aria-label="Increase quantity of ' + CS.esc(l.product.name) + '">+</button></div>' +
          '<button class="link-btn line__remove" type="button" data-remove data-key="' + CS.esc(l.key) + '">Remove</button></div></div>' +
          '<div class="line__price">' + CS.money(l.total) + '</div></div>';
      }).join('') + '</div>' +
      (addons.length ? '<div class="addons"><h3>Worth adding</h3>' + addons.map(function (s) {
        var p = CS.product(s), img = CS.mainImage(p);
        return '<div class="addon"><img src="' + CS.esc(img.src) + '" alt="" width="56" height="56" loading="lazy"><div><div class="addon__name">' + CS.esc(p.name) + '</div><div class="addon__price">' + CS.money(p.price) + '</div></div>' +
          '<button class="btn btn-secondary btn-sm" type="button" data-addon="' + CS.esc(s) + '" aria-label="Add ' + CS.esc(p.name) + ' to cart">Add</button></div>';
      }).join('') + '</div>' : '');

    foot.innerHTML = '<div class="subtotal"><span>Subtotal</span><span>' + CS.money(sub) + '</span></div>' +
      '<p class="tax-note">Shipping and sales tax are calculated at checkout.</p>' +
      '<a class="btn btn-primary btn-block" href="checkout.html">Checkout</a>' +
      '<p class="small" style="text-align:center;margin:10px 0 0"><button class="link-btn" type="button" data-close-cart>Keep shopping</button></p>';
  };

  /* ---------------- shared renderers ---------------- */
  CS.card = function (p) {
    var img = CS.mainImage(p);
    var hasOptions = !!p.options;
    var action = hasOptions
      ? '<a class="btn btn-secondary btn-sm btn-block" href="' + CS.productUrl(p.slug) + '">Choose ' + CS.esc(p.options.name.toLowerCase()) + '</a>'
      : '<button class="btn btn-secondary btn-sm btn-block" type="button" data-add="' + CS.esc(p.slug) + '" aria-label="Add ' + CS.esc(p.name) + ' to cart">Add to cart</button>';
    return '<article class="card">' +
      '<a class="card__media" href="' + CS.productUrl(p.slug) + '" tabindex="-1" aria-hidden="true"><img src="' + CS.esc(img.src) + '" alt="' + CS.esc(img.alt) + '" width="600" height="600" loading="lazy" decoding="async">' +
      (p.type === 'bundle' && p.savings > 0 ? '<span class="card__badge card__badge--save">Kit</span>' : '') + '</a>' +
      '<div class="card__body"><h3 class="card__title"><a href="' + CS.productUrl(p.slug) + '">' + CS.esc(p.name) + '</a></h3>' +
      '<div class="card__price">' + CS.money(p.price) + '</div>' +
      (CS.saveText(p) ? '<div class="card__save">' + CS.saveText(p) + '</div>' : '') +
      '<div class="card__actions">' + action + '</div></div></article>';
  };

  CS.bundleCard = function (p) {
    var img = CS.mainImage(p);
    return '<article class="bundle-card"><a class="bundle-card__media" href="' + CS.productUrl(p.slug) + '" tabindex="-1" aria-hidden="true"><img src="' + CS.esc(img.src) + '" alt="' + CS.esc(img.alt) + '" width="800" height="600" loading="lazy" decoding="async"></a>' +
      '<div class="bundle-card__body"><h3><a href="' + CS.productUrl(p.slug) + '" style="text-decoration:none">' + CS.esc(p.name) + '</a></h3>' +
      '<ul class="bundle-card__list">' + (p.components || []).map(function (s) { var c = CS.product(s); return c ? '<li>' + CS.esc(c.name) + '</li>' : ''; }).join('') + '</ul>' +
      '<div class="bundle-card__price"><strong>' + CS.money(p.price) + '</strong>' + (CS.saveText(p) ? '<span class="save-pill">' + CS.saveText(p) + '</span>' : '') + '</div>' +
      (p.options ? '<a class="btn btn-primary" href="' + CS.productUrl(p.slug) + '">Choose ' + CS.esc(p.options.name.toLowerCase()) + '</a>' : '<button class="btn btn-primary" type="button" data-add="' + CS.esc(p.slug) + '">Add kit to cart</button>') +
      '</div></article>';
  };

  /* Video slot: empty → labeled placeholder; .mp4/.webm → native video; YouTube → click-to-load (no cookies until play) */
  CS.videoSlot = function (url, opts) {
    opts = opts || {};
    var cls = 'video-slot' + (opts.vertical ? ' video-slot--vertical' : '');
    if (!url) {
      return '<div class="' + cls + '"><div class="video-slot__ph">' + I.play +
        '<strong>Video placeholder</strong><br><span class="small">Add a short clip to this product\'s <code>video</code> field in data/store.json. [ADD PRODUCT VIDEO]</span></div></div>';
    }
    if (/\.(mp4|webm)(\?|$)/i.test(url)) {
      var auto = opts.autoplay ? ' autoplay muted loop' : ' controls';
      return '<div class="' + cls + '"><video src="' + CS.esc(url) + '" playsinline preload="metadata"' + auto + '></video></div>';
    }
    var yt = url.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/);
    if (yt) {
      return '<div class="' + cls + '"><button type="button" class="video-slot__ph" style="background:none;border:0;color:inherit;width:100%;height:100%" data-yt="' + yt[1] + '">' +
        I.play + '<strong>Play video</strong></button></div>';
    }
    return '<div class="' + cls + '"><div class="video-slot__ph"><a href="' + CS.esc(url) + '" target="_blank" rel="noopener" style="color:inherit">Watch the video</a></div></div>';
  };

  /* Battery safety note */
  CS.safetyNote = function () {
    return '<div class="safety" role="note"><strong>' + I.warn + 'Battery safety</strong><p>' + CS.esc(CS.data.settings.batterySafety) + '</p></div>';
  };

  /* Product structured data (no ratings/reviews: we don't have any yet) */
  CS.productSchema = function (p) {
    var s = CS.data.settings, base = s.siteUrl.replace(/\/$/, '') + '/';
    return {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: p.name,
      description: p.short,
      sku: p.sku,
      brand: { '@type': 'Brand', name: s.storeName },
      image: (p.images || []).map(function (i) { return base + i.src; }),
      category: (CS.data.colBySlug[p.collection] || {}).name,
      offers: {
        '@type': 'Offer',
        url: base + CS.productUrl(p.slug),
        priceCurrency: 'USD',
        price: p.price.toFixed(2),
        availability: 'https://schema.org/InStock',
        itemCondition: 'https://schema.org/NewCondition',
        seller: { '@type': 'Organization', name: s.storeName }
      }
    };
  };

  /* ---------------- newsletter + quick-add delegation ---------------- */
  function wireGlobal() {
    document.addEventListener('click', function (e) {
      var yt = e.target.closest('[data-yt]');
      if (yt && /^[\w-]{11}$/.test(yt.getAttribute('data-yt'))) {
        var f = document.createElement('iframe');
        f.src = 'https://www.youtube-nocookie.com/embed/' + yt.getAttribute('data-yt') + '?autoplay=1&rel=0';
        f.title = 'Product video';
        f.allow = 'autoplay; encrypted-media; picture-in-picture';
        f.allowFullscreen = true;
        yt.replaceWith(f);
        return;
      }
      var b = e.target.closest('[data-add]');
      if (b && !b.closest('#cart-drawer')) { e.preventDefault(); cart.add(b.getAttribute('data-add'), b.getAttribute('data-variant'), 1); }
    });
    document.addEventListener('submit', function (e) {
      var f = e.target.closest('form[data-newsletter]');
      if (!f) return;
      e.preventDefault();
      var msg = f.parentNode.querySelector('.signup__msg') || f.appendChild(document.createElement('p'));
      var input = f.querySelector('input[type="email"]');
      var email = input.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 254) {
        msg.textContent = 'Enter a valid email address, like name@domain.com.';
        input.setAttribute('aria-invalid', 'true');
        input.focus();
        return;
      }
      input.removeAttribute('aria-invalid');
      var endpoint = CS.data.settings.forms.newsletterEndpoint;
      if (!endpoint) { msg.textContent = 'You\'re on the list. (Preview: signup is not connected yet.)'; f.reset(); return; }
      fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email, source: location.pathname }) })
        .then(function (r) { msg.textContent = r.ok ? 'You\'re on the list. We email when it\'s worth it.' : 'That didn\'t go through. Try again?'; if (r.ok) f.reset(); })
        .catch(function () { msg.textContent = 'That didn\'t go through. Try again?'; });
    });
    window.addEventListener('storage', function (e) { if (e.key === CART_KEY) cart.render(); });
  }

  /* ---------------- boot ---------------- */
  document.addEventListener('DOMContentLoaded', function () {
    CS.load().then(function (d) {
      var s = d.settings;
      window.CSTrack.init(s);
      renderBanner(s);
      renderHeader(s);
      renderFooter(s);
      renderDrawerShell();
      renderCookie();
      wireGlobal();
      fillSettings(s);
      cart.render();
      return CS.onPage ? CS.onPage(d) : null;
    }).then(function () {
      fillSettings(CS.data.settings);
      CS.highlight(document.body);
    }).catch(function (err) {
      console.error(err);
      var main = document.querySelector('main') || document.body;
      main.insertAdjacentHTML('afterbegin', '<div class="load-error notice notice--warn"><strong>Could not load data/store.json.</strong> Browsers block data files opened straight from disk. From the <code>site</code> folder run <code>npx serve .</code> (or <code>python3 -m http.server</code>) and open the address it prints.</div>');
    });
  });
})();
