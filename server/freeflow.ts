import { createHash } from "crypto";

export type FreeflowConfig = {
  apiToken: string;
  shopId: string;
  secret1: string;
  secret2: string;
  baseUrl: string;
  fiatCurrency: string;
  amountMultiplier: number;
  /** Provider minimum charge in RUB (FreeFlow often returns 1000 for SBP methods). */
  minFiatRub: number;
  paymentMethods: string[];
};

/** Minimum units so that units × multiplier ≥ FreeFlow min fiat. */
export function freeflowMinUnits(config: Pick<FreeflowConfig, "amountMultiplier" | "minFiatRub">): number {
  return Math.max(1, Math.ceil(config.minFiatRub / config.amountMultiplier));
}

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
  const multParsed = Number(multRaw || "");
  const amountMultiplier =
    Number.isFinite(multParsed) && multParsed > 0 ? Math.round(multParsed) : 100;

  const minFiatRaw = process.env.FREEFLOW_MIN_FIAT_RUB?.trim();
  const minFiatParsed = Number(minFiatRaw || "1000");
  const minFiatRub =
    Number.isFinite(minFiatParsed) && minFiatParsed > 0 ? Math.round(minFiatParsed) : 1000;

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
    minFiatRub,
    paymentMethods,
  };
}

type FreeflowUiLang = "en" | "ru" | "es" | "fr" | "de" | "pt" | "zh" | "id" | "tr";

function normalizeFreeflowLang(lang: string): FreeflowUiLang {
  const l = lang.toLowerCase().slice(0, 2);
  if (l === "ru" || l === "es" || l === "fr" || l === "de" || l === "pt" || l === "zh" || l === "id" || l === "tr") {
    return l;
  }
  return "en";
}

/** User-facing message when amount is below provider minimum (not a system error). */
export function formatFreeflowMinAmountMessage(
  config: Pick<FreeflowConfig, "amountMultiplier" | "minFiatRub">,
  requestedUnits: number,
  lang = "ru",
): string {
  const rub = Math.round(requestedUnits * config.amountMultiplier);
  const minUnits = freeflowMinUnits(config);
  const l = normalizeFreeflowLang(lang);

  if (l === "ru") {
    return `Минимальная сумма оплаты для этого способа — ${config.minFiatRub} ₽ (от ${minUnits} юнитов). Вы указали ${rub} ₽ (${requestedUnits} юн.).`;
  }
  if (l === "es") {
    return `El importe mínimo para este método es ${config.minFiatRub} ₽ (desde ${minUnits} unidades). Indicó ${rub} ₽ (${requestedUnits} un.).`;
  }
  return `Minimum payment for this method is ${config.minFiatRub} ₽ (from ${minUnits} units). You entered ${rub} ₽ (${requestedUnits} units).`;
}

export function freeflowPaymentCreateFailedMessage(lang = "ru"): string {
  const l = normalizeFreeflowLang(lang);
  if (l === "ru") {
    return "Не удалось начать оплату. Попробуйте ещё раз или выберите другой способ.";
  }
  if (l === "es") {
    return "No se pudo iniciar el pago. Inténtelo de nuevo u otro método.";
  }
  return "Could not start payment. Please try again or choose another method.";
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
    const fiatField = obj?.fiat_amount;
    const isMinAmountError =
      (Array.isArray(fiatField) &&
        fiatField.some((x) => /minimum amount/i.test(String(x)))) ||
      (typeof fiatField === "string" && /minimum amount/i.test(fiatField));
    if (isMinAmountError) {
      const err = new Error("FREEFLOW_MIN_AMOUNT");
      (err as Error & { code: string }).code = "FREEFLOW_MIN_AMOUNT";
      throw err;
    }
    const detail =
      obj && typeof obj.detail === "string"
        ? obj.detail
        : obj && typeof obj.message === "string"
          ? obj.message
          : JSON.stringify(data);
    const err = new Error(`FreeFlow pay-in failed (${res.status}): ${detail}`);
    (err as Error & { code: string }).code = "FREEFLOW_API_ERROR";
    throw err;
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
