import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import GuestPreview, { gymCities, filterGyms, upcomingEvents, stylesText, guestRanking } from './GuestPreview';

const gyms = [
  { id: 1, name: 'Triple One Gym', city: 'Düsseldorf ', style: 'Boxing' },
  { id: 2, name: 'Team Ares', city: 'Köln', style: 'MMA' },
  { id: 3, name: 'Aachen Fight Club', city: 'Aachen', style: 'Muay Thai' },
];

test('Staedte eindeutig, getrimmt und sortiert', () => {
  expect(gymCities(gyms)).toEqual(['Aachen', 'Düsseldorf', 'Köln']);
  expect(gymCities(null)).toEqual([]);
});

test('Gyms nach Stadt und Suchbegriff filtern', () => {
  expect(filterGyms(gyms, 'Köln', '').map(g => g.id)).toEqual([2]);
  expect(filterGyms(gyms, '', 'muay').map(g => g.id)).toEqual([3]);
  expect(filterGyms(gyms, 'Düsseldorf', 'mma')).toEqual([]);
});

test('nur heutige und kommende Events', () => {
  const now = new Date(2026, 11, 13, 20, 0);
  const ev = [{ id: 'a', event_date: '2026-12-12' }, { id: 'b', event_date: '2026-12-13' }, { id: 'c', event_date: '2027-01-05' }, { id: 'd' }];
  expect(upcomingEvents(ev, now).map(e => e.id)).toEqual(['b', 'c']);
});

test('Disziplinen als Text', () => {
  expect(stylesText(['Boxing', 'MMA'])).toBe('Boxing · MMA');
  expect(stylesText('BJJ')).toBe('BJJ');
  expect(stylesText(null)).toBe('');
});

test('rendert ohne Konto und ohne Schreibzugriff', () => {
  const html = renderToStaticMarkup(<GuestPreview appLang='DE' onRegister={() => {}} onLogin={() => {}} />);
  expect(html).toContain('Du siehst FIGHTER als Gast');
  expect(html).toContain('Rang');
  expect(html).toContain('Kostenlos registrieren');
});

test('Gast-Rangliste: gleiche Regeln wie die App, nur Vorname', () => {
  const P = (id, name, w, l, d, extra = {}) => ({ id, name, wins: w, losses: l, draws: d, gym: 'Gym', gender: 'male', country: 'DE', ...extra });
  const list = [
    P('a', 'Max Mustermann', 3, 0, 0), P('b', 'Ali Kaya', 10, 2, 0), P('c', 'Ohne Gym', 20, 0, 0, { gym: '' }),
    P('d', 'Profi Paul', 30, 1, 0, { is_pro: true }), P('e', 'Lea', 5, 0, 0, { gender: 'female' }),
    P('f', 'Neu', 0, 0, 0), P('g', 'Neu Verifiziert', 0, 0, 0, { record_verified: 'verified' }),
    P('h', 'Gesperrt', 50, 0, 0, { banned: true }), P('i', 'Ausland', 7, 0, 0, { country: 'AT' }),
  ];
  const r = guestRanking(list, { country: 'DE' });
  expect(r.map(f => f.id)).toEqual(['b', 'a', 'g']);
  expect(r[0].name).toBe('Ali');
  expect(Object.keys(r[0])).not.toContain('gym');
  expect(guestRanking(list, { country: '' }).map(f => f.id)).toEqual(['b', 'i', 'a', 'g']);
  expect(guestRanking(list, { pro: true }).map(f => f.id)).toEqual(['d']);
  expect(guestRanking(list, { gender: 'female' }).map(f => f.id)).toEqual(['e']);
  expect(guestRanking(null)).toEqual([]);
});
