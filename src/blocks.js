// Blockieren auf dem Server (Tabelle blocks, Migration 21).
import { SUPA_URL, SUPA_KEY } from './constants';

const hdr = (token) => ({ 'Content-Type': 'application/json', apikey: SUPA_KEY, Authorization: 'Bearer ' + token });

// { blocked: [...], blockedBy: [...] } oder null (z.B. SQL 21 noch nicht ausgefuehrt)
export async function fetchBlockState(token, fetchFn = fetch) {
  try {
    const r = await fetchFn(SUPA_URL + '/rest/v1/rpc/my_block_state', { method: 'POST', headers: hdr(token), body: '{}' });
    if (!r.ok) return null;
    const j = await r.json();
    const row = Array.isArray(j) ? j[0] : j;
    if (!row) return { blocked: [], blockedBy: [] };
    return { blocked: (row.blocked || []).map(String), blockedBy: (row.blocked_by || []).map(String) };
  } catch (e) {
    return null;
  }
}

// Blockieren (on=true) oder entsperren. Gibt true zurueck, wenn der Server zugestimmt hat.
export async function setBlock(token, myProfileId, targetId, on, fetchFn = fetch) {
  try {
    if (!token || !myProfileId || !targetId) return false;
    if (on) {
      const r = await fetchFn(SUPA_URL + '/rest/v1/blocks', {
        method: 'POST', headers: { ...hdr(token), Prefer: 'resolution=ignore-duplicates,return=minimal' },
        body: JSON.stringify({ blocker_id: myProfileId, blocked_id: targetId }),
      });
      return r.ok;
    }
    const r = await fetchFn(SUPA_URL + '/rest/v1/blocks?blocker_id=eq.' + myProfileId + '&blocked_id=eq.' + targetId, {
      method: 'DELETE', headers: { ...hdr(token), Prefer: 'return=minimal' },
    });
    return r.ok;
  } catch (e) {
    return false;
  }
}

// Konto loeschen ueber die Edge Function delete-account. true nur bei echter Bestaetigung.
export async function requestAccountDeletion(token, fetchFn = fetch) {
  try {
    const r = await fetchFn(SUPA_URL + '/functions/v1/delete-account', {
      method: 'POST', headers: hdr(token), body: JSON.stringify({ confirm: 'DELETE' }),
    });
    if (!r.ok) return false;
    const j = await r.json().catch(() => ({}));
    return j && j.ok === true;
  } catch (e) {
    return false;
  }
}
