# Merlin Public

## Node.js toolchain

Use Node.js 24.22.3 LTS or a newer patched 24.x release. The validated baseline
is in `.node-version`; `engines` and `.npmrc` reject older versions during
installation. Set the same Node version in external build environments.

`npm ci` installs the committed lockfile. Run `npm run verify` for TypeScript,
regression tests, and the production build. Run `npm run dev` for local Vite.

Wrangler is a pinned local development dependency so deploy commands use the
tested version instead of downloading an unpinned CLI through npx.
Production uses Cloudflare's managed Worker runtime and static browser assets.
The Node upgrade does not change Worker compatibility dates or bindings.

Deployment remains a separate action through `npm run deploy` or
`npm run deploy-stage`. No deployment or migration is part of local verification.
