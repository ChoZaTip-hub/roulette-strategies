# DOKU — SAHIRA HOTEL PALEDANG (spin-strategy.io)

Card payments use **DOKU Checkout** (hosted page). Merchant: **SAHIRA HOTEL PALEDANG**.

## Server environment (Render / VPS)

Set on the **production** service:

```bash
APP_PUBLIC_URL=https://spin-strategy.io

DOKU_CLIENT_ID=BRN-…            # Client ID from DOKU Back Office → API Keys (SAHIRA HOTEL PALEDANG)
DOKU_SECRET_KEY=SK-…            # Secret Key from the same API Keys row (not doku_key_…)
DOKU_ENV=production

DOKU_AMOUNT_MULTIPLIER=18200
DOKU_PAYMENT_DUE_MINUTES=60
```

Optional: `CARD_PAYMENT_PROVIDER=doku` if Esmartlink is also configured.

**Important:** `DOKU_CLIENT_ID` and `DOKU_SECRET_KEY` must be a **production** pair. Sandbox keys with `DOKU_ENV=production` (or the reverse) cause `invalid_client_id`.

## DOKU Back Office

1. **API Keys** — copy **Client ID** (`BRN-…`) and matching **Secret Key** (`SK-…`) for merchant **SAHIRA HOTEL PALEDANG** into env vars above.
2. **Merchant Public Key** — upload the file  
   [`docs/doku/sahira-hotel-paledang-merchant-public.pem`](./doku/sahira-hotel-paledang-merchant-public.pem)  
   if the dashboard asks for a merchant RSA public key.
3. **Notification URL** (webhook):  
   `https://spin-strategy.io/api/payments/doku/notification`
4. **Callback URLs** (success / cancel) are sent per checkout request; no extra dashboard fields required for hosted checkout.

## Health check (admin)

After deploy, as admin: `GET /api/admin/billing/doku-health` — should show `configured: true`, `environment: production`, and the expected `clientIdPreview`.

## Local `.env`

Copy from `.env.example` and fill `DOKU_CLIENT_ID` + `DOKU_SECRET_KEY` from the dashboard. Never commit real secrets.
