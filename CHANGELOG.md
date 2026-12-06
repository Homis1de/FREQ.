# Changelog

## 0.9.0 — Refinement

- Shared library validation: recover valid entries and remap indices when damaged custom records are removed; reject invalid cloud snapshots before overwriting local state; store recovery copy where possible.
- Calendar-day chart buckets, correct zero bars and real-only range; avoid stale Discover hero after filtering; local search debounce and stale live-search response protection.
- Bounded, deduplicated provider queue with interactive-search priority and rate-limit backoff; bounded cover caches, stale image checks, observer cleanup and visible artwork loading.
- Better ListenBrainz overlap detection, sync reconnect handling, and account request timeouts; clearer Supabase configuration errors, strict JSON content types, loopback Host validation, CSP and no-cache/ETag static assets.
- Visual refinement: small artwork reveals, restrained navigation and row interactions, improved dark-mode contrast, mobile two-row navigation, focus indicators, skip link, motion preferences, feed empty states and expanded comments.
- Version labels aligned; CI for syntax and tests on Node 22/24; additional regression tests.

No public profiles, direct Spotify/YouTube history access, real shared feed, automatic cloud merge, or major visual redesign. Artwork relies on external providers; no guaranteed latency. Cloud tokens are in memory and must be refreshed by signing in after server restart. Local server is not intended for production. Existing database schema unchanged; private reviews not included in cloud backups.

## 0.8.0 — Music Index
Dedicated track/artist/album pages, private track reviews and local post editing.

## 0.7.0 — Personal Signal
Separate auth/profile routes, custom avatars, improved community composer and charts.
