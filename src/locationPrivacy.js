// Standort-Datenschutz: fremde Profile bekommen nur noch ungefaehre
// Koordinaten (Raster ~5 km, serverseitig gerundet), der eigene genaue
// Standort kommt ueber my_location(). Siehe supabase/migrations/18_*.sql.
import { SUPA_URL, SUPA_KEY } from './constants';

// Reine Hilfe: rows [{id,lat,lon}] in die Profile eintragen (in place).
export function mergeLocations(list, rows) {
  if (!Array.isArray(list)) return list;
  const m = new Map();
  (Array.isArray(rows) ? rows : []).forEach((r) => { if (r && r.id != null) m.set(String(r.id), r); });
  list.forEach((p) => {
    if (!p || p.id == null) return;
    const r = m.get(String(p.id));
    if (r && r.lat != null && r.lon != null) { p.lat = r.lat; p.lon = r.lon; }
  });
  return list;
}

const hdr = (token) => ({ 'Content-Type': 'application/json', apikey: SUPA_KEY, Authorization: 'Bearer ' + (token || SUPA_KEY) });

// Ungefaehre Standorte nachladen. Fehlt die Funktion noch (SQL 18a nicht
// ausgefuehrt), wird wie bisher direkt gelesen, damit nichts kaputtgeht.
export async function withCoarseLocations(list, token, fetchFn = fetch) {
  try {
    if (!Array.isArray(list) || list.length === 0) return list;
    const ids = [...new Set(list.map((p) => p && p.id).filter((x) => x != null).map(String))];
    const out = [];
    for (let i = 0; i < ids.length; i += 1000) {
      const chunk = ids.slice(i, i + 1000);
      const r = await fetchFn(SUPA_URL + '/rest/v1/rpc/coarse_locations', { method: 'POST', headers: hdr(token), body: JSON.stringify({ ids: chunk }) });
      if (r.status === 404) {
        const r2 = await fetchFn(SUPA_URL + '/rest/v1/profiles?select=id,lat,lon&id=in.(' + chunk.join(',') + ')', { headers: hdr(token) });
        if (r2.ok) out.push(...((await r2.json()) || []));
        continue;
      }
      if (r.ok) out.push(...((await r.json()) || []));
    }
    return mergeLocations(list, out);
  } catch (e) {
    return list;
  }
}

// Eigenen genauen Standort laden: { lat, lon, location_source } oder null.
export async function loadMyLocation(token, userId, fetchFn = fetch) {
  try {
    const r = await fetchFn(SUPA_URL + '/rest/v1/rpc/my_location', { method: 'POST', headers: hdr(token), body: '{}' });
    let rows = null;
    if (r.status === 404 && userId) {
      const r2 = await fetchFn(SUPA_URL + '/rest/v1/profiles?user_id=eq.' + userId + '&select=lat,lon,location_source', { headers: hdr(token) });
      if (r2.ok) rows = await r2.json();
    } else if (r.ok) {
      rows = await r.json();
    }
    const x = Array.isArray(rows) ? rows[0] : rows;
    return x && x.lat != null && x.lon != null ? x : null;
  } catch (e) {
    return null;
  }
}
