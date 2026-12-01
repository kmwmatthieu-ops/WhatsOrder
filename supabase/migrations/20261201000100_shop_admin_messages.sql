-- =====================================================================
-- Messages / cadeaux de l'administrateur vers un commerçant
-- Quand l'admin offre un forfait payant (Business / Premium), un message
-- est enregistré ici et s'affiche au commerçant (paquet cadeau sur l'accueil).
-- =====================================================================

create table if not exists public.shop_admin_messages (
  id               uuid primary key default gen_random_uuid(),
  shop_id          uuid not null references public.shops(id) on delete cascade,
  kind             text not null default 'gift' check (kind in ('gift', 'message')),
  plan_id          text,
  duration_months  integer,
  message          text check (char_length(message) <= 1000),
  created_by       uuid references auth.users(id) on delete set null,
  created_at       timestamptz not null default now(),
  read_at          timestamptz
);

create index if not exists shop_admin_messages_shop_unread_idx
  on public.shop_admin_messages (shop_id, created_at desc)
  where read_at is null;

alter table public.shop_admin_messages enable row level security;

-- Le commerçant lit les messages de SA boutique ; l'admin lit tout.
drop policy if exists "shop_admin_messages_select" on public.shop_admin_messages;
create policy "shop_admin_messages_select" on public.shop_admin_messages
  for select to authenticated
  using (public.owns_shop(shop_id) or public.is_admin());

-- Seul l'admin crée des messages.
drop policy if exists "shop_admin_messages_insert" on public.shop_admin_messages;
create policy "shop_admin_messages_insert" on public.shop_admin_messages
  for insert to authenticated
  with check (public.is_admin());

-- Le commerçant peut uniquement marquer ses messages comme lus (colonne read_at).
drop policy if exists "shop_admin_messages_update" on public.shop_admin_messages;
create policy "shop_admin_messages_update" on public.shop_admin_messages
  for update to authenticated
  using (public.owns_shop(shop_id) or public.is_admin())
  with check (public.owns_shop(shop_id) or public.is_admin());

revoke all on public.shop_admin_messages from anon;
revoke update on public.shop_admin_messages from authenticated;
grant select, insert on public.shop_admin_messages to authenticated;
grant update (read_at) on public.shop_admin_messages to authenticated;
