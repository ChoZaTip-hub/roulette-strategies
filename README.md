# SpinStrategy Platform

## Overview
A fullstack web application for roulette strategy management. Users can purchase strategies using internal units, then use those strategies while playing roulette to receive number recommendations based on the last winning number.

## Architecture
- **Frontend**: React + TypeScript + Tailwind CSS + Shadcn UI + Wouter routing
- **Backend**: Express.js with session-based auth (passport-local)
- **Database**: PostgreSQL with Drizzle ORM
- **Auth**: Email/password with bcrypt, sessions stored in PostgreSQL
- **Fonts**: Cinzel (font-display, luxury headings), Playfair Display (font-serif, secondary headings), Outfit (font-sans, body text)
- **Theme**: Premium casino/roulette theme with deep reds, gold/amber accents, dark backgrounds
- **i18n**: Custom translation system with 7 languages (EN, RU, ES, FR, DE, PT, ZH), localStorage persistence
- **Theme**: Dark mode only (no light/dark toggle)

## Key Features (MVP)
1. User registration/login with ADMIN and CLIENT roles
2. Admin panel: strategy CRUD with versioning, site settings, user management
3. Wallet system with unit balance and top-ups
4. Strategy marketplace: browse and purchase strategies with units
5. Strategy game engine: enter winning number → get recommendations → track balance/win/loss
6. 24h cooldown after using a strategy
7. Bet size progression table (28 steps)
8. Win/loss limits per strategy

## Database Schema
- `users` - email/password auth with roles
- `strategies` - base strategy definitions
- `strategy_versions` - versioned snapshots (edits create new versions)
- `strategy_rules` - number recommendations per version (0-36)
- `site_settings` - global config (ETH rate, limits, etc.)
- `wallets` - user unit balances
- `unit_topups` - top-up history
- `strategy_purchases` - purchased strategy versions
- `game_sessions` - active/completed game sessions
- `game_steps` - individual number inputs with results

## Default Accounts
- Admin: admin@roulette.com / Admin123
- Demo: demo@roulette.com / Demo123 (500 units)

## Project Structure
- `client/src/pages/` - all page components
- `client/src/pages/admin/` - admin pages (settings, strategies, users)
- `client/src/components/` - shared components
- `client/src/lib/auth.tsx` - auth context
- `client/src/lib/i18n.tsx` - i18n translations and context (7 languages)
- `client/src/components/language-switcher.tsx` - language dropdown component
- `server/routes.ts` - all API endpoints
- `server/storage.ts` - database storage layer
- `server/auth.ts` - passport auth setup
- `server/seed.ts` - database seeding
- `shared/schema.ts` - Drizzle schema + shared types

## API Routes
- `POST /api/auth/register` - register new user
- `POST /api/auth/login` - login
- `POST /api/auth/logout` - logout
- `GET /api/auth/me` - current user
- `GET /api/auth/telegram-config` - whether Telegram Login is configured, `botId`, and `botUsername`
- `POST /api/auth/telegram` - session from **OIDC** `{ id_token }` (browser uses `telegram-login.js` popup) or legacy widget hash payload
- `POST /api/auth/telegram-miniapp` - session from Mini App `initData` (HMAC validated per [Web Apps](https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app)); body `{ initData, acceptedLegal?, referralCode? }`, rate-limited
- `GET /api/wallet` - user wallet
- `POST /api/topups` - **disabled by default** (returns 403); legacy instant credit only if `ALLOW_UNSAFE_DIRECT_TOPUPS=true`. Use payment flows to add units.
- `GET /api/topups` - top-up history
- `GET /api/strategies/catalog` - public list of active strategies (name, price, description; no auth)
- `GET /api/strategies/available` - active strategies with purchase status
- `POST /api/strategies/purchase` - batch purchase strategies
- `GET /api/purchases` - user purchases
- `GET /api/purchases/playable` - playable strategies with cooldown info
- `POST /api/sessions/start` - start game session
- `GET /api/sessions/active` - active session with steps, `recommendedNumbers`, and `recommendedCount` (strategy preset cap)
- `POST /api/sessions/input` - enter roulette number
- `POST /api/sessions/undo-last-step` - delete last step and restore chips / progression from remaining history (max 3 per session; `403` + `UNDO_LIMIT_EXCEEDED` when exceeded)
- `POST /api/sessions/stop` - stop session
- `GET /api/sessions` - session history
- Admin routes: `/api/admin/settings`, `/api/admin/strategies`, `/api/admin/users`
- `POST /api/payments/esmartlink/callback` — Esmartlink (Pakar Digital) payment webhook; verifies callback signature (see below)
- `GET /api/payments/esmartlink/inquiry/:transactionId` — proxy to Pakar **Inquiry Order** (`GET /api/payment/inquiry-order/{transaction_id}`); **auth required**; only if this user’s pending top-up note contains `esmartlink:tx:{transactionId}`
- `POST /api/payments/esmartlink/cancel/:transactionId` — proxy to **Cancel Order** (`POST /api/payment/cancel-order/{transaction_id}`); same ownership rule
- `PUT /api/payments/esmartlink/update-order/:transactionId` — proxy to **Update Order** (`PUT` with query params `amount`, `description`, `payment_code`, `expired_time`); Pakar allows this only when status is **PENDING** and channel is **VA_BRI**; JSON body: `{ "amount", "description", "payment_code", "expired_time" }`; same ownership rule

### Telegram sign-in (optional)

The auth page loads **`telegram.org/js/telegram-login.js`** (OIDC `post_message` popup — see [Log In With Telegram](https://core.telegram.org/bots/telegram-login)). The legacy **iframe widget** (`telegram-widget.js` → `oauth.telegram.org/embed/...`) is what triggers Telegram’s blank **“deprecated”** screen; this app avoids that embed.

New users get `telegram_user_id` stored; password login is disabled until they set a password (future “link email” flow). Same session cookies as email/phone login.

| Variable | Purpose |
|----------|---------|
| `TELEGRAM_BOT_TOKEN` | Bot token from [@BotFather](https://t.me/BotFather). Required to verify `id_token` (JWKS) and legacy widget HMAC; also used for `getMe` to resolve `botUsername`. |
| `TELEGRAM_BOT_USERNAME` | Optional. If the server cannot reach `api.telegram.org`, set the bot username here (without `@`). |

**Mini App (`/mini-app`):** `POST /api/auth/telegram-miniapp` validates `Telegram.WebApp.initData` with an HMAC derived from **`TELEGRAM_BOT_TOKEN`**. That token must be the **same** bot whose **Menu Button / Main App URL** in BotFather opens your Mini App. If the token is from another bot (e.g. staging bot, copy-paste mistake), Telegram login fails with a signature error. Newer Telegram clients also send a `signature` (Ed25519) field; the HMAC `hash` is still computed over **all** fields except `hash`, so the server must not drop `signature` when building the data-check string.

**Your steps:** create a bot → copy the token → in [@BotFather](https://t.me/botfather) open **Bot Settings → Web Login**, add **Allowed URLs** for every origin **and path** users use for `/auth` (the Telegram script sets `redirect_uri` to `origin` + `pathname`, e.g. `https://your-domain.com/auth`). Put `TELEGRAM_BOT_TOKEN` in the server environment and redeploy. Without the token, the Telegram block is hidden on the auth page.

**Bot `/start` (chat):** `POST /api/telegram/webhook` handles the **Start** button for users who are not yet linked in the database (`telegram_user_id`). They receive a short message (RU/EN by Telegram language) and an inline button to `{PUBLIC_APP_URL}/auth`. Registered users get a welcome line and a **web_app** button to `/mini-app`. Register the webhook once (replace domain and optional secret):

```bash
curl -X POST "https://api.telegram.org/bot<TELEGRAM_BOT_TOKEN>/setWebhook" \
  -H "Content-Type: application/json" \
  -d '{"url":"https://your-domain.com/api/telegram/webhook","secret_token":"<TELEGRAM_WEBHOOK_SECRET>","allowed_updates":["message"]}'
```

| Variable | Purpose |
|----------|---------|
| `PUBLIC_APP_URL` or `APP_PUBLIC_URL` | Public site origin for auth / mini-app links in bot replies (same as payments). |
| `TELEGRAM_WEBHOOK_SECRET` | Optional. If set, Telegram must send this value in `X-Telegram-Bot-Api-Secret-Token` (use the same string in `setWebhook`). |

**Google Ads signup conversion:** after registration, users land on `/welcome?registered=1`. The app sends GA4 `sign_up`, Google Ads `conversion_event_signup`, and an optional Ads `conversion` tag.

| Variable | Purpose |
|----------|---------|
| `VITE_GOOGLE_ADS_SIGNUP_SEND_TO` | Optional. Google Ads conversion label, e.g. `AW-123456789/AbCdEfGhIj`. Set in the **client** build env on Render. |

In Google Ads → conversion → **Page load**, use URL **contains** `registered=1` or path `/welcome`.

### Google & Apple Sign-In

Hosted checkout-style OAuth on `/auth` (same session cookies as email login). Buttons show only when configured.

| Variable | Purpose |
|----------|---------|
| `GOOGLE_CLIENT_ID` | Web OAuth Client ID from Google Cloud Console (`.apps.googleusercontent.com`) |
| `APPLE_CLIENT_ID` | Apple **Services ID** for Sign in with Apple (web) |

Step-by-step console setup: **[docs/OAUTH_SETUP.md](docs/OAUTH_SETUP.md)**.

### DOKU (card payments, hosted checkout)

Indonesian payment gateway (credit card, e-wallets, VA, etc.) via **DOKU Checkout** — same flow as the official WooCommerce plugin in `doku-payment/`.

| Variable | Purpose |
|----------|---------|
| `DOKU_CLIENT_ID` | **Client ID** (`BRN-…`) from DOKU Dashboard → API Keys for merchant **SAHIRA HOTEL PALEDANG** |
| `DOKU_SECRET_KEY` | **Secret Key** (`SK-…`) used for HMAC signatures — **not** the `doku_key_…` API Key field |
| `DOKU_ENV` | `sandbox` (default) or `production` |
| `DOKU_BASE_URL` | Optional override (default `https://api-sandbox.doku.com` or `https://api.doku.com`) |
| `DOKU_AMOUNT_MULTIPLIER` | **IDR per 1 site unit** (default **`18200`**, same as Esmartlink) |
| `DOKU_PAYMENT_DUE_MINUTES` | Checkout session expiry in minutes (default **60**) |
| `CARD_PAYMENT_PROVIDER` | Optional: force `doku` or `esmartlink`. If unset, **DOKU wins when `DOKU_CLIENT_ID` + `DOKU_SECRET_KEY` are set** |

**Public URLs** (set `APP_PUBLIC_URL` / `RENDER_EXTERNAL_URL` to your live origin):

| URL | Role |
|-----|------|
| `POST /api/payments/doku/create` | Logged-in user starts card top-up → redirect to DOKU hosted page |
| `POST /api/payments/doku/notification` | **Webhook** — DOKU notifies payment result (HMAC on raw body) |
| `/topup/success` | Browser return after successful payment |
| `/topup/failed` | Browser return after cancel/failure |

The create call sends `additional_info.doku_wallet_notify_url` = `{origin}/api/payments/doku/notification`. Ensure this URL is reachable from the internet (HTTPS). In the DOKU dashboard, use **sandbox** credentials with `DOKU_ENV=sandbox` until you go live.

**DOKU Public Key** in the dashboard is for optional merchant key upload; this integration only needs Client ID + Secret Key for signing.

**Merchant Public Key** (SAHIRA HOTEL PALEDANG): see [`docs/doku/sahira-hotel-paledang-merchant-public.pem`](docs/doku/sahira-hotel-paledang-merchant-public.pem) and [`docs/DOKU_SETUP.md`](docs/DOKU_SETUP.md). Upload in DOKU Back Office if required; hosted checkout uses Client ID + Secret Key for HMAC.

### FreeFlow (RUB card / SBP / transfers)

Second card rail for **Russian ruble** methods (SBP, Paykar, etc.). Users choose the method on checkout after selecting “Bank card”. Can run **together** with DOKU or Esmartlink.

| Variable | Purpose |
|----------|---------|
| `FREEFLOW_API_TOKEN` | API token from FreeFlow dashboard |
| `FREEFLOW_SHOP_ID` | Shop (площадка) UUID |
| `FREEFLOW_SECRET1` | Signs create-payment `hash` |
| `FREEFLOW_SECRET2` | Verifies callback `hash` |
| `FREEFLOW_AMOUNT_MULTIPLIER` | **RUB per 1 site unit** (set on server, e.g. `74`) |
| `FREEFLOW_PAYMENT_METHODS` | Comma-separated method names (must match FreeFlow exactly) |
| `FREEFLOW_FIAT_CURRENCY` | Default `RUB` |
| `FREEFLOW_BASE_URL` | Default `https://api.freeflow.fund` |

| URL | Role |
|-----|------|
| `GET /api/billing/card-methods` | Lists FreeFlow + legacy card options |
| `POST /api/payments/freeflow/create` | Start top-up → redirect to FreeFlow paywall |
| `POST /api/payments/freeflow/callback` | Webhook (MD5 `hash` with `secret2`) |

Step-by-step: **[docs/FREEFLOW_SETUP.md](docs/FREEFLOW_SETUP.md)**. API docs: [pay-in](https://docs.freeflow.fund/#/payin).

### Esmartlink (card payments, Pakar Digital)

Configure the create-order API and the **callback** used to confirm top-ups.

| Variable | Purpose |
|----------|---------|
| `ESMARTLINK_USERNAME` | Basic auth user for `POST …/api/payment/create-order` |
| `ESMARTLINK_PASSWORD` | Basic auth password |
| `ESMARTLINK_CHANNEL` | **Exact** channel code Pakar enabled for your merchant (dashboard / integration email). Preferred name; see alias below. |
| `ESMARTLINK_CARD_CHANNEL` | Alias of **`ESMARTLINK_CHANNEL`** (same value). Historically named “card” but used for any Pakar channel (VA, QRIS, card, etc.). |
| `ESMARTLINK_BASE_URL` | Default `https://payment-service-sbx.pakar-digital.com` |
| `ESMARTLINK_AMOUNT_MULTIPLIER` | **IDR per 1 site unit** sent as Pakar `amount` (default **`18200`**). Example: 10 units → `amount` **182000** (rupiah). Override if the acquirer rate changes. |
| `ESMARTLINK_EMAIL_CREDENTIAL` | **Merchant `email_credential`** used to verify callback signatures (alias: `ESMARTLINK_WEBHOOK_SECRET`) |
| `ESMARTLINK_REQUEST_TYPE` | Default **`payment-page`**: Pakar must return **`data.payment_url`**; checkout **redirects** to that hosted payment page. If the API responds without `payment_url` (e.g. VA-only payload), use a channel/product that exposes a hosted URL or ask Pakar — this app does not collect VA numbers on-site. |
| `ESMARTLINK_PAYMENT_MODE` | Optional. For VA: **`CLOSE`** (default) = fixed IDR amount (unit top-up). **`OPEN`** = Pakar requires order `amount` **0** (open/variable flows only). Omit or use `CLOSE` for normal top-ups. |
| `ESMARTLINK_EXPIRED_TIME` | Optional. ISO 8601 expiry, or empty string `""` if unset (default empty). |

**Create-order request** matches Pakar docs: `order_id`, `amount` (int, equals sum of `item.amount * item.qty`), `customer`, `item[]`, `channel[]`, `type`, `callback_url`, `success_redirect_url`, `failed_redirect_url`, optional `expired_time`, optional `payment_mode` (VA), and `return_url` when `type` is `payment-page`.

**Callback URL** (must match what you register with the provider and what is sent as `callback_url` on create-order):

`https://<your-public-app-origin>/api/payments/esmartlink/callback`

Set `APP_PUBLIC_URL` / `RENDER_EXTERNAL_URL` so the server builds the same origin users use in the browser.

**Callback body** (JSON): outer `status` / `code` / `message` plus nested `data` with `order_id`, `amount`, `channel`, `transaction_time`, `transaction_id`, `signature`, etc.

**Troubleshooting — `Payment Channel Not Found` (code 2):**

1. **Wrong channel string** — Use only codes Pakar shows for *your* merchant (not examples from docs).
2. **Sandbox vs production mismatch** — `ESMARTLINK_BASE_URL` must match your credentials: sandbox host (e.g. `payment-service-sbx…`) with sandbox Basic Auth user/password; production host with production credentials. Mixing them often rejects *every* channel, including `VA_CIMB`.
3. **Channels not provisioned** — If Pakar never enabled VA/card for your contract, no code will work until they activate channels on their side.
4. **Ask Pakar** — Send them your merchant ID, the exact `ESMARTLINK_BASE_URL` you use, and ask for the list of enabled `channel` codes and the correct environment.

**Signature:** `data.signature` is hex-encoded **SHA256** of the concatenation (no separators):

`order_id` + `amount` + `channel` + `transaction_time` + `email_credential`

Compare to a local SHA256 of the same string using `ESMARTLINK_EMAIL_CREDENTIAL` as `email_credential`. On success, `data.status` is typically `SUCCESS` and the matching pending top-up is confirmed.

## Deployment order (recommended counts / play UI)

When releasing changes that add **`recommendedCount`** to the active session JSON and update the play page to use it:

1. **Deploy the server first** so `GET /api/sessions/active` always includes `recommendedCount` for active sessions.
2. **Then deploy the client** so the play UI normalizes the recommendation list using that field.

If the client is deployed before the server, users may briefly have cached session payloads without `recommendedCount`; the client falls back to the raw `recommendedNumbers` array until the next fetch after the server is live. Deploying server → client avoids inconsistent display during rollout.

## SMS OTP (phone registration, password reset, phone change)

The server uses a **pluggable** SMS setup (not only Twilio). Set **`SMS_OTP_PROVIDER`** explicitly, or rely on **auto-detection** in this order: Vonage → Infobip → SMS.RU → Twilio Verify → Twilio programmable SMS → HTTP → (development only) console.

| Provider | When to use | Required environment variables |
|----------|-------------|--------------------------------|
| **vonage** | Broad international coverage (Nexmo API) | `VONAGE_API_KEY`, `VONAGE_API_SECRET`; optional `VONAGE_SMS_FROM` or `SMS_SENDER_ID` (alphanumeric sender, max 11 chars) |
| **infobip** | Global SMS (same API key + base URL as in the Infobip portal) | `INFOBIP_BASE_URL` (e.g. `https://k99x11.api.infobip.com`, no trailing slash), `INFOBIP_API_KEY`, `INFOBIP_SMS_FROM` (sender name or number **approved** in Infobip for your account) |
| **smsru** | Russia / CIS (sms.ru) | `SMS_RU_API_ID` |
| **twilio_verify** | Legacy: Twilio generates the code | `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_VERIFY_SERVICE_SID` |
| **twilio_sms** | Twilio **Programmable SMS** with your 6-digit code | `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_SMS_FROM` (E.164, e.g. `+15551234567`) |
| **http** | Any gateway with GET or POST | `SMS_HTTP_URL` (GET; placeholders `{phoneE164}`, `{phoneDigits}`, `{code}`, `{message}` URL-encoded) **or** `SMS_HTTP_POST_URL` + `SMS_HTTP_POST_BODY` (JSON string with same `{placeholders}`). Optional: `SMS_HTTP_HEADERS_JSON`, `SMS_HTTP_METHOD` |
| **console** | Local dev | Set `SMS_OTP_PROVIDER=console` |

Optional for all **custom-code** providers: **`SMS_OTP_MESSAGE_TEMPLATE`** — default `Your verification code: {code}`.

**Note:** **Twilio Verify** does not send arbitrary text; it only fits **sign-up**. **Password reset by phone** and **changing the phone number on the account** require a provider that sends **your** code (`vonage`, `infobip`, `smsru`, `twilio_sms`, or `http`). If only Verify is configured, those flows return a clear error asking you to add another provider.

**Infobip:** the snippet in their portal for **`/2fa/2/applications`** is for their **hosted 2FA** product. This app instead sends a **normal SMS** with your 6-digit code via **`/sms/2/text/advanced`**, so you only need base URL, API key, and an approved **sender** (`INFOBIP_SMS_FROM`) — find or register it under **Channels and numbers** in Infobip.

**Debug:** `OTP_DEBUG=1` logs or returns development codes where applicable (e.g. registration debug code in the API response).

### If Twilio Verify still says “country / blocked”

Twilio treats **Messaging** and **Verify** as separate products: enable destination countries in **both** places in the console (Messaging geographic permissions **and** Verify-specific geo settings). Sender ID / number rules still apply per country. If it keeps failing, use **`SMS_OTP_PROVIDER=smsru`** (RU/CIS), **`infobip` / `vonage`**, or **`SMS_HTTP_POST_URL`** to any local aggregator you contract with.
