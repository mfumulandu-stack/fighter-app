/* FIGHTER Website – Interaktion (ohne Abhaengigkeiten). */
(function () {
  'use strict';
  var doc = document, html = doc.documentElement;
  var device = html.getAttribute('data-device') || 'desktop';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Datensparsames Event-Tracking: nur lokal, kein Versand. ----
     Ein spaeteres, einwilligungskonformes Analytics-Tool kann auf
     window 'fx:track' hoeren (siehe docs/website/WEBSITE_ARCHITECTURE.md). */
  window.fxEvents = window.fxEvents || [];
  function track(name, data) {
    var ev = { name: name, lang: html.lang, device: device, t: Date.now(), data: data || null };
    window.fxEvents.push(ev);
    try { window.dispatchEvent(new CustomEvent('fx:track', { detail: ev })); } catch (e) {}
  }
  doc.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-track]');
    if (a) track(a.getAttribute('data-track'), { href: a.getAttribute('href') || null });
  });
  track('page_view', { path: location.pathname });

  /* ---- Sprache merken ---- */
  doc.querySelectorAll('[data-lang]').forEach(function (a) {
    a.addEventListener('click', function () {
      try { localStorage.setItem('fx_site_lang', a.getAttribute('data-lang')); } catch (e) {}
      track('language_select', { lang: a.getAttribute('data-lang') });
    });
  });

  /* ---- Navigation ---- */
  var navWrap = doc.querySelector('[data-nav]');
  var toggle = doc.querySelector('.nav-toggle');
  var menu = doc.getElementById('mobile-menu');
  function setMenu(open) {
    if (!toggle || !menu) return;
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', toggle.getAttribute(open ? 'data-label-close' : 'data-label-open'));
    menu.hidden = !open;
    if (open) { var f = menu.querySelector('a'); if (f) f.focus(); }
  }
  if (toggle) {
    toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setMenu(false); toggle.focus(); }
    });
    window.addEventListener('resize', function () { if (window.innerWidth > 1060) setMenu(false); });
  }
  function onScroll() { if (navWrap) navWrap.classList.toggle('scrolled', window.scrollY > 24); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---- Einblenden beim Scrollen ---- */
  var rev = doc.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rev.forEach(function (el) { io.observe(el); });
  } else { rev.forEach(function (el) { el.classList.add('in'); }); }

  /* ---- App-Leiste: geraetabhaengig, erst nach dem Hero, nie ueber dem Footer ---- */
  var bar = doc.querySelector('[data-appbar]');
  if (bar) {
    var closed = false;
    try { closed = sessionStorage.getItem('fx_bar_closed') === '1'; } catch (e) {}
    var cta = bar.querySelector('.appbar-cta');
    cta.href = cta.getAttribute('data-' + device + '-href');
    cta.textContent = cta.getAttribute('data-' + device + '-label');
    if (!closed) {
      bar.hidden = false; bar.classList.add('off'); doc.body.classList.add('has-bar');
      var heroEl = doc.querySelector('.hero, .phead'), footEl = doc.querySelector('.footer');
      var pastHero = !heroEl, atFoot = false, menuOpen = false;
      var upd = function () { bar.classList.toggle('off', !pastHero || atFoot || menuOpen); bar.setAttribute('aria-hidden', (!pastHero || atFoot) ? 'true' : 'false');
        bar.querySelectorAll('a,button').forEach(function (x) { x.tabIndex = (!pastHero || atFoot) ? -1 : 0; }); };
      if ('IntersectionObserver' in window) {
        if (heroEl) new IntersectionObserver(function (es) { pastHero = !es[0].isIntersecting; upd(); }, { threshold: 0.35 }).observe(heroEl);
        if (footEl) new IntersectionObserver(function (es) { atFoot = es[0].isIntersecting; upd(); }).observe(footEl);
      } else { pastHero = true; }
      if (toggle) toggle.addEventListener('click', function () { menuOpen = toggle.getAttribute('aria-expanded') === 'true'; upd(); });
      upd();
      bar.querySelector('.appbar-close').addEventListener('click', function () {
        bar.hidden = true; doc.body.classList.remove('has-bar');
        try { sessionStorage.setItem('fx_bar_closed', '1'); } catch (e) {}
        track('appbar_close');
      });
    }
  }

  /* ---- App-Showcase ---- */
  var sc = doc.querySelector('[data-showcase]');
  if (sc) {
    var tabs = [].slice.call(sc.querySelectorAll('[role=tab]'));
    var screens = [].slice.call(sc.querySelectorAll('.sc-screen'));
    var panels = [].slice.call(sc.querySelectorAll('[role=tabpanel]'));
    var cur = 0;
    var show = function (i, focus) {
      i = (i + tabs.length) % tabs.length; cur = i;
      tabs.forEach(function (t, k) { t.setAttribute('aria-selected', k === i ? 'true' : 'false'); t.tabIndex = k === i ? 0 : -1; });
      screens.forEach(function (s, k) { s.classList.toggle('on', k === i); });
      panels.forEach(function (p, k) { p.hidden = k !== i; });
      if (focus) tabs[i].focus();
      tabs[i].scrollIntoView && window.innerWidth < 960 && tabs[i].scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduce ? 'auto' : 'smooth' });
      track('feature_view', { feature: tabs[i].id.replace('tab-', '') });
    };
    tabs.forEach(function (t, k) {
      t.addEventListener('click', function () { show(k); });
      t.addEventListener('keydown', function (e) {
        var d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (d) { e.preventDefault(); show(cur + d, true); }
        if (e.key === 'Home') { e.preventDefault(); show(0, true); }
        if (e.key === 'End') { e.preventDefault(); show(tabs.length - 1, true); }
      });
    });
    sc.querySelector('.sc-prev').addEventListener('click', function () { show(cur - 1); });
    sc.querySelector('.sc-next').addEventListener('click', function () { show(cur + 1); });
    var phone = sc.querySelector('.sc-phone'), x0 = null, y0 = null;
    phone.addEventListener('pointerdown', function (e) { x0 = e.clientX; y0 = e.clientY; });
    phone.addEventListener('pointerup', function (e) {
      if (x0 === null) return;
      var dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) show(cur + (dx < 0 ? 1 : -1));
    });
  }

  /* ---- FAQ ---- */
  doc.querySelectorAll('.faq-item button').forEach(function (b) {
    b.addEventListener('click', function () {
      var open = b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
      doc.getElementById(b.getAttribute('aria-controls')).hidden = !open;
      if (open) track('faq_open', { q: b.id });
    });
  });

  /* ---- Partnerformular: Validierung + E-Mail-Entwurf (kein Backend) ---- */
  var form = doc.querySelector('[data-partner-form]');
  if (form) {
    var D = function (k) { return form.getAttribute('data-' + k); };
    var setErr = function (name, msg) {
      var el = form.querySelector('[name=' + name + ']'), e = doc.getElementById('e-' + name);
      if (!el || !e) return;
      if (msg) { el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', 'e-' + name); e.textContent = msg; e.hidden = false; }
      else { el.removeAttribute('aria-invalid'); el.removeAttribute('aria-describedby'); e.hidden = true; }
    };
    var clean = function (v) { return String(v || '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, 3000); };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = form.elements, bad = [];
      ['company', 'person', 'email', 'city', 'category', 'message'].forEach(function (n) {
        var ok = clean(f[n].value).length > 0; setErr(n, ok ? '' : D('err-required')); if (!ok) bad.push(n);
      });
      if (clean(f.email.value) && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean(f.email.value))) { setErr('email', D('err-email')); bad.push('email'); }
      if (!f.privacy.checked) { setErr('privacy', D('err-privacy')); bad.push('privacy'); } else setErr('privacy', '');
      var sum = form.querySelector('.form-summary'), ok = form.querySelector('.form-ok');
      ok.hidden = true;
      if (bad.length) { sum.textContent = D('err-summary'); sum.hidden = false; form.querySelector('[name=' + bad[0] + ']').focus(); return; }
      sum.hidden = true;
      var body = [
        D('l-company') + ': ' + clean(f.company.value),
        D('l-person') + ': ' + clean(f.person.value),
        D('l-email') + ': ' + clean(f.email.value),
        D('l-website') + ': ' + (clean(f.website.value) || '–'),
        D('l-city') + ': ' + clean(f.city.value),
        D('l-category') + ': ' + clean(f.category.value),
        '', clean(f.message.value)
      ].join('\n');
      var href = 'mailto:' + D('to') + '?subject=' + encodeURIComponent(D('subject') + ' – ' + clean(f.company.value)) + '&body=' + encodeURIComponent(body);
      track('partner_inquiry_mailto', { category: clean(f.category.value) });
      window.location.href = href;
      ok.hidden = false;
    });
  }
})();
