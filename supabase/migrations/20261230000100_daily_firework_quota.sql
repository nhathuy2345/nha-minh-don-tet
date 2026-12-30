create table public.daily_firework_usage (
  user_id uuid primary key references auth.users(id) on delete cascade,
  usage_day date not null,
  launches uuid[] not null check (cardinality(launches) <= 50)
);

alter table public.daily_firework_usage enable row level security;
revoke all on public.daily_firework_usage from public, anon, authenticated;

create function public.daily_fireworks(
  p_launch_id uuid default null,
  p_origin text default null,
  p_wish text default null,
  p_x double precision default null,
  p_y double precision default null
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog
as $$
declare
  player_id uuid := auth.uid();
  vietnam_day date := (statement_timestamp() at time zone 'Asia/Ho_Chi_Minh')::date;
  allowance integer := 20;
  used integer := 0;
  accepted boolean := false;
  player_name text;
begin
  if player_id is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  if exists (
    select 1 from public.game_saves where user_id = player_id
      and (game_data->'exploredLocations') @> '["lang-que","cho-tet","pho-co","cung-dinh","cho-noi"]'::jsonb
  ) then allowance := 50; end if;

  if p_launch_id is not null then
    insert into public.daily_firework_usage as usage (user_id, usage_day, launches)
    values (player_id, vietnam_day, array[p_launch_id])
    on conflict (user_id) do update set
      usage_day = excluded.usage_day,
      launches = case when usage.usage_day = vietnam_day
        then array_append(usage.launches, p_launch_id) else excluded.launches end
    where usage.usage_day <> vietnam_day
      or (cardinality(usage.launches) < allowance and not (p_launch_id = any(usage.launches)))
    returning cardinality(launches) into used;

    if found then
      select nullif(username, '') into player_name from public.profiles where id = player_id;
      perform realtime.send(
        jsonb_build_object('sender', coalesce(player_name, 'Người chơi'), 'originKey', left(p_origin, 120),
          'wish', nullif(left(btrim(p_wish), 200), ''), 'xRatio', greatest(0.0, least(coalesce(p_x, 0.5), 1.0)),
          'yRatio', greatest(0.0, least(coalesce(p_y, 0.4), 1.0))),
        'firework', 'giao-thua-online', false
      );
      accepted := true;
    end if;
  end if;

  if not accepted then
    select cardinality(launches), coalesce(p_launch_id = any(launches), false) into used, accepted
    from public.daily_firework_usage where user_id = player_id and usage_day = vietnam_day;
  end if;

  return jsonb_build_object('limit', allowance, 'remaining', greatest(0, allowance - coalesce(used, 0)),
    'accepted', coalesce(accepted, false));
end;
$$;

revoke all on function public.daily_fireworks(uuid, text, text, double precision, double precision) from public, anon;
grant execute on function public.daily_fireworks(uuid, text, text, double precision, double precision) to authenticated;
