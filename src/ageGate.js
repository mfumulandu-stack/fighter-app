// Mindestalter fuer FIGHTER (AGB: ab 18). Reine Funktionen, getestet in
// ageGate.test.js. Greift bei der Registrierung und im Matching.
export const MIN_AGE = 18;
export const MAX_AGE = 99;

export function parseAge(v) {
  const n = parseInt(String(v == null ? '' : v).trim(), 10);
  return Number.isFinite(n) ? n : NaN;
}

// Gueltiges Alter fuer ein neues Profil: ganze Zahl von 18 bis 99.
export function isAllowedAge(v) {
  const n = parseAge(v);
  return Number.isFinite(n) && n >= MIN_AGE && n <= MAX_AGE;
}

// Profil eines Minderjaehrigen? Ohne Altersangabe: nein (Altbestand ohne
// Alter wird nicht ausgeblendet, nur ein ausdruecklich zu junges Alter).
export function isMinorProfile(p) {
  if (!p) return false;
  const n = parseAge(p.age);
  return Number.isFinite(n) && n > 0 && n < MIN_AGE;
}
