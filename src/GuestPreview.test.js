import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import GuestPreview, { gymCities, filterGyms, upcomingEvents, stylesText } from './GuestPreview';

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
  expect(html).toContain('Kostenlos registrieren');
});
