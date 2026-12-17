-- DOLPHIX2.0 : photo de profil + messagerie entre amis
-- À coller dans Supabase > SQL Editor > New query, puis Run. Sans risque : ne supprime rien.

-- Photo de profil (petite image de 128 x 128, gardée dans le profil)
alter table public.profiles add column if not exists avatar text;
alter table public.profiles drop constraint if exists profiles_avatar_ok;
alter table public.profiles add constraint profiles_avatar_ok check (
  avatar is null or (char_length(avatar) < 70000 and avatar ~ '^data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$')
);

-- Messages entre amis
create table if not exists public.messages (
  id bigint generated always as identity primary key,
  from_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  to_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now(),
  read_at timestamptz
);
create index if not exists messages_to_idx on public.messages (to_id, read_at);
create index if not exists messages_pair_idx on public.messages (from_id, to_id, created_at);

alter table public.messages enable row level security;

-- On lit seulement les messages qu'on a envoyés ou reçus.
drop policy if exists "messages: lire les siens" on public.messages;
create policy "messages: lire les siens" on public.messages
  for select to authenticated using (auth.uid() = from_id or auth.uid() = to_id);

-- On écrit seulement en son nom, et seulement à un ami.
drop policy if exists "messages: ecrire a un ami" on public.messages;
create policy "messages: ecrire a un ami" on public.messages
  for insert to authenticated with check (
    from_id = auth.uid()
    and exists (select 1 from public.friends f where f.user_id = auth.uid() and f.friend_id = to_id)
  );

-- Le destinataire marque comme lu (il ne peut changer que la date de lecture).
drop policy if exists "messages: marquer lu" on public.messages;
create policy "messages: marquer lu" on public.messages
  for update to authenticated using (to_id = auth.uid()) with check (to_id = auth.uid());

-- On peut supprimer ses propres messages.
drop policy if exists "messages: supprimer les siens" on public.messages;
create policy "messages: supprimer les siens" on public.messages
  for delete to authenticated using (from_id = auth.uid());

revoke all on public.messages from anon;
grant select, insert, delete on public.messages to authenticated;
grant update (read_at) on public.messages to authenticated;
grant usage, select on all sequences in schema public to authenticated;

notify pgrst, 'reload schema';
