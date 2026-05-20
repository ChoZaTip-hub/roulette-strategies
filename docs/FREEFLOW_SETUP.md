# FreeFlow card payments — setup

FreeFlow adds **RUB** payment methods (SBP, transfers, etc.) alongside the existing **DOKU / Pakar (IDR)** card flow. Users pick a specific method on `/payment/checkout` after choosing “Bank card”.

**Do not commit API tokens or secrets.** Set them only in Render (or local `.env`).

---

## How it works (official API)

### Create payment (`POST /paysystem/v1/pay-in-orders/`)

This app sends (same as [FreeFlow pay-in docs](https://docs.freeflow.fund/#/payin)):

| Field | Our value |
|-------|-----------|
| `shop_id` | `FREEFLOW_SHOP_ID` |
| `internal_id` | `TOPUP-{userId}-{timestamp}-…` |
| `merchant_customer.uid` | User id as string |
| `merchant_customer.email` / `phone_number` | If set on account |
| `fiat_amount` | Units × `FREEFLOW_AMOUNT_MULTIPLIER`, formatted per rules below |
| `fiat_currency` | `RUB` (or `FREEFLOW_FIAT_CURRENCY`) |
| `payment_method` | Exact name from dashboard, e.g. `Т-банк СБП`, `Paykar RUB` |
| `callback_url` | `https://spin-strategy.io/api/payments/freeflow/callback` |
| `hash` | MD5 of signed string (see below) |

**If `payment_method` is set**, FreeFlow tries to assign a requisite immediately. Response can include:

- `order_id`, `status` (`processing`), `paywall`, **`invoice.payment_data`** (card, holder, bank, SBP phone, etc.)

**If `payment_method` is omitted**, status is `created` and the buyer chooses the method on the **paywall** page.

### Hash for create (secret1)

Without `callback_url`:

```text
<shop_id>;<fiat_amount>;<fiat_currency>;<internal_id>;<secret1>
```

With `callback_url` (we always send it):

```text
<shop_id>;<fiat_amount>;<fiat_currency>;<internal_id>;<callback_url>;<secret1>
```

**`fiat_amount` formatting:** drop insignificant trailing zeros (`100.0` → `100`, `100.01` → `100.01`). The same string must be used in the JSON body and in the hash.

### Customer UX on spin-strategy.io

| API response | What the buyer sees |
|--------------|---------------------|
| `invoice.payment_data` (usual when `payment_method` is set) | **`/payment/freeflow`** — requisites on your site; success via callback |
| Paywall only, no requisites yet | Server re-fetches order once; then invoice page or error |
| Neither invoice nor paywall | Error “Не удалось начать оплату…” |

Paywall link is optional on `/payment/freeflow` (“Открыть на FreeFlow”) — buyers are **not** auto-redirected off-site.

**`freeflow.fund` login (“Секретный токен”)** is the **merchant dashboard**, not checkout. Redirect only to URLs containing `/paywall/{uuid}/`.

### HTTP callback (secret2)

`POST /api/payments/freeflow/callback` — JSON, all values strings, e.g.:

```json
{
  "order_id": "…",
  "shop_id": "…",
  "customer_id": "…",
  "shop_internal_id": "TOPUP-…",
  "amount": "1036",
  "currency": "RUB",
  "is_success": "True",
  "status": "completed",
  "hash": "…"
}
```

Verify hash:

```text
<amount>;<currency>;<customer_id>;<is_success>;<order_id>;<shop_id>;<internal_id>;<secret2>
```

Use **`shop_internal_id`** as `internal_id` in the hash string. `customer_id` must match `merchant_customer.uid` from create.

Redirect after pay (configured in FreeFlow shop): Success → `/topup/success`, Failed → `/topup/failed` (query string may include `is_success`, `order_id`, etc.).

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
FREEFLOW_SHOP_ID=your_shop_uuid
FREEFLOW_SECRET1=your_secret1_from_shop_settings
FREEFLOW_SECRET2=your_secret2_from_shop_settings

# Optional
FREEFLOW_BASE_URL=https://api.freeflow.fund
FREEFLOW_FIAT_CURRENCY=RUB
FREEFLOW_AMOUNT_MULTIPLIER=74
FREEFLOW_MIN_FIAT_RUB=1000
FREEFLOW_PAYMENT_METHODS=Т-банк СБП,ВТБ СБП,MultiTransfer,Paykar RUB,Tcell RUB
APP_PUBLIC_URL=https://spin-strategy.io
```

- **FREEFLOW_AMOUNT_MULTIPLIER** — RUB per 1 unit (e.g. `74`).
- **FREEFLOW_MIN_FIAT_RUB** — provider minimum per payment (often `1000` ₽).
- **APP_PUBLIC_URL** — used for `callback_url` (must match the URL in hash).
- **FREEFLOW_PAYWALL_BASE** — optional; default `https://freeflow.fund/paywall`.

Keep existing card env if you still want DOKU/Pakar.

---

## 3. Deploy and test

1. Redeploy after saving env vars.
2. `GET /api/billing/card-methods` — lists FreeFlow + legacy methods.
3. Checkout → **Bank card** → e.g. **Т-банк СБП** → confirm.
4. Expect **`/payment/freeflow`** with card/SBP requisites (not auto-redirect to paywall).
5. After payment, callback credits units; buyer may also return via Success URL.

---

## API reference (this app)

| Method | Path | Body / response |
|--------|------|-----------------|
| GET | `/api/billing/card-methods` | `{ methods, rubMultiplier, … }` |
| POST | `/api/payments/freeflow/create` | `{ amount, paymentMethod }` → `{ mode: "invoice" \| "redirect", invoice?, payUrl?, … }` |
| POST | `/api/payments/freeflow/callback` | FreeFlow JSON + `hash` |

Docs: [pay-in](https://docs.freeflow.fund/#/payin), [API](https://docs.freeflow.fund/#/api), [OpenAPI schema](https://api.freeflow.fund/schema/paysystem/v1/), [FREEFLOW_API.md](./FREEFLOW_API.md) (endpoint map for this project).

Optional: `FREEFLOW_SYNC_PAYMENT_METHODS=1` loads method names from `GET /payment-methods/RUB/` (must match create `payment_method` exactly).

---

## Security

Rotate API token and `secret1` / `secret2` if they were exposed in chat or tickets.
