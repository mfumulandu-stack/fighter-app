import { STEPS } from './OnboardingTour';

test('Tour erklaert Events, Equipment und Rabatte', () => {
  const titles = STEPS.map((s) => s.title);
  expect(titles).toEqual(['WILLKOMMEN BEI FIGHTER', 'FIGHT', 'CHAT', 'RANG', 'GYMS', 'EVENTS', 'EQUIPMENT', 'RABATTE FREISCHALTEN', 'PROFIL']);
  const rabatt = STEPS.find((s) => s.title === 'RABATTE FREISCHALTEN').text;
  expect(rabatt).toMatch(/Freunde einladen/);
  expect(rabatt).toMatch(/Rabattcode/);
  expect(rabatt).toMatch(/neuesten Kampfsportartikeln/);
  STEPS.forEach((s) => expect(s.text.length).toBeLessThan(260));
});
