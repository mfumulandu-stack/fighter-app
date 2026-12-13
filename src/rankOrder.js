// RANG-V3 - Reihenfolge der Rangliste.
//
// Stufen (ver):  2 = Kampfrekord UND Gym-Code verifiziert
//                1 = nur Kampfrekord verifiziert
//                0 = nicht verifiziert
//
// Reihenfolge (seit Dez 2026, auf Wunsch: "nur nach Punkten"):
//   1. Alle mit Kaempfen: nach Punkten. Die Verifizierung entscheidet nur
//      noch bei gleichen Punkten (hoehere Stufe zuerst).
//      Vorher (RANG-V2) standen verifizierte Rekorde immer vor
//      unverifizierten - das liess z.B. 3-0 vor 84-9 erscheinen.
//   2. Ohne Kaempfe: ganz am Ende; untereinander nach Stufe, dann Punkten.
//      Ein Neuling mit 1-2 Kaempfen steht so nie vor einem echten
//      Kaempfer mit vielen Siegen.

export function rankTier(fights, ver) {
  if (!(fights > 0)) return -1;
  return 1;
}

// a, b: { fights, ver, score }  ->  Vergleichsfunktion fuer Array.sort
export function rankCompare(a, b) {
  const ta = rankTier(a.fights, a.ver);
  const tb = rankTier(b.fights, b.ver);
  if (ta !== tb) return tb - ta;
  if (ta === -1) {
    if (a.ver !== b.ver) return b.ver - a.ver;
    return b.score - a.score;
  }
  if (a.score !== b.score) return b.score - a.score;
  return b.ver - a.ver;
}
