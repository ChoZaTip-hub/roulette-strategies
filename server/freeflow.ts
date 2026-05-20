import { createHash } from "crypto";

export type FreeflowConfig = {
  apiToken: string;
  shopId: string;
  secret1: string;
  secret2: string;
  baseUrl: string;
  fiatCurrency: string;
  amountMultiplier: number;
  paymentMethods: string[];
};

export type FreeflowPayInCreateResult = {
  orderId: string;
  paywall: string;
  status: string;
  internalId: string;
};

/** Format fiat amount per FreeFlow docs (strip trailing zeros). */
export function formatFreeflowFiatAmount(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("Invalid fiat amount");
  }
  const rounded = Math.round(amount * 100) / 100;
  if (Number.isInteger(rounded)) return String(Math.trunc(rounded));
  return String(rounded).replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, "");
}

function md5Hex(value: string): string {
  return createHash("md5").update(value, "utf8").digest("hex");
}

export function buildFreeflowCreateHash(params: {
  shopId: string;
  fiatAmount: string;
  fiatCurrency: string;
  internalId: string;
  secret1: string;
  callbackUrl?: string;
}): string {
  const parts = [
    params.shopId,
    params.fiatAmount,
    params.fiatCurrency,
    params.internalId,
  ];
  if (params.callbackUrl?.trim()) {
    parts.push(params.callbackUrl.trim());
  }
  parts.push(params.secret1);
  return md5Hex(parts.join(";"));
}

export function verifyFreeflowCallbackHash(params: {
  amount: string;
  currency: string;
  customerId: string;
  isSuccess: string;
  orderId: string;
  shopId: string;
  internalId: string;
  secret2: string;
  hash: string;
}): boolean {
  const expected = md5Hex(
    [
      params.amount,
      params.currency,
      params.customerId,
      params.isSuccess,
      params.orderId,
      params.shopId,
      params.internalId,
      params.secret2,
    ].join(";"),
  );
  const got = params.hash.trim().toLowerCase();
  return got.length > 0 && got === expected.toLowerCase();
}

export function getFreeflowConfig(): FreeflowConfig | null {
  const apiToken = process.env.FREEFLOW_API_TOKEN?.trim();
  const shopId = process.env.FREEFLOW_SHOP_ID?.trim();
  const secret1 = process.env.FREEFLOW_SECRET1?.trim();
  const secret2 = process.env.FREEFLOW_SECRET2?.trim();
  if (!apiToken || !shopId || !secret1 || !secret2) return null;

  const baseUrl = (process.env.FREEFLOW_BASE_URL?.trim() || "https://api.freeflow.fund").replace(
    /\/$/,
    "",
  );
  const fiatCurrency = (process.env.FREEFLOW_FIAT_CURRENCY?.trim() || "RUB").toUpperCase();
  const multRaw = process.env.FREEFLOW_AMOUNT_MULTIPLIER?.trim();
  const multParsed = Number(multRaw || "100");
  const amountMultiplier =
    Number.isFinite(multParsed) && multParsed > 0 ? Math.round(multParsed) : 100;

  const methodsRaw = process.env.FREEFLOW_PAYMENT_METHODS?.trim();
  const paymentMethods = methodsRaw
    ? methodsRaw
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [
        "Т-банк СБП",
        "ВТБ СБП",
        "MultiTransfer",
        "Paykar RUB",
        "Tcell RUB",
      ];

  return {
    apiToken,
    shopId,
    secret1,
    secret2,
    baseUrl,
    fiatCurrency,
    amountMultiplier,
    paymentMethods,
  };
}

export function isFreeflowConfigured(): boolean {
  return getFreeflowConfig() !== null;
}

export async function createFreeflowPayInOrder(
  config: FreeflowConfig,
  params: {
    internalId: string;
    fiatAmountRub: number;
    paymentMethod: string;
    callbackUrl: string;
    customer: {
      uid: string;
      email?: string | null;
      phone?: string | null;
    };
  },
): Promise<FreeflowPayInCreateResult> {
  const fiatAmount = formatFreeflowFiatAmount(params.fiatAmountRub);
  const hash = buildFreeflowCreateHash({
    shopId: config.shopId,
    fiatAmount,
    fiatCurrency: config.fiatCurrency,
    internalId: params.internalId,
    secret1: config.secret1,
    callbackUrl: params.callbackUrl,
  });

  const body: Record<string, unknown> = {
    shop_id: config.shopId,
    internal_id: params.internalId,
    merchant_customer: {
      uid: params.customer.uid,
      ...(params.customer.email ? { email: params.customer.email } : {}),
      ...(params.customer.phone ? { phone_number: params.customer.phone } : {}),
    },
    fiat_amount: fiatAmount,
    fiat_currency: config.fiatCurrency,
    payment_method: params.paymentMethod,
    callback_url: params.callbackUrl,
    hash,
  };

  const url = `${config.baseUrl}/paysystem/v1/pay-in-orders/`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Token ${config.apiToken}`,
    },
    body: JSON.stringify(body),
  });

  const data = await res.json().catch(() => null);
  const obj = data && typeof data === "object" ? (data as Record<string, unknown>) : null;
  if (!res.ok) {
    const detail =
      obj && typeof obj.detail === "string"
        ? obj.detail
        : obj && typeof obj.message === "string"
          ? obj.message
          : JSON.stringify(data);
    throw new Error(`FreeFlow pay-in failed (${res.status}): ${detail}`);
  }

  const orderId = obj && typeof obj.order_id === "string" ? obj.order_id : "";
  const paywall = obj && typeof obj.paywall === "string" ? obj.paywall : "";
  const status = obj && typeof obj.status === "string" ? obj.status : "";
  if (!orderId || !paywall) {
    throw new Error("FreeFlow response missing order_id or paywall");
  }

  return {
    orderId,
    paywall,
    status,
    internalId: params.internalId,
  };
}
