# FREQ. — Starter project

Local, Last.fm-inspired music tracking and discovery prototype. This is the existing Alpha UI, separated into source files and served over HTTP. No dependencies or accounts are required to run it.

## Start on Windows
1. Install Node.js LTS (22 or newer), VS Code and Git.
2. Extract this ZIP and open the `freq-starter` folder in VS Code.
3. Open Terminal > New Terminal. Select Command Prompt if PowerShell blocks npm scripts.
4. Run `npm run dev`.
5. Open http://localhost:3000 in your browser. Keep the terminal open. Refresh after saving edits. Press Ctrl+C to stop the server.

## Source files
- `public/index.html`: page structure and navigation.
- `public/styles.css`: design, colours, responsive layout and animations.
- `public/app.js`: demo catalogue, listening history, charts, recommendations, sharing and local persistence.
- `server.mjs`: local development server; not a production API.
- `package.json`: commands and project metadata.
- `AGENTS.md`: project requirements for AI coding tools.

Run `npm run check` to check JS syntax. No `npm install` needed. Use `git init` and `git add .` then `git commit -m "Initial FREQ prototype"` to start tracking your code (Git may ask you to configure your name and email first).

## Current scope
Demo listening history, manual track logging, local profile, saved tracks, sample recommendations, charts, local community posts, platform search links. Data is stored in the browser for this origin. Data previously saved in a standalone file may not carry over. There is no actual authentication, shared database, live account connection or automatic scrobbling.

## Next milestones
1. Establish a readable component/module structure, retaining the approved UI.
2. Add an independent music catalogue with permitted metadata.
3. Add cloud database, authentication, row-level access policies and real social features.
4. Build and evaluate recommendations; explore permitted scrobbling/account integrations separately.
5. Add automated tests, accessibility checks and production deployment.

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
