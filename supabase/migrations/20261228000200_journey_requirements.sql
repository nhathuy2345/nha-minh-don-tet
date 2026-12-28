-- Validate only newly claimed stages. Existing awards and initial guest imports are preserved.
create or replace function public.check_journey_requirements()
returns trigger language plpgsql set search_path = pg_catalog as $$
declare
  state jsonb := new.game_data;
  completed jsonb := coalesce(old.game_data->'completedStages','[]'::jsonb);
  stage text;
begin
  for stage in select jsonb_array_elements_text(state->'completedStages') loop
    if completed ? stage then continue; end if;
    if not coalesce(case stage
      when 'ruoc-ong-cong' then state#>'{journey,carpReleased}' = '3'::jsonb
      when 'don-nha' then state#>'{journey,cleaned}' = 'true'::jsonb
      when 'goi-banh' then state->'quests' @> '[{"id":"goi-banh","progress":1}]'
        or state->'quests' @> '[{"id":"goi-banh","completed":true}]'
      when 'mam-ngu-qua' then state->'exploredLocations' ? 'cho-noi'
      when 'chuc-tet' then state#>'{journey,wishSent}' = 'true'::jsonb
        and state->>'lixiClaimedDate' is not null
      when 'don-giao-thua' then state#>'{journey,countdownDone}' = 'true'::jsonb
      else false end, false) then
      raise exception 'Incomplete journey stage %', stage;
    end if;
  end loop;
  return new;
end;
$$;

drop trigger if exists check_journey_requirements on public.game_saves;
create trigger check_journey_requirements before update on public.game_saves
for each row execute function public.check_journey_requirements();
