// Antworten auf Nachrichten im Chat: kurze Vorschau einer Nachricht fuer
// das Zitat ueber dem Eingabefeld und in der Antwort-Blase.
// Getestet in chatReply.test.js.

const PREFIXES = ['⚔️ FIGHT REQUEST', '✅ FIGHT ANGENOMMEN', '❌ FIGHT ABGELEHNT', '🔄 ALTERNATIVTERMIN'];

export function replySnippet(m, max = 80) {
  if (!m) return '';
  const content = String(m.content || '').trim();
  const proto = PREFIXES.find((p) => content.startsWith(p));
  if (proto) return proto;
  if (!content && m.image_url) return '📷 Foto';
  const flat = content.replace(/\s+/g, ' ');
  const base = m.image_url ? '📷 ' + flat : flat;
  return base.length > max ? base.slice(0, max - 1).trimEnd() + '…' : base;
}

// Einfache Swipe-Erkennung fuer "nach rechts ziehen = antworten".
export const REPLY_SWIPE_PX = 60;
export function isReplySwipe(dx, dy) {
  return dx >= REPLY_SWIPE_PX && Math.abs(dy) < 40;
}
