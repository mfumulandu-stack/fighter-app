import { normalizeUrl } from './openExternal';

test('ergaenzt https', () => {
  expect(normalizeUrl('www.shop.de/x')).toBe('https://www.shop.de/x');
  expect(normalizeUrl(' shop.de ')).toBe('https://shop.de');
  expect(normalizeUrl('//cdn.de/a')).toBe('https://cdn.de/a');
});
test('laesst gueltige Links', () => {
  expect(normalizeUrl('https://a.de/?q=1')).toBe('https://a.de/?q=1');
  expect(normalizeUrl('HTTP://a.de')).toBe('HTTP://a.de');
});
test('blockt andere Schemata und Leeres', () => {
  expect(normalizeUrl('javascript:alert(1)')).toBe('');
  expect(normalizeUrl('mailto:x@y.de')).toBe('');
  expect(normalizeUrl('')).toBe('');
  expect(normalizeUrl(null)).toBe('');
});
test('Leerzeichen werden kodiert', () => {
  expect(normalizeUrl('https://a.de/b c')).toBe('https://a.de/b%20c');
});
