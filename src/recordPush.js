// Push-Text, wenn der Admin einen Kampfrekord verifiziert.
// "Du bist jetzt in der Rangliste" nur, wenn das auch stimmt: In der
// Rangliste erscheint nur, wer ein Gym eingetragen hat (Land fehlt -> nur
// in der weltweiten Ansicht).
export function recordVerifiedPush(p) {
  const hasGym = !!String((p && p.gym) || '').trim();
  const name = String((p && p.name) || '').trim().split(' ')[0];
  const title = 'Dein Rekord wurde verifiziert ✅';
  const body = hasGym
    ? (name ? name + ', du' : 'Du') + ' bist jetzt in der Rangliste. Schau nach, auf welchem Platz du stehst!'
    : 'Trag noch dein Gym im Profil ein – dann erscheinst du in der Rangliste.';
  return { title, body, data: { type: 'ranking' } };
}
