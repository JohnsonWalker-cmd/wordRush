create function public.player_stats() returns jsonb language sql stable security definer set search_path='' as $$
with mine as (
 select * from public.game_sessions where player=auth.uid() and finished is not null
), answers as (
 select id,a,n,n-count(*)filter(where a->>'result'='Correct') over(partition by id order by n) grp
 from mine cross join lateral jsonb_array_elements(state->'answers') with ordinality as items(a,n)
), chains as (
 select count(*) hits from answers where a->>'result'='Correct' group by id,grp
)
select jsonb_build_object('games',count(*),'correct',coalesce(sum(correct),0),
'attempts',(select count(*) from answers),'chain',coalesce((select max(hits) from chains),0),
'perfect',count(*)filter(where day is not null and correct=15),
'fast',(select count(*) from answers where a->>'result'='Correct' and (a->>'elapsed')::int<2000))
from mine
$$;
revoke execute on function public.player_stats from public;
grant execute on function public.player_stats to authenticated;
