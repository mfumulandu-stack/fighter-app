-- ============================================================
--  21) BLOCKIEREN AUF DEM SERVER + VOLLSTAENDIGE ACCOUNT-LOESCHUNG
-- ============================================================
-- Voraussetzung: 20_rls_haertung.sql ist ausgefuehrt (nutzt my_profile_ids,
-- is_admin, is_match_member). Aendert/loescht KEINE bestehenden Daten.
-- Mehrfaches Ausfuehren schadet nicht. Alles in EINER Transaktion.
--
-- BLOCKIEREN: Bisher wirkte "Blockieren" nur auf dem eigenen Handy. Ab jetzt:
--   * neue Tabelle blocks (wer hat wen blockiert)
--   * zwischen blockierten Nutzern gehen keine Nachrichten, Likes oder
--     Matches mehr - egal von welcher Seite
--
-- LOESCHEN: Funktion delete_account_data(uid) - NUR fuer den Server
-- (Edge Function delete-account, service_role). Loescht alle Daten eines
-- Nutzers; bezahlte Tickets und Mitgliedschaften bleiben anonymisiert als
-- Buchungsbeleg erhalten. Gibt die Foto-Pfade zurueck, die die Edge Function
-- danach aus dem Speicher loescht. Danach loescht die Edge Function den Login.
-- ============================================================
begin;

create table if not exists public.blocks (
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);
create index if not exists idx_blocks_blocked on public.blocks(blocked_id);
alter table public.blocks enable row level security;
grant select, insert, delete on public.blocks to authenticated;
drop policy if exists blocks_select on public.blocks;
create policy blocks_select on public.blocks for select to authenticated
  using (blocker_id in (select public.my_profile_ids()) or public.is_admin());
drop policy if exists blocks_insert on public.blocks;
create policy blocks_insert on public.blocks for insert to authenticated
  with check (blocker_id in (select public.my_profile_ids()));
drop policy if exists blocks_delete on public.blocks;
create policy blocks_delete on public.blocks for delete to authenticated
  using (blocker_id in (select public.my_profile_ids()));

-- Sind zwei Profile in irgendeiner Richtung blockiert?
create or replace function public.is_blocked_pair(p1 uuid, p2 uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.blocks b
                 where (b.blocker_id = p1 and b.blocked_id = p2) or (b.blocker_id = p2 and b.blocked_id = p1))
$$;
revoke all on function public.is_blocked_pair(uuid, uuid) from public, anon;
grant execute on function public.is_blocked_pair(uuid, uuid) to authenticated;

-- Fuer die App: wen habe ich blockiert, wer hat mich blockiert (nur IDs)
create or replace function public.my_block_state()
returns table(blocked uuid[], blocked_by uuid[]) language sql stable security definer set search_path = public as $$
  select
    coalesce((select array_agg(blocked_id) from public.blocks where blocker_id in (select public.my_profile_ids())), '{}'),
    coalesce((select array_agg(blocker_id) from public.blocks where blocked_id in (select public.my_profile_ids())), '{}')
$$;
revoke all on function public.my_block_state() from public, anon;
grant execute on function public.my_block_state() to authenticated;

-- Andere Person eines Matches
create or replace function public.match_other_blocked(mid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.matches m
                 where m.id = mid and public.is_blocked_pair(m.profile_a_id, m.profile_b_id))
$$;
revoke all on function public.match_other_blocked(uuid) from public, anon;
grant execute on function public.match_other_blocked(uuid) to authenticated;

drop policy if exists messages_insert on public.messages;
create policy messages_insert on public.messages for insert to authenticated
  with check (public.is_match_member(match_id) and sender_id in (select public.my_profile_ids())
              and not public.match_other_blocked(match_id));

drop policy if exists swipes_insert on public.swipes;
create policy swipes_insert on public.swipes for insert to authenticated
  with check (swiper_id in (select public.my_profile_ids()) and not public.is_blocked_pair(swiper_id, target_id));

drop policy if exists matches_insert on public.matches;
create policy matches_insert on public.matches for insert to authenticated
  with check (
    not public.is_blocked_pair(profile_a_id, profile_b_id) and (
    (profile_a_id in (select public.my_profile_ids()) and exists (
       select 1 from public.swipes s where s.swiper_id = profile_b_id and s.target_id = profile_a_id and s.direction = 'like'))
    or
    (profile_b_id in (select public.my_profile_ids()) and exists (
       select 1 from public.swipes s where s.swiper_id = profile_a_id and s.target_id = profile_b_id and s.direction = 'like'))
  ));

-- ---------------- Account-Loeschung (nur Server) ----------------
create or replace function public.delete_account_data(target_uid uuid)
returns text[] language plpgsql security definer set search_path = public, storage as $$
declare
  pids uuid[];
  mids uuid[];
  paths text[] := '{}';
begin
  select coalesce(array_agg(id), '{}') into pids from public.profiles where user_id = target_uid;

  -- Foto-Pfade sammeln (eigene Uploads + im Profil verlinkte Bilder)
  select coalesce(array_agg(distinct name), '{}') into paths from storage.objects
   where bucket_id = 'avatars' and (owner = target_uid or position(target_uid::text in name) > 0);
  select paths || coalesce(array_agg(distinct substring(u from '/storage/v1/object/public/avatars/([^?]+)')), '{}') into paths
    from (
      select avatar_url as u from public.profiles where id = any(pids)
      union all select coach_avatar_url from public.profiles where id = any(pids)
      union all select record_proof_url from public.profiles where id = any(pids)
      union all select jsonb_array_elements_text(case when jsonb_typeof(gallery) = 'array' then gallery else '[]'::jsonb end)
        from public.profiles where id = any(pids)
    ) x where u like '%/storage/v1/object/public/avatars/%';

  -- Chats: Matches und alle Nachrichten darin
  select coalesce(array_agg(id), '{}') into mids from public.matches
   where profile_a_id = any(pids) or profile_b_id = any(pids);
  select paths || coalesce(array_agg(distinct substring(image_url from '/storage/v1/object/public/avatars/([^?]+)')), '{}') into paths
    from public.messages where match_id = any(mids) and sender_id = any(pids) and image_url like '%/storage/v1/object/public/avatars/%';
  delete from public.messages where match_id = any(mids);
  delete from public.typing_status where match_id = any(mids) or user_id = target_uid or user_id = any(pids);
  delete from public.matches where id = any(mids);
  delete from public.swipes where swiper_id = any(pids) or target_id = any(pids);

  -- Bewertungen, Kommentare, Historie, Nachrichten vom Admin, Foto-Pruefungen
  delete from public.gym_ratings where user_id = target_uid;
  delete from public.gym_comments where user_id = target_uid;
  delete from public.coach_ratings where user_id = target_uid;
  delete from public.fight_history where user_id = target_uid or user_id = any(pids);
  update public.fight_history set opponent_id = null where opponent_id = any(pids);
  delete from public.admin_messages where user_id = target_uid;
  delete from public.photo_checks where profile_id = any(pids);
  update public.photo_checks set dup_profile_id = null where dup_profile_id = any(pids);

  -- Anonymisieren statt loeschen (Moderation, Feedback, Buchungsbelege)
  update public.feedback set user_id = null, user_name = null where user_id = target_uid;
  update public.reports set reporter_id = null where reporter_id = target_uid;
  update public.reports set reported_id = null, reported_name = '[geloeschtes Konto]' where reported_id = any(pids);
  update public.event_participants set user_id = null where user_id = any(pids) and coalesce(paid, false) = true;
  update public.event_participants set brought_friend_id = null where brought_friend_id = any(pids);
  delete from public.event_participants where user_id = any(pids);
  -- event_memberships: bleiben als Zahlungsbeleg (enthalten nur die Profil-ID)

  -- Profil zuletzt (Blocks, Referrals, eigene Events haengen per CASCADE daran)
  delete from public.profiles where id = any(pids);

  return array(select distinct p from unnest(paths) p where p is not null and p <> '');
end $$;
revoke all on function public.delete_account_data(uuid) from public, anon, authenticated;
grant execute on function public.delete_account_data(uuid) to service_role;

commit;

-- Kontrolle: muss "blocks" und 3 Funktionen zeigen
select 'blocks' as objekt where to_regclass('public.blocks') is not null
union all select proname from pg_proc where proname in ('my_block_state','is_blocked_pair','delete_account_data');
