# FREQ project instructions

FREQ is a Last.fm-inspired independent music discovery, listening-history and social platform, not a streaming player. The owner is learning web development; explain each change briefly, use small testable steps, and do not change unrelated files or redesign an approved screen without approval.

Design: preserve the current Discover layout and 46px compact navigation. Use the Marathon-inspired palette (off-white #E8E8DF, black #171914, acid lime #D6FF00, electric blue #2424FF sparingly), strong high-contrast typography, sharp edges, editorial composition and light micro-interactions. Avoid generic rounded dashboard cards, gradients, excessive labels, and continuous heavy animation. Respect reduced-motion preferences, keyboard access and mobile layouts. Avoid adding dependencies unless justified.

Current implementation is local-only with demo data. Do not pretend streaming connections, live scrobbling or real community features exist. Never hardcode secrets in the browser. Only implement platform integrations after checking their official API and data-use terms. Preserve existing features when refactoring. Test changes with `npm run check` and in a browser; report any limitations honestly.

After every meaningful development update, remind the owner to review, commit and push changes to the same GitHub repository. Never commit API credentials, personal listening history or exports. Include the exact suggested commit message and quick test commands. Alpha 0.3 uses public MusicBrainz search and optional read-only ListenBrainz sync; no direct streaming account connection. Keep local storage compatible.
