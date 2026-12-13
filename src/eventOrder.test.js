import { sortEventsForApp, sortEventsForAdmin } from './eventOrder';

const NOW = new Date('2026-12-01T12:00:00').getTime();
const ev = (id, date, created, time) => ({ id, event_date: date, event_time: time || '18:00', created_at: created });

describe('sortEventsForApp', () => {
  test('zuletzt geschaltetes kommendes Event steht ganz oben', () => {
    const list = [
      ev('alt', '2026-12-05', '2026-11-01T10:00:00Z'),
      ev('neu', '2026-12-20', '2026-11-30T10:00:00Z'),
      ev('mitte', '2026-12-10', '2026-11-15T10:00:00Z'),
    ];
    expect(sortEventsForApp(list, NOW).map((e) => e.id)).toEqual(['neu', 'mitte', 'alt']);
  });
  test('vergangene Events bleiben unten, das zuletzt verstrichene zuerst', () => {
    const list = [
      ev('vorbei1', '2026-11-10', '2026-11-30T10:00:00Z'),
      ev('kommt', '2026-12-05', '2026-10-01T10:00:00Z'),
      ev('vorbei2', '2026-11-25', '2026-10-02T10:00:00Z'),
    ];
    expect(sortEventsForApp(list, NOW).map((e) => e.id)).toEqual(['kommt', 'vorbei2', 'vorbei1']);
  });
  test('heute zaehlt noch als kommend', () => {
    const list = [ev('gestern', '2026-11-30', '2026-12-01T00:00:00Z'), ev('heute', '2026-12-01', '2026-01-01T00:00:00Z')];
    expect(sortEventsForApp(list, NOW).map((e) => e.id)).toEqual(['heute', 'gestern']);
  });
  test('gleiches created_at: naechster Termin zuerst', () => {
    const t = '2026-11-01T10:00:00Z';
    const list = [ev('b', '2026-12-20', t), ev('a', '2026-12-05', t), ev('c', '2026-12-05', t, '20:00')];
    expect(sortEventsForApp(list, NOW).map((e) => e.id)).toEqual(['a', 'c', 'b']);
  });
  test('ohne created_at: wie bisher naechster Termin zuerst', () => {
    const list = [ev('b', '2026-12-20'), ev('a', '2026-12-05')];
    expect(sortEventsForApp(list, NOW).map((e) => e.id)).toEqual(['a', 'b']);
  });
  test('Event mit created_at schlaegt eines ohne', () => {
    const list = [ev('ohne', '2026-12-05'), ev('mit', '2026-12-20', '2026-11-20T10:00:00Z')];
    expect(sortEventsForApp(list, NOW).map((e) => e.id)).toEqual(['mit', 'ohne']);
  });
  test('veraendert die Eingabe nicht, null ist ok', () => {
    const list = [ev('b', '2026-12-20'), ev('a', '2026-12-05')];
    sortEventsForApp(list, NOW);
    expect(list.map((e) => e.id)).toEqual(['b', 'a']);
    expect(sortEventsForApp(null, NOW)).toEqual([]);
  });
});

describe('sortEventsForAdmin', () => {
  test('neuestes zuerst, egal ob vergangen', () => {
    const list = [
      ev('alt', '2026-12-05', '2026-11-01T10:00:00Z'),
      ev('vorbei-neu', '2026-11-10', '2026-11-30T10:00:00Z'),
      ev('mitte', '2026-12-10', '2026-11-15T10:00:00Z'),
    ];
    expect(sortEventsForAdmin(list).map((e) => e.id)).toEqual(['vorbei-neu', 'mitte', 'alt']);
  });
  test('ohne created_at: spaetester Termin zuerst', () => {
    const list = [ev('a', '2026-12-05'), ev('b', '2026-12-20'), ev('c', '2026-11-01')];
    expect(sortEventsForAdmin(list).map((e) => e.id)).toEqual(['b', 'a', 'c']);
  });
});

import { isEventOver } from './eventOrder';
describe('isEventOver', () => {
  const at = (y, mo, d, h = 0, mi = 0) => new Date(y, mo - 1, d, h, mi).getTime();
  test('mit Uhrzeit: ab Beginn abgelaufen', () => {
    const ev = { event_date: '2026-12-20', event_time: '18:00' };
    expect(isEventOver(ev, at(2026, 12, 20, 17, 59))).toBe(false);
    expect(isEventOver(ev, at(2026, 12, 20, 18, 0))).toBe(true);
    expect(isEventOver({ ...ev, event_time: '18:00:00' }, at(2026, 12, 21))).toBe(true);
  });
  test('ohne Uhrzeit: ab dem Folgetag', () => {
    const ev = { event_date: '2026-12-20' };
    expect(isEventOver(ev, at(2026, 12, 20, 23, 59))).toBe(false);
    expect(isEventOver(ev, at(2026, 12, 21, 0, 0))).toBe(true);
  });
  test('ohne Datum nie abgelaufen', () => {
    expect(isEventOver({}, at(2030, 1, 1))).toBe(false);
    expect(isEventOver(null)).toBe(false);
    expect(isEventOver({ event_date: 'kaputt' })).toBe(false);
  });
});
