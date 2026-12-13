// Reihenfolge der Event-Listen.
//
// App:   Kommende Events zuerst, das zuletzt geschaltete (created_at) ganz
//        oben. Vergangene Events danach, das zuletzt verstrichene zuerst.
// Admin: Alle Events, das zuletzt geschaltete ganz oben.
//
// Fehlt created_at (Spalte nicht vorhanden oder leer), gilt der Termin als
// Reihenfolge: in der App naechster Termin zuerst, im Admin spaetester zuerst.

const ts = (v) => {
  const t = v ? new Date(v).getTime() : NaN;
  return Number.isFinite(t) ? t : 0;
};
const dateKey = (ev) => (ev.event_date || '') + ' ' + (ev.event_time || '00:00');

export function sortEventsForApp(list, now = Date.now()) {
  const heute = new Date(new Date(now).toDateString());
  const isPast = (ev) => !!(ev.event_date && new Date(ev.event_date) < heute);
  return [...(list || [])].sort((a, b) => {
    const ap = isPast(a);
    const bp = isPast(b);
    if (ap !== bp) return ap ? 1 : -1;
    const ak = dateKey(a);
    const bk = dateKey(b);
    if (ap) return ak === bk ? 0 : ak < bk ? 1 : -1;
    const byCreated = ts(b.created_at) - ts(a.created_at);
    if (byCreated !== 0) return byCreated;
    return ak === bk ? 0 : ak < bk ? -1 : 1;
  });
}

export function sortEventsForAdmin(list) {
  return [...(list || [])].sort((a, b) => {
    const byCreated = ts(b.created_at) - ts(a.created_at);
    if (byCreated !== 0) return byCreated;
    const ak = dateKey(a);
    const bk = dateKey(b);
    return ak === bk ? 0 : ak < bk ? 1 : -1;
  });
}

// Ist ein Event abgelaufen (Anmeldung nicht mehr moeglich)?
// Mit Uhrzeit: sobald der Beginn (lokale Zeit) vorbei ist.
// Ohne Uhrzeit: ab dem Tag nach dem Termin. Ohne Datum: nie.
export function isEventOver(ev, now = Date.now()) {
  if (!ev || !ev.event_date) return false;
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(ev.event_date));
  if (!m) return false;
  const y = +m[1], mo = +m[2] - 1, d = +m[3];
  const t = /^(\d{1,2}):(\d{2})/.exec(String(ev.event_time || ''));
  const end = t ? new Date(y, mo, d, +t[1], +t[2]) : new Date(y, mo, d + 1);
  return now >= end.getTime();
}
