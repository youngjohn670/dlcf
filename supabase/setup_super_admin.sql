-- First create the user: Supabase > Authentication > Users > Add user (tick Auto Confirm)
insert into public.user_roles(user_id,role) select id,'super_admin' from auth.users where lower(email)='jnwanya10@gmail.com' on conflict do nothing;
insert into public.admin_usernames(username,user_id) select 'jtech',id from auth.users where lower(email)='jnwanya10@gmail.com'
  on conflict (user_id) do update set username='jtech';
select * from public.admin_usernames where username='jtech'; -- must show one row
