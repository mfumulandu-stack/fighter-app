// Supabase Edge Function: delete-account
// Loescht das Konto des EINGELOGGTEN Aufrufers vollstaendig:
// Profil und Inhalte (SQL delete_account_data, Migration 21), Fotos, Login.
// Bezahlte Tickets/Mitgliedschaften bleiben anonymisiert als Buchungsbeleg.
// Aufruf: POST mit Authorization: Bearer <Nutzer-Token>, Body {"confirm":"DELETE"}

import { identifyCaller } from "../_shared/callerAuth.js";
import { deleteAccount } from "./logic.js";

const SUPA_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const ANON = Deno.env.get("SUPABASE_ANON_KEY") || "";
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json", ...CORS } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "POST erforderlich" }, 405);
  const caller = await identifyCaller(req, { supaUrl: SUPA_URL, serviceKey: SERVICE, anonKey: ANON });
  if (!caller || caller.kind !== "user") return json({ error: "Login erforderlich" }, 401);
  let body: any = {};
  try { body = await req.json(); } catch (_e) { body = {}; }
  if (body.confirm !== "DELETE") return json({ error: "Bestaetigung fehlt" }, 400);
  const res = await deleteAccount({ uid: caller.id, supaUrl: SUPA_URL, serviceKey: SERVICE, fetchFn: fetch });
  return json(res, res.ok ? 200 : 500);
});
