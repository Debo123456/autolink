# AGENTS.md

## Cursor Cloud specific instructions

### Overview

Island AutoLink ("Autoparts") is a Next.js 15 auto parts marketplace using Supabase (cloud-hosted) for auth, database, and storage. Single `package.json`; not a monorepo.

### Running the app

- `npm run dev` — starts the dev server on port 3000 (Turbopack).
- `npm run lint` — runs ESLint. Pre-existing warnings/errors exist in admin and social-media code; these are not regressions.
- `npm run build` — production build. Fails due to pre-existing issues: a duplicate parameter in `src/lib/actions/social-media.ts` and a missing export in `src/app/admin/layout.tsx`. Dev mode is unaffected.

### Environment

- `.env.local` contains Supabase credentials (URL, anon key, service role key) pointing to a cloud instance.
- The Supabase cloud instance (`qsjgqnfdwaxyekszqxpq.supabase.co`) is **not reachable** from the Cloud Agent VM due to network restrictions. The UI renders correctly but data-dependent features (listings, auth, storage) will fail with `fetch failed`.
- No local database or Docker services are required.

### No automated test suite

This codebase has no test framework or test files configured. There is no `npm test` script.

### Key caveats

- Node.js 18+ is required. The VM has Node.js 22 via nvm, which works fine.
- The package manager is **npm** (lockfile is `package-lock.json`).
- Social media integration (Facebook, Instagram, Twitter, LinkedIn) is stubbed/simulated — not production-ready.
