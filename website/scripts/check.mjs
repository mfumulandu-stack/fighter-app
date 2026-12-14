#!/usr/bin/env node
// Statische Pruefungen fuer website/dist (ohne Abhaengigkeiten):
// interne Links, Pflicht-Meta, verbotene Farben, Play-Store-Flag, Sprachmischung.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const platform = JSON.parse(readFileSync(join(ROOT, 'src/config/platform.json'), 'utf8'));
const fail = [];
const walk = d => readdirSync(d).flatMap(f => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
if (!existsSync(DIST)) { console.error('dist fehlt – zuerst build.mjs ausfuehren'); process.exit(1); }
const files = walk(DIST);
const htmls = files.filter(f => f.endsWith('.html'));

// 1) Verbotene Markenfarben (Gold, Rot, Lila) in CSS und HTML
const banned = [/#D4AF37/i, /#C94C4C/i, /#E2B84B/i, /\bgold\b/i, /purple/i, /#8b5cf6/i, /#ff0000/i];
for (const f of files.filter(f => /\.(css|html|js)$/.test(f))) {
  const s = readFileSync(f, 'utf8');
  for (const r of banned) if (r.test(s.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, ''))) fail.push(`${f}: verbotene Farbe/Begriff ${r}`);
}

// 2) Play Store nur mit Freigabe
const showPlay = platform.androidNativeAvailable === true && !!platform.googlePlayUrl;
for (const f of htmls) {
  const s = readFileSync(f, 'utf8');
  if (!showPlay && /play\.google\.com|data-cta="play"/.test(s)) fail.push(`${f}: Google-Play-Link, obwohl androidNativeAvailable=false`);
}

// 3) Pflicht-Meta, eine H1, lang, interne Links
for (const f of htmls) {
  const s = readFileSync(f, 'utf8'), rel = f.slice(DIST.length);
  if (!/<html lang="(de|en)"/.test(s)) fail.push(`${rel}: lang fehlt`);
  if (!/<title>[^<]{10,}<\/title>/.test(s)) fail.push(`${rel}: title fehlt`);
  if (!/<meta name="description" content="[^"]{30,}"/.test(s)) fail.push(`${rel}: description fehlt`);
  if ((s.match(/<h1[\s>]/g) || []).length !== 1) fail.push(`${rel}: genau eine H1 erwartet`);
  if (!rel.includes('404') && !/hreflang="en"/.test(s)) fail.push(`${rel}: hreflang fehlt`);
  for (const m of s.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
    let p = m[1]; if (p.endsWith('/')) p += 'index.html';
    if (!existsSync(join(DIST, p))) fail.push(`${rel}: toter Link ${m[1]}`);
  }
  for (const m of s.matchAll(/href="#([^"]+)"/g)) if (!s.includes(`id="${m[1]}"`)) fail.push(`${rel}: Anker #${m[1]} fehlt`);
  for (const m of s.matchAll(/<img (?![^>]*alt=)/g)) fail.push(`${rel}: img ohne alt`);
  // Sprachmischung: typische Woerter der jeweils anderen Sprache im sichtbaren Text
  const txt = s.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/g, ' ');
  const isEn = /<html lang="en"/.test(s);
  const other = isEn ? /\b(und|oder|deine?|Kampfsportler|Registrierung|kostenlos)\b/ : /\b(the|and|your|Download|Discover)\b(?! on the App Store)/;
  const hit = txt.replace(/Download on the App Store|Connecting the world of combat sports\.|Combat & Sparring|FIGHTER for Business|FIGHTER for Gyms|Contact Investor Relations|Investor Relations|Coming Soon|Earth at Night\.|Original Roadwork|Smart Matching|Fight Requests?|DE|EN|English|Deutsch/g, '').match(other);
  if (hit) fail.push(`${rel}: moegliche Sprachmischung ("${hit[0]}")`);
}

// 4) Kein service_role-Schluessel; Uebergabe-Skript nur auf der DE-Startseite
for (const f of files.filter(f => /\.(html|js|json)$/.test(f))) if (readFileSync(f, 'utf8').includes('cm9sZSI6InNlcnZpY2Vfcm9sZS')) fail.push(`${f}: service_role-Schluessel!`);
for (const f of htmls) { const has = readFileSync(f, 'utf8').includes('__fxHandoff=1'); const home = f === join(DIST, 'index.html'); if (has !== home) fail.push(`${f}: Uebergabe-Skript ${has ? 'falsch platziert' : 'fehlt'}`); }

// 5) Keine offenen Platzhalter in Impressum/Datenschutz
for (const f of htmls.filter(f => /impressum|datenschutz/.test(f))) { const s = readFileSync(f, 'utf8'); if (/\[[^\]]*(ergänzen|bestätigen|prüfen|angeben)[^\]]*\]/i.test(s)) fail.push(`${f}: offener Platzhalter`); }

// 6) robots/sitemap
if (!existsSync(join(DIST, 'robots.txt')) || !existsSync(join(DIST, 'sitemap.xml'))) fail.push('robots.txt/sitemap.xml fehlen');

if (fail.length) { console.error('FEHLER:\n- ' + fail.join('\n- ')); process.exit(1); }
console.log(`OK: ${htmls.length} Seiten geprueft (Links, Meta, Farben, Play-Store-Flag, Sprache)`);
