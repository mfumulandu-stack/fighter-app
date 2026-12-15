// Bildausschnitt waehlen: Foto verschieben und zoomen, bis das Gesicht in der
// Mitte sitzt. Ein Raster (Drittel + Mittelkreuz) zeigt, wie das Bild nach dem
// Speichern aussieht, darunter zwei Vorschauen (Swipe-Karte und runder Avatar).
// Gespeichert wird der gezeigte Ausschnitt als neues JPEG (3:4 hochkant) -
// dadurch sieht das Bild ueberall in der App gleich aus.

import { useState, useRef, useEffect } from 'react';
import { CROP_ASPECT, MAX_ZOOM, EDITOR_OVERHANG, cropRect, clampCenter, panCenter, subRect, outputSize, visiblePart } from './cropMath';

const RED = '#345C85';
const CARD_ASPECT = 9 / 16; // so schmal ist die Swipe-Karte auf dem Handy etwa

function drawPart(canvas, img, rect, w, h) {
  const ctx = canvas && canvas.getContext && canvas.getContext('2d');
  if (!ctx || !img) return;
  ctx.clearRect(0, 0, w, h);
  const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
  const v = visiblePart(rect, iw, ih, w, h);
  if (v) ctx.drawImage(img, v.s.x, v.s.y, v.s.w, v.s.h, v.d.x, v.d.y, v.d.w, v.d.h);
}

export default function PhotoCropEditor({ file, aspect = CROP_ASPECT, L, onDone, onCancel, onLoadError }) {
  const [img, setImg] = useState(null);
  const [view, setView] = useState({ zoom: 1, cx: 0.5, cy: 0.45 });
  const [busy, setBusy] = useState(false);
  const pointers = useRef(new Map());
  const pinch = useRef(0);
  const cardRef = useRef(null);
  const roundRef = useRef(null);
  const cb = useRef({});
  cb.current = { onLoadError };

  const fw = Math.max(180, Math.min(320, window.innerWidth - 48, Math.floor((window.innerHeight - 380) * aspect)));
  const fh = Math.round(fw / aspect);

  useEffect(() => {
    if (!file) return undefined;
    const url = URL.createObjectURL(file);
    const im = new window.Image();
    im.onload = () => setImg(im);
    im.onerror = () => { if (cb.current.onLoadError) cb.current.onLoadError(); };
    im.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const iw = img ? img.naturalWidth || img.width : 0;
  const ih = img ? img.naturalHeight || img.height : 0;
  const opts = { aspect, overhang: EDITOR_OVERHANG, ...view };
  const rect = img ? cropRect(iw, ih, opts) : null;

  useEffect(() => {
    if (!img || !rect) return;
    drawPart(cardRef.current, img, subRect(rect, CARD_ASPECT), 54, 96);
    drawPart(roundRef.current, img, subRect(rect, 1), 72, 72);
  });

  const setZoom = (z) => {
    if (!img) return;
    setView((v) => {
      const zoom = Math.max(1, Math.min(MAX_ZOOM, z));
      return { zoom, ...clampCenter(iw, ih, { aspect, overhang: EDITOR_OVERHANG, zoom, cx: v.cx, cy: v.cy }) };
    });
  };

  const onDown = (e) => {
    if (e.currentTarget.setPointerCapture) { try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } }
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      pinch.current = Math.hypot(a.x - b.x, a.y - b.y);
    }
  };
  const onMove = (e) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev || !img) return;
    const cur = { x: e.clientX, y: e.clientY };
    pointers.current.set(e.pointerId, cur);
    if (pointers.current.size === 1) {
      const dx = cur.x - prev.x;
      const dy = cur.y - prev.y;
      setView((v) => ({ ...v, ...panCenter(iw, ih, { aspect, overhang: EDITOR_OVERHANG, ...v }, dx, dy, fw) }));
    } else if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinch.current > 0 && d > 0) setZoom(view.zoom * (d / pinch.current));
      pinch.current = d;
    }
  };
  const onUp = (e) => {
    pointers.current.delete(e.pointerId);
    pinch.current = 0;
  };

  const save = () => {
    if (!img || !rect || busy) return;
    setBusy(true);
    const { w, h } = outputSize(800, aspect);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) { if (onLoadError) onLoadError(); return; }
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, w, h);
    const part = visiblePart(rect, iw, ih, w, h);
    if (part) ctx.drawImage(img, part.s.x, part.s.y, part.s.w, part.s.h, part.d.x, part.d.y, part.d.w, part.d.h);
    canvas.toBlob((blob) => {
      if (blob) onDone(blob);
      else if (onLoadError) onLoadError();
    }, 'image/jpeg', 0.85);
  };

  const scale = rect ? fw / rect.sw : 1;
  const line = 'rgba(255,255,255,0.55)';
  const band = (side) => ({ position: 'absolute', top: 0, bottom: 0, [side]: 0, width: '12.5%', background: 'rgba(0,0,0,0.45)', borderLeft: side === 'right' ? '1px dashed rgba(255,255,255,0.6)' : 'none', borderRight: side === 'left' ? '1px dashed rgba(255,255,255,0.6)' : 'none' });
  const btn = { flex: 1, padding: '13px', borderRadius: 10, border: 'none', fontFamily: 'Barlow Condensed,sans-serif', fontWeight: 700, fontSize: 15, letterSpacing: 1, cursor: 'pointer' };

  return (
    <div data-testid='crop-editor' style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.97)', zIndex: 10050, display: 'flex', flexDirection: 'column', overflowY: 'auto', padding: 'calc(16px + env(safe-area-inset-top)) 20px calc(16px + env(safe-area-inset-bottom))' }}>
      <div style={{ margin: 'auto 0', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div style={{ color: '#fff', fontFamily: 'Barlow Condensed,sans-serif', fontSize: 18, fontWeight: 700, letterSpacing: 2, marginBottom: 4 }}>
        {L('BILDAUSSCHNITT', 'PHOTO CROP', 'CADRAGE DE LA PHOTO', 'ENCUADRE DE LA FOTO')}
      </div>
      <div style={{ color: '#89919D', fontSize: 12, marginBottom: 12, textAlign: 'center', maxWidth: 320, lineHeight: 1.45 }}>
        {L('Ziehe das Bild in jede Richtung, bis dein Gesicht in der Mitte sitzt. Zoomen mit zwei Fingern oder dem Regler.',
          'Drag the photo until your face sits in the middle. Zoom with two fingers or the slider.',
          'Fais glisser la photo jusqu’à ce que ton visage soit au centre. Zoom à deux doigts ou avec le curseur.',
          'Arrastra la foto hasta que tu cara quede en el centro. Zoom con dos dedos o con el control.')}
      </div>

      <div
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
        onWheel={(e) => setZoom(view.zoom * (e.deltaY < 0 ? 1.08 : 1 / 1.08))}
        style={{ width: fw, height: fh, position: 'relative', overflow: 'hidden', background: '#111', borderRadius: 6, border: '2px solid ' + RED, touchAction: 'none', cursor: 'grab', flexShrink: 0 }}>
        {img && rect && (
          <img src={img.src} alt='' draggable={false}
            style={{ position: 'absolute', left: -rect.sx * scale, top: -rect.sy * scale, width: iw * scale, height: ih * scale, maxWidth: 'none', pointerEvents: 'none', userSelect: 'none' }} />
        )}
        {/* Raster: Drittel, Mittelkreuz, Kreis des runden Avatars */}
        <div style={band('left')} />
        <div style={band('right')} />
        <div style={{ position: 'absolute', left: '33.33%', top: 0, bottom: 0, width: 1, background: line, pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', left: '66.66%', top: 0, bottom: 0, width: 1, background: line, pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', top: '33.33%', left: 0, right: 0, height: 1, background: line, pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', top: '66.66%', left: 0, right: 0, height: 1, background: line, pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', left: '50%', top: '50%', width: 18, height: 18, marginLeft: -9, marginTop: -9, pointerEvents: 'none' }}>
          <div style={{ position: 'absolute', left: 8, top: 0, bottom: 0, width: 2, background: '#fff' }} />
          <div style={{ position: 'absolute', top: 8, left: 0, right: 0, height: 2, background: '#fff' }} />
        </div>
        <div style={{ position: 'absolute', left: 0, top: '50%', width: fw, height: fw, marginTop: -fw / 2, borderRadius: '50%', border: '2px dashed rgba(255,255,255,0.8)', pointerEvents: 'none', boxSizing: 'border-box' }} />
        {!img && <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#647184', fontSize: 13 }}>…</div>}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10, width: fw, marginTop: 12 }}>
        <span style={{ color: '#89919D', fontSize: 11, fontWeight: 700 }}>{L('Zoom', 'Zoom', 'Zoom', 'Zoom')}</span>
        <input type='range' min={1} max={MAX_ZOOM} step={0.01} value={view.zoom} onChange={(e) => setZoom(parseFloat(e.target.value))}
          aria-label='Zoom' style={{ flex: 1, accentColor: RED }} />
      </div>

      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 22, marginTop: 12 }}>
        <div style={{ textAlign: 'center' }}>
          <canvas ref={cardRef} width={54} height={96} style={{ width: 54, height: 96, borderRadius: 6, background: '#182637', border: '1px solid #444', display: 'block' }} />
          <div style={{ color: '#647184', fontSize: 10, marginTop: 4 }}>{L('Karte', 'Card', 'Carte', 'Tarjeta')}</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <canvas ref={roundRef} width={72} height={72} style={{ width: 72, height: 72, borderRadius: '50%', background: '#182637', border: '2px solid ' + RED, display: 'block' }} />
          <div style={{ color: '#647184', fontSize: 10, marginTop: 4 }}>{L('Rund', 'Round', 'Rond', 'Redondo')}</div>
        </div>
      </div>
      <div style={{ color: '#777', fontSize: 10, marginTop: 8, textAlign: 'center', maxWidth: 300 }}>
        {L('Abgedunkelte Ränder sieht man auf der Swipe-Karte nicht.', 'Darkened edges are not visible on the swipe card.', 'Les bords assombris ne sont pas visibles sur la carte.', 'Los bordes oscurecidos no se ven en la tarjeta.')}
      </div>

      <div style={{ display: 'flex', gap: 12, marginTop: 14, width: fw }}>
        <button onClick={onCancel} disabled={busy} style={{ ...btn, background: 'rgba(255,255,255,0.12)', color: '#fff' }}>
          {L('Abbrechen', 'Cancel', 'Annuler', 'Cancelar')}
        </button>
        <button onClick={save} disabled={!img || busy} style={{ ...btn, background: !img || busy ? '#7a2a22' : RED, color: '#fff' }}>
          {busy ? '…' : L('Speichern', 'Save', 'Enregistrer', 'Guardar')}
        </button>
      </div>
      </div>
    </div>
  );
}
