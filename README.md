# DLCF FUW Website

Responsive website for Deeper Life Campus Fellowship, Federal University Wukari.

## Website sections
- Home, About, Sermons & Media, Books, Student Library, Live Stream, Events, and Contact.
- Admin sign-in and dashboard for sermons, books, library resources, events, leaders, live streams, and notifications.

## Sermon publishing
- **Video sermons:** paste a YouTube video, Shorts, or live URL in the admin dashboard. The website derives the YouTube thumbnail and embeds the video when a visitor presses Play. The title, speaker, date, description, tags, and featured status are managed on the website.
- **Audio sermons:** upload an audio file in the admin dashboard. The file is stored in the Supabase `media` storage bucket and visitors get an HTML audio player with playback controls.

## Requirements
- Node.js 18 or later
- npm

## Local setup
1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
3. Run the site: `npm run dev`
4. Create a production build: `npm run build`

## Supabase setup
1. Create or use the Supabase project configured for this site.
2. Apply the SQL migration in `supabase/migrations/`.
3. The migration creates the `media` public storage bucket and admin-only upload/update/delete policies.
4. Create the first admin user through Supabase Authentication, then grant that user's role using the SQL editor. Replace the UUID with the authenticated user's ID:

```sql
insert into public.user_roles (user_id, role)
values ('YOUR_AUTH_USER_UUID', 'super_admin');
```

Never put a Supabase service-role key in frontend environment variables. Only the publishable/anon key belongs in `VITE_SUPABASE_PUBLISHABLE_KEY`.

## Deploy to Vercel
- Import the GitHub repository into Vercel.
- Framework preset: Vite.
- Build command: `npm run build`.
- Output directory: `dist`.
- Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in Vercel Project Settings → Environment Variables.
- The included `vercel.json` routes browser-side page URLs back to the React app.

## Notes
- Real DLCF FUW YouTube channel/broadcast URLs still need to be supplied in the Live Streams admin section.
- Public content is managed from the admin dashboard; no fabricated sermon or event records are preloaded.
