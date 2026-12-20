# Piyush's portfolio

Install dependencies with `npm install`, start the local site with `npm run dev`,
and check the production build with `npm run build`.

The dashboard loads public profile counts and recent events from the GitHub API.
Update the username in `src/profile.ts` to change the profile. GitHub's
unauthenticated API can be rate-limited; the dashboard shows an error and retry
option when data cannot be loaded.

The home page's rotating word and the header logo's wave animate even when
reduced motion is enabled.

The fixed Spotify player uses the track URL and embed in `src/App.tsx`. Spotify
controls playback, including whether listeners hear a preview or a full track;
availability can depend on their account and region. The adjacent link opens the
track on Spotify.

The blog and endorsements do not yet have content. The guestbook is not
connected to storage and does not accept messages yet. A Netlify redirect is
included so direct visits and refreshes work on portfolio routes.
