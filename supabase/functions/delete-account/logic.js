// Logik der Edge Function delete-account (testbar in Jest, Netzwerk injiziert).
// Reihenfolge: 1) Daten loeschen (SQL-Funktion delete_account_data)
//              2) Fotos aus dem Speicher loeschen
//              3) Login (auth user) loeschen
// Scheitert 1), wird NICHTS weiter geloescht und ein Fehler gemeldet.

export async function deleteAccount({ uid, supaUrl, serviceKey, fetchFn }) {
  const svc = { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, 'Content-Type': 'application/json' };
  const r1 = await fetchFn(`${supaUrl}/rest/v1/rpc/delete_account_data`, {
    method: 'POST', headers: svc, body: JSON.stringify({ target_uid: uid }),
  });
  if (!r1.ok) return { ok: false, step: 'data', status: r1.status };
  let paths = [];
  try { const j = await r1.json(); paths = Array.isArray(j) ? j.filter((p) => typeof p === 'string' && p) : []; } catch (_e) { paths = []; }

  let filesDeleted = 0, filesFailed = false;
  for (let i = 0; i < paths.length; i += 100) {
    const chunk = paths.slice(i, i + 100);
    try {
      const r2 = await fetchFn(`${supaUrl}/storage/v1/object/avatars`, {
        method: 'DELETE', headers: svc, body: JSON.stringify({ prefixes: chunk }),
      });
      if (r2.ok) filesDeleted += chunk.length; else filesFailed = true;
    } catch (_e) { filesFailed = true; }
  }

  const r3 = await fetchFn(`${supaUrl}/auth/v1/admin/users/${encodeURIComponent(uid)}`, { method: 'DELETE', headers: svc });
  if (!r3.ok && r3.status !== 404) return { ok: false, step: 'auth', status: r3.status, filesDeleted };
  return { ok: true, filesDeleted, filesFailed };
}
