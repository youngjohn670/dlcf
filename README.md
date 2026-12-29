# DLCF FUW Website

React + TypeScript + Vite website for DLCF FUW.

## Requirements

- Node.js 20 or newer
- npm
- A Supabase project (required for admin authentication and database-backed content)

## Run locally

```bash
npm install
cp .env.example .env
# Set the Supabase values in .env
npm run dev
```

Open the local URL printed by Vite (normally http://localhost:8080).

## Deploy to Vercel

1. Push this project folder to a GitHub repository. Do not commit `.env`.
2. In Vercel, select **Add New → Project**, import the GitHub repository, and select the `dlcf-website` project root (the folder containing this `package.json`).
3. Use these project settings:
   - Framework Preset: **Vite**
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install` (default is fine)
4. In **Settings → Environment Variables**, add the following for Production (and Preview/Development if needed):
   - `VITE_SUPABASE_URL` — your Supabase project URL
   - `VITE_SUPABASE_PUBLISHABLE_KEY` — your Supabase publishable/anon key
5. Redeploy after adding or changing environment variables. Vite embeds `VITE_*` values into the client bundle at build time.
6. Test the homepage, internal routes, admin login, and any database-backed pages on the deployed URL.

`vercel.json` includes an SPA rewrite so React Router routes such as `/about`, `/events`, and `/admin/login` resolve to the app instead of returning a Vercel 404.

## Supabase setup

The website requires a Supabase project for admin authentication and database-backed features:

1. Create a Supabase project.
2. Apply the SQL migrations in `supabase/migrations/` in chronological filename order using the Supabase SQL Editor or Supabase CLI.
3. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in Vercel Environment Variables.
4. Create the intended admin user in Supabase Authentication.
5. Grant the required role using the SQL instructions in the applicable migration/project setup. Replace the placeholder user ID with the real Auth user UUID; never expose a service-role key in frontend environment variables.

Only the Supabase publishable/anon key belongs in `VITE_SUPABASE_PUBLISHABLE_KEY`. Never put a Supabase service-role key or database password in a `VITE_*` variable.

## Build and checks

```bash
npm run build
npm run lint
npm test
```

The Vercel deployment is a static Vite frontend. Supabase remains the backend and must be configured separately.
