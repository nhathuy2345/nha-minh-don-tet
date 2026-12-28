create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null default '',
  avatar text not null default '🧑',
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.game_saves (
  user_id uuid primary key references auth.users(id) on delete cascade,
  game_data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default timezone('utc', now())
);

alter table public.profiles enable row level security;
alter table public.game_saves enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using ((select auth.uid()) = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check ((select auth.uid()) = id);

create policy "Users can update own profile"
  on public.profiles for update
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create policy "Users can view own game save"
  on public.game_saves for select
  using ((select auth.uid()) = user_id);

create policy "Users can insert own game save"
  on public.game_saves for insert
  with check ((select auth.uid()) = user_id);

create policy "Users can update own game save"
  on public.game_saves for update
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, username, avatar)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'username', ''),
    coalesce(new.raw_user_meta_data->>'avatar', '🧑')
  )
  on conflict (id) do update
  set
    username = excluded.username,
    avatar = excluded.avatar,
    updated_at = timezone('utc', now());
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
