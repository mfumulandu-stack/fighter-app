#!/usr/bin/env node
// Statischer Build der FIGHTER-Website ohne Abhaengigkeiten (nur Node >= 18).
//   node website/scripts/build.mjs            -> Staging (noindex)
//   SITE_ENV=production SITE_URL=https://... node website/scripts/build.mjs
// Ausgabe: website/dist
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import de from '../src/i18n/de.mjs';
import en from '../src/i18n/en.mjs';
import privacyDe from '../src/legal/datenschutz.de.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'src');
const OUT = join(ROOT, 'dist');
const platform = JSON.parse(readFileSync(join(SRC, 'config/platform.json'), 'utf8'));
const site = JSON.parse(readFileSync(join(SRC, 'config/site.json'), 'utf8'));
const handoff = JSON.parse(readFileSync(join(SRC, 'config/handoff.json'), 'utf8'));
if (/cm9sZSI6InNlcnZpY2Vfcm9sZS/.test(handoff.anonKey)) { console.error('ABBRUCH: service_role-Schluessel in handoff.json'); process.exit(1); }
const ENV = process.env.SITE_ENV === 'production' ? 'production' : 'staging';
const BASE = (process.env.SITE_URL || 'https://fighter-website-staging.vercel.app').replace(/\/$/, '');
const VERSION = Date.now().toString(36);

if (ENV === 'production') {
  const miss = Object.entries(site.legal).filter(([k, v]) => v === null && ['street', 'zipCity'].includes(k));
  if (miss.length) { console.error('ABBRUCH: Impressum unvollstaendig (' + miss.map(m => m[0]).join(', ') + '). Siehe docs/website/WEBSITE_DEPLOYMENT.md'); process.exit(1); }
}

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fill = (s, o) => String(s).replace(/\{(\w+)\}/g, (_, k) => o[k] ?? '');
const showPlay = platform.androidNativeAvailable === true && !!platform.googlePlayUrl;
const appLegal = { terms: platform.webAppUrl + '/agb.html', privacy: platform.webAppUrl + '/datenschutz.html' };

// ---------- Icons (eigene Linien-Icons, 24px, stroke=currentColor) ----------
const P = {
  match: '<path d="M7 4 4 7l9 9M17 4l3 3-9 9M5 15l4 4M19 15l-4 4"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/>',
  record: '<path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  rank: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3"/>',
  pin: '<path d="M12 21s7-6.3 7-11.5A7 7 0 0 0 5 9.5C5 14.7 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  phone: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  left: '<path d="m15 6-6 6 6 6"/>', right: '<path d="m9 6 6 6-6 6"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', close: '<path d="M6 6l12 12M18 6 6 18"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', plus: '<path d="M12 5v14M5 12h14"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6 8.5 7 8.5-7"/>',
  tel: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z"/>',
  bus: '<rect x="5" y="3.5" width="14" height="14" rx="2.5"/><path d="M5 11h14M8 20.5v-3M16 20.5v-3"/><circle cx="8.5" cy="14.5" r=".8"/><circle cx="15.5" cy="14.5" r=".8"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  insta: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" fill="currentColor"/>',
};
const ic = (n, s = 22, cls = '') => `<svg class="ic ${cls}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${P[n]}</svg>`;
const wordmarkSvg = readFileSync(join(SRC, 'assets/img/fighter-wordmark.svg'), 'utf8').replace(/fill="#F5F6F8"/g, 'fill="currentColor"');
const wordmark = (label, cls = 'wm') => wordmarkSvg.replace('<svg ', `<svg class="${cls}" role="img" aria-label="${esc(label)}" `);

// ---------- Routen ----------
const PAGES = ['home', 'business', 'about', 'vision', 'investors', 'contact', 'impressum', 'datenschutz'];
const NOINDEX = new Set(['vision']); // Konzeptseite: nicht in Suchmaschinen
const path = (lang, page) => (lang === 'de' ? '' : '/en') + (page === 'home' ? '/' : '/' + page + '/');
const abs = p => BASE + p;
const A = (p) => `/assets/${p}?v=${VERSION}`;

// ---------- CTA ----------
function storeBtn(t, cls = 'btn btn-primary', track = 'appstore_click') {
  if (!platform.iosAvailable) return '';
  return `<a class="${cls}" data-cta="store" data-track="${track}" href="${platform.appStoreUrl}" rel="noopener">${ic('phone', 20)}<span>${esc(t.cta.appStore)}</span></a>`;
}
function webBtn(t, cls = 'btn btn-secondary', track = 'webapp_click') {
  if (!platform.webAppAvailable) return '';
  return `<a class="${cls}" data-cta="web" data-track="${track}" href="${platform.webAppUrl}" rel="noopener">${ic('globe', 20)}<span>${esc(t.cta.webApp)}</span></a>`;
}
function playBtn(t) {
  return showPlay ? `<a class="btn btn-secondary" data-cta="play" data-track="playstore_click" href="${esc(platform.googlePlayUrl)}" rel="noopener">${ic('phone', 20)}<span>${esc(t.cta.playStore)}</span></a>` : '';
}
const ctaGroup = (t, extra = '') => `<div class="cta-group ${extra}">${storeBtn(t)}${webBtn(t)}${playBtn(t)}</div>`;

// ---------- Uebergabe alter App-Links (nur Startseite "/") ----------
// fighterapp.de war bis zur Trennung die Web-App. Alte Links (Einladungen ?ref=,
// Partner ?partner=, Stripe ?ticket=, Login-/Passwort-Mails #access_token,
// installierte Home-Bildschirm-Apps) werden sofort an die Web-App
// weitergegeben. Eine noch gespeicherte App-Sitzung wird einmalig erneuert und
// uebergeben, damit niemand ausgeloggt wird. Kein Kreislauf: Die Web-App liegt
// auf einem anderen Host und fuehrt nie zur Website zurueck.
function handoffScript() {
  if (!handoff.enabled || !platform.webAppAvailable) return '';
  const cfg = JSON.stringify({ app: platform.webAppUrl, supa: handoff.supabaseUrl, key: handoff.anonKey, sk: handoff.sessionStorageKey, ign: handoff.ignoreQueryKeys });
  return `<script>(function(c){try{
var L=location,app=c.app.replace(/\\/$/,'');if(L.host===new URL(app).host)return;
if(L.pathname!=='/'&&L.pathname!=='/index.html')return;
var de=document.documentElement,hide=function(){window.__fxHandoff=1;de.style.visibility='hidden';setTimeout(show,4000)},show=function(){window.__fxHandoff=0;de.style.visibility=''};
var go=function(u){hide();L.replace(u)};
var q=new URLSearchParams(L.search),hasQ=false;q.forEach(function(v,k){if(c.ign.indexOf(k)<0)hasQ=true});
var h=L.hash||'';
if(hasQ||/access_token=|type=recovery|error=|error_description=/.test(h)){go(app+'/'+L.search+h);return}
var s=null;try{s=JSON.parse(localStorage.getItem(c.sk)||'null')}catch(e){}
if(s&&s.refresh_token){hide();fetch(c.supa+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{'Content-Type':'application/json',apikey:c.key},body:JSON.stringify({refresh_token:s.refresh_token})}).then(function(r){return r.json()}).then(function(d){try{localStorage.removeItem(c.sk)}catch(e){}
if(d&&d.access_token){L.replace(app+'/#access_token='+encodeURIComponent(d.access_token)+'&refresh_token='+encodeURIComponent(d.refresh_token||''))}else{show()}}).catch(show);return}
var sa=(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true;if(sa){go(app+'/')}
}catch(e){document.documentElement.style.visibility=''}})(${cfg});</script>`;
}

// ---------- Layout ----------
function head(t, page) {
  const m = t.meta[page === '404' ? 'notfound' : page];
  const p = page === '404' ? null : path(t.lang, page);
  const robots = (ENV !== 'production' || NOINDEX.has(page) || page === '404') ? 'noindex,nofollow' : 'index,follow';
  const alt = p ? `<link rel="canonical" href="${abs(p)}">
<link rel="alternate" hreflang="de" href="${abs(path('de', page))}">
<link rel="alternate" hreflang="en" href="${abs(path('en', page))}">
<link rel="alternate" hreflang="x-default" href="${abs(path('de', page))}">` : '';
  const sameAs = [...(site.social || []).map(s => s.url), platform.appStoreUrl];
  const graph = [
    { '@type': 'WebSite', '@id': BASE + '/#website', name: 'FIGHTER', alternateName: ['FIGHTER App', 'FIGHTER – Combat & Sparring', 'fighterapp.de'], url: BASE + '/', inLanguage: ['de', 'en'], publisher: { '@id': BASE + '/#org' } },
    { '@type': 'Organization', '@id': BASE + '/#org', name: site.brand, url: BASE + '/', logo: abs('/assets/img/app-icon-512.png'), email: site.email, founder: { '@type': 'Person', name: site.founder }, sameAs },
    { '@type': 'MobileApplication', name: site.product, operatingSystem: 'iOS', applicationCategory: 'SportsApplication', installUrl: platform.appStoreUrl, url: platform.appStoreUrl, image: abs('/assets/img/app-icon-512.png'), offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' }, publisher: { '@id': BASE + '/#org' } },
    { '@type': 'WebApplication', name: site.product, url: platform.webAppUrl, applicationCategory: 'SportsApplication', browserRequirements: 'Requires JavaScript', offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' } },
  ];
  if (page === 'home') graph.push({ '@type': 'FAQPage', mainEntity: t.faq.items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: fill(a, { email: site.email, phone: site.phone }) } })) });
  const ld = page === 'home' ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })}</script>` : '';
  return `<!doctype html>
<html lang="${t.lang}" data-device="desktop">
<head>
<meta charset="utf-8">
${page === 'home' && t.lang === 'de' ? handoffScript() : ''}
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(m.title)}</title>
<meta name="description" content="${esc(m.desc)}">
<meta name="robots" content="${robots}">
<meta name="theme-color" content="#080F19">
<meta name="color-scheme" content="dark light">
${alt}
<meta property="og:type" content="website">
<meta property="og:site_name" content="FIGHTER">
<meta property="og:locale" content="${t.locale}">
<meta property="og:title" content="${esc(m.title)}">
<meta property="og:description" content="${esc(m.desc)}">
${p ? `<meta property="og:url" content="${abs(p)}">` : ''}
<meta property="og:image" content="${abs('/assets/img/og-image.png')}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="apple-itunes-app" content="app-id=6779692192">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="192x192" href="/assets/img/app-icon-192.png">
<link rel="icon" type="image/png" sizes="32x32" href="/assets/img/favicon-32.png">
<link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
<link rel="preload" href="/assets/fonts/barlow-condensed-latin-800-italic.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/inter-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${A('css/site.css')}">
<script>(function(){var u=navigator.userAgent||'',d=/iPhone|iPad|iPod/.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1)?'ios':/Android/.test(u)?'android':'desktop';var h=document.documentElement;h.setAttribute('data-device',d);h.classList.add('js');try{var s=localStorage.getItem('fx_site_lang');if(s&&!window.__fxHandoff&&s!=='${t.lang}'&&'${t.lang}'==='de'&&!sessionStorage.getItem('fx_lang_redirected')){sessionStorage.setItem('fx_lang_redirected','1');var m=document.querySelector('link[hreflang="'+s+'"]');if(m)location.replace(m.href.replace(/^https?:\\/\\/[^/]+/,''));}}catch(e){}})();</script>
${ld}
</head>`;
}

function nav(t, page) {
  const h = path(t.lang, 'home');
  const a = id => page === 'home' ? '#' + id : h + '#' + id;
  const links = [['how', 'how'], ['features', 'features'], ['gyms', 'gyms'], ['community', 'community'], ['about', null], ['faq', 'faq']]
    .map(([k, id]) => `<li><a href="${id ? a(id) : path(t.lang, 'about')}"${page === 'about' && !id ? ' aria-current="page"' : ''}>${esc(t.nav[k])}</a></li>`).join('');
  return `<a class="skip" href="#main">${esc(t.skip)}</a>
<header class="nav-wrap" data-nav>
  <nav class="nav" aria-label="${esc(t.nav.main)}">
    <a class="nav-logo" href="${h}" aria-label="${esc(t.nav.home)}">${wordmark('FIGHTER')}</a>
    <ul class="nav-links">${links}</ul>
    <div class="nav-actions">
      <a class="btn btn-ghost btn-sm" href="${path(t.lang, 'business')}" data-track="partner_nav_click">${esc(t.nav.partner)}</a>
      <a class="btn btn-primary btn-sm" href="${platform.webAppUrl}" rel="noopener" data-track="webapp_click" data-cta="web">${esc(t.nav.open)}</a>
    </div>
    <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="mobile-menu" data-label-open="${esc(t.nav.menu)}" data-label-close="${esc(t.nav.close)}" aria-label="${esc(t.nav.menu)}">${ic('menu', 24, 'i-open')}${ic('close', 24, 'i-close')}</button>
  </nav>
  <div class="mobile-menu" id="mobile-menu" hidden>
    <ul>${links}<li><a href="${path(t.lang, 'business')}">${esc(t.nav.partner)}</a></li></ul>
    ${ctaGroup(t, 'stack')}
    <p class="mm-note">${esc(t.cta.android)}</p>
  </div>
</header>`;
}

function appBar(t) {
  return `<aside class="appbar" data-appbar aria-label="${esc(t.bar.label)}" hidden>
  <img src="/assets/img/app-icon-192.png" width="44" height="44" alt="" class="appbar-icon">
  <div class="appbar-txt"><span class="appbar-wm">${wordmark('FIGHTER', 'wm wm-sm')}</span><span class="appbar-sub">${esc(t.bar.sub)}</span></div>
  <div class="appbar-links">
    ${platform.iosAvailable ? `<a class="appbar-ic" href="${platform.appStoreUrl}" rel="noopener" data-track="appstore_click" aria-label="${esc(t.cta.appStore)}" title="${esc(t.bar.store)}">${ic('phone', 20)}</a>` : ''}
    ${platform.webAppAvailable ? `<a class="appbar-ic" href="${platform.webAppUrl}" rel="noopener" data-track="webapp_click" aria-label="${esc(t.cta.webApp)}" title="${esc(t.bar.web)}">${ic('globe', 20)}</a>` : ''}
  </div>
  <a class="btn btn-primary btn-sm appbar-cta" rel="noopener"
     data-ios-href="${platform.appStoreUrl}" data-ios-label="${esc(t.cta.appStoreShort)}"
     data-android-href="${platform.webAppUrl}" data-android-label="${esc(t.cta.webApp)}"
     data-desktop-href="${platform.webAppUrl}" data-desktop-label="${esc(t.cta.discoverShort)}"
     href="${platform.webAppUrl}" data-track="appbar_click">${esc(t.cta.discoverShort)}</a>
  <button class="appbar-close" type="button" aria-label="${esc(t.bar.hide)}">${ic('close', 18)}</button>
</aside>`;
}

function footer(t) {
  const h = path(t.lang, 'home'), L = p => path(t.lang, p);
  const otherHref = (pg) => path(t.other, pg);
  return `<footer class="footer">
  <div class="container">
    <div class="f-top">
      <div class="f-brand">
        <a href="${h}" aria-label="${esc(t.nav.home)}">${wordmark('FIGHTER', 'wm wm-f')}</a>
        <p>${esc(t.footer.tagline)}</p>
        ${(site.social || []).map(s => `<a class="f-social" href="${esc(s.url)}" rel="noopener me" data-track="social_${esc(s.name.toLowerCase())}_click" aria-label="FIGHTER auf ${esc(s.name)} (${esc(s.handle)})">${ic('insta', 20)}<span>${esc(s.handle)}</span></a>`).join('')}
        ${ctaGroup(t, 'stack-sm')}
      </div>
      <nav class="f-cols" aria-label="Footer">
        <div><h2>${esc(t.footer.product)}</h2><ul>
          <li><a href="${platform.appStoreUrl}" rel="noopener" data-track="appstore_click">${esc(t.footer.app)}</a></li>
          <li><a href="${platform.webAppUrl}" rel="noopener" data-track="webapp_click">${esc(t.footer.webApp)}</a></li>
          <li><a href="${h}#features">${esc(t.footer.features)}</a></li>
          <li><a href="${h}#community">${esc(t.footer.community)}</a></li>
          <li><a href="${h}#gyms">${esc(t.footer.gyms)}</a></li></ul></div>
        <div><h2>${esc(t.footer.business)}</h2><ul>
          <li><a href="${L('business')}">${esc(t.footer.partner)}</a></li>
          <li><a href="${L('business')}#value">${esc(t.footer.forGyms)}</a></li>
          <li><a href="${L('business')}#anfrage">${esc(t.footer.coop)}</a></li>
          <li><a href="${L('investors')}">${esc(t.footer.ir)}</a></li></ul></div>
        <div><h2>${esc(t.footer.company)}</h2><ul>
          <li><a href="${L('about')}">${esc(t.footer.about)}</a></li>
          <li><a href="${L('vision')}">${esc(t.footer.vision)}</a></li>
          <li><a href="${L('contact')}">${esc(t.footer.contact)}</a></li></ul></div>
        <div><h2>${esc(t.footer.legal)}</h2><ul>
          <li><a href="${L('impressum')}">${esc(t.footer.impressum)}</a></li>
          <li><a href="${L('datenschutz')}">${esc(t.footer.datenschutz)}</a></li>
          <li><a href="${appLegal.terms}" rel="noopener">${esc(t.footer.appTerms)}</a></li>
</ul></div>
      </nav>
    </div>
    <div class="f-bottom">
      <p>© ${new Date().getFullYear()} FIGHTER · ${esc(t.footer.status)}</p>
      <div class="lang" role="group" aria-label="${esc(t.footer.lang)}">
        <a href="__SELF_de__" lang="de" data-lang="de"${t.lang === 'de' ? ' aria-current="true"' : ''}>DE</a>
        <a href="__SELF_en__" lang="en" data-lang="en"${t.lang === 'en' ? ' aria-current="true"' : ''}>EN</a>
      </div>
    </div>
  </div>
</footer>`;
}

function shell(t, page, body, { bar = true } = {}) {
  const self = l => page === '404' ? path(l, 'home') : path(l, page);
  return (head(t, page) + `
<body class="page-${page}">
${nav(t, page)}
<main id="main" tabindex="-1">
${body}
</main>
${footer(t).replace('__SELF_de__', self('de')).replace('__SELF_en__', self('en'))}
${bar ? appBar(t) : ''}
<script src="${A('js/site.js')}" defer></script>
</body>
</html>
`).replace(/\n\s*\n/g, '\n').replace(/(\/assets\/img\/[^"\s?,)]+\.(?:webp|png|jpg|svg))(?=["\s,)])/g, `$1?v=${VERSION}`); // BILD-VERSION
}

const sec = (id, cls, inner, label) => `<section${id ? ` id="${id}"` : ''} class="section ${cls}"${label ? ` aria-labelledby="${label}"` : ''}><div class="container">${inner}</div></section>`;
const kicker = s => `<p class="kicker">${esc(s)}</p>`;
const img = (name, alt, eager) => `<img src="/assets/img/screens/${name}-390.webp" srcset="/assets/img/screens/${name}-390.webp 390w, /assets/img/screens/${name}-780.webp 780w" sizes="(max-width: 600px) 62vw, 300px" width="390" height="847" alt="${esc(alt)}" ${eager ? 'fetchpriority="low"' : 'loading="lazy"'} decoding="async">`;

// ---------- Startseite ----------
function home(t) {
  const H = t.hero, S = t.showcase;
  const hero = `<section class="hero" aria-labelledby="hero-title">
  <div class="hero-grid" aria-hidden="true"></div><div class="hero-glow" aria-hidden="true"></div>
  <div class="container hero-in">
    <img class="hero-icon" src="/assets/img/app-icon-192.png" width="96" height="96" alt="FIGHTER App-Icon">
    <p class="kicker kicker-light  rise">${esc(H.eyebrow)}</p>
    <h1 id="hero-title" class="display  rise"><span>${esc(H.l1)}</span> <span>${esc(H.l2)}</span> <em>${esc(H.l3)}</em></h1>
    <p class="lead  rise">${esc(H.text)}</p>
    ${ctaGroup(t, 'center rise').replace('cta-group', 'cta-group hero-cta')}
    <p class="hero-note  rise">${ic('check', 16)} ${esc(H.platforms)}</p>
  </div>
  <div class="hero-phones" aria-hidden="true">
    <div class="phone phone-s">${img('rang', '')}</div>
    <div class="phone phone-m">${img('fight', '', true)}</div>
    <div class="phone phone-s">${img('profil', '')}</div>
  </div>
  <p class="demo-note demo-note-hero">${esc(S.demo)}</p>
</section>`;

  const tabs = S.items.map((it, i) => `<button type="button" role="tab" id="tab-${it.id}" aria-controls="panel-${it.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-i="${i}">${esc(it.name)}</button>`).join('');
  const panels = S.items.map((it, i) => `<div role="tabpanel" id="panel-${it.id}" aria-labelledby="tab-${it.id}" class="sc-panel"${i === 0 ? '' : ' hidden'}><h3>${esc(it.title)}</h3><p>${esc(it.text)}</p></div>`).join('');
  const screens = S.items.map((it, i) => `<div class="sc-screen${i === 0 ? ' on' : ''}" data-i="${i}">${img(it.id, it.title + ' – ' + S.demo)}</div>`).join('');
  const showcase = sec('showcase', 'dark showcase', `
    <div class="sec-head reveal">${kicker(S.kicker)}<h2 id="sc-title" class="h2">${esc(S.title)}</h2><p class="muted">${esc(S.text)}</p></div>
    <div class="sc" data-showcase>
      <div class="sc-tabs" role="tablist" aria-label="${esc(S.label)}">${tabs}</div>
      <div class="sc-stage">
        <button type="button" class="sc-arrow sc-prev" aria-label="${esc(S.prev)}">${ic('left', 22)}</button>
        <div class="phone phone-l sc-phone">${screens}</div>
        <button type="button" class="sc-arrow sc-next" aria-label="${esc(S.next)}">${ic('right', 22)}</button>
      </div>
      <div class="sc-text">${panels}<p class="demo-note">${esc(S.demo)}</p></div>
    </div>`, 'sc-title');

  const how = sec('how', 'light', `
    <div class="sec-head reveal">${kicker(t.how.kicker)}<h2 id="how-title" class="h2">${esc(t.how.title)}</h2></div>
    <ol class="steps">${t.how.steps.map((s, i) => `<li class="step reveal"><span class="step-n">0${i + 1}</span>${ic(['user', 'match', 'chat'][i], 28)}<h3>${esc(s.t)}</h3><p>${esc(s.d)}</p></li>`).join('')}</ol>`, 'how-title');

  const features = sec('features', 'dark', `
    <div class="sec-head reveal">${kicker(t.features.kicker)}<h2 id="ft-title" class="h2">${esc(t.features.title)}</h2></div>
    <ul class="cards">${t.features.items.map(f => `<li class="card reveal">${ic(f.icon, 26)}<h3>${esc(f.t)}</h3><p>${esc(f.d)}</p></li>`).join('')}</ul>
    <div class="styles reveal"><h3>${esc(t.features.styles)}</h3><ul class="chips">${t.features.styleList.map(s => `<li>${esc(s)}</li>`).join('')}</ul></div>`, 'ft-title');

  const gyms = sec('gyms', 'light', `
    <div class="split">
      <div class="reveal">${kicker(t.gyms.kicker)}<h2 id="gy-title" class="h2">${esc(t.gyms.title)}</h2><p class="lead-dark">${esc(t.gyms.text)}</p>
        <ul class="checks">${t.gyms.list.map(([s, ok]) => `<li class="${ok ? 'ok' : 'plan'}">${ic(ok ? 'check' : 'plus', 18)}<span>${esc(s)}</span><em class="pill ${ok ? 'pill-ok' : 'pill-plan'}">${esc(ok ? t.gyms.available : t.gyms.planned)}</em></li>`).join('')}</ul>
        <div class="cta-group"><a class="btn btn-primary" href="${platform.webAppUrl}" rel="noopener" data-track="gyms_cta_click">${ic('pin', 20)}<span>${esc(t.cta.gyms)}</span></a><a class="btn btn-outline" href="${path(t.lang, 'business')}#anfrage" data-track="gym_partner_click">${esc(t.cta.gymPartner)}</a></div>
      </div>
      <div class="gym-phone reveal"><div class="phone phone-l">${img('gyms', t.showcase.items[4].title + ' – ' + t.showcase.demo)}</div><p class="demo-note">${esc(t.showcase.demo)}</p></div>
    </div>`, 'gy-title');

  const community = sec('community', 'dark', `
    <div class="sec-head reveal">${kicker(t.community.kicker)}<h2 id="co-title" class="h2">${esc(t.community.title)}</h2><p class="muted">${esc(t.community.text)}</p></div>
    <ul class="trio">${t.community.points.map(([h, d], i) => `<li class="reveal">${ic(['calendar', 'rank', 'user'][i], 26)}<h3>${esc(h)}</h3><p>${esc(d)}</p></li>`).join('')}</ul>`, 'co-title');

  const biz = sec('business', 'deep', `
    <div class="split split-top">
      <div class="reveal">${kicker(t.biz.kicker)}<h2 id="bz-title" class="h2">${esc(t.biz.title)}</h2><p class="muted">${esc(t.biz.text)}</p>
        <ul class="chips chips-dark">${t.biz.who.map(s => `<li>${esc(s)}</li>`).join('')}</ul>
        <a class="btn btn-primary" href="${path(t.lang, 'business')}" data-track="partner_section_click">${esc(t.biz.more)} ${ic('arrow', 18)}</a></div>
      <ul class="vlist reveal">${t.biz.value.map(([h, d]) => `<li><h3>${esc(h)}</h3><p>${esc(d)}</p></li>`).join('')}</ul>
    </div>`, 'bz-title');

  const benefits = sec('benefits', 'dark', `
    <div class="soon reveal">
      <div>${kicker(t.benefits.kicker)}<span class="badge">${esc(t.benefits.badge)}</span><h2 id="bn-title" class="h2">${esc(t.benefits.title)}</h2><p class="muted">${esc(t.benefits.text)}</p></div>
      <ul class="soon-grid">${t.benefits.items.map((s, i) => `<li>${ic(['bus', 'pin', 'tag', 'calendar'][i], 24)}<span>${esc(s)}</span></li>`).join('')}</ul>
    </div>`, 'bn-title');

  const global = `<section id="global" class="section global" aria-labelledby="gl-title">
    <picture class="global-img"><source type="image/webp" srcset="/assets/img/earth-900.webp 900w, /assets/img/earth-1600.webp 1600w" sizes="100vw"><img src="/assets/img/earth-1600.webp" width="1600" height="800" alt="${esc(t.global.alt)}" loading="lazy" decoding="async"></picture>
    <div class="container global-in reveal">${kicker(t.global.kicker)}<span class="badge">${esc(t.global.badge)}</span><h2 id="gl-title" class="h2">${esc(t.global.title)}</h2><p>${esc(t.global.text)}</p></div>
  </section>`;

  const about = sec('about', 'light about-sec', `
    <div class="about-t reveal">${kicker(t.aboutTeaser.kicker)}<h2 id="ab-title" class="h2 h2-quote">${esc(t.aboutTeaser.title)}</h2><p class="lead-dark">${esc(t.aboutTeaser.text)}</p><a class="link-arrow" href="${path(t.lang, 'about')}">${esc(t.aboutTeaser.more)} ${ic('arrow', 18)}</a></div>`, 'ab-title');

  const faq = sec('faq', 'light faq-sec', `
    <div class="sec-head reveal">${kicker(t.faq.kicker)}<h2 id="fq-title" class="h2">${esc(t.faq.title)}</h2></div>
    <div class="faq">${t.faq.items.map(([q, a], i) => `<div class="faq-item"><h3><button type="button" aria-expanded="false" aria-controls="faq-${i}" id="faq-q-${i}">${esc(q)}<span class="faq-ic" aria-hidden="true">${ic('plus', 20)}</span></button></h3><div class="faq-a" id="faq-${i}" role="region" aria-labelledby="faq-q-${i}" hidden><p>${faqAnswer(a, t)}</p></div></div>`).join('')}</div>`, 'fq-title');

  const final = sec('', 'dark final', `<div class="final-in reveal"><img src="/assets/img/app-icon-192.png" width="72" height="72" alt="" class="final-icon"><h2 class="h2">${esc(t.final.title)}</h2><p class="muted">${esc(t.final.text)}</p>${ctaGroup(t, 'center')}<p class="hero-note">${esc(t.cta.android)}</p></div>`);

  return shell(t, 'home', hero + showcase + how + features + gyms + community + biz + benefits + global + about + faq + final);
}
function faqAnswer(a, t) {
  return esc(a).replace('{email}', `<a href="mailto:${site.email}">${site.email}</a>`).replace('{phone}', `<a href="tel:${site.phoneHref}">${esc(site.phone)}</a>`);
}

// ---------- Unterseiten ----------
const pageHead = (h1, lead, badge) => `<section class="phead"><div class="hero-grid" aria-hidden="true"></div><div class="container">${badge ? `<span class="badge">${esc(badge)}</span>` : ''}<h1 class="display display-sm">${esc(h1)}</h1>${lead ? `<p class="lead">${esc(lead)}</p>` : ''}</div></section>`;

function business(t) {
  const P = t.pages.business, F = t.form;
  const field = (id, label, type = 'text', req = true, auto = '') => `<div class="field"><label for="f-${id}">${esc(label)}${req ? ' <span aria-hidden="true">*</span>' : ''}</label><input id="f-${id}" name="${id}" type="${type}"${req ? ' required aria-required="true"' : ''}${auto ? ` autocomplete="${auto}"` : ''} maxlength="200"><p class="err" id="e-${id}" hidden></p></div>`;
  const form = `<form class="form" data-partner-form novalidate data-to="${esc(site.email)}" data-subject="${esc(F.subject)}"
    data-err-required="${esc(F.errRequired)}" data-err-email="${esc(F.errEmail)}" data-err-privacy="${esc(F.errPrivacy)}" data-err-summary="${esc(F.errSummary)}"
    data-l-company="${esc(F.company)}" data-l-person="${esc(F.person)}" data-l-email="${esc(F.email)}" data-l-website="${esc(F.website)}" data-l-city="${esc(F.city)}" data-l-category="${esc(F.category)}">
    <h2 id="anfrage-title" class="h3">${esc(F.title)}</h2><p class="muted-dark">${esc(F.intro)}</p>
    <p class="form-summary" role="alert" hidden></p>
    <div class="grid2">${field('company', F.company, 'text', true, 'organization')}${field('person', F.person, 'text', true, 'name')}${field('email', F.email, 'email', true, 'email')}${field('website', F.website, 'url', false, 'url')}${field('city', F.city, 'text', true, 'address-level2')}
      <div class="field"><label for="f-category">${esc(F.category)} <span aria-hidden="true">*</span></label><select id="f-category" name="category" required aria-required="true"><option value="">${esc(F.choose)}</option>${F.cats.map(c => `<option>${esc(c)}</option>`).join('')}</select><p class="err" id="e-category" hidden></p></div></div>
    <div class="field"><label for="f-message">${esc(F.message)} <span aria-hidden="true">*</span></label><textarea id="f-message" name="message" rows="5" required aria-required="true" maxlength="3000"></textarea><p class="err" id="e-message" hidden></p></div>
    <div class="field check"><input type="checkbox" id="f-privacy" name="privacy" required aria-required="true"><label for="f-privacy">${fill(F.privacy, { ds: path(t.lang, 'datenschutz') })}</label><p class="err" id="e-privacy" hidden></p></div>
    <button class="btn btn-primary" type="submit" data-track="partner_inquiry_submit">${ic('mail', 20)}<span>${esc(F.send)}</span></button>
    <p class="small muted-dark">${esc(F.note)}</p>
    <p class="form-ok" role="status" hidden>${esc(F.opened)}</p>
    <p class="small muted-dark">${esc(F.fallback)} <a href="mailto:${site.email}">${site.email}</a></p>
  </form>`;
  const body = pageHead(P.h1, P.lead) +
    sec('', 'dark', `<h2 class="h3">${esc(P.whoTitle)}</h2><ul class="chips chips-dark">${t.biz.who.map(s => `<li>${esc(s)}</li>`).join('')}</ul>`) +
    sec('value', 'dark', `<h2 class="h3">${esc(P.valueTitle)}</h2><ul class="cards cards-3">${t.biz.value.map(([h, d]) => `<li class="card reveal"><h3>${esc(h)}</h3><p>${esc(d)}</p></li>`).join('')}</ul><p class="small muted">${esc(P.valueNote)}</p>`) +
    sec('anfrage', 'light', form, 'anfrage-title');
  return shell(t, 'business', body);
}

function about(t) {
  const P = t.pages.about;
  const blocks = [P.mission, P.vision, P.founder, P.background, P.strategy].map(([h, d]) => `<div class="block reveal"><h2 class="h3">${esc(h)}</h2><p>${esc(d)}</p></div>`).join('');
  const body = pageHead(P.h1, P.lead) +
    sec('', 'light prose', `${blocks}<p><a class="link-arrow" href="${path(t.lang, 'vision')}">${esc(P.visionLink)} ${ic('arrow', 18)}</a></p>`) +
    sec('', 'dark', `<h2 class="h3">${esc(P.contactTitle)}</h2>${contactCards(t)}`);
  return shell(t, 'about', body);
}
function contactCards(t) {
  const C = t.pages.contact;
  return `<ul class="cards cards-2">
    <li class="card">${ic('mail', 24)}<h3>${esc(C.mail)}</h3><p><a href="mailto:${site.email}">${site.email}</a></p></li>
    <li class="card">${ic('tel', 24)}<h3>${esc(C.phone)}</h3><p><a href="tel:${site.phoneHref}">${esc(site.phone)}</a></p></li>
  </ul>`;
}

function vision(t) {
  const P = t.pages.vision;
  const body = pageHead(P.h1, P.lead, P.badge) +
    sec('', 'dark', `<ul class="cards cards-3 vision">${P.items.map(([h, d, l], i) => `<li class="card reveal"><span class="badge badge-sm${i === 0 ? ' badge-ok' : ''}">${esc(i === 0 ? P.today : P.badge)}</span><h2 class="h3">${esc(h)}</h2><p>${esc(d)}</p><ul class="dots">${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul></li>`).join('')}</ul>`);
  return shell(t, 'vision', body);
}

function investors(t) {
  const P = t.pages.investors;
  const mail = `mailto:${site.email}?subject=${encodeURIComponent(P.subject)}`;
  const body = pageHead(P.h1, P.lead) +
    sec('', 'light prose', `${P.blocks.map(([h, d]) => `<div class="block reveal"><h2 class="h3">${esc(h)}</h2><p>${esc(d)}</p></div>`).join('')}<p class="small muted-dark">${esc(P.note)}</p><a class="btn btn-primary" href="${mail}" data-track="investor_inquiry_click">${ic('mail', 20)}<span>${esc(P.cta)}</span></a><p class="small muted-dark"><a href="mailto:${site.email}">${site.email}</a></p>`);
  return shell(t, 'investors', body);
}

function contact(t) {
  const C = t.pages.contact;
  const body = pageHead(C.h1, C.lead) + sec('', 'dark', `${contactCards(t)}
    <ul class="cards cards-3">
      <li class="card"><h2 class="h3">${esc(C.partner)}</h2><p>${esc(C.partnerText)}</p><a class="link-arrow" href="${path(t.lang, 'business')}#anfrage">${esc(t.nav.partner)} ${ic('arrow', 18)}</a></li>
      <li class="card"><h2 class="h3">${esc(C.investor)}</h2><p>${esc(C.investorText)}</p><a class="link-arrow" href="${path(t.lang, 'investors')}">${esc(t.footer.ir)} ${ic('arrow', 18)}</a></li>
      <li class="card"><h2 class="h3">${esc(C.support)}</h2><p>${esc(C.supportText)}: <a href="mailto:support@fighterapp.de">support@fighterapp.de</a></p></li>
    </ul>`);
  return shell(t, 'contact', body);
}

function impressum(t) {
  const I = t.pages.impressum, L = site.legal;
  const v = x => x ? esc(x) : `<mark class="missing">${esc(I.missing)}</mark>`;
  const body = pageHead(I.h1) + sec('', 'light prose', `
    ${ENV !== 'production' ? `<p class="draft">${esc(I.draft)}</p>` : ''}
    <h2 class="h3">${esc(I.responsible)}</h2>
    <p>${esc(L.responsiblePerson)}<br>${v(L.street)}<br>${v(L.zipCity)}<br>${esc(L.country)}</p>
    <h2 class="h3">${esc(I.contact)}</h2>
    <p>E-Mail: <a href="mailto:${site.email}">${site.email}</a><br>Telefon: <a href="tel:${site.phoneHref}">${esc(site.phone)}</a></p>
    <p>${esc(I.status)}</p>
    <p>${esc(I.dispute)}</p>`);
  return shell(t, 'impressum', body, { bar: false });
}

function legalHtml(doc) {
  const v = { street: site.legal.street || '', zipCity: site.legal.zipCity || '', support: site.supportEmail || site.email };
  const tx = s => esc(fill(s, v)).replace(/(https?:\/\/[^\s<]+[^\s<.,;:)])/g, '<a href="$1" rel="noopener">$1</a>')
    .replace(new RegExp(v.support.replace(/[.]/g, '\\.'), 'g'), `<a href="mailto:${v.support}">${v.support}</a>`)
    .replace(/poststelle@ldi\.nrw\.de/g, '<a href="mailto:poststelle@ldi.nrw.de">poststelle@ldi.nrw.de</a>');
  return doc.blocks.map(([k, x]) => k === 'h' ? `<h2 class="h3">${esc(x)}</h2>`
    : k === 'b' ? `<h3 class="lh">${esc(x)}</h3>`
    : k === 'ul' ? `<ul class="dots">${x.map(i => `<li>${tx(i)}</li>`).join('')}</ul>`
    : k === 'addr' ? `<p class="addr">${x.map(l => l ? tx(l) : '').join('<br>')}</p>`
    : `<p>${tx(x)}</p>`).join('');
}

function datenschutz(t) {
  const D = t.pages.datenschutz;
  if (t.lang === 'de') {
    const body = pageHead(privacyDe.title, privacyDe.subtitle) + sec('', 'light prose legal', `<p class="small muted-dark">${esc(privacyDe.version)}</p>${legalHtml(privacyDe)}`);
    return shell(t, 'datenschutz', body, { bar: false });
  }
  const body = pageHead(D.h1) + sec('', 'light prose legal', `<p class="draft">${esc(D.fullNote)} <a href="${path('de', 'datenschutz')}" lang="de" hreflang="de">${esc(D.fullLink)}</a></p>${D.sections.map(([h, d]) => `<h2 class="h3">${esc(h)}</h2><p>${esc(fill(d, { person: site.legal.responsiblePerson, email: site.supportEmail || site.email }))}</p>`).join('')}`);
  return shell(t, 'datenschutz', body, { bar: false });
}

function notFound(t) {
  const N = t.pages.notfound;
  return shell(t, '404', pageHead(N.h1, N.text) + sec('', 'dark', `<a class="btn btn-primary" href="${path(t.lang, 'home')}">${esc(N.back)}</a>`), { bar: false });
}

// ---------- Schreiben ----------
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
cpSync(join(SRC, 'assets'), join(OUT, 'assets'), { recursive: true });
if (existsSync(join(SRC, 'root'))) cpSync(join(SRC, 'root'), OUT, { recursive: true }); // SEO-2: /favicon.ico
const R = { home, business, about, vision, investors, contact, impressum, datenschutz };
const urls = [];
for (const t of [de, en]) {
  for (const pg of PAGES) {
    const p = path(t.lang, pg), dir = join(OUT, p);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'index.html'), R[pg](t));
    if (!NOINDEX.has(pg)) urls.push(pg);
  }
}
writeFileSync(join(OUT, '404.html'), notFound(de));
const pages = [...new Set(urls)];
writeFileSync(join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${pages.map(pg => ['de', 'en'].map(l => `  <url><loc>${abs(path(l, pg))}</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod><xhtml:link rel="alternate" hreflang="de" href="${abs(path('de', pg))}"/><xhtml:link rel="alternate" hreflang="en" href="${abs(path('en', pg))}"/></url>`).join('\n')).join('\n')}
</urlset>
`);
writeFileSync(join(OUT, 'robots.txt'), ENV === 'production' ? `User-agent: *\nAllow: /\nSitemap: ${BASE}/sitemap.xml\n` : 'User-agent: *\nDisallow: /\n');
console.log(`OK: Website gebaut (${ENV}, ${BASE}) -> ${OUT}`);
