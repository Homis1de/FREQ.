# FREQ. — v0.9 / Refinement

An independent music tracking and discovery application inspired by Last.fm. This is a stabilization release; the major visual and social overhaul is reserved for v1.0.

## Upgrade (Windows)

1. Stop FREQ (Ctrl+C). Extract the release ZIP. Copy the **contents** of `FREQ-v0.9` into `C:\VSCode\FREQ-Main` and replace the existing source files. Preserve `.git`, `.env`, `.freq-data`, and any private exports. Keep a backup before updating.
2. No new dependencies or database migrations are required. Use Node.js 22.13 or newer.
3. In the permanent repository folder, run `npm.cmd run check`, `npm.cmd test`, and `npm.cmd run dev`.
4. Open http://localhost:3000 (same browser and origin as before). Refresh with Ctrl+F5. Sign in again after a server restart if using cloud mode. Confirm the footer says `ALPHA / 0.9 · REFINEMENT`.
5. Check your profiles, library, cloud snapshot and artwork settings. Review staged files before committing: `git status`, `git add .`, `git --no-pager diff --cached --stat`, `git --no-pager diff --cached --name-only`. Never commit private data. Suggested commit: `fix: stabilize FREQ v0.9 and refine interface performance`. Then `git push`.

## What changed

See [CHANGELOG.md](CHANGELOG.md) for the v0.9 fixes, limitations, and v1.0 boundary. Library repair retains a recovery copy in browser storage when possible (`freq-recovery-v09`, account-scoped). Use Settings → Your data → Download recovery copy when available; it is private JSON, not the standard history-import format. Export your history before making changes or restoring a cloud snapshot. Cloud snapshots remain explicit replacement operations, not automatic syncing; private reviews remain browser-local. Supabase credentials are unchanged; no new SQL is required.

## Cloud setup (only if not already configured)

Use your existing Supabase project. Copy `.env.example` to `.env` only if no `.env` exists and set `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` to the project URL and publishable/anon key. Do not use a secret/service-role key. For a new Supabase project, run `supabase/001_cloud.sql` once in SQL Editor. See the historical 0.6 cloud instructions below for details. The loopback development server is not production-ready. Cloud sessions are intentionally memory-only and expire or reset on restart.

## Historical release notes

## 0.7 — Personal Signal (historical)

## Upgrade from 0.6
1. Stop your existing server. Copy the **contents** of the FREQ-v0.7 folder into your current repository (not the folder itself). Replace files when asked. Preserve `.git`, `.env` and `.freq-data`.
2. No new packages or SQL migrations are needed if 001_cloud.sql was already run. Profile data uses the existing private `freq_preferences.settings` JSON column.
3. Run `npm.cmd run check`, `npm.cmd test`, then `npm.cmd run dev`. Sign in again if the development server restarted.
4. Open http://localhost:3000/profile and choose Edit profile. In the top right account menu, use Settings to manage listening sources and cloud snapshots.
5. Profile pictures are cropped and compressed to 256×256 JPEG in the browser, validated as bounded JPEG data URLs, and saved in private preferences. They are not publicly accessible.
6. The Community composer supports local matches, MusicBrainz search and attaching tracks from Track info. Posts and comments remain local, not a shared cloud feed.
7. The charts include weekday activity, discovery mix, real-only filter and inspectable play counts/date ranges. Demo history is excluded from personal profile stats.
8. Run `git status`, `git add .`, `git diff --cached --stat`, `git commit -m "feat: add profile customization, dedicated auth pages and richer charts"`, and `git push`. Verify `.env`, `.freq-data`, and private exports are not staged.

Routes: `/profile`, `/profile/edit`, `/settings`, `/signin`, `/signup` plus all existing music pages. Shared app shell; each route is directly accessible and refreshable. This remains a development server, not a production deployment. Cloud snapshots are explicit, not automatic synchronization.

## Previous setup and release notes

## 0.6 — Cloud & Listening Lab (historical)

## Install
Stop the server and copy the update into your existing Git working directory, preserving `.git` and `.freq-data`. Node.js >=22.13. No new npm packages. Run `npm.cmd run check`, `npm.cmd test`, `npm.cmd run dev`.

## Connect Supabase (optional)
1. Create a free project in https://supabase.com/dashboard. Keep database password and secret keys private. Use the project URL and publishable key (or legacy anon key) from Connect.
2. In SQL Editor, paste the full contents of `supabase/001_cloud.sql` and Run. It creates two private tables with RLS owner-only policies and explicit grants. This is not a public social schema yet.
3. Enable email/password sign-in and keep Confirm email enabled in Authentication. Set Site URL to `http://localhost:3000` in URL Configuration. For development, use an email belonging to your Supabase organization team; default SMTP limits recipients and throughput. Set up custom SMTP before a public launch.
4. In VS Code PowerShell, `Copy-Item .env.example .env` (only if `.env` doesn't already exist). Edit `.env` to fill the two actual values. Never use a secret/service_role key. The server loads `.env` automatically; `.gitignore` excludes it.
5. Restart the server. Terminal should say `FREQ account mode: Supabase cloud`. Open http://localhost:3000/settings. Register with email/password, confirm email if required, then sign in. Check Authentication > Users and Table Editor after saving preferences. Without a configured .env, the app uses the original local SQLite accounts. Cloud sessions use HttpOnly cookies and in-memory server tokens: server restart requires signing in again. The development server remains loopback-only, not suitable for public hosting.
6. Settings > Cloud library saves/restores private snapshots of the current signed-in account's local library (history, saved tracks, local posts and source username). Each save replaces the prior cloud snapshot; restore replaces local state after confirmation. There is no automatic cross-device merge, background cloud sync, or shared feed. Export local history before switching account types; old SQLite users, passwords, saved tracks and posts are not migrated automatically. Guest/local data remains on your original browser and can be accessed by using local mode again. To move history, export then import the non-demo listens in the cloud account. Do not commit private exports or `.freq-data`.

## Listening Lab
Overview now includes new artists first seen in your recorded history in the past 30 days, current streak (allows yesterday if today has no listens), peak hour from the past 30 days, a clickable top-nine album wall, and listens from this date in past years. Demo listens are excluded. New-artist statistics only reflect recorded history, not your entire lifetime. Existing music catalogue, artwork, ListenBrainz integration, routes, visual styles and local community interactions are retained.

## Verify and commit
Nine automated tests passed, including cloud-account flows with mocked Supabase responses. UI smoke test passed in Chromium with mocked API/browser storage. Live Supabase connection, SQL execution and real RLS enforcement have not been verified against a real project. Review and test them before public use. `git status`, `git add .`, `git diff --cached --stat`, `git commit -m "feat: add Supabase cloud accounts and listening lab"`, `git push`.

## Previous release notes (historical)
## 0.5 — Interface & Accounts (historical)

A Last.fm-inspired independent music discovery and listening analytics app, built with HTML, CSS, JavaScript, Node.js and SQLite. This release retains the previous features and adds real local user accounts and an editorial UI refresh.

## Run on Windows
1. Use Node.js 22.13 or newer (prefer a supported LTS). In VS Code, open your existing FREQ project folder.
2. Stop the previous server with Ctrl+C. Extract the update into the same folder, replacing files but preserving `.git` and `.freq-data` if present.
3. Run `node -v`, `npm.cmd run check`, `npm.cmd test`, `npm.cmd run dev`.
4. Open http://localhost:3000 and press Ctrl+F5. No npm install is needed. Node may display an SQLite experimental warning; it does not prevent the app running.

## New in 0.5
- Separate URLs: `/overview`, `/discover`, `/community`, `/charts`, `/library`, `/settings`. A shared frontend shell serves these routes; the browser back and forward buttons work.
- Compact animated navigation, Ctrl+K quick music search, rebuilt discovery filters, reset, and paginated catalogue rows.
- Community banner reacts to pointer movement; filter posts, save tracks, like and comment locally. Demo posts remain marked.
- Bar and line charts, hourly listening rhythm, genre distribution and period filters; list/grid library, title/artist sorting and archive summary.
- Local accounts with username/password, salted scrypt hashes, HttpOnly SameSite cookies, and persistent SQLite profile preferences. The account database is created automatically in `.freq-data/`. Theme, motion, biography, display name, preferred streaming links, and artwork toggle are configurable.
- Existing guest history remains in the same localStorage key. Newly registered accounts have separate local browser history, saves, and posts; export non-demo guest history before signing in, then import from Settings if desired. Saved tracks/posts are not migrated automatically. Account preferences are stored on the server, but music history/social features are still browser-local (not secure shared cloud storage).
- Artwork: verified MusicBrainz IDs for 13 starter albums bypass metadata lookup, visible rows use 250px thumbnails, hero gets 500px with higher fetch priority, browser caches lookup results, avoids repeating failed image requests for the session, and starts loading near-viewport artwork. Unmapped albums still need a paced metadata query. No bundled copyrighted covers; source is Cover Art Archive. No claim of measured load-time improvement on live services.
- MusicBrainz live search and optional ListenBrainz public-history import/now-playing are unchanged. Streaming links do not connect the services. No cloud accounts or multi-user community yet. Do not expose this local development server publicly; a production auth/security review is needed.

## Git update
`git status`, `git add .`, `git diff --cached --stat`, `git commit -m "feat: add routed interface, local accounts and richer music analytics"`, `git push`. Do not commit `.freq-data/`, credentials, or personal listening-history exports. Keep using the original repository.

## Verification
`npm.cmd run check` and `npm.cmd test` (seven tests). Server routes verified over HTTP. UI interactions and mobile width tested in Chromium with mocked music requests/browser storage and simulated navigation because direct browser networking was blocked. Live artwork downloads not benchmarked.

## Previous release notes (historical; superseded by the scope above)
## Alpha 0.2 update
- 30-track local catalogue, mood and genre filters, personal ranking from real logged plays and saved tracks, unheard-track discovery. No live catalogue or audio playback.
- Native track details dialog with local related tracks, manual logging, saving, and streaming search links.
- Searchable listening history, demo-play filter, and import of exported FREQ history JSON. Import accepts up to 5 MB / 20,000 entries, skips demo rows and deduplicates track/artist/timestamp. Only non-demo listening history is used to rank recommendations.
- Existing browser storage key and prior track indices are preserved. Use the same localhost address, port, browser and browser profile to keep existing local data. Back up your old project before copying the update.
- No new dependencies. All features run locally; social accounts and automatic tracking remain planned.

## Alpha 0.3 — Live catalogue, sync and interaction
- Discover > Search the music database: submit a search to MusicBrainz via the local server. Explore or save real metadata. No keys needed; no actual streaming or album artwork yet. Results are cached and requests paced; use of MusicBrainz is subject to its API terms. Unknown genres are not invented.
- Profile > Automatic listening sync: create a ListenBrainz profile, review its public CC0 listening history policy and set up a permitted listening source at https://listenbrainz.org/add-data/. Enter your own username in FREQ. Sync reads public history only, up to 500 recent records per run; no account authentication is implied. Deduplicates by normalized track, artist and exact timestamp; older history can be imported separately. Every 2 minutes while FREQ is open and visible, plus when returning to the tab. Source may continue to collect listens while FREQ is closed, but FREQ does not run in the background. Long gaps over 500 records may need an external history export. Disconnect stops future reads but retains local data. Remove demo plays in Profile for real-only statistics.
- Only use data you have rights to use; do not use an intermediary to circumvent Spotify or other service restrictions. Spotify/Apple/YouTube buttons remain external search links. No live recommendations from those providers.
- Subtle cursor-responsive record art, page reveals, row hover and heatmap interactions. Motion respects OS reduced-motion settings. No new dependencies.
- Run `npm.cmd run check` and `npm.cmd test` on Windows, then `npm.cmd run dev`. Internet access is required for live APIs. Keep using localhost:3000 and your existing browser profile.
- Copy this update into your existing Git working directory, preserving its `.git` directory. `git status`, `git add .`, `git diff --cached --stat`, `git commit -m "feat: add live music search, listening sync and responsive motion"`, `git push`. Never stage private credentials or history exports. If this is your first commit, initialize the previous version first and connect an empty GitHub repository (see GitHub docs).

## 0.3.1 — Motion edition

Cumulative release. Adds visible heading wipes, finite staggered page reveals, stronger pointer-responsive vinyl artwork, track transitions, magnetic buttons, animated charts and interactive statistics. Respects the operating system's reduced-motion setting. The footer identifies the build. No additional packages or changes to stored listening data.

## 0.4 — Live library
- Redesigned fingerprint: bounded SVG radial genre distribution, real play counts, legend, gentle whole-graphic hover. No individual ring transforms.
- Cover art on visible track rows, recent listens, catalogue search, community posts, details and featured track. Uses MusicBrainz release/release-group identifiers and Cover Art Archive; missing or unmatched art keeps the fallback. Album matches are cached in the browser and looked up serially, with lazy requests. An internet connection is required; image rights remain with their owners. No cover files are bundled.
- Library > All tracks: searchable local catalogue (starter, saved, searched and synced recordings), paginated. Discover > Search the music database retrieves real recordings. Profile > Automatic listening sync imports recent history and queries ListenBrainz now-playing status if a compatible source provides it. Now-playing is not a completed listen. No new direct streaming account integrations or full streaming catalogue download.
- Same storage key and indices; preserve `.git` and use the existing localhost origin. Local-only profile and community; no public deployment or shared accounts yet.
- Windows: `npm.cmd run check`, `npm.cmd test`, `npm.cmd run dev`. Review changes before committing: `git status`, `git add .`, `git diff --cached --stat`, `git commit -m "feat: add album artwork, live library and listening fingerprint"`, `git push`.

## 0.8 — Music Index

This release extends 0.7 without changing the account schema or the existing `.env` configuration. Copy the contents of `FREQ-v0.8` into the existing repository; preserve `.env`, `.git`, and `.freq-data/`. No new SQL migration is needed.

- Open Discover > Track info, a track row's arrow, a recent listen, a community discovery, or a ranked artist/album/track to reach a dedicated music page. Artist and album links work within those pages. Refreshing a `/music?kind=...` route works with the development server.
- Music index pages show real (non-demo) personal plays, saved tracks, and locally known music. The optional **Find recordings** action searches MusicBrainz, using the existing serialized provider request queue and cache. Results are bounded matches, not a full ordered album tracklist, popularity ranking or exhaustive artist discography. Provider failures do not remove local results. Name matching can be ambiguous for artists with identical names and different editions.
- Track pages support saved tracks, logging, listening links, private ratings and notes, and sharing to the local community. My profile > Private reviews lists your most recent 30 reviews. Reviews use browser/account-scoped storage; they are not included in cloud library backups and are not public or automatically synced between devices.
- Edit or delete your own local community posts. Existing likes and comments are retained when editing.
- Existing cloud authentication and settings, listening history, charts, and artwork support remain. No direct streaming account integrations, public user profiles, or shared cloud community are introduced by this version.

Run `npm.cmd run check`, `npm.cmd test`, and `npm.cmd run dev` (Windows). Confirm the footer says 0.8. Then inspect `git status` and `git diff --cached --stat` after staging; do not stage private data. Suggested commit: `feat: add music index pages, private reviews and community editing`.
