// Gemeinsame Aufrufer-Pruefung fuer Edge Functions (Deno) - testbar in Jest.
//
// Warum: Supabase laesst mit verify_jwt jeden Aufruf durch, der ein
// gueltiges JWT traegt - dazu zaehlt auch der oeffentliche anon-Key aus dem
// Web-Bundle. Wer nur den anon-Key hat, ist aber KEIN eingeloggter Nutzer.
//
// identifyCaller liefert:
//   { kind: 'service' }                 Server-zu-Server (service_role-Key)
//   { kind: 'user', id, isAdmin }       eingeloggter Nutzer (per /auth/v1/user geprueft)
//   null                                anon-Key, abgelaufen, ungueltig, fehlt

export const ADMIN_ID = '1a697731-458d-4559-a4cf-a89d3150bfa5';

export function bearerOf(req) {
  const h = (req && req.headers && typeof req.headers.get === 'function') ? (req.headers.get('authorization') || '') : '';
  const m = /^Bearer\s+(.+)$/i.exec(h.trim());
  return m ? m[1].trim() : '';
}

// Vergleich in konstanter Zeit (Laenge darf verraten werden).
export function safeEqual(a, b) {
  a = String(a || ''); b = String(b || '');
  if (!a || !b || a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

export async function identifyCaller(req, { supaUrl, serviceKey, anonKey, fetchFn }) {
  const token = bearerOf(req);
  if (!token) return null;
  if (safeEqual(token, serviceKey)) return { kind: 'service' };
  if (anonKey && safeEqual(token, anonKey)) return null;
  try {
    const r = await (fetchFn || fetch)(`${supaUrl}/auth/v1/user`, {
      headers: { apikey: anonKey || serviceKey, Authorization: `Bearer ${token}` },
    });
    if (!r.ok) return null;
    const u = await r.json();
    if (!u || !u.id) return null;
    return { kind: 'user', id: u.id, isAdmin: u.id === ADMIN_ID };
  } catch (_e) {
    return null;
  }
}

export function clip(s, n) {
  return String(s == null ? '' : s).slice(0, n);
}
