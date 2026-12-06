# FREQ project instructions

FREQ is a Last.fm-inspired independent music discovery, listening-history and social platform, not a streaming player. The owner is learning web development; explain each change briefly, use small testable steps, and do not change unrelated files or redesign an approved screen without approval.

Design: preserve the current Discover layout and compact navigation (55px desktop, 49px mobile). Use the Marathon-inspired palette (off-white #E8E8DF, black #171914, acid lime #D6FF00, electric blue #2424FF sparingly), strong high-contrast typography, sharp edges, editorial composition and light micro-interactions. Avoid generic rounded dashboard cards, gradients, excessive labels, and continuous heavy animation. Respect reduced-motion preferences, keyboard access and mobile layouts. Avoid adding dependencies unless justified.

Current implementation is local-only with real SQLite authentication and account preferences plus browser-scoped listening data. Demo data remains in guest mode. Do not pretend streaming connections, live scrobbling or real community features exist. Never hardcode secrets in the browser. Only implement platform integrations after checking their official API and data-use terms. Preserve existing features when refactoring. Test changes with `npm run check` and in a browser; report any limitations honestly.

After every meaningful development update, remind the owner to review, commit and push changes to the same GitHub repository. Never commit API credentials, personal listening history or exports. Include the exact suggested commit message and quick test commands. Alpha 0.3 uses public MusicBrainz search and optional read-only ListenBrainz sync; no direct streaming account connection. Keep local storage compatible.

Alpha 0.4: preserve the bounded radial fingerprint graphic and lazy artwork integration. Cover art comes from Cover Art Archive using matched MusicBrainz IDs; never invent artwork or genre metadata. Live now-playing and recent listens depend on supported ListenBrainz sources. Library > All tracks is local, not a full streaming catalogue. Keep the existing Git history.

Alpha 0.5: routed views via History API, local SQLite accounts, light/dark and motion settings, updated discover filters, comments, line/hour charts and library grid. Keep `.freq-data/` ignored. Do not deploy the local account server as a production service.

## 0.6 cloud rules
Keep .env and private data out of Git. Cloud adapter uses only the publishable/anon key plus authenticated user JWTs and owner-only RLS policies. Do not expose the loopback dev server publicly. Preserve local account fallback. Cloud library snapshots are explicit save/restore, never silently overwrite another device's state. No public profiles or shared feed until separate opt-in privacy and access controls are implemented.


## v0.7
Keep profile, edit profile, sign-in, sign-up and settings on separate routes. Preserve the 42px desktop avatar and wider search trigger. Profile data lives in existing private account preferences; do not make it public by accident. Keep .env and .freq-data out of release ZIPs. Package releases with a single named top-level directory. Continue providing Git push instructions.

## 0.8
Preserve dedicated `/music?kind=track|artist|album` routes and stable name-based links; keep the existing Discover hero. MusicBrainz index searches are bounded matches, not definitive artist identities or full discographies. Private reviews are browser/account-scoped and not included in cloud snapshots. Do not imply that community posts or profiles are public. Package updates with a single named top-level folder and preserve the user's cloud configuration and Git history.

## 0.9 — Refinement
Stability fixes only; preserve layout and cloud schema. Keep the shared `public/state.mjs` track-slot contract (six original starter tracks) and calendar-day helpers. Do not expose localhost publicly; retain Host validation and CSP. Prioritize existing user data and reject invalid snapshots before restore. Keep version strings in README, CHANGELOG, package and footer aligned. Reserve major redesign, expanded social infrastructure and new Labs features for 1.0.
