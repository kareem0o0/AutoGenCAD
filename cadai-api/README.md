# CadAI API

Backend for the CadAI desktop app: email-code sign-in, Paddle billing, signed license keys,
machine activations, downloads and updates, and a metered AI gateway. It runs as its own
Cloudflare Worker (`cadai-api`) with its own D1 database (`cadai`). It is not part of the
autogencad.com Pages build.

- `src/index.js` the Worker
- `migrations/` D1 schema
- `test/run.mjs` end-to-end tests: `node --experimental-sqlite --no-warnings cadai-api/test/run.mjs`

Secrets (set in Cloudflare, never in this repo): `LICENSE_SIGNING_KEY`, `RESEND_API_KEY`,
`PADDLE_API_KEY`, `PADDLE_WEBHOOK_SECRET`, `ANTHROPIC_API_KEY`.

Hosting: a separate Cloudflare Pages project (`cadai-api`) built from this folder only
(root `cadai-api`, output `public`, no build command). `functions/[[path]].js` sends every
request to `src/index.js`.
