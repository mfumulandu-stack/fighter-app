// Supabase Edge Function: nearby-event-push
// Schickt nach dem Schalten eines Events eine Push-Nachricht "Ein Event in deiner
// Naehe" NUR an Nutzer im Umkreis des Event-Ortes (Standard 50 km) - und nur an
// Nutzer mit Push-Token, also mit erlaubten Benachrichtigungen.
//
// Sicherheit (anders als broadcast-push, das jeder mit dem anon key aufrufen kann):
//  - Aufruf nur mit gueltigem Nutzer-Login (Authorization: Bearer <access_token>)
//  - nur der Ersteller des Events darf ausloesen
//  - nur fuer frisch angelegte Events (max. 30 Minuten alt, falls created_at vorhanden)
//  - hoechstens einmal pro Event (Tabelle event_push_log, siehe Migration 17)
//
// Erwartet POST JSON: { event_id: string, lat?: number, lon?: number, radius_km?: number }
// Nutzt dieselben APNS_* Secrets wie send-push / broadcast-push.

import { create, getNumericDate } from "https://deno.land/x/djwt@v3.0.2/mod.ts";
import { pickRecipients, buildPayload, validCoord, clampRadius } from "./logic.js";

const APNS_KEY_ID = Deno.env.get("APNS_KEY_ID")!;
const APNS_TEAM_ID = Deno.env.get("APNS_TEAM_ID")!;
const APNS_BUNDLE_ID = Deno.env.get("APNS_BUNDLE_ID")!;
const APNS_PRIVATE_KEY = Deno.env.get("APNS_PRIVATE_KEY")!;
const SUPA_URL = Deno.env.get("SUPABASE_URL")!;
const SUPA_SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const SUPA_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const APNS_HOST = "https://api.push.apple.com";
const MAX_EVENT_AGE_MS = 30 * 60 * 1000;
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (obj: unknown, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json", ...CORS } });
const svc = { apikey: SUPA_SERVICE_KEY, Authorization: `Bearer ${SUPA_SERVICE_KEY}` };

async function importPrivateKey(pem: string): Promise<CryptoKey> {
  const b64 = pem.replace(/-----BEGIN PRIVATE KEY-----/, "").replace(/-----END PRIVATE KEY-----/, "").replace(/\s/g, "");
  const der = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  return await crypto.subtle.importKey("pkcs8", der.buffer, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
}
async function makeAuthToken(): Promise<string> {
  const key = await importPrivateKey(APNS_PRIVATE_KEY);
  return await create({ alg: "ES256", kid: APNS_KEY_ID }, { iss: APNS_TEAM_ID, iat: getNumericDate(0) }, key);
}
async function sendOne(authToken: string, token: string, title: string, body: string, data: unknown) {
  const payload = { aps: { alert: { title, body }, sound: "default" }, ...(data as object) };
  try {
    const res = await fetch(`${APNS_HOST}/3/device/${token}`, {
      method: "POST",
      headers: {
        authorization: `bearer ${authToken}`, "apns-topic": APNS_BUNDLE_ID,
        "apns-push-type": "alert", "apns-priority": "10", "content-type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    return { ok: res.ok };
  } catch (_e) { return { ok: false }; }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "POST erforderlich" }, 405);
  try {
    // 1) Wer ruft auf?
    const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
    if (!jwt) return json({ error: "Login erforderlich" }, 401);
    const uRes = await fetch(`${SUPA_URL}/auth/v1/user`, { headers: { apikey: SUPA_ANON_KEY, Authorization: `Bearer ${jwt}` } });
    if (!uRes.ok) return json({ error: "Login ungueltig" }, 401);
    const user = await uRes.json();
    const meRes = await fetch(`${SUPA_URL}/rest/v1/profiles?user_id=eq.${encodeURIComponent(user.id)}&select=id`, { headers: svc });
    const me = (await meRes.json())?.[0];
    if (!me) return json({ error: "Profil nicht gefunden" }, 403);

    // 2) Event pruefen
    const { event_id, lat, lon, radius_km } = await req.json();
    if (!event_id) return json({ error: "event_id erforderlich" }, 400);
    const evRes = await fetch(`${SUPA_URL}/rest/v1/events?id=eq.${encodeURIComponent(String(event_id))}&select=*`, { headers: svc });
    const ev = (await evRes.json())?.[0];
    if (!ev) return json({ error: "Event nicht gefunden" }, 404);
    if (ev.creator_id !== me.id) return json({ error: "Nur der Ersteller darf benachrichtigen" }, 403);
    if (ev.created_at && Date.now() - Date.parse(ev.created_at) > MAX_EVENT_AGE_MS) {
      return json({ success: false, skipped: true, reason: "Event ist zu alt fuer eine Benachrichtigung" });
    }

    // 3) Nur einmal pro Event: zuerst "reservieren", dann senden
    const claim = await fetch(`${SUPA_URL}/rest/v1/event_push_log`, {
      method: "POST", headers: { ...svc, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify({ event_id: String(event_id) }),
    });
    if (claim.status === 409) return json({ success: true, skipped: true, reason: "bereits benachrichtigt" });
    if (!claim.ok) return json({ error: "event_push_log nicht bereit (Migration 17 ausfuehren?)", status: claim.status }, 500);

    // 4) Empfaenger: Profile mit Push-Token, seitenweise geladen
    const profiles: unknown[] = [];
    for (let from = 0; from < 20000; from += 1000) {
      const r = await fetch(
        `${SUPA_URL}/rest/v1/profiles?push_token=not.is.null&banned=not.is.true&is_brand=not.is.true&select=id,push_token,lat,lon,city`,
        { headers: { ...svc, Range: `${from}-${from + 999}`, "Range-Unit": "items" } },
      );
      const page = await r.json();
      if (!Array.isArray(page) || page.length === 0) break;
      profiles.push(...page);
      if (page.length < 1000) break;
    }
    const evLat = validCoord(lat, lon) ? Number(lat) : validCoord(ev.lat, ev.lon) ? Number(ev.lat) : null;
    const evLon = evLat === null ? null : (validCoord(lat, lon) ? Number(lon) : Number(ev.lon));
    const tokens = pickRecipients(profiles, { lat: evLat, lon: evLon, city: ev.city, radiusKm: clampRadius(radius_km), excludeProfileId: me.id });

    // 5) Senden
    const msg = buildPayload(ev);
    const authToken = await makeAuthToken();
    let sent = 0, failed = 0;
    for (let i = 0; i < tokens.length; i += 20) {
      const results = await Promise.all(tokens.slice(i, i + 20).map((t) => sendOne(authToken, t, msg.title, msg.body, msg.data)));
      results.forEach((r) => (r.ok ? sent++ : failed++));
    }
    return json({ success: true, recipients: tokens.length, sent, failed });
  } catch (err) {
    return json({ error: String(err) }, 500);
  }
});
