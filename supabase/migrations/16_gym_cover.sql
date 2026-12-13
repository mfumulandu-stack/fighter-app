-- Titelbild fuer Gyms (Gym-Ansicht und Vorschaubild in der Gym-Liste).
-- Einmal im Supabase SQL-Editor ausfuehren.
alter table public.gyms add column if not exists cover_url text;
