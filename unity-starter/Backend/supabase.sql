-- Run in your own Supabase SQL editor. This stores client-authored prototype data only.
create table if not exists public.player_saves (
  user_id uuid primary key references auth.users(id) on delete cascade,
  revision integer not null default 0 check (revision >= 0),
  payload jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.player_saves enable row level security;
revoke all on public.player_saves from anon;
grant select, insert, update, delete on public.player_saves to authenticated;
create policy "Read own save" on public.player_saves for select to authenticated using (auth.uid() = user_id);
create policy "Insert own save" on public.player_saves for insert to authenticated with check (auth.uid() = user_id);
create policy "Update own save" on public.player_saves for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Delete own save" on public.player_saves for delete to authenticated using (auth.uid() = user_id);
create or replace function public.touch_player_save() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end;
$$;
create trigger player_saves_touch before update on public.player_saves for each row execute function public.touch_player_save();
