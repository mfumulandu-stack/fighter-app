/**
 * @jest-environment node
 */
import { pickRecipients, buildPayload, clampRadius, validCoord, haversineKm, normCity } from '../supabase/functions/nearby-event-push/logic.js';

const K = { lat: 50.9375, lon: 6.9603 }; // Koeln
const P = (id, token, lat, lon, city, extra = {}) => ({ id, push_token: token, lat, lon, city, ...extra });

test('Entfernung Koeln-Bonn ca. 27 km, Koeln-Berlin weit', () => {
  const d = haversineKm(K.lat, K.lon, 50.7374, 7.0982);
  expect(d).toBeGreaterThan(22); expect(d).toBeLessThan(32);
  expect(haversineKm(K.lat, K.lon, 52.52, 13.405)).toBeGreaterThan(450);
});
test('nur Profile im Umkreis mit Token', () => {
  const ps = [
    P('a', 'ta', 50.94, 6.96, 'Köln'), P('b', 'tb', 50.7374, 7.0982, 'Bonn'),
    P('c', 'tc', 52.52, 13.405, 'Berlin'), P('d', null, 50.94, 6.96, 'Köln'), P('e', '', 50.94, 6.96, 'Köln'),
  ];
  expect(pickRecipients(ps, { ...K, city: 'Köln', radiusKm: 50 })).toEqual(['ta', 'tb']);
  expect(pickRecipients(ps, { ...K, city: 'Köln', radiusKm: 10 })).toEqual(['ta']);
});
test('Ersteller und gesperrte Nutzer bekommen nichts, Tokens nur einmal', () => {
  const ps = [P('me', 't1', 50.94, 6.96, 'Köln'), P('x', 't2', 50.94, 6.96, 'Köln', { banned: true }), P('y', 't3', 50.94, 6.96, 'Köln'), P('z', 't3', 50.94, 6.96, 'Köln')];
  expect(pickRecipients(ps, { ...K, city: 'Köln', excludeProfileId: 'me' })).toEqual(['t3']);
});
test('ohne Profil-Koordinaten zaehlt gleicher Ortsname, auch mit Schreibvarianten', () => {
  const ps = [P('a', 'ta', null, null, 'koeln'), P('b', 'tb', null, null, 'Bonn'), P('c', 'tc', null, null, ' KÖLN ')];
  expect(pickRecipients(ps, { ...K, city: 'Köln' })).toEqual(['ta', 'tc']);
  expect(normCity('Düsseldorf')).toBe('duesseldorf');expect(normCity('Köln')).toBe(normCity('Koeln'));
});
test('ohne Event-Koordinaten nur Ortsname', () => {
  const ps = [P('a', 'ta', 50.94, 6.96, 'Köln'), P('b', 'tb', 50.95, 6.97, 'Bonn')];
  expect(pickRecipients(ps, { city: 'Köln' })).toEqual(['ta']);
  expect(pickRecipients(ps, {})).toEqual([]);
});
test('Radius wird begrenzt', () => {
  expect(clampRadius(undefined)).toBe(50); expect(clampRadius(1)).toBe(5); expect(clampRadius(9999)).toBe(100); expect(clampRadius('x')).toBe(50);
});
test('Koordinaten-Pruefung', () => {
  expect(validCoord(50, 7)).toBe(true); expect(validCoord(0, 0)).toBe(false); expect(validCoord(91, 0)).toBe(false); expect(validCoord(null, 5)).toBe(false); expect(validCoord('', '')).toBe(false);
});
test('Nachricht: Titel, Ort, Datum und event_id fuer den Sprung', () => {
  const m = buildPayload({ id: 42, title: 'Open Sparring', city: 'Köln', event_date: '2026-12-20' });
  expect(m.title).toBe('Ein Event in deiner Nähe');
  expect(m.body).toBe('Open Sparring · Köln · 20.12.');
  expect(m.data).toEqual({ type: 'event', event_id: '42' });
  expect(buildPayload({ id: 'u-1', title: 'x'.repeat(200) }).body.length).toBe(80);
});
