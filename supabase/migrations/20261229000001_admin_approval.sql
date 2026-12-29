-- Accounts and their roles, visible to super admins only. No role means waiting for approval.
CREATE FUNCTION public.list_admin_accounts()
RETURNS TABLE (user_id uuid, email text, full_name text, role public.app_role)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT u.id, u.email::text, u.raw_user_meta_data ->> 'full_name', r.role
  FROM auth.users u LEFT JOIN public.user_roles r ON r.user_id = u.id
  WHERE public.has_role(auth.uid(), 'super_admin')
  ORDER BY (r.role IS NOT NULL), u.created_at DESC
$$;
