import { CROP_ASPECT, MAX_ZOOM, EDITOR_OVERHANG, baseSize, cropRect, clampCenter, panCenter, subRect, outputSize, visiblePart } from './cropMath';

describe('baseSize', () => {
  test('Querformat: volle Hoehe, schmaler Streifen', () => {
    const b = baseSize(4000, 3000);
    expect(b.bh).toBe(3000);
    expect(b.bw).toBeCloseTo(2250);
  });
  test('Hochformat schmaler als 3:4: volle Breite', () => {
    const b = baseSize(1000, 2000);
    expect(b.bw).toBe(1000);
    expect(b.bh).toBeCloseTo(1333.33, 1);
  });
  test('ungueltige Groesse -> 0', () => {
    expect(baseSize(0, 100)).toEqual({ bw: 0, bh: 0 });
  });
});

describe('cropRect', () => {
  test('hat immer das Seitenverhaeltnis 3:4', () => {
    for (const [w, h, z] of [[4000, 3000, 1], [1000, 2000, 2.5], [3024, 4032, 1.7]]) {
      const r = cropRect(w, h, { zoom: z });
      expect(r.sw / r.sh).toBeCloseTo(CROP_ASPECT, 6);
    }
  });
  test('Zoom 2 halbiert die Kantenlaenge', () => {
    const a = cropRect(3000, 4000, { zoom: 1 });
    const b = cropRect(3000, 4000, { zoom: 2 });
    expect(b.sw).toBeCloseTo(a.sw / 2);
    expect(b.sh).toBeCloseTo(a.sh / 2);
  });
  test('bleibt immer komplett im Bild, auch bei extremer Mitte', () => {
    for (const cx of [-5, 0, 0.5, 1, 9]) {
      for (const cy of [-5, 0, 0.5, 1, 9]) {
        const r = cropRect(4000, 3000, { zoom: 3, cx, cy });
        expect(r.sx).toBeGreaterThanOrEqual(0);
        expect(r.sy).toBeGreaterThanOrEqual(0);
        expect(r.sx + r.sw).toBeLessThanOrEqual(4000 + 1e-6);
        expect(r.sy + r.sh).toBeLessThanOrEqual(3000 + 1e-6);
      }
    }
  });
  test('Zoom wird auf 1..MAX_ZOOM begrenzt', () => {
    const lo = cropRect(3000, 4000, { zoom: 0.2 });
    const one = cropRect(3000, 4000, { zoom: 1 });
    expect(lo.sw).toBeCloseTo(one.sw);
    const hi = cropRect(3000, 4000, { zoom: 99 });
    expect(hi.sw).toBeCloseTo(one.sw / MAX_ZOOM);
  });
  test('Mitte wird respektiert, wenn Platz ist', () => {
    const r = cropRect(4000, 3000, { zoom: 1, cx: 0.5, cy: 0.5 });
    expect(r.sx + r.sw / 2).toBeCloseTo(2000);
    const z = cropRect(4000, 3000, { zoom: 2, cx: 0.3, cy: 0.4 });
    expect(z.sx + z.sw / 2).toBeCloseTo(1200);
    expect(z.sy + z.sh / 2).toBeCloseTo(1200);
  });
});

describe('clampCenter', () => {
  test('zieht eine zu weit aussen liegende Mitte zurueck', () => {
    const c = clampCenter(4000, 3000, { zoom: 2, cx: 0.99, cy: 0.5 });
    expect(c.cx).toBeLessThan(0.99);
    const r = cropRect(4000, 3000, { zoom: 2, ...c });
    expect(r.sx + r.sw).toBeCloseTo(4000);
  });
});

describe('panCenter', () => {
  test('Bild nach rechts ziehen -> Ausschnitt wandert nach links', () => {
    const before = cropRect(4000, 3000, { zoom: 2, cx: 0.5, cy: 0.5 });
    const c = panCenter(4000, 3000, { zoom: 2, cx: 0.5, cy: 0.5 }, 50, 0, 300);
    const after = cropRect(4000, 3000, { zoom: 2, ...c });
    expect(after.sx).toBeLessThan(before.sx);
  });
  test('ein Rahmen-Pixel entspricht sw/frameW Bildpixeln', () => {
    const o = { zoom: 2, cx: 0.5, cy: 0.5 };
    const before = cropRect(4000, 3000, o);
    const c = panCenter(4000, 3000, o, 30, 0, 300);
    const after = cropRect(4000, 3000, { ...o, ...c });
    expect(before.sx - after.sx).toBeCloseTo(30 * (before.sw / 300), 4);
  });
  test('bei Zoom 1 im Querformat laesst sich nur horizontal verschieben', () => {
    const o = { zoom: 1, cx: 0.5, cy: 0.5 };
    const c = panCenter(4000, 3000, o, 0, 80, 300);
    const r = cropRect(4000, 3000, { ...o, ...c });
    expect(r.sy).toBe(0);
    expect(r.sh).toBe(3000);
  });
  test('stoesst am Rand an statt herauszurutschen', () => {
    const o = { zoom: 2, cx: 0.5, cy: 0.5 };
    const c = panCenter(4000, 3000, o, 99999, 99999, 300);
    const r = cropRect(4000, 3000, { ...o, ...c });
    expect(r.sx).toBeCloseTo(0);
    expect(r.sy).toBeCloseTo(0);
  });
});

describe('subRect', () => {
  const rect = { sx: 100, sy: 200, sw: 300, sh: 400 }; // 3:4
  test('Swipe-Karte 9:16: gleiche Hoehe, mittig schmaler', () => {
    const s = subRect(rect, 9 / 16);
    expect(s.sh).toBe(400);
    expect(s.sw / s.sh).toBeCloseTo(9 / 16, 6);
    expect(s.sx + s.sw / 2).toBeCloseTo(250);
  });
  test('Rund (1:1): gleiche Breite, mittig niedriger', () => {
    const s = subRect(rect, 1);
    expect(s.sw).toBe(300);
    expect(s.sh).toBe(300);
    expect(s.sy + s.sh / 2).toBeCloseTo(400);
  });
});

test('outputSize: 800 breit -> 3:4 hoch', () => {
  expect(outputSize()).toEqual({ w: 800, h: 1067 });
  expect(outputSize(400, 1)).toEqual({ w: 400, h: 400 });
});

describe('overhang (Editor)', () => {
  test('Hochformat 3:4 bei Zoom 1 laesst sich jetzt nach links und rechts schieben', () => {
    const o = { zoom: 1, cx: 0.5, cy: 0.5, overhang: EDITOR_OVERHANG };
    const before = cropRect(3000, 4000, o);
    const c = panCenter(3000, 4000, o, 60, 0, 300);
    const after = cropRect(3000, 4000, { ...o, ...c });
    expect(after.sx).toBeLessThan(before.sx);
    const c2 = panCenter(3000, 4000, o, -60, 0, 300);
    expect(cropRect(3000, 4000, { ...o, ...c2 }).sx).toBeGreaterThan(before.sx);
  });
  test('die Mitte des Ausschnitts bleibt im Bild', () => {
    const o = { zoom: 1, cx: 0.5, cy: 0.5, overhang: EDITOR_OVERHANG };
    const c = panCenter(3000, 4000, o, 99999, -99999, 300);
    const r = cropRect(3000, 4000, { ...o, ...c });
    expect(r.sx + r.sw / 2).toBeCloseTo(0, 4);
    expect(r.sy + r.sh / 2).toBeCloseTo(4000, 4);
  });
  test('ohne overhang bleibt alles wie bisher im Bild', () => {
    const r = cropRect(3000, 4000, { zoom: 1, cx: 0, cy: 0 });
    expect(r.sx).toBe(0);
    expect(r.sy).toBe(0);
  });
  test('visiblePart bildet nur den sichtbaren Teil ab', () => {
    const v = visiblePart({ sx: -100, sy: 0, sw: 400, sh: 400 }, 300, 400, 200, 200);
    expect(v.s).toEqual({ x: 0, y: 0, w: 300, h: 400 });
    expect(v.d.x).toBeCloseTo(50);
    expect(v.d.w).toBeCloseTo(150);
    expect(v.d.h).toBeCloseTo(200);
    expect(visiblePart({ sx: 500, sy: 0, sw: 100, sh: 100 }, 300, 400, 10, 10)).toBeNull();
  });
});
