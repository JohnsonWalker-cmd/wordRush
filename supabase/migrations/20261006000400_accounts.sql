alter table public.profiles add column country_changed_at timestamptz;
create or replace function public.new_profile() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.raw_app_meta_data->>'provider' in ('google','apple') then
  insert into public.profiles(id,username,country_code) values(new.id,'Player_'||left(replace(new.id::text,'-',''),12),'ZZ');
 else
  insert into public.profiles(id,username,country_code) values(new.id,new.raw_user_meta_data->>'username',new.raw_user_meta_data->>'country');
 end if;
 return new;
end $$;

create function public.edit_profile(handle text, country text) returns void language plpgsql security definer set search_path='' as $$
declare p public.profiles;
begin
 select * into strict p from public.profiles where id=auth.uid() for update;
 if country<>p.country_code and p.country_changed_at>now()-interval '30 days' then
  raise exception 'You can change country once every 30 days';
 end if;
 update public.profiles set username=handle,country_code=country,
 country_changed_at=case when country<>p.country_code then now() else country_changed_at end
 where id=p.id;
end $$;
revoke execute on function public.edit_profile from public;
grant execute on function public.edit_profile to authenticated;
