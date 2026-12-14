import { shouldShowInsta, snoozeInsta, markInstaFollowed, INSTA_URL, INSTA_INTERVAL_MS } from './instaPrompt';

function mem() { const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, m }; }

test('Instagram-Link zeigt auf den offiziellen Account', () => {
  expect(INSTA_URL).toBe('https://www.instagram.com/fighterapq/');
});

test('Erinnerung erst ab dem 5. Start, dann alle 14 Tage, max. 3x', () => {
  const s = mem(); const t0 = 1_000_000;
  expect(shouldShowInsta(s, t0, 4)).toBe(false);
  expect(shouldShowInsta(s, t0, 5)).toBe(true);
  snoozeInsta(s, t0);
  expect(shouldShowInsta(s, t0 + INSTA_INTERVAL_MS - 1, 9)).toBe(false);
  expect(shouldShowInsta(s, t0 + INSTA_INTERVAL_MS, 9)).toBe(true);
  snoozeInsta(s, t0 + INSTA_INTERVAL_MS);
  snoozeInsta(s, t0 + 2 * INSTA_INTERVAL_MS);
  expect(shouldShowInsta(s, t0 + 10 * INSTA_INTERVAL_MS, 99)).toBe(false);
});

test('Nach "Folgen" nie wieder', () => {
  const s = mem();
  markInstaFollowed(s);
  expect(shouldShowInsta(s, Date.now(), 50)).toBe(false);
});

test('Kaputter Speicher wirft keinen Fehler', () => {
  const bad = { getItem: () => { throw new Error('x'); }, setItem: () => { throw new Error('x'); } };
  expect(shouldShowInsta(bad, Date.now(), 10)).toBe(true);
  expect(() => snoozeInsta(bad, Date.now())).not.toThrow();
});
