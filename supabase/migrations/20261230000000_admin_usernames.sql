create table public.admin_usernames(username text primary key check(username=lower(username)), user_id uuid not null unique references auth.users(id) on delete cascade);
alter table public.admin_usernames enable row level security;
create function public.email_for_username(_username text) returns text language sql stable security definer set search_path=public as $$ select u.email::text from public.admin_usernames a join auth.users u on u.id=a.user_id where a.username=lower(trim(_username)) $$;
