create function public.standings(period text default 'Classic',country text default '',needle text default '',target date default (now() at time zone 'utc')::date)
returns table("position" bigint,username text,country_code text,points int,mine boolean)
language sql stable security definer set search_path='' as $$
 with candidates as (
 select distinct on (s.player) s.player,p.username,p.country_code,s.score,s.correct,s.elapsed,s.finished,s.id
 from public.game_sessions s join public.profiles p on p.id=s.player
 where s.finished is not null and (country='' or p.country_code=upper(country))
 and ((period='Daily' and s.day=target) or (s.day is null and (period='Classic' or
 (period='Weekly' and s.finished>=date_trunc('week',now() at time zone 'utc') at time zone 'utc'))))
 order by s.player,s.score desc,s.correct desc,s.elapsed,s.finished,s.id
 ), ranked as (
 select row_number() over(order by score desc,correct desc,elapsed,finished,id) pos,* from candidates
 )
 select pos,username,country_code,score,player is not distinct from auth.uid()
 from ranked where (needle='' and pos<=100) or player=auth.uid()
 or (needle<>'' and strpos(lower(username),lower(needle))>0)
 order by (player is not distinct from auth.uid()) desc,pos limit 101
$$;
revoke execute on function public.standings from public;
grant execute on function public.standings to anon,authenticated;
