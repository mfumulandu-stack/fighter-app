import { coachCompare } from './coachOrder';

const C = (name, avgRating, ratingCount, coach_experience) => ({ name, avgRating, ratingCount, coach_experience });
const order = (l) => [...l].sort(coachCompare).map((x) => x.name);

test('Bewertung zuerst, Erfahrung danach', () => {
  expect(order([C('Erfahren 4.0', 4, 10, 20), C('Neu 4.8', 4.8, 5, 1)])).toEqual(['Neu 4.8', 'Erfahren 4.0']);
});
test('gleicher Schnitt: mehr Bewertungen, dann mehr Erfahrung', () => {
  expect(order([C('a', 4.5, 2, 9), C('b', 4.5, 8, 1)])).toEqual(['b', 'a']);
  expect(order([C('a', 4.5, 3, 2), C('b', 4.5, 3, 12)])).toEqual(['b', 'a']);
});
test('ohne Bewertung hinten, untereinander nach Erfahrung', () => {
  expect(order([C('ohne 15J', 0, 0, 15), C('ohne 3J', 0, 0, 3), C('bewertet 2.0', 2, 1, 0)])).toEqual(['bewertet 2.0', 'ohne 15J', 'ohne 3J']);
});
test('fehlende Werte zaehlen als 0', () => {
  expect(order([C('x', undefined, undefined, null), C('y', 0, 0, '5')])).toEqual(['y', 'x']);
});
