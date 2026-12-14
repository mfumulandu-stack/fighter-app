// Reihenfolge der Trainer-Rangliste (Dez. 2026):
//   1. Schwerpunkt Bewertung: hoehere Durchschnitts-Sterne zuerst
//   2. bei gleichem Durchschnitt: mehr Bewertungen zuerst (belastbarer)
//   3. danach Erfahrung (Jahre) - auch fuer Trainer ohne Bewertung
// Trainer ohne Bewertung stehen hinter allen bewerteten.
const num = (v) => { const n = Number(v); return Number.isFinite(n) ? n : 0; };

export function coachCompare(a, b) {
  const ra = num(a.ratingCount) > 0, rb = num(b.ratingCount) > 0;
  if (ra !== rb) return ra ? -1 : 1;
  const avg = Math.round((num(b.avgRating) - num(a.avgRating)) * 1000);
  if (avg !== 0) return avg;
  const cnt = num(b.ratingCount) - num(a.ratingCount);
  if (cnt !== 0) return cnt;
  return num(b.coach_experience) - num(a.coach_experience);
}
