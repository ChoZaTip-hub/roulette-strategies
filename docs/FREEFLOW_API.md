# FreeFlow Payment System API — reference for this app

OpenAPI: `https://api.freeflow.fund/schema/paysystem/v1/`  
Base path: `/paysystem/v1/`  
Auth: `Authorization: Token <FREEFLOW_API_TOKEN>`

---

## What we use today

| Endpoint | Purpose in spin-strategy.io |
|----------|---------------------------|
| `POST /pay-in-orders/` | Create top-up → redirect buyer to `paywall` |
| `POST /api/payments/freeflow/callback` | Credit units (HTTP callback from FreeFlow) |
| `GET /payment-methods/{RUB}/` | Optional: sync method names (`FREEFLOW_SYNC_PAYMENT_METHODS=1`) |

---

## Pay-in (пополнение) — main flow

### Create — `POST /pay-in-orders/` → **201 Created**

Request (we send):

- `shop_id`, `internal_id` (`TOPUP-…`), `merchant_customer.uid`, `fiat_amount`, `fiat_currency`, `payment_method`, `callback_url`, `hash`

Hash:

```text
shop_id;fiat_amount;fiat_currency;internal_id;callback_url;secret1
```

Response (with `payment_method`):

```json
{
  "order_id": "uuid",
  "status": "processing",
  "paywall": "https://freeflow.fund/paywall/{uuid}/",
  "invoice": {
    "payment_data": {
      "payment_method": "Paykar RUB",
      "holder": "…",
      "card_number": "…",
      "bank": "…"
    }
  }
}
```

**Buyer UX:** immediate redirect to `paywall` (not our `/payment/freeflow` page).

### Order lookup

| Method | Path |
|--------|------|
| GET | `/pay-in-orders/{order_id}/` |
| GET | `/pay-in-orders/{shop_id}/{internal_id}/` |

### Cancel (created / processing only)

| Method | Path |
|--------|------|
| POST | `/pay-in-orders/{order_id}/cancel/` |
| POST | `/pay-in-orders/{shop_id}/{internal_id}/cancel/` |

---

## Callback & redirects

**HTTP callback** (per order `callback_url` or shop default):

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

Callback hash:

```text
amount;currency;customer_id;is_success;order_id;shop_id;internal_id;secret2
```

**Browser redirect** after pay: Success / Failed URLs from shop settings + query string (`is_success`, `order_id`, …).

---

## Payment methods (no auth on fiat list; methods use token)

| Endpoint | Notes |
|----------|--------|
| `GET /fiat-currencies/` | Public list of fiat keys |
| `GET /payment-methods/{RUB}/` | Active methods for currency; field `name` = value for `payment_method` |

Env:

```bash
FREEFLOW_SYNC_PAYMENT_METHODS=1   # load names from API on /api/billing/card-methods
FREEFLOW_PAYMENT_METHODS=…        # optional allowlist when sync is on
```

---

## Disputes (support / admin — not wired in UI yet)

| Method | Path | Use |
|--------|------|-----|
| POST | `/disputes/` | Open dispute (`pay_in_research`, `pay_in_recalculate`) |
| GET | `/disputes/{id}/` | Status, attachments |
| POST | `/disputes/{id}/cancel/` | Merchant reject |
| GET | `/disputes/list/` | List with filters |

---

## Other endpoints (optional)

| Endpoint | Use |
|----------|-----|
| `GET /exchange-rates/?pair=USDT-RUB` | Display / reconcile rate |
| `GET /finances/?currency=USDT` | Merchant balance |
| `GET /requisites/` | Dedicated requisite pools (`by-requisite` create) |
| `POST /pay-in-orders/by-requisite/` | Create on fixed requisite + different hash |
| `GET /banks/` | Bank icons / labels |
| `POST /pay-out-orders/` | Payouts (not used on this site) |

---

## Order statuses

| status | Meaning |
|--------|---------|
| `created` | Waiting for method choice on paywall |
| `processing` | Awaiting payment |
| `user_confirmed` | Customer marked paid |
| `completed` | Success |
| `cancelled` | Cancelled |
| `disputed` | Dispute |

Setup env: see [FREEFLOW_SETUP.md](./FREEFLOW_SETUP.md).
