# FreeFlow card payments — setup

FreeFlow adds **RUB** payment methods (SBP, transfers, etc.) alongside the existing **DOKU / Pakar (IDR)** card flow. Users pick a specific method on `/payment/checkout` after choosing “Bank card”.

**Do not commit API tokens or secrets.** Set them only in Render (or local `.env`).

---

## 1. FreeFlow dashboard ([freeflow.fund](https://freeflow.fund))

1. Create or open your **shop** (площадка).
2. Note **shop_id** (UUID).
3. Under shop settings, copy:
   - **API token** (for `Authorization: Token …`)
   - **secret1** — signs *create payment* requests
   - **secret2** — verifies *callback* payloads
4. Configure redirect URLs for the shop:
   - **Success:** `https://spin-strategy.io/topup/success`
   - **Failed:** `https://spin-strategy.io/topup/failed`
5. Default callback URL (optional if each order sends `callback_url`):
   - `https://spin-strategy.io/api/payments/freeflow/callback`

Payment method names must match FreeFlow exactly (case-sensitive), e.g. `Т-банк СБП`, `Paykar RUB`.

---

## 2. Render environment variables

```bash
FREEFLOW_API_TOKEN=your_api_token
FREEFLOW_SHOP_ID=7160042b-c907-4346-a24c-5d7f5103674f
FREEFLOW_SECRET1=your_secret1_from_shop_settings
FREEFLOW_SECRET2=your_secret2_from_shop_settings

# Optional
FREEFLOW_BASE_URL=https://api.freeflow.fund
FREEFLOW_FIAT_CURRENCY=RUB
FREEFLOW_AMOUNT_MULTIPLIER=74
# ↑ RUB per 1 unit — set the rate you want on the server (e.g. 74)
FREEFLOW_MIN_FIAT_RUB=1000
# ↑ FreeFlow minimum per payment (API often returns 1000 for SBP). At 74 ₽/unit → min 14 units.
FREEFLOW_PAYMENT_METHODS=Т-банк СБП,ВТБ СБП,MultiTransfer,Paykar RUB,Tcell RUB
```

- **FREEFLOW_AMOUNT_MULTIPLIER** — **RUB per 1 unit** (you set this on Render; e.g. `74`). Checkout and FreeFlow charge use this value.
- **FREEFLOW_MIN_FIAT_RUB** — minimum **rubles per transaction** imposed by FreeFlow (default `1000`). Site minimum 10 units (740 ₽) is below this — checkout uses `max(site min, ceil(1000/multiplier))` units for FreeFlow methods.
- **FREEFLOW_PAYWALL_BASE** — optional; default `https://freeflow.fund/paywall`. If the API returns `order_id` without `paywall`, the server builds `{base}/{order_id}/`.
- **FREEFLOW_PAYMENT_METHODS** — comma-separated list shown in checkout. Omit to use the built-in default five methods.

Keep existing card env if you still want DOKU/Pakar:

- `DOKU_CLIENT_ID` / `DOKU_SECRET_KEY`, or
- `ESMARTLINK_*`

Both FreeFlow and legacy methods appear in the card sub-menu when configured.

---

## 3. Deploy and test

1. Redeploy after saving env vars.
2. `GET https://spin-strategy.io/api/billing/card-methods` — should list FreeFlow methods + legacy if any.
3. Log in → `/payment` → amount → checkout → **Bank card** → pick e.g. **Т-банк СБП** → confirm.
   - If the API returns **payment requisites** (`invoice`), the user stays on **`/payment/freeflow`** on your site (card/phone/SBP details).
   - If the API returns a valid **`paywall`** URL (`https://freeflow.fund/paywall/{uuid}/`), the user is redirected there.
   - **`freeflow.fund` login (“secret token”)** is the **merchant dashboard**, not the customer checkout — do not send buyers there without a valid paywall link.
4. After payment, FreeFlow sends `POST /api/payments/freeflow/callback`; wallet units are credited.

---

## API reference (this app)

| Method | Path | Body |
|--------|------|------|
| GET | `/api/billing/card-methods` | — `{ methods, configured, rubMultiplier }` |
| POST | `/api/payments/freeflow/create` | `{ amount, paymentMethod }` |
| POST | `/api/payments/freeflow/callback` | FreeFlow JSON + `hash` |

Docs: [pay-in](https://docs.freeflow.fund/#/payin), [API](https://docs.freeflow.fund/#/api), [OpenAPI](https://api.freeflow.fund/docs/paysystem/v1/).

---

## Security

If tokens were shared in chat or tickets, **rotate** API token and `secret1` / `secret2` in the FreeFlow dashboard and update Render.
