/* =========================================================
   Cold Start theme — storefront behavior (vanilla JS, no deps)
   Cart drawer (Ajax Cart API), variant picker, gallery,
   sticky add-to-cart, filters auto-submit, mobile nav.
   Tracking events come from Shopify Customer Events (apps or
   the custom pixel), not from this file.
   ========================================================= */
(function () {
  'use strict';

  var ROOT = (window.Shopify && window.Shopify.routes && window.Shopify.routes.root) || '/';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var money = function (cents) {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format((cents || 0) / 100);
  };
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var config = {};
  try { config = JSON.parse(($('#cart-config') || {}).textContent || '{}'); } catch (e) {}

  /* ---------------- season banner + mobile nav ---------------- */
  var banner = $('#season-banner');
  if (banner) {
    if (sessionStorage.getItem('css_banner_closed') === '1') banner.remove();
    var close = $('[data-close-banner]');
    if (close) close.addEventListener('click', function () { sessionStorage.setItem('css_banner_closed', '1'); banner.remove(); });
  }
  var mob = $('#mobile-nav');
  var toggle = $('.menu-toggle');
  if (mob && toggle) {
    toggle.addEventListener('click', function () {
      mob.classList.add('is-open'); toggle.setAttribute('aria-expanded', 'true'); document.body.classList.add('no-scroll');
      var b = $('.mobile-nav__panel [data-close-nav]', mob); if (b) b.focus();
    });
    $$('[data-close-nav]', mob).forEach(function (b) {
      b.addEventListener('click', function () {
        mob.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false'); document.body.classList.remove('no-scroll'); toggle.focus();
      });
    });
  }

  /* ---------------- cart ---------------- */
  var drawer = $('#cart-drawer');
  var overlay = $('#cart-overlay');
  var lastOpener = null;

  function api(path, body) {
    return fetch(ROOT + path, {
      method: body ? 'POST' : 'GET',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: body ? JSON.stringify(body) : undefined
    }).then(function (r) {
      return r.json().then(function (j) { if (!r.ok) throw j; return j; });
    });
  }

  function openCart() {
    if (!drawer) return;
    lastOpener = document.activeElement;
    drawer.classList.add('is-open'); drawer.setAttribute('aria-hidden', 'false');
    overlay.classList.add('is-open'); document.body.classList.add('no-scroll');
    $('.drawer__close', drawer).focus();
  }
  function closeCart() {
    if (!drawer) return;
    drawer.classList.remove('is-open'); drawer.setAttribute('aria-hidden', 'true');
    overlay.classList.remove('is-open'); document.body.classList.remove('no-scroll');
    if (lastOpener && lastOpener.focus) lastOpener.focus();
  }

  function shipBar(total) {
    var t = config.threshold || 0;
    if (!t) return '';
    var pct = Math.min(100, Math.round((total / t) * 100));
    var left = t - total;
    var text = left > 0 ? 'You\'re <strong>' + money(left) + '</strong> away from free US shipping.' : '<strong>Free US shipping unlocked.</strong> Nice.';
    return '<div class="ship-bar"><p class="ship-bar__text">' + text + '</p><div class="ship-bar__track" role="progressbar" aria-label="Progress to free shipping" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><div class="ship-bar__fill" style="width:' + pct + '%"></div></div></div>';
  }

  function renderCart(cart) {
    $$('.cart-count').forEach(function (el) { el.textContent = cart.item_count; el.hidden = cart.item_count === 0; });
    var body = $('#cart-body'), foot = $('#cart-foot');
    if (!body) return;
    if (!cart.item_count) {
      body.innerHTML = shipBar(0) + '<div class="empty"><p>Your cart is empty. Your trunk probably is too.</p><a class="btn btn-secondary" href="' + ROOT + 'collections/bundles">See the kits</a></div>';
      foot.innerHTML = '';
      return;
    }
    var inCart = {};
    cart.items.forEach(function (i) {
      inCart[i.handle] = true;
      ((config.bundles || {})[i.handle] || []).forEach(function (h) { inCart[h] = true; });
    });
    var addons = (config.addons || []).filter(function (a) { return a.available && !inCart[a.handle]; }).slice(0, 2);

    body.innerHTML = shipBar(cart.total_price) + cart.items.map(function (i) {
      return '<div class="line">' +
        (i.image ? '<img src="' + esc(i.image + (i.image.indexOf('?') > -1 ? '&' : '?') + 'width=144') + '" alt="" width="72" height="72" loading="lazy">' : '<span></span>') +
        '<div><a class="line__name" href="' + esc(i.url) + '">' + esc(i.product_title) + '</a>' +
        (i.product_has_only_default_variant ? '' : '<div class="line__variant">' + esc(i.variant_title) + '</div>') +
        '<div class="line__controls"><div class="qty qty--sm"><button type="button" data-change="' + esc(i.key) + '" data-qty="' + (i.quantity - 1) + '" aria-label="Decrease quantity of ' + esc(i.product_title) + '">−</button>' +
        '<input type="text" value="' + i.quantity + '" aria-label="Quantity" readonly>' +
        '<button type="button" data-change="' + esc(i.key) + '" data-qty="' + (i.quantity + 1) + '" aria-label="Increase quantity of ' + esc(i.product_title) + '">+</button></div>' +
        '<button class="link-btn line__remove" type="button" data-change="' + esc(i.key) + '" data-qty="0">Remove</button></div></div>' +
        '<div class="line__price">' + money(i.final_line_price) + '</div></div>';
    }).join('') +
      (addons.length ? '<div class="addons"><h3>Worth adding</h3>' + addons.map(function (a) {
        return '<div class="addon">' + (a.image ? '<img src="https:' + esc(a.image) + '" alt="" width="56" height="56" loading="lazy">' : '<span></span>') +
          '<div><div class="addon__name">' + esc(a.title) + '</div><div class="addon__price">' + money(a.price) + '</div></div>' +
          '<button class="btn btn-secondary btn-sm" type="button" data-addon="' + a.variantId + '" aria-label="Add ' + esc(a.title) + ' to cart">Add</button></div>';
      }).join('') + '</div>' : '');

    foot.innerHTML = '<div class="subtotal"><span>Subtotal</span><span>' + money(cart.total_price) + '</span></div>' +
      '<p class="tax-note">Shipping and sales tax are calculated at checkout.</p>' +
      '<form action="' + esc(config.cartUrl || ROOT + 'cart') + '" method="post"><button class="btn btn-primary btn-block" type="submit" name="checkout">Checkout</button></form>' +
      '<p class="small" style="text-align:center;margin:10px 0 0"><button class="link-btn" type="button" data-close-cart>Keep shopping</button></p>';
  }

  function refreshCart() { return api('cart.js').then(function (c) { renderCart(c); return c; }); }

  function addToCart(variantId, qty) {
    return api('cart/add.js', { items: [{ id: Number(variantId), quantity: qty || 1 }] })
      .then(refreshCart)
      .catch(function (err) {
        alert((err && (err.description || err.message)) || 'Could not add that to the cart.');
        throw err;
      });
  }

  if (drawer) {
    overlay.addEventListener('click', closeCart);
    $('.drawer__close', drawer).addEventListener('click', closeCart);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && drawer.classList.contains('is-open')) closeCart(); });
    drawer.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-close-cart')) closeCart();
      if (b.hasAttribute('data-change')) {
        b.disabled = true;
        api('cart/change.js', { id: b.getAttribute('data-change'), quantity: Number(b.getAttribute('data-qty')) }).then(renderCart);
      }
      if (b.hasAttribute('data-addon')) { b.disabled = true; addToCart(b.getAttribute('data-addon'), 1); }
    });
    $$('.cart-toggle').forEach(function (a) {
      a.addEventListener('click', function (e) { e.preventDefault(); refreshCart(); openCart(); });
    });
    refreshCart();
  }

  // Quick add buttons on product cards and bundle cards
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-quick-add]');
    if (!b) return;
    e.preventDefault();
    b.disabled = true;
    addToCart(b.getAttribute('data-quick-add'), 1).then(openCart).finally(function () { b.disabled = false; });
  });

  /* ---------------- product form + variants ---------------- */
  $$('[data-product-section]').forEach(function (section) {
    var form = $('[data-product-form]', section) || $('form[action*="/cart/add"]', section);
    var json = $('[data-product-json]', section.parentNode) || $('[data-product-json]');
    var variants = [];
    try { variants = JSON.parse(json.textContent); } catch (e) {}
    var idInput = form && $('[data-variant-id]', form);
    var atc = form && $('[data-atc]', form);
    var buyNow = form && $('[data-buy-now]', form);

    function currentVariant() {
      var selected = $$('input[data-option-index]:checked', section).sort(function (a, b) {
        return a.getAttribute('data-option-index') - b.getAttribute('data-option-index');
      }).map(function (i) { return i.value; });
      if (!selected.length) return variants[0];
      return variants.find(function (v) { return v.options.every(function (o, i) { return o === selected[i]; }); });
    }

    function onVariantChange() {
      var v = currentVariant();
      $$('input[data-option-index]:checked', section).forEach(function (i) {
        var label = $('[data-option-label="' + i.getAttribute('data-option-index') + '"]', section);
        if (label) label.textContent = i.value;
      });
      if (!v) { if (atc) { atc.disabled = true; atc.textContent = 'Unavailable'; } return; }
      idInput.value = v.id;
      $$('[data-price]').forEach(function (el) { el.textContent = money(v.price); });
      var sku = $('[data-sku]', section); if (sku) sku.textContent = v.sku || '';
      if (atc && !buyNow) { atc.disabled = !v.available; atc.textContent = v.available ? 'Add to cart' : 'Sold out'; }
      if (buyNow) buyNow.disabled = !v.available;
      var url = new URL(location.href); url.searchParams.set('variant', v.id); history.replaceState(null, '', url);
    }
    $$('input[data-option-index]', section).forEach(function (i) { i.addEventListener('change', onVariantChange); });

    var qty = $('[data-qty]', section);
    var dec = $('[data-qty-dec]', section), inc = $('[data-qty-inc]', section);
    if (dec) dec.addEventListener('click', function () { qty.value = Math.max(1, (+qty.value || 1) - 1); });
    if (inc) inc.addEventListener('click', function () { qty.value = Math.min(99, (+qty.value || 1) + 1); });

    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (atc) atc.disabled = true;
        addToCart(idInput.value, +(qty && qty.value) || 1).then(function () {
          if (buyNow) { location.href = ROOT + 'checkout'; return; }
          openCart();
        }).finally(function () { if (atc && !buyNow) atc.disabled = false; });
      });
    }

    // Sticky add-to-cart bar
    var sticky = $('#sticky-atc'), stickyBtn = $('#sticky-btn'), buyRow = $('#buy-row', section);
    if (sticky && buyRow && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        var en = entries[0];
        var show = !en.isIntersecting && en.boundingClientRect.top < 0;
        sticky.classList.toggle('is-visible', show);
        sticky.setAttribute('aria-hidden', show ? 'false' : 'true');
        stickyBtn.tabIndex = show ? 0 : -1;
      }).observe(buyRow);
      stickyBtn.addEventListener('click', function () { form.requestSubmit ? form.requestSubmit() : form.submit(); });
    }
  });

  /* ---------------- gallery ---------------- */
  var track = $('#g-track');
  if (track) {
    $$('.gallery__thumb').forEach(function (b) {
      b.addEventListener('click', function () { track.scrollTo({ left: +b.getAttribute('data-slide') * track.clientWidth, behavior: 'smooth' }); });
    });
    track.addEventListener('scroll', function () {
      var i = Math.round(track.scrollLeft / track.clientWidth);
      $$('.gallery__thumb').forEach(function (b, j) { b.setAttribute('aria-current', i === j ? 'true' : 'false'); });
    }, { passive: true });
  }

  /* ---------------- video slot (YouTube click-to-load) ---------------- */
  $$('[data-video-play]').forEach(function (b) {
    b.addEventListener('click', function () {
      var slot = b.closest('[data-video-url]');
      var url = slot.getAttribute('data-video-url');
      var yt = url.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/);
      if (yt) {
        slot.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + yt[1] + '?autoplay=1&rel=0" title="Product video" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
      } else if (/\.(mp4|webm)(\?|$)/i.test(url)) {
        slot.innerHTML = '<video src="' + esc(url) + '" controls autoplay playsinline></video>';
      } else {
        window.open(url, '_blank', 'noopener');
      }
    });
  });

  /* ---------------- collection filters: auto-submit ---------------- */
  var filters = $('#collection-filters');
  if (filters) {
    var t;
    filters.addEventListener('change', function (e) {
      clearTimeout(t);
      t = setTimeout(function () { filters.submit(); }, e.target.type === 'number' ? 600 : 0);
    });
  }
})();
