(function () {
  'use strict';

  var STORAGE_KEY = 'nitiva_cookie_consent';
  var PIXEL_ID = '164438667301853';
  var PIXEL_SRC = 'https://connect.facebook.net/en_US/fbevents.js';
  var CLARITY_ID = 'zi6zov6u2y';
  var GA_ID = 'G-NG13NNVKV7';
  var gaStarted = false;
  var LEAD_NAMES = { kontrola_webu: 1, kontakt: 1, objednavka: 1 };
  var firedLeads = Object.create(null);
  var pixelStarted = false;
  var clarityStarted = false;
  var pageViewSent = false;
  var banner = null;
  var CONSENT_DENIED = {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    functionality_storage: 'denied',
    personalization_storage: 'denied',
    security_storage: 'denied'
  };

  // Block GA hits and the _ga cookie until analytics consent is granted.
  window['ga-disable-' + GA_ID] = true;
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  // Consent Mode v2: every storage type denied before any gtag('config').
  gtag('consent', 'default', CONSENT_DENIED);
  gtag('set', 'ads_data_redaction', true);

  function isEnglish() {
    var path = location.pathname || '/';
    return path === '/en' || path.indexOf('/en/') === 0;
  }

  function isSlovak() {
    var path = location.pathname || '/';
    return path === '/sk' || path.indexOf('/sk/') === 0;
  }

  function readChoice() {
    try {
      var value = localStorage.getItem(STORAGE_KEY);
      if (value === 'accepted' || value === 'rejected') return value;
    } catch (e) {}
    return null;
  }

  function writeChoice(choice) {
    try {
      localStorage.setItem(STORAGE_KEY, choice);
    } catch (e) {}
  }

  function eventId() {
    try {
      if (window.crypto && typeof window.crypto.randomUUID === 'function') {
        return window.crypto.randomUUID();
      }
    } catch (e) {}
    var bytes = new Uint8Array(16);
    var i;
    if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
      window.crypto.getRandomValues(bytes);
    } else {
      for (i = 0; i < 16; i++) bytes[i] = Math.floor(Math.random() * 256);
    }
    bytes[6] = (bytes[6] & 15) | 64;
    bytes[8] = (bytes[8] & 63) | 128;
    var hex = [];
    for (i = 0; i < 16; i++) hex.push((bytes[i] + 256).toString(16).slice(1));
    return hex.slice(0, 4).join('') + '-' + hex.slice(4, 6).join('') + '-' + hex.slice(6, 8).join('') + '-' + hex.slice(8, 10).join('') + '-' + hex.slice(10, 16).join('');
  }

  function expireCookie(name) {
    var host = location.hostname || '';
    var domains = ['', host];
    if (host.indexOf('.') > 0) domains.push('.' + host);
    var parts = host.split('.');
    if (parts.length > 2) domains.push('.' + parts.slice(-2).join('.'));
    var seen = Object.create(null);
    domains.forEach(function (domain) {
      if (seen[domain]) return;
      seen[domain] = 1;
      document.cookie = name + '=; Max-Age=0; path=/' + (domain ? '; domain=' + domain : '');
    });
  }

  function clearMetaCookies() {
    expireCookie('_fbp');
    expireCookie('_fbc');
  }

  function loadPixel() {
    if (readChoice() !== 'accepted' || pixelStarted) return;
    pixelStarted = true;
    (function (f, b, e, v, n, t, s) {
      if (f.fbq) return;
      n = f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      };
      if (!f._fbq) f._fbq = n;
      n.push = n;
      n.loaded = !0;
      n.version = '2.0';
      n.queue = [];
      t = b.createElement(e);
      t.async = !0;
      t.src = v;
      t.onload = function () {
        if (readChoice() !== 'accepted' || pageViewSent) {
          if (readChoice() !== 'accepted') {
            try { f.fbq('consent', 'revoke'); } catch (err) {}
          }
          return;
        }
        pageViewSent = true;
        f.fbq('track', 'PageView');
      };
      s = b.getElementsByTagName(e)[0];
      if (s && s.parentNode) s.parentNode.insertBefore(t, s);
      else (b.head || b.documentElement).appendChild(t);
    })(window, document, 'script', PIXEL_SRC);
    window.fbq.disablePushState = true;
    window.fbq('set', 'autoConfig', false, PIXEL_ID);
    window.fbq('init', PIXEL_ID);
  }

  function loadClarity() {
    if (readChoice() !== 'accepted' || clarityStarted) return;
    clarityStarted = true;
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
      y = l.getElementsByTagName(r)[0];
      if (y && y.parentNode) y.parentNode.insertBefore(t, y);
      else (l.head || l.documentElement).appendChild(t);
    })(window, document, 'clarity', 'script', CLARITY_ID);
  }

  function clearClarityCookies() {
    expireCookie('_clck');
    expireCookie('_clsk');
  }

  function revokeClarity() {
    if (typeof window.clarity === 'function') {
      try { window.clarity('consent', false); } catch (e) {}
    }
    clearClarityCookies();
  }

  function loadGa(resendPageView) {
    if (readChoice() !== 'accepted') return;
    window['ga-disable-' + GA_ID] = false;
    gtag('consent', 'update', { analytics_storage: 'granted' });
    if (gaStarted) {
      if (resendPageView) gtag('event', 'page_view');
      return;
    }
    gaStarted = true;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    (document.head || document.documentElement).appendChild(s);
    gtag('js', new Date());
    gtag('config', GA_ID, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
  }

  function revokeGa() {
    window['ga-disable-' + GA_ID] = true;
    gtag('consent', 'update', {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      functionality_storage: 'denied',
      personalization_storage: 'denied',
      security_storage: 'denied'
    });
    expireCookie('_ga');
    expireCookie('_ga_' + GA_ID.replace('G-', ''));
    expireCookie('_gid');
    expireCookie('_gat');
  }

  function trackGa(name, params) {
    if (readChoice() !== 'accepted') return;
    loadGa(false);
    gtag('event', name, params || {});
  }

  window.nitivaTrackLead = function (formId) {
    var params = {};
    if (formId) params.form_id = String(formId).replace(/[^a-z0-9_-]/gi, '').slice(0, 40);
    trackGa('generate_lead', params);
  };

  function contactClick(href) {
    var value = href || '';
    var lower = value.toLowerCase();
    var kind = '';
    var domain = '';
    var host = '';
    if (lower.indexOf('mailto:') === 0) {
      kind = 'email';
      domain = 'mailto';
    } else if (lower.indexOf('tel:') === 0) {
      kind = 'phone';
      domain = 'tel';
    } else {
      try { host = new URL(value, location.href).hostname.toLowerCase(); } catch (e) { host = ''; }
      if (host === 'wa.me' || host.slice(-6) === '.wa.me' || host === 'api.whatsapp.com' || host === 'web.whatsapp.com') {
        kind = 'whatsapp';
        domain = host;
      }
    }
    if (!kind) return null;
    return {
      link_url: value.split('#')[0].split('?')[0],
      link_domain: domain,
      outbound: kind === 'whatsapp',
      contact_method: kind
    };
  }

  document.addEventListener('click', function (event) {
    var el = event.target;
    if (!el) return;
    if (el.nodeType !== 1) el = el.parentElement;
    if (!el || !el.closest) return;
    var link = el.closest('a[href]');
    if (!link) return;
    var params = contactClick(link.getAttribute('href') || '');
    if (!params) return;
    trackGa('click', params);
  }, true);

  function grantAgain() {
    if (pixelStarted && typeof window.fbq === 'function') {
      try { window.fbq('consent', 'grant'); } catch (e) {}
      if (!pageViewSent && window.fbq.callMethod) {
        pageViewSent = true;
        window.fbq('track', 'PageView');
      }
    }
    if (clarityStarted && typeof window.clarity === 'function') {
      try { window.clarity('consent', true); } catch (e) {}
    }
  }

  function revokePixel() {
    if (typeof window.fbq === 'function') {
      try { window.fbq('consent', 'revoke'); } catch (e) {}
    }
    clearMetaCookies();
  }

  window.nitivaMetaEventId = function () {
    if (readChoice() !== 'accepted') return '';
    return eventId();
  };

  window.nitivaFireLead = function (contentName, id) {
    if (readChoice() !== 'accepted') return;
    if (!LEAD_NAMES[contentName] || !id || firedLeads[id]) return;
    firedLeads[id] = 1;
    loadPixel();
    if (typeof window.fbq !== 'function') return;
    window.fbq('track', 'Lead', { content_name: contentName }, { eventID: id });
  };

  function text() {
    if (isEnglish()) {
      return {
        label: 'Cookie consent',
        body: 'We turn on marketing and analytics cookies (Meta Pixel, Microsoft Clarity and Google Analytics) only if you accept them. They measure how well our ads work and how many people visit, and they help improve the site. Without consent they stay off, and we do not send form details to Meta.',
        details: ' Details: ',
        policy: 'Privacy policy',
        policyHref: '/en/privacy/',
        accept: 'Accept',
        reject: 'Reject',
        short: 'Meta Pixel, Clarity and Google Analytics measure ads and visits and run only if you accept. ',
        policyShort: 'Details',
        settings: 'Cookie settings',
        accepted: 'Current choice: accepted.',
        rejected: 'Current choice: rejected.'
      };
    }
    if (isSlovak()) {
      return {
        label: 'Súhlas s cookies',
        body: 'Marketingové a analytické cookies (Meta Pixel, Microsoft Clarity a Google Analytics) zapnem, len keď ich prijmete. Slúžia na meranie účinnosti reklamy a návštevnosti a na zlepšenie webu. Bez súhlasu sa nespustia a údaje z formulárov do Mety neposielam.',
        details: ' Podrobnosti: ',
        policy: 'Zásady ochrany osobných údajov',
        policyHref: '/sk/ochrana-osobnych-udajov/',
        accept: 'Prijať',
        reject: 'Odmietnuť',
        short: 'Meta Pixel, Clarity a Google Analytics merajú reklamu a návštevnosť, zapnem ich len s\u00a0vaším súhlasom. ',
        policyShort: 'Podrobnosti',
        settings: 'Nastavenie cookies',
        accepted: 'Aktuálna voľba: prijaté.',
        rejected: 'Aktuálna voľba: odmietnuté.'
      };
    }
    return {
      label: 'Souhlas s cookies',
      body: 'Marketingové a analytické cookies (Meta Pixel, Microsoft Clarity a Google Analytics) zapnu, jen když je přijmete. Slouží k měření účinnosti reklamy a návštěvnosti a ke zlepšení webu. Bez souhlasu se nespustí a do Meta neposílám údaje z formulářů.',
      details: ' Podrobnosti: ',
      policy: 'Zásady ochrany osobních údajů',
      policyHref: '/ochrana-osobnich-udaju/',
      accept: 'Přijmout',
      reject: 'Odmítnout',
      short: 'Meta Pixel, Clarity a Google Analytics měří reklamu a návštěvnost, zapnu je jen s\u00a0vaším souhlasem. ',
      policyShort: 'Podrobnosti',
      settings: 'Nastavení cookies',
      accepted: 'Aktuální volba: přijato.',
      rejected: 'Aktuální volba: odmítnuto.'
    };
  }

  function ensureStyle() {
    if (document.getElementById('nitiva-consent-style')) return;
    var style = document.createElement('style');
    style.id = 'nitiva-consent-style';
    style.textContent = [
      '#nitiva-consent{position:fixed;z-index:2147483647;left:12px;right:12px;bottom:12px;margin:0 auto;max-width:720px;box-sizing:border-box;background:#0E1727;color:#F7F5F0;border-radius:16px;padding:18px 18px 16px;box-shadow:0 18px 50px rgba(14,23,39,.35);font:16px/1.45 Inter,system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif}',
      '#nitiva-consent[hidden]{display:none}',
      '#nitiva-consent p{margin:0 0 10px}',
      '#nitiva-consent a{color:#D9FF6F}',
      '#nitiva-consent .nitiva-consent-status{min-height:0;margin:0 0 12px;font-size:14px;color:#D9FF6F}',
      '#nitiva-consent .nitiva-consent-status:empty{display:none}',
      '#nitiva-consent .nitiva-consent-actions{display:flex;gap:10px}',
      '#nitiva-consent .nitiva-consent-btn{flex:1 1 0;min-width:0;appearance:none;border:0;cursor:pointer;background:#F7F5F0;color:#0E1727;font:inherit;font-weight:800;font-size:16px;line-height:1.2;padding:12px 16px;border-radius:12px;text-align:center}',
      '#nitiva-consent .nitiva-consent-btn:hover,#nitiva-consent .nitiva-consent-btn:focus-visible{background:#D9FF6F}',
      '#nitiva-consent .nitiva-consent-btn:focus-visible{outline:3px solid #D9FF6F;outline-offset:2px}',
      'button.nitiva-cookie-settings{appearance:none;background:transparent;border:0;padding:0;margin:0;font:inherit;font-weight:800;color:inherit;text-decoration:underline;text-underline-offset:3px;cursor:pointer}',
      '.nitiva-cookie-settings-row{margin:12px 0 0}',
      '#nitiva-consent .nitiva-consent-short{display:none}',
      '@media (max-width:640px){#nitiva-consent{left:8px;right:8px;bottom:8px;padding:12px 12px 12px;border-radius:14px;font-size:14px;line-height:1.4}#nitiva-consent p{margin:0 0 10px}#nitiva-consent .nitiva-consent-long{display:none}#nitiva-consent .nitiva-consent-short{display:inline}#nitiva-consent .nitiva-consent-status{font-size:13px;margin:0 0 8px}#nitiva-consent .nitiva-consent-actions{gap:8px}#nitiva-consent .nitiva-consent-btn{font-size:15px;padding:11px 10px;border-radius:10px}}'
    ].join('');
    document.head.appendChild(style);
  }

  var padSaved = null;
  var hiddenFloats = [];
  function hideFloats() {
    Array.prototype.forEach.call(document.body.querySelectorAll('*'), function (el) {
      if (el === banner || (banner && banner.contains(el)) || el.hasAttribute('data-consent-hide')) return;
      var cs = getComputedStyle(el);
      if (cs.position !== 'fixed' || cs.bottom === 'auto') return;
      if ((parseFloat(cs.bottom) || 0) > window.innerHeight / 2) return;
      if (el.offsetHeight > window.innerHeight * 0.4) return;
      hiddenFloats.push([el, el.style.visibility]);
      el.setAttribute('data-consent-hide', '');
      el.style.visibility = 'hidden';
    });
  }
  function showFloats() {
    hiddenFloats.forEach(function (item) { item[0].style.visibility = item[1]; item[0].removeAttribute('data-consent-hide'); });
    hiddenFloats = [];
  }
  function syncPad() {
    if (!document.body) return;
    if (banner && !banner.hidden) {
      if (padSaved === null) padSaved = document.body.style.paddingBottom || '';
      var h = banner.offsetHeight + 8;
      document.body.style.paddingBottom = h + 'px';
      hideFloats();
    } else if (padSaved !== null) {
      document.body.style.paddingBottom = padSaved;
      padSaved = null;
      showFloats();
    }
  }
  window.addEventListener('resize', syncPad);
  if (window.MutationObserver) {
    var mo = new MutationObserver(function () { if (banner && !banner.hidden) syncPad(); });
    var watch = function () { if (document.body) mo.observe(document.body, { childList: true }); };
    if (document.body) watch(); else document.addEventListener('DOMContentLoaded', watch);
  }

  function hideBanner() {
    if (banner) banner.hidden = true;
    syncPad();
  }

  function showBanner(fromSettings) {
    var copy = text();
    ensureStyle();
    if (!banner) {
      banner = document.createElement('div');
      banner.id = 'nitiva-consent';
      banner.setAttribute('role', 'region');
      banner.tabIndex = -1;
      var body = document.createElement('p');
      body.id = 'nitiva-consent-text';
      var long = document.createElement('span');
      long.className = 'nitiva-consent-long';
      long.textContent = copy.body + copy.details;
      var link = document.createElement('a');
      link.href = copy.policyHref;
      link.textContent = copy.policy;
      long.appendChild(link);
      long.appendChild(document.createTextNode('.'));
      var short = document.createElement('span');
      short.className = 'nitiva-consent-short';
      short.appendChild(document.createTextNode(copy.short));
      var linkShort = document.createElement('a');
      linkShort.href = copy.policyHref;
      linkShort.textContent = copy.policyShort;
      short.appendChild(linkShort);
      short.appendChild(document.createTextNode('.'));
      body.appendChild(long);
      body.appendChild(short);
      var status = document.createElement('p');
      status.className = 'nitiva-consent-status';
      status.id = 'nitiva-consent-status';
      var actions = document.createElement('div');
      actions.className = 'nitiva-consent-actions';
      ['accepted', 'rejected'].forEach(function (choice) {
        var button = document.createElement('button');
        button.type = 'button';
        button.className = 'nitiva-consent-btn';
        button.setAttribute('data-choice', choice);
        button.textContent = choice === 'accepted' ? copy.accept : copy.reject;
        button.addEventListener('click', function () { choose(choice); });
        actions.appendChild(button);
      });
      banner.appendChild(body);
      banner.appendChild(status);
      banner.appendChild(actions);
      document.body.insertBefore(banner, document.body.firstChild);
    }
    banner.setAttribute('aria-label', copy.label);
    var current = readChoice();
    var statusEl = document.getElementById('nitiva-consent-status');
    statusEl.textContent = fromSettings && current === 'accepted' ? copy.accepted : fromSettings && current === 'rejected' ? copy.rejected : '';
    banner.hidden = false;
    syncPad();
    if (fromSettings) banner.focus();
  }

  function choose(choice) {
    writeChoice(choice);
    hideBanner();
    if (choice === 'accepted') {
      grantAgain();
      loadPixel();
      loadClarity();
      loadGa(true);
    } else {
      revokePixel();
      revokeClarity();
      revokeGa();
    }
  }

  function bindSettings(button) {
    if (!button || button.getAttribute('data-nitiva-bound') === '1') return;
    button.setAttribute('data-nitiva-bound', '1');
    button.addEventListener('click', function (event) {
      event.preventDefault();
      showBanner(true);
    });
  }

  function ensureSettingsLink() {
    var copy = text();
    Array.prototype.forEach.call(document.querySelectorAll('.nitiva-cookie-settings'), bindSettings);
    if (document.querySelector('.nitiva-cookie-settings')) return;
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'nitiva-cookie-settings';
    button.textContent = copy.settings;
    bindSettings(button);
    var footer = document.querySelector('footer');
    var row = document.createElement('p');
    row.className = 'nitiva-cookie-settings-row';
    row.appendChild(button);
    if (footer) footer.appendChild(row);
    else document.body.appendChild(row);
  }

  function ready() {
    ensureStyle();
    ensureSettingsLink();
    if (!readChoice()) showBanner(false);
  }

  if (readChoice() === 'accepted') {
    loadPixel();
    loadClarity();
    loadGa();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready);
  else ready();
})();
