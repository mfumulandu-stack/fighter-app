// Rechenkern fuer den Bildausschnitt-Editor (PhotoCropEditor).
// Bewusst ohne React und ohne Canvas, damit er sich mit Jest testen laesst.
//
// Idee: Der Ausschnitt ist immer ein Rechteck mit festem Seitenverhaeltnis
// (Standard 3:4 hochkant). Bei Zoom 1 ist es das groesste solche Rechteck, das
// ins Bild passt; mit mehr Zoom wird es kleiner. Seine Mitte (cx, cy) liegt in
// Bildkoordinaten von 0..1 und wird immer so begrenzt, dass der Ausschnitt
// komplett im Bild bleibt.

export const CROP_ASPECT = 3 / 4;
export const MAX_ZOOM = 4;
// Wie weit der Ausschnitt ueber den Bildrand hinausragen darf (Anteil der
// Ausschnittgroesse). Der Editor nutzt 0.5: Die Mitte des Ausschnitts bleibt
// im Bild, man kann das Foto aber auch ohne Zoom nach links/rechts schieben.
// Freie Flaechen werden beim Speichern schwarz gefuellt.
export const EDITOR_OVERHANG = 0.5;

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// Groesster Ausschnitt mit diesem Seitenverhaeltnis, der ins Bild passt.
export function baseSize(iw, ih, aspect = CROP_ASPECT) {
  if (!(iw > 0) || !(ih > 0)) return { bw: 0, bh: 0 };
  return iw / ih > aspect ? { bw: ih * aspect, bh: ih } : { bw: iw, bh: iw / aspect };
}

// Quell-Rechteck (in Bildpixeln) fuer Zoom und Mitte.
export function cropRect(iw, ih, { aspect = CROP_ASPECT, zoom = 1, cx = 0.5, cy = 0.5, overhang = 0 } = {}) {
  const { bw, bh } = baseSize(iw, ih, aspect);
  const z = clamp(Number(zoom) || 1, 1, MAX_ZOOM);
  const sw = bw / z;
  const sh = bh / z;
  const ov = clamp(Number(overhang) || 0, 0, 0.5);
  const ox = sw * ov;
  const oy = sh * ov;
  const lx = ox ? -ox : 0;
  const ly = oy ? -oy : 0;
  const sx = clamp(cx * iw - sw / 2, lx, Math.max(lx, iw - sw + ox));
  const sy = clamp(cy * ih - sh / 2, ly, Math.max(ly, ih - sh + oy));
  return { sx, sy, sw, sh };
}

// Mitte so begrenzen, dass der Ausschnitt im Bild bleibt.
export function clampCenter(iw, ih, opts = {}) {
  const r = cropRect(iw, ih, opts);
  return { cx: (r.sx + r.sw / 2) / iw, cy: (r.sy + r.sh / 2) / ih };
}

// Das Bild um (dxPx, dyPx) Bildschirmpixel ziehen. frameW = Breite des
// Rahmens auf dem Bildschirm. Das Bild folgt dem Finger, die Mitte wandert
// also in die Gegenrichtung.
export function panCenter(iw, ih, opts, dxPx, dyPx, frameW) {
  const r = cropRect(iw, ih, opts);
  const k = r.sw / frameW;
  return clampCenter(iw, ih, {
    ...opts,
    cx: (r.sx + r.sw / 2 - dxPx * k) / iw,
    cy: (r.sy + r.sh / 2 - dyPx * k) / ih,
  });
}

// Mittiger Teil eines Quell-Rechtecks mit anderem Seitenverhaeltnis (w/h).
// Dient den Vorschauen: Swipe-Karte (schmaler) und runder Avatar (quadratisch).
export function subRect(rect, aspect) {
  const cur = rect.sw / rect.sh;
  if (cur > aspect) {
    const w = rect.sh * aspect;
    return { sx: rect.sx + (rect.sw - w) / 2, sy: rect.sy, sw: w, sh: rect.sh };
  }
  const h = rect.sw / aspect;
  return { sx: rect.sx, sy: rect.sy + (rect.sh - h) / 2, sw: rect.sw, sh: h };
}

// Groesse des gespeicherten Bildes.
export function outputSize(width = 800, aspect = CROP_ASPECT) {
  return { w: width, h: Math.round(width / aspect) };
}

// Den sichtbaren Teil eines (evtl. ueber den Rand ragenden) Ausschnitts auf
// eine Zielflaeche w x h abbilden. Liefert Quell- und Zielrechteck fuer
// drawImage oder null, wenn nichts vom Bild zu sehen ist. So muss kein
// Browser mit Quellkoordinaten ausserhalb des Bildes umgehen.
export function visiblePart(rect, iw, ih, w, h) {
  const x0 = Math.max(0, rect.sx), y0 = Math.max(0, rect.sy);
  const x1 = Math.min(iw, rect.sx + rect.sw), y1 = Math.min(ih, rect.sy + rect.sh);
  if (!(x1 > x0) || !(y1 > y0) || !(rect.sw > 0) || !(rect.sh > 0)) return null;
  const kx = w / rect.sw, ky = h / rect.sh;
  return { s: { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }, d: { x: (x0 - rect.sx) * kx, y: (y0 - rect.sy) * ky, w: (x1 - x0) * kx, h: (y1 - y0) * ky } };
}
