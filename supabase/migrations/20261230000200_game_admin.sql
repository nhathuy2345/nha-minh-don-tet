create schema game_admin_private;
revoke all on schema game_admin_private from public, anon, authenticated;

create table game_admin_private.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create table game_admin_private.settings (
  singleton boolean primary key default true check (singleton),
  announcement text not null default '' check (length(announcement) <= 280),
  initial_coins integer not null default 3500 check (initial_coins between 0 and 100000),
  cook_seconds integer not null default 30 check (cook_seconds between 30 and 600),
  cook_energy integer not null default 10 check (cook_energy between 1 and 50),
  firework_limit integer not null default 20 check (firework_limit between 0 and 100),
  firework_finished_limit integer not null default 50 check (firework_finished_limit between firework_limit and 100)
);
insert into game_admin_private.settings default values;

create table game_admin_private.shop (
  id text primary key check (id ~ '^[a-z0-9][a-z0-9-]{1,47}$'),
  name text not null check (length(btrim(name)) between 2 and 80),
  price integer not null check (price between 0 and 1000000),
  image_url text not null check (image_url ~ '^(/images/items/[a-z0-9-]+|storage:[a-f0-9-]{36})\.(png|webp|jpg|jpeg)$'),
  enabled boolean not null default true,
  default_position jsonb
);
insert into game_admin_private.shop(id, name, price, image_url, default_position) values
  ('mai-vang', 'Cây mai vàng', 2500, '/images/items/mai.png', null),
  ('dao-phai', 'Cây đào phai', 3000, '/images/items/dao.png', null),
  ('cay-quat', 'Cây quất', 1800, '/images/items/quat.png', null),
  ('den-long', 'Đèn lồng đỏ', 800, '/images/items/den-long.png', null),
  ('cau-doi', 'Câu đối đỏ', 600, '/images/items/cau-doi-do.png', null),
  ('bo-ban-ghe', 'Bộ bàn ghế phòng khách', 4200, '/images/items/bo-ban-ghe.png', '{"posX":68,"posY":38}');

create table game_admin_private.bundles (
  id text primary key check (id ~ '^[a-z0-9][a-z0-9-]{1,47}$'),
  name text not null check (length(btrim(name)) between 2 and 80),
  description text not null check (length(description) <= 200),
  price integer not null check (price between 0 and 1000000),
  item_ids text[] not null check (cardinality(item_ids) between 2 and 6),
  enabled boolean not null default true
);
insert into game_admin_private.bundles(id, name, description, price, item_ids) values
  ('sac-xuan', 'Sắc Xuân Mai Vàng', 'Cây mai vàng và đèn lồng đỏ', 2800, array['mai-vang','den-long']),
  ('dao-hong', 'Đào Hồng Đón Lộc', 'Cây đào phai và câu đối đỏ', 3000, array['dao-phai','cau-doi']),
  ('sum-vay', 'Sân Nhà Sum Vầy', 'Cây quất, đèn lồng và câu đối', 2600, array['cay-quat','den-long','cau-doi']);

create table game_admin_private.journey_copy (
  id text primary key check (id in ('ruoc-ong-cong','don-nha','goi-banh','mam-ngu-qua','chuc-tet','don-giao-thua')),
  title text not null check (length(btrim(title)) between 2 and 100),
  description text not null check (length(btrim(description)) between 2 and 500)
);

create table game_admin_private.suspensions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  reason text not null default '' check (length(reason) <= 240)
);

create table game_admin_private.activity (
  user_id uuid primary key references auth.users(id) on delete cascade,
  last_seen_at timestamptz not null
);
create index on game_admin_private.activity(last_seen_at);

create table game_admin_private.audit (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  target text not null,
  created_at timestamptz not null default now()
);

create function public.game_is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from game_admin_private.admins where user_id = auth.uid());
$$;

create function public.game_public_config() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'announcement', s.announcement, 'initialCoins', s.initial_coins,
    'cookSeconds', s.cook_seconds, 'cookEnergy', s.cook_energy,
    'fireworkLimit', s.firework_limit, 'fireworkFinishedLimit', s.firework_finished_limit,
    'items', coalesce((select jsonb_agg(jsonb_build_object('id', i.id, 'name', i.name,
      'price', i.price, 'imageUrl', i.image_url, 'defaultPosition', i.default_position) order by i.id)
      from game_admin_private.shop i where i.enabled), '[]'::jsonb),
    'bundles', coalesce((select jsonb_agg(jsonb_build_object('id', b.id, 'name', b.name,
      'description', b.description, 'price', b.price, 'itemIds', b.item_ids) order by b.id)
      from game_admin_private.bundles b where b.enabled and not exists (
        select 1 from game_admin_private.shop i where i.id = any(b.item_ids) and not i.enabled
      )), '[]'::jsonb),
    'journey', coalesce((select jsonb_object_agg(j.id, jsonb_build_object('title', j.title, 'description', j.description))
      from game_admin_private.journey_copy j), '{}'::jsonb)
  ) from game_admin_private.settings s;
$$;

create function public.game_session_ping() returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  player_id uuid := auth.uid();
begin
  if player_id is null or exists (select 1 from game_admin_private.suspensions where user_id = player_id) then
    return false;
  end if;
  insert into game_admin_private.activity as activity(user_id, last_seen_at)
    values (player_id, statement_timestamp())
  on conflict (user_id) do update set last_seen_at = excluded.last_seen_at
    where activity.last_seen_at < excluded.last_seen_at - interval '45 seconds';
  return true;
end;
$$;

create function game_admin_private.check_suspension() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from game_admin_private.suspensions where user_id = new.user_id) then
    raise exception 'Player is suspended' using errcode = '42501';
  end if;
  return new;
end;
$$;
create trigger enforce_game_suspension before insert or update on public.game_saves
  for each row execute function game_admin_private.check_suspension();
create trigger enforce_firework_suspension before insert or update on public.daily_firework_usage
  for each row execute function game_admin_private.check_suspension();

create function public.game_admin(p_action text, p_payload jsonb default '{}'::jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  player_id uuid;
  entity_id text := p_payload->>'id';
  contents text[];
  player_name text := btrim(p_payload->>'name');
  search_term text := left(btrim(coalesce(p_payload->>'search','')), 120);
  page_offset integer := greatest(0, coalesce((p_payload->>'offset')::integer, 0));
  today_start timestamptz := date_trunc('day', now() at time zone 'Asia/Ho_Chi_Minh') at time zone 'Asia/Ho_Chi_Minh';
begin
  if not public.game_is_admin() then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;

  case p_action
    when 'dashboard' then
      return jsonb_build_object(
        'accounts', (select count(*) from auth.users),
        'withSave', (select count(*) from public.game_saves),
        'suspended', (select count(*) from game_admin_private.suspensions),
        'online', (select count(*) from game_admin_private.activity a where a.last_seen_at >= now() - interval '5 minutes'
          and not exists (select 1 from game_admin_private.suspensions s where s.user_id = a.user_id)),
        'activeToday', (select count(*) from game_admin_private.activity where last_seen_at >= today_start),
        'createdToday', (select count(*) from auth.users where created_at >= today_start),
        'config', public.game_public_config(),
        'items', coalesce((select jsonb_agg(to_jsonb(i) order by i.id) from game_admin_private.shop i), '[]'::jsonb),
        'bundles', coalesce((select jsonb_agg(to_jsonb(b) order by b.id) from game_admin_private.bundles b), '[]'::jsonb),
        'audit', coalesce((select jsonb_agg(to_jsonb(a) order by a.id desc) from
          (select id, action, target, created_at from game_admin_private.audit order by id desc limit 12) a), '[]'::jsonb)
      );
    when 'players' then
      return coalesce((select jsonb_agg(to_jsonb(player) order by player.created_at desc nulls last, player.id) from (
        select u.id, u.email, coalesce(nullif(p.username, ''), 'Người chơi') as name, u.created_at,
          a.last_seen_at, (s.user_id is not null) as suspended, s.reason,
          exists (select 1 from game_admin_private.admins m where m.user_id = u.id) as admin
        from auth.users u
        left join public.profiles p on p.id = u.id
        left join game_admin_private.activity a on a.user_id = u.id
        left join game_admin_private.suspensions s on s.user_id = u.id
        where search_term = '' or strpos(lower(coalesce(u.email, '')), lower(search_term)) > 0
          or strpos(lower(coalesce(p.username, '')), lower(search_term)) > 0 or u.id::text = search_term
        order by u.created_at desc nulls last, u.id limit 26 offset page_offset
      ) player), '[]'::jsonb);
    when 'announcement' then
      update game_admin_private.settings set announcement = btrim(p_payload->>'announcement');
      entity_id := 'game';
    when 'settings' then
      update game_admin_private.settings set initial_coins = (p_payload->>'initialCoins')::integer,
        cook_seconds = (p_payload->>'cookSeconds')::integer, cook_energy = (p_payload->>'cookEnergy')::integer,
        firework_limit = (p_payload->>'fireworkLimit')::integer,
        firework_finished_limit = (p_payload->>'fireworkFinishedLimit')::integer;
      entity_id := 'game';
    when 'journey' then
      insert into game_admin_private.journey_copy(id, title, description)
      values (entity_id, btrim(p_payload->>'title'), btrim(p_payload->>'description'))
      on conflict (id) do update set title = excluded.title, description = excluded.description;
    when 'item' then
      insert into game_admin_private.shop(id, name, price, image_url, enabled)
      values (entity_id, player_name, (p_payload->>'price')::integer, p_payload->>'imageUrl', (p_payload->>'enabled')::boolean)
      on conflict (id) do update set name = excluded.name, price = excluded.price, image_url = excluded.image_url,
        enabled = excluded.enabled;
    when 'bundle' then
      select array_agg(distinct value order by value) into contents from jsonb_array_elements_text(p_payload->'itemIds');
      if contents is null or (select count(*) from game_admin_private.shop where id = any(contents)) <> cardinality(contents) then
        raise exception 'Invalid bundle contents' using errcode = '22023';
      end if;
      insert into game_admin_private.bundles(id, name, description, price, item_ids, enabled)
      values (entity_id, player_name, btrim(p_payload->>'description'), (p_payload->>'price')::integer,
        contents, (p_payload->>'enabled')::boolean)
      on conflict (id) do update set name = excluded.name, description = excluded.description, price = excluded.price,
        item_ids = excluded.item_ids, enabled = excluded.enabled;
    when 'player' then
      player_id := entity_id::uuid;
      if not exists (select 1 from auth.users where id = player_id) then
        raise exception 'Player not found' using errcode = '22023';
      end if;
      if exists (select 1 from game_admin_private.admins where user_id = player_id) then
        raise exception 'Administrator accounts are protected' using errcode = '42501';
      end if;
      if player_name is null or length(player_name) not between 2 and 40 then
        raise exception 'Invalid player name' using errcode = '22023';
      end if;
      insert into public.profiles(id, username) values (player_id, player_name)
        on conflict (id) do update set username = excluded.username, updated_at = now();
      if (p_payload->>'suspended')::boolean then
        insert into game_admin_private.suspensions(user_id, reason) values (player_id, btrim(coalesce(p_payload->>'reason','')))
          on conflict (user_id) do update set reason = excluded.reason;
      else
        delete from game_admin_private.suspensions where user_id = player_id;
      end if;
    else raise exception 'Unknown admin action' using errcode = '22023';
  end case;

  insert into game_admin_private.audit(actor_id, action, target) values (actor, p_action, entity_id);
  return '{"ok":true}'::jsonb;
end;
$$;

revoke all on function public.game_is_admin(), public.game_session_ping(), public.game_admin(text,jsonb),
  public.game_public_config() from public, anon, authenticated;
grant execute on function public.game_is_admin(), public.game_session_ping(), public.game_admin(text,jsonb) to authenticated;
grant execute on function public.game_public_config() to anon, authenticated;

insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
values ('game-item-images', 'game-item-images', true, 2097152, array['image/png','image/webp','image/jpeg']);
create policy "Game admins upload item artwork" on storage.objects for insert to authenticated
  with check (bucket_id = 'game-item-images' and (select public.game_is_admin()));
