create table public.profiles(
 id uuid primary key references auth.users on delete cascade,
 username text not null check(username ~ '^[a-zA-Z0-9_]{3,20}$'),
 country_code text not null check(country_code ~ '^[A-Z]{2}$'),
 xp integer not null default 0, streak integer not null default 0,
 longest integer not null default 0, last_day date, best integer not null default 0,
 created_at timestamptz default now()
);
create unique index username_unique on public.profiles(lower(username));
create function public.new_profile() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into public.profiles(id,username,country_code) values(new.id,new.raw_user_meta_data->>'username',new.raw_user_meta_data->>'country');
 return new;
end $$;
create trigger create_profile after insert on auth.users for each row execute function public.new_profile();

create table public.words(id text primary key,data jsonb not null);
create unique index unique_word on public.words((data->>'word'));
create table public.daily_challenges(day date primary key,deck jsonb not null);
create table public.game_sessions(
 id uuid primary key default gen_random_uuid(),
 player uuid not null references public.profiles on delete cascade,
 day date references public.daily_challenges,
 state jsonb not null, version integer generated always as ((state->>'version')::integer) stored,
 score integer generated always as ((state->>'score')::integer) stored,
 correct integer default 0, elapsed bigint default 0,
 finished timestamptz, started timestamptz default now(), unique(player,day)
);
create index game_best on public.game_sessions(player,score desc) where finished is not null;
create unique index active_classic on public.game_sessions(player) where day is null and finished is null;
create table public.xp_transactions(session_id uuid primary key references public.game_sessions on delete cascade, amount int not null);
alter table public.profiles enable row level security;
alter table public.words enable row level security;
alter table public.daily_challenges enable row level security;
alter table public.game_sessions enable row level security;
alter table public.xp_transactions enable row level security;
revoke all on public.profiles,public.words,public.daily_challenges,public.game_sessions,public.xp_transactions from anon,authenticated;
grant all on public.profiles,public.words,public.daily_challenges,public.game_sessions,public.xp_transactions to service_role;
grant select on public.profiles to authenticated;
create policy own_profile on public.profiles for select to authenticated using(auth.uid()=id);
create function public.finish_run() returns trigger language plpgsql set search_path='' as $$
declare
 p public.profiles;
 today date := (now() at time zone 'utc')::date;
 chain int;
 award int;
begin
 if old.finished is not null then raise exception 'Already completed'; end if;
 if (new.state->>'done')::boolean then
  select * into strict p from public.profiles where id=new.player for update;
  new.finished:=now();
  select count(*) filter(where a->>'result'='Correct'),sum((a->>'elapsed')::int),
    sum(case when a->>'result'='Correct' then case a#>>'{p,level}' when 'Easy' then 5 when 'Medium' then 10 else 20 end else 0 end)
    into new.correct,new.elapsed,award from jsonb_array_elements(new.state->'answers') a;
  if new.day is not null then award:=award+50;
  elsif (new.state->>'score')::int>p.best then
   award:=award+25;
   p.best:=(new.state->>'score')::int;
  end if;
  chain:=case when p.last_day=today then p.streak when p.last_day=today-1 then p.streak+1 else 1 end;
  insert into public.xp_transactions values(new.id,award);
  update public.profiles set best=p.best,xp=xp+award,streak=chain,longest=greatest(longest,chain),last_day=today where id=p.id;
 end if;
 return new;
end $$;
create trigger settle before update on public.game_sessions for each row execute function public.finish_run();
