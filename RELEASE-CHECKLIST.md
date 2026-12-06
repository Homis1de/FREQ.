# FREQ 0.9 release verification

## Completed in the build environment
- Syntax validation for frontend, shared state helper and backend modules.
- 21 automated tests (local SQLite account flow, mocked cloud account flow, music APIs, bounded queue/caching, snapshot validation and repair, calendar buckets, actual HTTP loopback server and security headers).
- Chromium simulated DOM regression: track details and ratings, related artist/album navigation, saving and logging, community edit/delete, chart links, filters including no results, and mobile horizontal-overflow checks for ten main routes. Images and provider responses were simulated or unavailable; browser access to the real loopback address was blocked by environment policy.

## Run on the owner's PC before committing
1. Keep a backup of `.env`, `.freq-data`, and listening history (never upload private files). Stop the old server, copy the release into the permanent Git working folder, then run check/test/dev.
2. Sign in with the existing Supabase account; change a harmless preference, reload and verify persistence. Confirm sign-out and sign-in. Use a second test account to verify isolation, and verify Supabase RLS using separate users before any production launch.
3. Save a private cloud library snapshot only if you intend to replace the old backup. Restore only after exporting the current history. Check that saved tracks, personal counts and profile settings survive.
4. Search real tracks, scroll artwork into view, change filters rapidly and confirm only the latest results appear. Check that missing covers retain the fallback. Connect/sync ListenBrainz only if desired; check no duplicate records and that now-playing does not count as a finished listen. Sync remains bounded to five pages per run, not a guaranteed complete lifetime import.
5. Switch to dark mode and reduced motion; inspect the navigation, charts, community and library at desktop and mobile widths. Check keyboard navigation and refresh/back/forward on the real server. Benchmark actual image load times and animation smoothness on your hardware; those metrics were not measured here.
6. Verify README, footer and package version 0.9.0. Stage only project files and review changes. Push; check Actions for CI results.

## Known scope limits
Cloud sessions are in memory and require sign-in after server restart; community and private reviews remain local. Snapshot saves are explicit, not automatic merging. MusicBrainz names are not globally unique and index results are bounded. Artwork availability and timing depend on external providers. This is a loopback development app; a complete security audit, live RLS testing and production deployment hardening remain necessary. v1.0 is the planned major overhaul.
