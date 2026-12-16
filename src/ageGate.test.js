import { MIN_AGE, isAllowedAge, isMinorProfile, parseAge } from './ageGate';

test('Mindestalter ist 18', () => { expect(MIN_AGE).toBe(18); });

test('isAllowedAge', () => {
  expect(isAllowedAge('18')).toBe(true);
  expect(isAllowedAge(25)).toBe(true);
  expect(isAllowedAge('99')).toBe(true);
  expect(isAllowedAge('17')).toBe(false);
  expect(isAllowedAge(16)).toBe(false);
  expect(isAllowedAge('100')).toBe(false);
  expect(isAllowedAge('')).toBe(false);
  expect(isAllowedAge(null)).toBe(false);
  expect(isAllowedAge('abc')).toBe(false);
  expect(isAllowedAge(' 21 ')).toBe(true);
});

test('isMinorProfile', () => {
  expect(isMinorProfile({ age: 16 })).toBe(true);
  expect(isMinorProfile({ age: '17' })).toBe(true);
  expect(isMinorProfile({ age: 18 })).toBe(false);
  expect(isMinorProfile({ age: null })).toBe(false);
  expect(isMinorProfile({})).toBe(false);
  expect(isMinorProfile(null)).toBe(false);
  expect(isMinorProfile({ age: 0 })).toBe(false);
});

test('parseAge', () => {
  expect(parseAge('30')).toBe(30);
  expect(Number.isNaN(parseAge(undefined))).toBe(true);
});
