create table public.approvers(user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.approvers enable row level security;
create policy "own or super reads" on public.approvers for select using (user_id=auth.uid() or public.has_role(auth.uid(),'super_admin'));
create policy "super writes" on public.approvers for all using (public.has_role(auth.uid(),'super_admin')) with check (public.has_role(auth.uid(),'super_admin'));
create policy "read own username" on public.admin_usernames for select using (user_id=auth.uid());

-- Unique, case-insensitive username saved at sign up
create function public.save_username() returns trigger language plpgsql security definer set search_path=public as $$
declare n text := lower(trim(new.raw_user_meta_data->>'username'));
begin
  if n is not null then
    if n !~ '^[a-z0-9_]{3,20}$' then raise exception 'invalid username'; end if;
    insert into public.admin_usernames(username,user_id) values(n,new.id);
  end if;
  return new;
end $$;
create trigger save_username after insert on auth.users for each row execute function public.save_username();

create function public.can_approve() returns boolean language sql stable security definer set search_path=public as $$
  select public.has_role(auth.uid(),'super_admin') or (public.is_admin(auth.uid()) and exists(select 1 from public.approvers where user_id=auth.uid())) $$;

drop function public.list_admin_accounts();
create function public.list_admin_accounts() returns table(user_id uuid,email text,username text,roles text[],approver boolean)
language sql stable security definer set search_path=public as $$
  select u.id,u.email::text,n.username,array(select r.role::text from public.user_roles r where r.user_id=u.id),
    exists(select 1 from public.approvers a where a.user_id=u.id)
  from auth.users u left join public.admin_usernames n on n.user_id=u.id
  where public.can_approve() and (public.has_role(auth.uid(),'super_admin') or not public.is_admin(u.id))
  order by u.created_at desc $$;

create function public.review_admin(_user uuid,_approve boolean) returns void language plpgsql security definer set search_path=public as $$
begin
  if not coalesce(public.can_approve(),false) or public.is_admin(_user) then raise exception 'not allowed'; end if;
  if _approve then insert into public.user_roles(user_id,role) values(_user,'media_admin');
  else delete from auth.users where id=_user; end if;
end $$;

-- Each role can only change its own pages (the super admin can change everything)
do $$ declare x record; begin
  for x in select * from (values
    ('sermons','Admins manage sermons','media_admin'),('live_streams','Admins manage live streams','media_admin'),
    ('books','Admins manage books','library_admin'),('library_resources','Admins manage library resources','library_admin'),
    ('events','Admins manage events','events_admin'),('leaders','Admins manage leaders','super_admin'),
    ('notifications','Admins manage notifications','super_admin'),('site_content','Admins manage content','super_admin')) v(t,p,r)
  loop
    execute format('drop policy if exists %I on public.%I',x.p,x.t);
    execute format('create policy %I on public.%I for all using (public.has_role(auth.uid(),%L) or public.has_role(auth.uid(),''super_admin'')) with check (public.has_role(auth.uid(),%L) or public.has_role(auth.uid(),''super_admin''))',x.p,x.t,x.r,x.r);
  end loop;
end $$;
