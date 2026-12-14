import { recordVerifiedPush } from './recordPush';

test('mit Gym: in der Rangliste', () => {
  const m = recordVerifiedPush({ name: 'Max Muster', gym: 'Team Ares' });
  expect(m.title).toBe('Dein Rekord wurde verifiziert ✅');
  expect(m.body).toBe('Max, du bist jetzt in der Rangliste. Schau nach, auf welchem Platz du stehst!');
  expect(m.data).toEqual({ type: 'ranking' });
});
test('ohne Gym: Hinweis statt falscher Zusage', () => {
  expect(recordVerifiedPush({ name: 'Max', gym: '  ' }).body).toMatch(/Gym im Profil ein/);
  expect(recordVerifiedPush(null).body).toMatch(/Gym/);
});
test('ohne Namen', () => {
  expect(recordVerifiedPush({ gym: 'X' }).body).toMatch(/^Du bist jetzt in der Rangliste/);
});
test('Laengen passen zu send-push (80/240)', () => {
  const m = recordVerifiedPush({ name: 'A'.repeat(100), gym: 'X' });
  expect(m.title.length).toBeLessThanOrEqual(80);
  expect(m.body.length).toBeLessThanOrEqual(240);
});
