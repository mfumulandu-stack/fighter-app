// Reine Logik fuer "Event in deiner Naehe" (keine Netzwerk-Zugriffe).
// Wird von index.ts (Deno) benutzt und in src/nearbyEventPush.test.js getestet.

export const DEFAULT_RADIUS_KM = 50;
export const MIN_RADIUS_KM = 5;
export const MAX_RADIUS_KM = 100;

export function clampRadius(x) {
  const n = Number(x);
  if (!Number.isFinite(n) || n <= 0) return DEFAULT_RADIUS_KM;
  return Math.min(MAX_RADIUS_KM, Math.max(MIN_RADIUS_KM, n));
}

export function validCoord(lat, lon) {
  if (lat === null || lat === undefined || lon === null || lon === undefined || lat === '' || lon === '') return false;
  const a = Number(lat), b = Number(lon);
  return Number.isFinite(a) && Number.isFinite(b) && Math.abs(a) <= 90 && Math.abs(b) <= 180 && !(a === 0 && b === 0);
}

export function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(lat2 - lat1), dLon = rad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function normCity(s) {
  return String(s || '').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
}

// Wer bekommt die Push-Nachricht? Nur Profile mit Push-Token (= Benachrichtigungen
// erlaubt), nicht gesperrt, nicht der Ersteller. Mit Koordinaten zaehlt der Umkreis,
// ohne Koordinaten beim Profil zaehlt gleicher Ortsname.
export function pickRecipients(profiles, { lat, lon, city, radiusKm, excludeProfileId }) {
  const radius = clampRadius(radiusKm);
  const hasEv = validCoord(lat, lon);
  const evCity = normCity(city);
  const seen = new Set();
  const out = [];
  for (const p of Array.isArray(profiles) ? profiles : []) {
    if (!p || !p.push_token || p.banned === true) continue;
    if (excludeProfileId && p.id === excludeProfileId) continue;
    let near = false;
    if (hasEv && validCoord(p.lat, p.lon)) {
      near = haversineKm(Number(lat), Number(lon), Number(p.lat), Number(p.lon)) <= radius;
    } else if (evCity && normCity(p.city) === evCity) {
      near = true;
    }
    if (near && !seen.has(p.push_token)) { seen.add(p.push_token); out.push(p.push_token); }
  }
  return out;
}

function shortDate(d) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(d || ''));
  return m ? m[3] + '.' + m[2] + '.' : '';
}

export function buildPayload(ev) {
  const title = String((ev && ev.title) || 'Event').slice(0, 80);
  const parts = [title];
  if (ev && ev.city) parts.push(String(ev.city).slice(0, 40));
  const d = shortDate(ev && ev.event_date);
  if (d) parts.push(d);
  return {
    title: 'Ein Event in deiner Nähe',
    body: parts.join(' · '),
    data: { type: 'event', event_id: String(ev && ev.id) },
  };
}
