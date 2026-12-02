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
