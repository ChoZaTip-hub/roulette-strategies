# AGENTS.md

## Cursor Cloud specific instructions

SpinStrategy is a single full-stack service: an Express + Vite (React/TypeScript) app backed by
PostgreSQL via Drizzle ORM. In development the same process serves both the API and the client on
one port (default `5000`); Vite runs in middleware mode, so there is no separate frontend dev
server. See `README.md` for the feature/API overview and `howtorun.md` for the production runbook.

### Node version (important, non-obvious)
- This app must run on **Node 20** (see `.nvmrc`). The VM's default `node` on `PATH` is
  `/exec-daemon/node` (**v22**), and running the dev server under Node 22 makes the process
  **hang at 100% CPU** before it ever binds the port. `engines` allows `>=20.11.0`, but use Node 20.
- Node 20 is installed via `nvm` and made the default for interactive/login shells through a snippet
  appended to `~/.bashrc` (prepends the nvm Node 20 bin ahead of `/exec-daemon`). New `tmux`/login
  shells therefore already resolve `node` to v20 — verify with `node --version` (expect `v20.x`).
- If you run commands in a shell that does NOT source `~/.bashrc` (e.g. a bare non-login shell) and
  `node` resolves to v22, prefix your command with:
  `export PATH="$(nvm which 20 | xargs dirname):$PATH"`.

### Database
- PostgreSQL 16 runs locally. Start it if needed: `sudo pg_ctlcluster 16 main start`.
- Local dev DB: role `roulette` / password `password`, database `roulettedb`. Connection string
  lives in `.env` (`DATABASE_URL=postgresql://roulette:password@localhost:5432/roulettedb`). `.env`
  is gitignored; recreate it from `.env.example` if missing. `SESSION_SECRET` is only enforced when
  `NODE_ENV=production`; a dev fallback exists otherwise.
- Apply the schema with `npm run db:push` (Drizzle Kit). The server also runs idempotent
  `ALTER TABLE ... IF NOT EXISTS` migrations and seeds default data on boot, but those assume the
  tables already exist — so run `db:push` first on a fresh database.
- Seeded accounts (see `README.md`): `admin@roulette.com` / `Admin123` and
  `demo@roulette.com` / `Demo123` (starts with 500 units). Email registration needs SendGrid
  (unset here), so use the seeded accounts for local login rather than signing up.

### Run / check
- Dev server (API + client): `npm run dev` → http://localhost:5000
- Typecheck (this repo's only "lint"): `npm run check`. There is no ESLint config or test runner.
- Telegram init-data self-test: `npm run test:telegram-init`.
- Payments (DOKU/Esmartlink), Telegram, Google/Apple OAuth, and SendGrid email are optional
  integrations that stay disabled without their env vars; the core app runs fine without them.
