// "Folg uns auf Instagram": Link zum offiziellen FIGHTER-Account und eine
// regelmaessige, wegklickbare Erinnerung IN der App (kein Werbe-Push - dafuer
// braeuchte es ein eigenes Opt-in, Apple-Richtlinie 4.5.4).
//
// Regeln: frühestens ab dem 5. App-Start, danach höchstens alle 14 Tage,
// endet für immer nach "Folgen" oder nach dem 3. "Später".
export const INSTA_URL = 'https://www.instagram.com/fighterapq/';
export const INSTA_HANDLE = '@fighterapq';
export const INSTA_MIN_OPENS = 5;
export const INSTA_INTERVAL_MS = 14 * 86400000;
export const INSTA_MAX_DISMISS = 3;

const K = { done: 'fighter_insta_done', next: 'fighter_insta_next', count: 'fighter_insta_dismiss' };

function get(store, k) { try { return store.getItem(k); } catch (e) { return null; } }
function set(store, k, v) { try { store.setItem(k, v); } catch (e) { /* Speicher voll/gesperrt */ } }

export function shouldShowInsta(store, now, opens) {
  if (get(store, K.done) === '1') return false;
  if ((parseInt(get(store, K.count) || '0', 10) || 0) >= INSTA_MAX_DISMISS) return false;
  if ((opens || 0) < INSTA_MIN_OPENS) return false;
  const next = parseInt(get(store, K.next) || '0', 10) || 0;
  return now >= next;
}

export function snoozeInsta(store, now) {
  const c = (parseInt(get(store, K.count) || '0', 10) || 0) + 1;
  set(store, K.count, String(c));
  set(store, K.next, String(now + INSTA_INTERVAL_MS));
}

export function markInstaFollowed(store) { set(store, K.done, '1'); }

export function openInsta(store) {
  markInstaFollowed(store);
  try { const w = window.open(INSTA_URL, '_blank'); if (!w) window.location.href = INSTA_URL; }
  catch (e) { window.location.href = INSTA_URL; }
}
