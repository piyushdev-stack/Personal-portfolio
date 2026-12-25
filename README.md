# Piyush's portfolio

This portfolio uses Next.js with the App Router. Install dependencies with
`npm install`, start the local site with `npm run dev`, and check the production
build with `npm run build`. Run the production server with `npm run start`.

Routes and the root layout are in `src/app`; page components are in `src/views`
and shared layout components are in `src/components`. Styles are grouped in
`src/styles`, with shared theme and design variables in `src/styles/variables.css`.

The dashboard loads public profile counts and recent events from the GitHub API.
Update the username in `src/profile.ts` to change the profile. GitHub's
unauthenticated API can be rate-limited; the dashboard shows an error and retry
option when data cannot be loaded.

The home page's rotating word and the header logo's wave animate even when
reduced motion is enabled.

The fixed Spotify player uses the track URL and embed in
`src/components/SiteChrome.tsx`. Spotify controls playback, including whether
listeners hear a preview or a full track;
availability can depend on their account and region. The adjacent link opens the
track on Spotify.

The guestbook is not connected to storage and does not accept messages yet.
`netlify.toml` configures the Next.js build, enables the Netlify adapter, and
sets the Node.js version for Netlify.

## Writing and studio setup

The public `/blog` page contains blogs and social posts. Approved writers sign
in at `/studio`, where they can save drafts and publish directly. Writers can
edit or delete their own posts; owners can manage all posts and approve or revoke
contributors. Revoking a contributor does not remove their published posts.

1. Create a Supabase project. In its SQL editor, run
   `supabase/migrations/20261225000000_writing.sql` once. Then run the statement
   below with your own sign-in email, keeping the single quotes:

   ```sql
   insert into public.writing_members (email, role)
   values (lower('YOUR-EMAIL@example.com'), 'owner');
   ```

2. Copy `.env.example` to `.env.local` and fill in the project URL and
   publishable key from Supabase's Connect dialog. The legacy `anon` key also
   works. Never use a secret or service-role key in these variables.
3. In Supabase **Authentication → Email Templates**, update both **Magic link
   or OTP** and **Confirm sign up** to show `{{ .Token }}` (the six-digit code)
   and remove confirmation links such as `{{ .ConfirmationURL }}`. Restart the
   Next.js development server after editing `.env.local`.
4. Sign in at `/studio` with the owner email and enter the newest six-digit
   email code in the studio page. Approve contributors by their email address
   in the studio and share its URL; the approval form does not send an
   invitation email.
5. Before deploying, add these variables in your Netlify site's
   **Site configuration → Environment variables**, with the production deploy
   scope:

   - `NEXT_PUBLIC_SUPABASE_URL`: the Supabase project URL.
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: the Supabase publishable key (the
     legacy `anon` key also works; never use a secret or service-role key).

   If Netlify's secret scanner flags these public values in generated files,
   set `SECRETS_SCAN_OMIT_KEYS` to
   `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,NEXT_PUBLIC_SUPABASE_URL`. Do not
   disable secret scanning.

   Set Supabase's **Authentication → URL Configuration → Site URL** to your
   production origin, such as `https://example.com`. This code-entry flow does
   not need an auth callback redirect URL. Redeploy after changing Netlify
   variables.

Supabase's default email service is for testing: it only sends to project team
members and has a low rate limit. Configure custom SMTP in Supabase before
inviting contributors outside the team. Images are limited to JPEG, PNG, GIF,
or WebP files up to 4 MB and are stored in a private bucket. Access follows the
post's visibility; drafts are not publicly readable.
