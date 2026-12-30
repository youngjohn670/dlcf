# DLCF FUW website

## Run it
1. Install Node.js 20 or newer
2. `npm install`
3. `npm run dev`, then open http://localhost:8080

## Backend
The site needs your own Supabase project before content and admin login work:

1. Create a project at supabase.com
2. Run the SQL in `supabase/migrations/` in the SQL Editor
3. Put your project URL and publishable key in `.env`
4. Add a user under Authentication, then run:
   `insert into public.user_roles (user_id, role) values ('<user-id>', 'super_admin');`

Admin page: `/admin/login`

## Publish
`npm run build`, then host the `dist` folder (Netlify or Vercel).
