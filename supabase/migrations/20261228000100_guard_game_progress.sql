-- Keep the existing owner RLS. Reject stale clients and impossible reward deltas atomically.
-- The first insert is the existing offline guest import boundary. It is not a verified score.
create or replace function public.guard_game_progress()
returns trigger language plpgsql set search_path = pg_catalog as $$
declare
  n jsonb := new.game_data;
  o jsonb;
  today date := (now() at time zone 'Asia/Ho_Chi_Minh')::date;
  ms bigint := floor(extract(epoch from now()) * 1000);
  coins bigint := 0;
  xp bigint := 0;
  bars bigint := 0;
  fireworks int := 0;
  k text;
  r record;
  day_no int;
  prev_claimed jsonb := '[]';
  item jsonb;
  before_item jsonb;
  prev_end bigint;
begin
  if (n->>'version') is distinct from '2'
    or (jsonb_typeof(n->'stats') is distinct from 'object')
    or not (n ?& array['quests','items','pot','attendance','dailyMissions','lixiClaimedDate',
       'completedStages','exploredLocations','bonusClaims','friendClaims','passportRewardClaimed','fireworkCount'])
    or not ((n->'stats') ?& array['level','xp','coins','goldBars','energy','maxEnergy'])
    or jsonb_typeof(n->'quests') is distinct from 'array'
    or jsonb_typeof(n->'items') is distinct from 'array'
    or jsonb_typeof(n#>'{dailyMissions,claimed}') is distinct from 'array'
    or jsonb_typeof(n->'passportRewardClaimed') is distinct from 'boolean'
    or jsonb_typeof(n->'fireworkCount') is distinct from 'number'
    or (n->>'fireworkCount')::int not between 0 and
       (case when (n->>'passportRewardClaimed')::boolean then 13 else 3 end)
    or (n#>>'{stats,xp}')::int >= 100 or (n#>>'{stats,level}')::int < 1
    or (n#>>'{stats,maxEnergy}')::int <> 50 or (n#>>'{stats,energy}')::int > 50
    then raise exception 'Invalid game save'; end if;
  foreach k in array array['level','xp','coins','goldBars','energy','maxEnergy'] loop
    if jsonb_typeof(n->'stats'->k) is distinct from 'number' or
      (n->'stats'->>k) !~ '^[0-9]{1,15}$' then raise exception 'Invalid stats'; end if;
  end loop;
  o := case when tg_op = 'UPDATE' then old.game_data else '{}'::jsonb end;
  foreach k in array array['completedStages','exploredLocations','bonusClaims','friendClaims'] loop
    if jsonb_typeof(n->k) is distinct from 'array' or
      not (n->k @> coalesce(o->k,'[]'::jsonb)) then raise exception 'Cannot reset progress'; end if;
  end loop;
  if tg_op = 'INSERT' then return new; end if;
  if new.user_id <> old.user_id or new.updated_at = old.updated_at then raise exception 'Invalid revision'; end if;

  -- One award per stage and side activity. No amounts are read from client quest definitions.
  for r in select * from (values
    ('completedStages','ruoc-ong-cong',150,40), ('completedStages','don-nha',180,45),
    ('completedStages','goi-banh',220,60), ('completedStages','mam-ngu-qua',200,55),
    ('completedStages','chuc-tet',250,70), ('completedStages','don-giao-thua',350,100),
    ('friendClaims','Nhà Minh Anh',200,0), ('friendClaims','Nhà Gia Bảo',200,0),
    ('friendClaims','Nhà Ngọc Hân',200,0),
    ('bonusClaims','Ghe hoa mai vàng miền Nam',35,0), ('bonusClaims','Đánh trống hội sân đình',30,0),
    ('bonusClaims','Xe hoa rực rỡ phố cổ',35,0), ('bonusClaims','Sạp hoa Chợ Tết',30,0),
    ('bonusClaims','Ẩm thực Cung Đình Huế',40,0)
  ) v(bucket,id,gain,points) loop
    if (n->r.bucket ? r.id) and not (coalesce(o->r.bucket,'[]') ? r.id) then
      coins := coins + r.gain; xp := xp + r.points;
    end if;
  end loop;

  for r in select * from (values ('goi-banh',1500,25),('treo-cau-doi',500,15),('mam-ngu-qua',1000,30))
    v(id,gain,points) loop
    item := jsonb_build_array(jsonb_build_object('id',r.id,'completed',true));
    if o->'quests' @> item then
      if not (n->'quests' @> item) then raise exception 'Cannot reset quest'; end if;
    elsif n->'quests' @> item then
      if not (n->'quests' @> jsonb_build_array(jsonb_build_object('id',r.id,'progress',1)))
        then raise exception 'Incomplete quest'; end if;
      coins := coins + r.gain; xp := xp + r.points;
    end if;
  end loop;
  if (o->>'passportRewardClaimed')::boolean then
    if not (n->>'passportRewardClaimed')::boolean then raise exception 'Cannot reset passport'; end if;
  elsif (n->>'passportRewardClaimed')::boolean then
    if not (n->'exploredLocations' @> '["lang-que","cho-tet","pho-co","cung-dinh","cho-noi"]')
      then raise exception 'Incomplete passport'; end if;
    coins := coins + 500; fireworks := 10;
  end if;

  if n#>>'{attendance,lastClaimDate}' is distinct from o#>>'{attendance,lastClaimDate}' then
    day_no := case when o#>>'{attendance,lastClaimDate}' = (today-1)::text
      then coalesce((o#>>'{attendance,streak}')::int,0) % 7 + 1 else 1 end;
    if n#>>'{attendance,lastClaimDate}' is distinct from today::text
      or (n#>>'{attendance,streak}')::int is distinct from day_no then raise exception 'Invalid check-in'; end if;
    coins := coins + (array[200,400,600,800,1000,1500,2000])[day_no];
  elsif (n#>>'{attendance,streak}') is distinct from (o#>>'{attendance,streak}') and o ? 'attendance'
    then raise exception 'Invalid streak'; end if;
  if n->>'lixiClaimedDate' is distinct from o->>'lixiClaimedDate' then
    if n->>'lixiClaimedDate' is distinct from today::text then raise exception 'Invalid envelope day'; end if;
    bars := (n#>>'{stats,goldBars}')::bigint - (o#>>'{stats,goldBars}')::bigint;
    if bars not in (10,15,20) then raise exception 'Invalid envelope'; end if;
    coins := coins + case bars when 10 then 2000 when 15 then 3500 else 5000 end;
  end if;

  if n#>>'{dailyMissions,date}' is distinct from today::text then raise exception 'Invalid day'; end if;
  if o#>>'{dailyMissions,date}' = today::text then
    prev_claimed := coalesce(o#>'{dailyMissions,claimed}','[]');
    if not (n#>'{dailyMissions,claimed}' @> prev_claimed) then raise exception 'Cannot reset daily'; end if;
  end if;
  foreach k in array array['cook','decorate','harvest'] loop
    if (n#>'{dailyMissions,claimed}' ? k) and not (prev_claimed ? k) then
      if n#>>array['dailyMissions','progress',k] is distinct from '1' then raise exception 'Incomplete daily'; end if;
      coins := coins + 300; xp := xp + 10;
    end if;
  end loop;

  -- A harvest advances a known plant's next available time.
  for item in select value from jsonb_array_elements(n->'items') where value ? 'readyAt' loop
    select value into before_item from jsonb_array_elements(o->'items') where value->>'id'=item->>'id' limit 1;
    if before_item is not null and before_item->>'readyAt' is distinct from item->>'readyAt'
       and before_item->>'imageUrl' like '%/quat.png'
       and (before_item->>'isReady' = 'true' or (before_item->>'readyAt')::bigint <= ms + 2000)
       and (item->>'readyAt')::bigint >= ms + 90000 then
      coins := coins + 300;
    end if;
  end loop;
  prev_end := (o#>>'{pot,endsAt}')::bigint;
  if o#>>'{pot,status}' in ('ready','cooking') and
    (n#>>'{pot,status}' = 'empty' or n#>>'{pot,endsAt}' is distinct from o#>>'{pot,endsAt}') then
    if prev_end > ms + 2000 then raise exception 'Pot not ready'; end if;
    if prev_end is null or o#>>'{pot,status}' = 'ready' then
      coins := coins + 500; xp := xp + 20;
    else coins := coins + 2000; xp := xp + 40; end if;
  end if;
  if n#>>'{pot,status}' = 'cooking' and n->'pot' is distinct from o->'pot'
    and coalesce((n#>>'{pot,endsAt}')::bigint,0) < ms + 20000 then raise exception 'Invalid cook time'; end if;
  if n#>>'{pot,status}' = 'ready' and n->'pot' is distinct from o->'pot' then raise exception 'Invalid pot'; end if;

  if (n#>>'{stats,coins}')::bigint > (o#>>'{stats,coins}')::bigint + coins or
    (n#>>'{stats,goldBars}')::bigint <> (o#>>'{stats,goldBars}')::bigint + bars or
    (n->>'fireworkCount')::int > coalesce((o->>'fireworkCount')::int,3) + fireworks or
    ((n#>>'{stats,level}')::bigint - (o#>>'{stats,level}')::bigint) * 100
      + (n#>>'{stats,xp}')::int - (o#>>'{stats,xp}')::int <> xp
    then raise exception 'Invalid reward delta'; end if;
  return new;
end;
$$;

drop trigger if exists guard_game_progress on public.game_saves;
create trigger guard_game_progress before insert or update on public.game_saves
for each row execute function public.guard_game_progress();
