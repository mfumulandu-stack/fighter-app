// Gastmodus: FIGHTER ohne Konto ansehen.
//
// Bewusst eine eigene, schlanke Ansicht statt der Haupt-App: Die Haupt-App
// setzt ueberall ein Konto voraus (Token, eigenes Profil). Hier wird nur
// GELESEN: Gyms, Events und (seit Dez. 2026, "Option C") die echte
// Rangliste - aber nur Vorname, Stil, Stadt, Bilanz und Punkte, ohne Fotos,
// ohne Gym, ohne Profilansicht. Fight und Chat sind gesperrte Vorschauen
// ohne echte Personen. Jede Aktion fuehrt zur Registrierung.
// Keine Schreibzugriffe, keine Platzhalter- oder erfundenen Daten.

import { useState, useEffect, useMemo } from 'react';
import { SUPA_URL, SUPA_KEY } from './constants';
import { makeL } from './lang';
import { css } from './styles';
import LineIcon from './LineIcon';
import Icon from './Icon';
import { rankCompare } from './rankOrder';
import { BELT_RANKS } from './appData';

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

// Rangliste fuer Gaeste: dieselben Regeln wie in der App (ohne Gym kein Rang,
// 0 Kaempfe nur mit verifiziertem Rekord, Profis getrennt, nach Geschlecht
// getrennt, Sortierung ueber rankOrder.js) - aber nur die noetigen Felder.
export function guestRanking(profiles, { pro = false, gender = 'male', country = '' } = {}) {
  const belt = f => { const i = BELT_RANKS.indexOf(f.belt); return i >= 0 ? i : 0; };
  const fights = f => (f.wins || 0) + (f.losses || 0) + (f.draws || 0);
  return (profiles || [])
    .filter(f => f && f.banned !== true && f.is_brand !== true)
    .filter(f => ((f.gym || '').trim().length > 0))
    .filter(f => fights(f) > 0 || f.record_verified === 'verified')
    .filter(f => (pro ? f.is_pro === true : f.is_pro !== true))
    .filter(f => { const g = f.gender || 'male'; return g === 'other' || g === gender; })
    .filter(f => !country || f.country === country)
    .map(f => {
      const rec = f.record_verified === 'verified';
      return {
        id: f.id,
        name: String(f.name || '').trim().split(/\s+/)[0] || '–',
        style: f.style || '', city: f.city || '',
        wins: f.wins || 0, losses: f.losses || 0, draws: f.draws || 0,
        score: (f.wins || 0) * 3 - (f.losses || 0) * 2 + (f.draws || 0) + belt(f),
        fights: fights(f), ver: rec && f.gym_verified === true ? 2 : rec ? 1 : 0, verified: rec,
      };
    })
    .sort((a, b) => rankCompare(a, b));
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
  const [tab, setTab] = useState('rank');
  const [fighters, setFighters] = useState(null);
  const [rankPro, setRankPro] = useState(false);
  const [rankGender, setRankGender] = useState('male');
  const [rankCountry, setRankCountry] = useState('DE');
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

  // Rangliste: nur die Felder, die angezeigt bzw. fuer die Reihenfolge gebraucht werden
  useEffect(() => {
    if (tab !== 'rank' || fighters !== null) return;
    let alive = true;
    (async () => {
      try {
        const r = await fetch(SUPA_URL + '/rest/v1/profiles?banned=not.is.true&is_brand=not.is.true&limit=3000&select=id,name,style,city,country,gender,wins,losses,draws,belt,is_pro,gym,record_verified,gym_verified', { headers: H });
        const d = await r.json();
        if (alive) setFighters(Array.isArray(d) ? d : []);
      } catch { if (alive) setFighters([]); }
    })();
    return () => { alive = false; };
  }, [tab, fighters]);
  const ranked = useMemo(() => guestRanking(fighters, { pro: rankPro, gender: rankGender, country: rankCountry }), [fighters, rankPro, rankGender, rankCountry]);

  const cities = useMemo(() => gymCities(gyms), [gyms]);
  const shownGyms = useMemo(() => filterGyms(gyms, city, q).slice(0, 80), [gyms, city, q]);
  const shownEvents = useMemo(() => (events || []).filter(e => !city || (e.city || '').trim() === city), [events, city]);

  const tabs = [['fight', 'Fight', 'swords'], ['chat', 'Chat', 'chat'], ['rank', L('Rang', 'Rank', 'Classement', 'Ranking'), 'trophy'], ['gyms', 'Gyms', 'pin'], ['events', 'Events', 'calendar']];
  const loading = (tab === 'gyms' && gyms === null) || (tab === 'events' && events === null) || (tab === 'rank' && fighters === null);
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
          <div style={{ ...muted, marginBottom: 12 }}>{L('Rangliste, Gyms und Events kannst du dir ohne Konto ansehen. Gegner finden, chatten und Fight Requests senden geht nach der kostenlosen Registrierung.', 'You can browse gyms and events without an account. Finding opponents, chatting and sending fight requests needs a free account.', 'Tu peux voir les salles et les événements sans compte. Trouver des adversaires, discuter et envoyer des fight requests nécessite un compte gratuit.', 'Puedes ver gimnasios y eventos sin cuenta. Para encontrar rivales, chatear y enviar fight requests necesitas una cuenta gratuita.')}</div>
          <button onClick={onRegister} style={primary}>{L('Kostenlos registrieren', 'Sign up for free', "S'inscrire gratuitement", 'Regístrate gratis')}</button>
        </div>

        <div role='tablist' style={{ display: 'flex', background: 'var(--fx-surface-2)', borderRadius: 12, padding: 3, gap: 3, marginBottom: 12 }}>
          {tabs.map(([k, label, ic]) => (
            <button key={k} role='tab' aria-selected={tab === k} onClick={() => setTab(k)}
              style={{ flex: 1, minHeight: 52, borderRadius: 9, border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: 11.5, fontFamily: 'Inter,sans-serif', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 3, background: tab === k ? 'linear-gradient(135deg,#253B59,#345C85)' : 'transparent', color: tab === k ? '#F5F6F8' : 'var(--fx-muted)' }}>
              <Icon name={ic} size={18} />{label}
            </button>
          ))}
        </div>

        {(tab === 'gyms' || tab === 'events') && (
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

        {tab === 'rank' && fighters !== null && (
          <div>
            <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
              {[[false, L('Amateure', 'Amateurs', 'Amateurs', 'Aficionados')], [true, L('Profis', 'Pros', 'Pros', 'Profesionales')]].map(([v, l]) => (
                <button key={l} onClick={() => setRankPro(v)} style={{ flex: 1, minHeight: 40, borderRadius: 10, border: '1px solid var(--fx-border)', fontWeight: 700, fontSize: 13, cursor: 'pointer', fontFamily: 'Inter,sans-serif', background: rankPro === v ? 'linear-gradient(135deg,#253B59,#345C85)' : 'var(--fx-surface)', color: rankPro === v ? '#F5F6F8' : 'var(--fx-muted)' }}>{l}</button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
              {[['male', L('Männer', 'Men', 'Hommes', 'Hombres')], ['female', L('Frauen', 'Women', 'Femmes', 'Mujeres')]].map(([v, l]) => (
                <button key={v} onClick={() => setRankGender(v)} style={{ flex: 1, minHeight: 36, borderRadius: 18, border: '1px solid var(--fx-border)', fontWeight: 600, fontSize: 12.5, cursor: 'pointer', fontFamily: 'Inter,sans-serif', background: rankGender === v ? 'var(--fx-surface-2)' : 'transparent', color: rankGender === v ? 'var(--fx-text)' : 'var(--fx-muted)' }}>{l}</button>
              ))}
              {[['DE', L('Deutschland', 'Germany', 'Allemagne', 'Alemania')], ['', L('Weltweit', 'Worldwide', 'Monde', 'Mundial')]].map(([v, l]) => (
                <button key={l} onClick={() => setRankCountry(v)} style={{ flex: 1, minHeight: 36, borderRadius: 18, border: '1px solid var(--fx-border)', fontWeight: 600, fontSize: 12.5, cursor: 'pointer', fontFamily: 'Inter,sans-serif', background: rankCountry === v ? 'var(--fx-surface-2)' : 'transparent', color: rankCountry === v ? 'var(--fx-text)' : 'var(--fx-muted)' }}>{l}</button>
              ))}
            </div>
            <div style={{ ...card, padding: '12px 14px', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 10, borderColor: '#D4AF3766' }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{L('Wo würdest du stehen?', 'Where would you rank?', 'Où serais-tu classé ?', '¿Dónde estarías?')}</div>
                <div style={{ ...muted, fontSize: 12 }}>{L('Registrieren, Kämpfe und Gym eintragen – dann siehst du deinen Platz.', 'Sign up, add your fights and gym – then you see your rank.', 'Inscris-toi, ajoute tes combats et ta salle – tu verras ta place.', 'Regístrate, añade tus combates y tu gimnasio – verás tu puesto.')}</div>
              </div>
              <button onClick={onRegister} style={{ minHeight: 40, padding: '0 12px', borderRadius: 10, border: 'none', background: 'linear-gradient(135deg,#253B59,#345C85)', color: '#F5F6F8', fontWeight: 700, fontSize: 12, cursor: 'pointer', fontFamily: 'Inter,sans-serif', whiteSpace: 'nowrap' }}>{L('Registrieren', 'Sign up', "S'inscrire", 'Registrarse')}</button>
            </div>
            {ranked.length === 0 ? <Empty text={L('Noch keine Einträge in dieser Liste.', 'No entries in this list yet.', 'Pas encore d’entrées.', 'Aún no hay entradas.')} />
              : <div style={{ ...card, overflow: 'hidden' }}>
                {ranked.slice(0, 100).map((f, i) => (
                  <button key={f.id || i} onClick={() => setSel({ kind: 'fighter', item: f })}
                    style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: '11px 14px', minHeight: 60, background: 'none', border: 'none', borderTop: i ? '1px solid var(--fx-border)' : 'none', color: 'var(--fx-text)', textAlign: 'left', cursor: 'pointer', fontFamily: 'Inter,sans-serif' }}>
                    <div style={{ width: 34, fontWeight: 800, fontSize: 15, color: i === 0 ? '#D4AF37' : i === 1 ? '#C0C6CF' : i === 2 ? '#C9824A' : 'var(--fx-muted)' }}>#{i + 1}</div>
                    <div aria-hidden='true' style={{ width: 38, height: 38, borderRadius: '50%', background: 'var(--fx-surface-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 14, flexShrink: 0 }}>{f.name.charAt(0).toUpperCase()}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: 15 }}>{f.name}{f.verified && <span style={{ color: '#36966B', marginLeft: 5 }} aria-label={L('verifiziert', 'verified', 'vérifié', 'verificado')}>✓</span>}</div>
                      <div style={{ color: 'var(--fx-muted)', fontSize: 12.5, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{[f.style, f.city].filter(Boolean).join(' · ')}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: 12.5, fontWeight: 700 }}><span style={{ color: '#36966B' }}>{f.wins}S</span> <span>{f.losses}N</span> <span style={{ color: '#D4AF37' }}>{f.draws}U</span></div>
                      <div style={{ color: 'var(--fx-muted)', fontSize: 11.5 }}>{f.score} Pkt</div>
                    </div>
                  </button>
                ))}
              </div>}
          </div>
        )}
        {tab === 'fight' && (
          <div style={{ position: 'relative', borderRadius: 16, overflow: 'hidden', minHeight: 420, background: 'radial-gradient(ellipse at 30% 20%,#345C85 0%,#182637 45%,#0B1420 100%)', border: '1px solid var(--fx-border)' }}>
            <div aria-hidden='true' style={{ position: 'absolute', inset: 0, filter: 'blur(18px)', opacity: .55 }}>
              <div style={{ position: 'absolute', left: '18%', top: '12%', width: '64%', height: '46%', borderRadius: '50%', background: '#89919D' }} />
              <div style={{ position: 'absolute', left: '8%', bottom: '10%', width: '84%', height: '22%', borderRadius: 20, background: '#253B59' }} />
            </div>
            <div style={{ position: 'relative', margin: '110px 16px 0', ...card, padding: '22px 18px', textAlign: 'center' }}>
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10, color: 'var(--fx-text)' }}><Icon name='swords' size={30} /></div>
              <div style={{ fontWeight: 800, fontSize: 17, marginBottom: 6 }}>{L('Fighter in deiner Nähe', 'Fighters near you', 'Combattants près de toi', 'Luchadores cerca de ti')}</div>
              <div style={{ ...muted, marginBottom: 16 }}>{L('Swipe durch Kampfsportler in deiner Nähe, finde Sparringspartner und schick Fight Requests.', 'Swipe through fighters near you, find sparring partners and send fight requests.', 'Parcours les combattants près de toi, trouve des partenaires de sparring et envoie des demandes de combat.', 'Desliza entre luchadores cerca de ti, encuentra compañeros de sparring y envía solicitudes de combate.')}</div>
              <button onClick={onRegister} style={primary}>{L('Kostenlos registrieren', 'Sign up for free', "S'inscrire gratuitement", 'Regístrate gratis')}</button>
            </div>
          </div>
        )}
        {tab === 'chat' && (
          <div style={{ position: 'relative', borderRadius: 16, overflow: 'hidden', minHeight: 420, background: 'radial-gradient(ellipse at 30% 20%,#345C85 0%,#182637 45%,#0B1420 100%)', border: '1px solid var(--fx-border)' }}>
            <div aria-hidden='true' style={{ position: 'absolute', inset: 0, filter: 'blur(18px)', opacity: .55 }}>
              <div style={{ position: 'absolute', left: '18%', top: '12%', width: '64%', height: '46%', borderRadius: '50%', background: '#89919D' }} />
              <div style={{ position: 'absolute', left: '8%', bottom: '10%', width: '84%', height: '22%', borderRadius: 20, background: '#253B59' }} />
            </div>
            <div style={{ position: 'relative', margin: '110px 16px 0', ...card, padding: '22px 18px', textAlign: 'center' }}>
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10, color: 'var(--fx-text)' }}><Icon name='chat' size={30} /></div>
              <div style={{ fontWeight: 800, fontSize: 17, marginBottom: 6 }}>{L('Chat & Fight Requests', 'Chat & fight requests', 'Chat & demandes de combat', 'Chat y solicitudes de combate')}</div>
              <div style={{ ...muted, marginBottom: 16 }}>{L('Nach einem Match schreibt ihr euch und vereinbart Trainings.', 'After a match you chat and set up training sessions.', 'Après un match, vous discutez et organisez vos entraînements.', 'Tras un match, chateáis y quedáis para entrenar.')}</div>
              <button onClick={onRegister} style={primary}>{L('Kostenlos registrieren', 'Sign up for free', "S'inscrire gratuitement", 'Regístrate gratis')}</button>
            </div>
          </div>
        )}
      </div>

      {sel && (
        <div onClick={() => setSel(null)} style={{ position: 'fixed', inset: 0, zIndex: 50, background: 'rgba(8,15,25,0.72)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
          <div onClick={e => e.stopPropagation()} role='dialog' aria-modal='true'
            style={{ width: '100%', maxWidth: 480, background: 'var(--fx-surface)', borderTop: '1px solid var(--fx-border)', borderRadius: '18px 18px 0 0', padding: '18px 18px calc(18px + env(safe-area-inset-bottom))' }}>
            {sel.kind === 'gym' && sel.item.cover_url && <img src={sel.item.cover_url} alt='' style={{ width: '100%', height: 140, objectFit: 'cover', borderRadius: 12, marginBottom: 12 }} />}
            <div style={{ fontWeight: 700, fontSize: 19 }}>{sel.kind === 'gym' ? sel.item.name : sel.kind === 'fighter' ? sel.item.name : sel.item.title}</div>
            <div style={{ ...muted, marginTop: 4 }}>
              {sel.kind === 'fighter'
                ? [sel.item.style, sel.item.city, sel.item.wins + 'S ' + sel.item.losses + 'N ' + sel.item.draws + 'U'].filter(Boolean).join(' · ')
                : sel.kind === 'gym'
                ? [sel.item.address, sel.item.city, sel.item.style].filter(Boolean).join(' · ')
                : [fmtDate(sel.item.event_date, sel.item.event_time, appLang), sel.item.address || sel.item.city].filter(Boolean).join(' · ')}
            </div>
            {sel.kind === 'event' && sel.item.description && <div style={{ ...muted, marginTop: 10, maxHeight: 140, overflowY: 'auto', whiteSpace: 'pre-line' }}>{sel.item.description}</div>}
            <div style={{ ...muted, marginTop: 14, marginBottom: 12 }}>
              {sel.kind === 'fighter'
                ? L('Registriere dich, um Profile zu sehen, Fighter zu liken und Fight Requests zu senden.', 'Sign up to see profiles, like fighters and send fight requests.', 'Inscris-toi pour voir les profils, liker des combattants et envoyer des demandes de combat.', 'Regístrate para ver perfiles, dar like y enviar solicitudes de combate.')
                : sel.kind === 'gym'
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
