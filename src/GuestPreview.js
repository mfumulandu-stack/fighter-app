// Gastmodus: FIGHTER ohne Konto ansehen.
//
// Bewusst eine eigene, schlanke Ansicht statt der Haupt-App: Die Haupt-App
// setzt ueberall ein Konto voraus (Token, eigenes Profil). Hier wird nur
// GELESEN, und nur das, was die App auch heute schon ohne Anmeldung laedt
// (Gyms und Events mit dem oeffentlichen Schluessel). Profile anderer
// Kaempfer werden Gaesten absichtlich NICHT gezeigt (Datenschutz). Jede
// Aktion (beitreten, teilnehmen, Gegner finden) fuehrt zur Registrierung.
// Keine Schreibzugriffe, keine Platzhalter- oder erfundenen Daten.

import { useState, useEffect, useMemo } from 'react';
import { SUPA_URL, SUPA_KEY } from './constants';
import { makeL } from './lang';
import { css } from './styles';
import LineIcon from './LineIcon';

const H = { apikey: SUPA_KEY, Authorization: 'Bearer ' + SUPA_KEY };

// ---- reine Hilfsfunktionen (getestet in GuestPreview.test.js)
export function gymCities(gyms) {
  const s = new Set();
  (gyms || []).forEach(g => { const c = (g.city || '').trim(); if (c) s.add(c); });
  return [...s].sort((a, b) => a.localeCompare(b, 'de'));
}
export function filterGyms(gyms, city, query) {
  const q = (query || '').trim().toLowerCase();
  return (gyms || []).filter(g =>
    (!city || (g.city || '').trim() === city) &&
    (!q || (g.name || '').toLowerCase().includes(q) || (g.city || '').toLowerCase().includes(q) || (g.style || '').toLowerCase().includes(q)));
}
export function upcomingEvents(events, now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return (events || []).filter(e => {
    if (!e || !e.event_date) return false;
    const d = new Date(e.event_date + 'T00:00:00');
    return !isNaN(d) && d >= today;
  });
}
export function stylesText(v) {
  if (!v) return '';
  if (Array.isArray(v)) return v.filter(Boolean).join(' · ');
  return String(v);
}

function fmtDate(d, t, lang) {
  try {
    const x = new Date(d + 'T' + (t ? String(t).slice(0, 5) : '00:00') + ':00');
    const loc = { DE: 'de-DE', EN: 'en-GB', FR: 'fr-FR', ES: 'es-ES' }[lang] || 'de-DE';
    const day = x.toLocaleDateString(loc, { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' });
    return t ? day + ' · ' + String(t).slice(0, 5) : day;
  } catch { return d; }
}

const card = { background: 'var(--fx-surface)', border: '1px solid var(--fx-border)', borderRadius: 14 };
const primary = { width: '100%', minHeight: 48, padding: '13px', borderRadius: 12, background: 'linear-gradient(135deg,#253B59,#345C85)', border: 'none', color: '#F5F6F8', fontFamily: 'Inter,sans-serif', fontWeight: 700, fontSize: 15, cursor: 'pointer' };

export default function GuestPreview({ appLang, onRegister, onLogin }) {
  const L = makeL(appLang);
  const [tab, setTab] = useState('gyms');
  const [gyms, setGyms] = useState(null);
  const [events, setEvents] = useState(null);
  const [failed, setFailed] = useState({ gyms: false, events: false });
  const [city, setCity] = useState('');
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(null); // {kind:'gym'|'event', item}

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const r = await fetch(SUPA_URL + '/rest/v1/gyms?order=city.asc,name.asc', { headers: H });
        const d = await r.json();
        if (alive) { if (Array.isArray(d)) setGyms(d); else { setGyms([]); setFailed(f => ({ ...f, gyms: true })); } }
      } catch { if (alive) { setGyms([]); setFailed(f => ({ ...f, gyms: true })); } }
      try {
        const r = await fetch(SUPA_URL + '/rest/v1/events?order=event_date.asc,event_time.asc', { headers: H });
        const d = await r.json();
        if (alive) { if (Array.isArray(d)) setEvents(upcomingEvents(d)); else { setEvents([]); setFailed(f => ({ ...f, events: true })); } }
      } catch { if (alive) { setEvents([]); setFailed(f => ({ ...f, events: true })); } }
    })();
    return () => { alive = false; };
  }, []);

  const cities = useMemo(() => gymCities(gyms), [gyms]);
  const shownGyms = useMemo(() => filterGyms(gyms, city, q).slice(0, 80), [gyms, city, q]);
  const shownEvents = useMemo(() => (events || []).filter(e => !city || (e.city || '').trim() === city), [events, city]);

  const tabs = [['gyms', L('Gyms', 'Gyms', 'Salles', 'Gimnasios')], ['events', L('Events', 'Events', 'Événements', 'Eventos')], ['fighter', L('Kämpfer', 'Fighters', 'Combattants', 'Luchadores')]];
  const loading = (tab === 'gyms' && gyms === null) || (tab === 'events' && events === null);
  const muted = { color: 'var(--fx-muted)', fontSize: 13, lineHeight: 1.5 };

  const Empty = ({ text }) => (
    <div style={{ ...card, padding: '22px 16px', textAlign: 'center', ...muted }}>{text}</div>
  );

  return (
    <div style={{ minHeight: '100dvh', background: 'var(--fx-bg)', color: 'var(--fx-text)', fontFamily: 'Inter,sans-serif' }}>
      <style>{css}</style>
      <div style={{ position: 'sticky', top: 0, zIndex: 5, background: 'var(--fx-bg)', borderBottom: '1px solid var(--fx-border)', padding: 'calc(8px + env(safe-area-inset-top)) 12px 8px', display: 'flex', alignItems: 'center', gap: 8 }}>
        <button onClick={onLogin} aria-label={L('Zurück zum Login', 'Back to login', 'Retour à la connexion', 'Volver al inicio de sesión')}
          style={{ width: 44, height: 44, borderRadius: '50%', background: 'none', border: 'none', color: 'var(--fx-text)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
          <LineIcon name='back' size={22} />
        </button>
        <div className='fwm' style={{ flex: 1, textAlign: 'center', fontSize: 28, letterSpacing: 3, color: 'var(--fx-text)', lineHeight: 1 }}>FIGHTER</div>
        <div style={{ minWidth: 44, textAlign: 'right' }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--fx-muted)', border: '1px solid var(--fx-border)', borderRadius: 20, padding: '4px 9px' }}>{L('Gast', 'Guest', 'Invité', 'Invitado')}</span>
        </div>
      </div>

      <div style={{ maxWidth: 480, margin: '0 auto', padding: '14px 16px 40px' }}>
        <div style={{ ...card, padding: 16, marginBottom: 14 }}>
          <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 4 }}>{L('Du siehst FIGHTER als Gast', 'You are viewing FIGHTER as a guest', 'Tu découvres FIGHTER en invité', 'Estás viendo FIGHTER como invitado')}</div>
          <div style={{ ...muted, marginBottom: 12 }}>{L('Gyms und Events kannst du dir ohne Konto ansehen. Gegner finden, chatten und Fight Requests senden geht nach der kostenlosen Registrierung.', 'You can browse gyms and events without an account. Finding opponents, chatting and sending fight requests needs a free account.', 'Tu peux voir les salles et les événements sans compte. Trouver des adversaires, discuter et envoyer des fight requests nécessite un compte gratuit.', 'Puedes ver gimnasios y eventos sin cuenta. Para encontrar rivales, chatear y enviar fight requests necesitas una cuenta gratuita.')}</div>
          <button onClick={onRegister} style={primary}>{L('Kostenlos registrieren', 'Sign up for free', "S'inscrire gratuitement", 'Regístrate gratis')}</button>
        </div>

        <div role='tablist' style={{ display: 'flex', background: 'var(--fx-surface-2)', borderRadius: 10, padding: 3, gap: 3, marginBottom: 12 }}>
          {tabs.map(([k, label]) => (
            <button key={k} role='tab' aria-selected={tab === k} onClick={() => setTab(k)}
              style={{ flex: 1, minHeight: 40, borderRadius: 8, border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: 14, fontFamily: 'Inter,sans-serif', background: tab === k ? 'linear-gradient(135deg,#253B59,#345C85)' : 'transparent', color: tab === k ? '#F5F6F8' : 'var(--fx-muted)' }}>{label}</button>
          ))}
        </div>

        {tab !== 'fighter' && (
          <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            <select value={city} onChange={e => setCity(e.target.value)} aria-label={L('Stadt', 'City', 'Ville', 'Ciudad')}
              style={{ flex: tab === 'gyms' ? '0 0 42%' : 1, minHeight: 44, background: 'var(--fx-surface)', color: 'var(--fx-text)', border: '1px solid var(--fx-border)', borderRadius: 10, padding: '0 10px', fontSize: 16, fontFamily: 'Inter,sans-serif' }}>
              <option value=''>{L('Alle Städte', 'All cities', 'Toutes les villes', 'Todas las ciudades')}</option>
              {cities.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            {tab === 'gyms' && (
              <input value={q} onChange={e => setQ(e.target.value)} placeholder={L('Gym oder Disziplin', 'Gym or discipline', 'Salle ou discipline', 'Gimnasio o disciplina')}
                style={{ flex: 1, minWidth: 0, minHeight: 44, background: 'var(--fx-surface)', color: 'var(--fx-text)', border: '1px solid var(--fx-border)', borderRadius: 10, padding: '0 12px', fontSize: 16, fontFamily: 'Inter,sans-serif', outline: 'none' }} />
            )}
          </div>
        )}

        {loading && <Empty text={L('Lädt …', 'Loading …', 'Chargement …', 'Cargando …')} />}

        {tab === 'gyms' && gyms !== null && (
          failed.gyms ? <Empty text={L('Gyms können gerade nicht geladen werden.', 'Gyms cannot be loaded right now.', 'Impossible de charger les salles pour le moment.', 'No se pueden cargar los gimnasios ahora.')} />
            : shownGyms.length === 0 ? <Empty text={L('Keine Gyms gefunden.', 'No gyms found.', 'Aucune salle trouvée.', 'No se encontraron gimnasios.')} />
            : <div style={{ ...card, overflow: 'hidden' }}>
              {shownGyms.map((g, i) => (
                <button key={g.id || i} onClick={() => setSel({ kind: 'gym', item: g })}
                  style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', minHeight: 64, background: 'none', border: 'none', borderTop: i ? '1px solid var(--fx-border)' : 'none', color: 'var(--fx-text)', textAlign: 'left', cursor: 'pointer', fontFamily: 'Inter,sans-serif' }}>
                  <div style={{ width: 44, height: 44, borderRadius: 10, overflow: 'hidden', flexShrink: 0, background: 'var(--fx-surface-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--fx-muted)' }}>
                    {g.logo_url || g.cover_url ? <img loading='lazy' src={g.logo_url || g.cover_url} alt='' style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <LineIcon name='pin' size={20} />}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 15, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{g.name}</div>
                    <div style={{ color: 'var(--fx-muted)', fontSize: 13, marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{[g.city, g.style].filter(Boolean).join(' · ')}</div>
                  </div>
                  <LineIcon name='chevron' size={18} color='var(--fx-muted)' />
                </button>
              ))}
            </div>
        )}

        {tab === 'events' && events !== null && (
          failed.events ? <Empty text={L('Events können gerade nicht geladen werden.', 'Events cannot be loaded right now.', 'Impossible de charger les événements pour le moment.', 'No se pueden cargar los eventos ahora.')} />
            : shownEvents.length === 0 ? <Empty text={L('Gerade keine anstehenden Events.', 'No upcoming events right now.', 'Aucun événement à venir pour le moment.', 'No hay eventos próximos ahora.')} />
            : <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {shownEvents.map((e, i) => (
                <button key={e.id || i} onClick={() => setSel({ kind: 'event', item: e })}
                  style={{ ...card, width: '100%', padding: '14px', textAlign: 'left', color: 'var(--fx-text)', cursor: 'pointer', fontFamily: 'Inter,sans-serif' }}>
                  <div style={{ color: 'var(--fx-muted)', fontSize: 12, fontWeight: 600 }}>{fmtDate(e.event_date, e.event_time, appLang)}</div>
                  <div style={{ fontWeight: 700, fontSize: 16, marginTop: 4 }}>{e.title}</div>
                  <div style={{ color: 'var(--fx-muted)', fontSize: 13, marginTop: 4 }}>{[e.city, stylesText(e.styles)].filter(Boolean).join(' · ')}</div>
                </button>
              ))}
            </div>
        )}

        {tab === 'fighter' && (
          <div style={{ ...card, padding: '22px 18px', textAlign: 'center' }}>
            <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--fx-surface-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px', color: 'var(--fx-text)' }}><LineIcon name='swords' size={26} /></div>
            <div style={{ fontWeight: 700, fontSize: 17, marginBottom: 6 }}>{L('Gegner finden', 'Find opponents', 'Trouver des adversaires', 'Encontrar rivales')}</div>
            <div style={{ ...muted, marginBottom: 16 }}>{L('Profile anderer Kämpfer, Rangliste und Chat sind nur für registrierte Mitglieder sichtbar. So bleiben die Daten unserer Community geschützt.', 'Other fighters’ profiles, rankings and chat are only visible to registered members. This keeps our community’s data protected.', 'Les profils des autres combattants, le classement et le chat sont réservés aux membres inscrits, pour protéger les données de la communauté.', 'Los perfiles de otros luchadores, el ranking y el chat solo son visibles para miembros registrados, para proteger los datos de la comunidad.')}</div>
            <button onClick={onRegister} style={primary}>{L('Konto erstellen', 'Create account', 'Créer un compte', 'Crear cuenta')}</button>
          </div>
        )}
      </div>

      {sel && (
        <div onClick={() => setSel(null)} style={{ position: 'fixed', inset: 0, zIndex: 50, background: 'rgba(8,15,25,0.72)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
          <div onClick={e => e.stopPropagation()} role='dialog' aria-modal='true'
            style={{ width: '100%', maxWidth: 480, background: 'var(--fx-surface)', borderTop: '1px solid var(--fx-border)', borderRadius: '18px 18px 0 0', padding: '18px 18px calc(18px + env(safe-area-inset-bottom))' }}>
            {sel.kind === 'gym' && sel.item.cover_url && <img src={sel.item.cover_url} alt='' style={{ width: '100%', height: 140, objectFit: 'cover', borderRadius: 12, marginBottom: 12 }} />}
            <div style={{ fontWeight: 700, fontSize: 19 }}>{sel.kind === 'gym' ? sel.item.name : sel.item.title}</div>
            <div style={{ ...muted, marginTop: 4 }}>
              {sel.kind === 'gym'
                ? [sel.item.address, sel.item.city, sel.item.style].filter(Boolean).join(' · ')
                : [fmtDate(sel.item.event_date, sel.item.event_time, appLang), sel.item.address || sel.item.city].filter(Boolean).join(' · ')}
            </div>
            {sel.kind === 'event' && sel.item.description && <div style={{ ...muted, marginTop: 10, maxHeight: 140, overflowY: 'auto', whiteSpace: 'pre-line' }}>{sel.item.description}</div>}
            <div style={{ ...muted, marginTop: 14, marginBottom: 12 }}>
              {sel.kind === 'gym'
                ? L('Registriere dich, um dem Gym beizutreten und Trainingspartner dort zu finden.', 'Sign up to join this gym and find training partners there.', 'Inscris-toi pour rejoindre cette salle et y trouver des partenaires.', 'Regístrate para unirte a este gimnasio y encontrar compañeros allí.')
                : L('Registriere dich, um dich für dieses Event anzumelden.', 'Sign up to register for this event.', 'Inscris-toi pour participer à cet événement.', 'Regístrate para apuntarte a este evento.')}
            </div>
            <button onClick={onRegister} style={primary}>{L('Kostenlos registrieren', 'Sign up for free', "S'inscrire gratuitement", 'Regístrate gratis')}</button>
            <button onClick={() => setSel(null)} style={{ width: '100%', minHeight: 44, marginTop: 8, background: 'none', border: '1px solid var(--fx-border)', borderRadius: 12, color: 'var(--fx-text)', fontWeight: 600, fontSize: 14, cursor: 'pointer', fontFamily: 'Inter,sans-serif' }}>{L('Schließen', 'Close', 'Fermer', 'Cerrar')}</button>
          </div>
        </div>
      )}
    </div>
  );
}
