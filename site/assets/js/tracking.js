/* =========================================================
   Cold Start Supply — tracking layer
   ---------------------------------------------------------
   PLACEHOLDER SCRIPT SLOTS for:
     • Meta Pixel (+ Conversions API via server/meta-capi-worker.js)
     • TikTok Pixel
     • Google Analytics 4
   IDs live in data/store.json → settings.tracking.
   Nothing loads until the visitor accepts cookies.
   Global Privacy Control (GPC) is honored as "decline".

   Events fired by the site (one call, mapped to every platform):
     view_content      → Meta ViewContent / TikTok ViewContent / GA4 view_item
     add_to_cart       → Meta AddToCart / TikTok AddToCart / GA4 add_to_cart
     initiate_checkout → Meta InitiateCheckout / TikTok InitiateCheckout / GA4 begin_checkout
     purchase          → Meta Purchase / TikTok CompletePayment / GA4 purchase

   QA: add ?debug=1 to any URL to see events in an on-page panel.
   ========================================================= */
(function () {
  'use strict';

  var CONSENT_KEY = 'css_consent';          // 'granted' | 'denied'
  var DEBUG_KEY = 'css_debug';
  var LOG_KEY = 'css_event_log';

  var cfg = {};
  var loaded = false;
  var T = (window.CSTrack = {});

  /* ---------- consent ---------- */
  T.getConsent = function () {
    var v = null;
    try { v = localStorage.getItem(CONSENT_KEY); } catch (e) {}
    if (!v && navigator.globalPrivacyControl === true) return 'denied';
    return v;
  };
  T.setConsent = function (value) {
    try { localStorage.setItem(CONSENT_KEY, value); } catch (e) {}
    log('consent', { value: value });
    if (value === 'granted') loadAll();
    if (value === 'denied' && loaded) {
      // Pixels already loaded this page view stop on next navigation.
      log('consent', { note: 'Pixels will not load on the next page.' });
    }
  };

  /* ---------- debug ---------- */
  var debugOn = false;
  function initDebug() {
    var qs = new URLSearchParams(location.search);
    if (qs.get('debug') === '1') sessionStorage.setItem(DEBUG_KEY, '1');
    if (qs.get('debug') === '0') sessionStorage.removeItem(DEBUG_KEY);
    debugOn = sessionStorage.getItem(DEBUG_KEY) === '1';
    if (debugOn) renderPanel();
  }
  function log(name, data) {
    if (!(cfg.debug || debugOn)) return;
    try { console.info('[CSTrack]', name, data); } catch (e) {}
    if (!debugOn) return;
    var list = JSON.parse(sessionStorage.getItem(LOG_KEY) || '[]');
    list.unshift({ t: new Date().toLocaleTimeString(), name: name, data: data });
    sessionStorage.setItem(LOG_KEY, JSON.stringify(list.slice(0, 40)));
    renderPanel();
  }
  function renderPanel() {
    var el = document.getElementById('debug-panel');
    if (!el) {
      el = document.createElement('div');
      el.id = 'debug-panel';
      el.className = 'debug-panel';
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    var list = JSON.parse(sessionStorage.getItem(LOG_KEY) || '[]');
    var status = 'consent=' + (T.getConsent() || 'unset') +
      ' | meta=' + (cfg.metaPixelId ? 'on' : 'no id') +
      ' | tiktok=' + (cfg.tiktokPixelId ? 'on' : 'no id') +
      ' | ga4=' + (cfg.ga4MeasurementId ? 'on' : 'no id') +
      ' | capi=' + (cfg.metaCapiEndpoint ? 'on' : 'no endpoint');
    el.innerHTML = '<button type="button" id="debug-clear">clear</button><b>Tracking debug</b><div>' + status + '</div>' +
      list.map(function (e) {
        return '<div><b>' + escapeHtml(e.t + ' ' + e.name) + '</b> ' + escapeHtml(JSON.stringify(e.data)) + '</div>';
      }).join('');
    document.getElementById('debug-clear').onclick = function () { sessionStorage.removeItem(LOG_KEY); renderPanel(); };
  }
  function escapeHtml(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- PLACEHOLDER SCRIPT SLOT: Meta Pixel ---------- */
  function loadMeta(id) {
    /* eslint-disable */
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
    n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
    document,'script','https://connect.facebook.net/en_US/fbevents.js');
    /* eslint-enable */
    window.fbq('init', id);
    window.fbq('track', 'PageView');
  }

  /* ---------- PLACEHOLDER SCRIPT SLOT: TikTok Pixel ---------- */
  function loadTikTok(id) {
    /* eslint-disable */
    !function (w, d, t) {
      w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie","holdConsent","revokeConsent","grantConsent"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},ttq.load=function(e,n){var r="https://analytics.tiktok.com/i18n/pixel/events.js";ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=r,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};var o=document.createElement("script");o.type="text/javascript",o.async=!0,o.src=r+"?sdkid="+e+"&lib="+t;var a=document.getElementsByTagName("script")[0];a.parentNode.insertBefore(o,a)};
      ttq.load(id);
      ttq.page();
    }(window, document, 'ttq');
    /* eslint-enable */
  }

  /* ---------- PLACEHOLDER SCRIPT SLOT: Google Analytics 4 ---------- */
  function loadGA4(id) {
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', id);
  }

  function loadAll() {
    if (loaded) return;
    loaded = true;
    if (cfg.metaPixelId) loadMeta(cfg.metaPixelId);
    if (cfg.tiktokPixelId) loadTikTok(cfg.tiktokPixelId);
    if (cfg.ga4MeasurementId) loadGA4(cfg.ga4MeasurementId);
    log('pixels_loaded', {
      meta: !!cfg.metaPixelId, tiktok: !!cfg.tiktokPixelId, ga4: !!cfg.ga4MeasurementId
    });
  }

  /* ---------- event mapping ---------- */
  var MAP = {
    view_content:      { meta: 'ViewContent',      tiktok: 'ViewContent',      ga4: 'view_item' },
    add_to_cart:       { meta: 'AddToCart',        tiktok: 'AddToCart',        ga4: 'add_to_cart' },
    initiate_checkout: { meta: 'InitiateCheckout', tiktok: 'InitiateCheckout', ga4: 'begin_checkout' },
    purchase:          { meta: 'Purchase',         tiktok: 'CompletePayment',  ga4: 'purchase' }
  };

  function eventId(name) {
    return name + '.' + Date.now().toString(36) + '.' + Math.random().toString(36).slice(2, 10);
  }
  function cookie(name) {
    var m = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
    return m ? decodeURIComponent(m[1]) : undefined;
  }

  /**
   * T.event(name, payload)
   * payload = { value, currency, orderId?, items: [{ id, name, price, quantity, category, variant }] }
   */
  T.event = function (name, payload) {
    var map = MAP[name];
    if (!map) return;
    var p = payload || {};
    var items = p.items || [];
    var currency = p.currency || 'USD';
    var value = Math.round((p.value || 0) * 100) / 100;
    var id = eventId(name);

    if (T.getConsent() !== 'granted') {
      log(name + ' (not sent: no consent)', { value: value, items: items.map(function (i) { return i.id; }) });
      return;
    }

    // Meta Pixel (eventID lets Meta de-duplicate against the Conversions API copy)
    if (window.fbq) {
      window.fbq('track', map.meta, {
        content_ids: items.map(function (i) { return i.id; }),
        content_type: 'product',
        contents: items.map(function (i) { return { id: i.id, quantity: i.quantity }; }),
        num_items: items.reduce(function (n, i) { return n + i.quantity; }, 0),
        value: value,
        currency: currency
      }, { eventID: id });
    }

    // TikTok Pixel
    if (window.ttq) {
      window.ttq.track(map.tiktok, {
        contents: items.map(function (i) {
          return { content_id: i.id, content_type: 'product', content_name: i.name, quantity: i.quantity, price: i.price };
        }),
        value: value,
        currency: currency
      }, { event_id: id });
    }

    // GA4
    if (window.gtag) {
      var ga = {
        currency: currency,
        value: value,
        items: items.map(function (i) {
          return { item_id: i.id, item_name: i.name, item_category: i.category, item_variant: i.variant || undefined, price: i.price, quantity: i.quantity };
        })
      };
      if (name === 'purchase' && p.orderId) ga.transaction_id = p.orderId;
      window.gtag('event', map.ga4, ga);
    }

    // Meta Conversions API (server-side copy, same event_id)
    if (cfg.metaCapiEndpoint) {
      var body = JSON.stringify({
        event_name: map.meta,
        event_id: id,
        event_time: Math.floor(Date.now() / 1000),
        event_source_url: location.href,
        action_source: 'website',
        fbp: cookie('_fbp'),
        fbc: cookie('_fbc'),
        custom_data: {
          currency: currency,
          value: value,
          content_type: 'product',
          content_ids: items.map(function (i) { return i.id; }),
          order_id: p.orderId
        }
      });
      try {
        if (!(navigator.sendBeacon && navigator.sendBeacon(cfg.metaCapiEndpoint, new Blob([body], { type: 'application/json' })))) {
          fetch(cfg.metaCapiEndpoint, { method: 'POST', body: body, headers: { 'Content-Type': 'application/json' }, keepalive: true });
        }
      } catch (e) {}
    }

    log(name, { event_id: id, value: value, items: items.map(function (i) { return i.id + ' x' + i.quantity; }) });
  };

  T.init = function (settings) {
    cfg = (settings && settings.tracking) || {};
    initDebug();
    if (T.getConsent() === 'granted') loadAll();
  };
})();
