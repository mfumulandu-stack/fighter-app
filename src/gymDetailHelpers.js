// Reine Hilfsfunktionen fuer die Gym-Detailseite (keine Netzwerk-/UI-Logik).

// Ziel fuer Karten-Links: gueltige Koordinaten, sonst Adresse als Text.
// Gibt '' zurueck, wenn nichts Brauchbares da ist (dann keine Karten-Links).
export function gymDestination(g){
  if(!g)return '';
  const a=Number(g.lat!=null?g.lat:g.latitude),b=Number(g.lon!=null?g.lon:(g.lng!=null?g.lng:g.longitude));
  const hasCoords=(g.lat!=null||g.latitude!=null)&&(g.lon!=null||g.lng!=null||g.longitude!=null);
  if(hasCoords&&Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a)<=90&&Math.abs(b)<=180&&!(a===0&&b===0))return a+','+b;
  const street=(g.street||g.address||'').trim();
  if(!street)return '';
  return [g.name,street,[g.zip,g.city].filter(Boolean).join(' '),g.country].filter(Boolean).join(', ');
}
export function mapsSearchUrl(dest){return dest?'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(dest):'';}
export function mapsRouteUrl(dest){return dest?'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(dest):'';}

// Verteilung 1..5 aus allen Bewertungs-Zeilen (stars). Index 0 = 1 Stern.
export function ratingDistribution(rows){
  const d=[0,0,0,0,0];
  if(!Array.isArray(rows))return d;
  rows.forEach(r=>{const s=Math.round(Number(r&&r.stars));if(s>=1&&s<=5)d[s-1]+=1;});
  return d;
}
