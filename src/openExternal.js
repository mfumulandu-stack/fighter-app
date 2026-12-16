// Externe Links (Shops, Partner) sicher oeffnen. In der iOS-App oeffnen
// Links mit target=_blank teils gar nichts; ausserdem fehlte bei manchen
// im Admin eingetragenen Adressen das https:// - dann passierte beim
// Antippen nichts. Getestet in openExternal.test.js.

// Adresse vervollstaendigen; nur http/https erlaubt, sonst ''.
export function normalizeUrl(raw) {
  let u = String(raw == null ? '' : raw).trim();
  if (!u) return '';
  if (u.startsWith('//')) u = 'https:' + u;
  if (!/^[a-z][a-z0-9+.-]*:/i.test(u)) u = 'https://' + u.replace(/^\/+/, '');
  if (!/^https?:\/\//i.test(u)) return '';
  if (/\s/.test(u)) u = u.replace(/\s/g, '%20');
  return u;
}

function isNative() {
  try {
    return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  } catch { return false; }
}

export async function openExternal(raw) {
  const url = normalizeUrl(raw);
  if (!url) return false;
  if (isNative()) {
    try {
      const { Browser } = await import('@capacitor/browser');
      await Browser.open({ url });
      return true;
    } catch (e) { /* Fallback unten */ }
  }
  try {
    const w = window.open(url, '_blank', 'noopener,noreferrer');
    if (!w) window.location.href = url;
  } catch { window.location.href = url; }
  return true;
}
