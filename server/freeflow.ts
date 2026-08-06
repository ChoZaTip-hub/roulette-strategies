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

export type FreeflowPaymentInstructions = {
  cardNumber?: string;
  holderName?: string;
  bank?: string;
  phone?: string;
  accountNumber?: string;
  link?: string;
  comment?: string;
  crossBorderCountry?: string;
};

export type FreeflowInvoice = {
  fiatAmount: number;
  fiatCurrency: string;
  timeoutAt?: string;
  payment: FreeflowPaymentInstructions;
};

export type FreeflowPayInCreateResult = {
  orderId: string;
  /** Customer paywall from API only when valid; never a merchant login URL. */
  paywall: string | null;
  status: string;
  internalId: string;
  invoice?: FreeflowInvoice;
};

const FREEFLOW_ORDER_UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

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

export type FreeflowCallbackFields = {
  orderId: string;
  shopId: string;
  customerId: string;
  internalId: string;
  amount: string;
  currency: string;
  isSuccess: string;
  status: string;
  hash: string;
};

function pickFreeflowCallbackString(obj: Record<string, unknown>, ...keys: string[]): string {
  for (const key of keys) {
    const v = obj[key];
    if (typeof v === "string" && v.trim()) return v.trim();
    if (typeof v === "number" && Number.isFinite(v)) return String(v);
  }
  return "";
}

/** FreeFlow HTTP callback: all values are strings; is_success is often "True" / "False". */
export function normalizeFreeflowCallbackIsSuccess(value: unknown): string {
  if (value === true) return "True";
  if (value === false) return "False";
  if (typeof value === "string") {
    const t = value.trim();
    if (!t) return "";
    if (/^(true|1|yes)$/i.test(t)) return "True";
    if (/^(false|0|no)$/i.test(t)) return "False";
    return t;
  }
  return "";
}

export function normalizeFreeflowCallbackAmount(value: unknown): string {
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" && Number.isFinite(value)) {
    if (Number.isInteger(value)) return String(Math.trunc(value));
    return String(value);
  }
  return "";
}

export function parseFreeflowCallbackPayload(
  payload: Record<string, unknown>,
): FreeflowCallbackFields | null {
  const orderId = pickFreeflowCallbackString(payload, "order_id", "orderId");
  const shopId = pickFreeflowCallbackString(payload, "shop_id", "shopId");
  const hash = pickFreeflowCallbackString(payload, "hash");
  const internalId =
    pickFreeflowCallbackString(payload, "shop_internal_id", "shopInternalId") ||
    pickFreeflowCallbackString(payload, "internal_id", "internalId");
  if (!orderId || !shopId || !internalId || !hash) return null;

  const amount =
    normalizeFreeflowCallbackAmount(payload.amount) ||
    normalizeFreeflowCallbackAmount(payload.fiat_amount);

  return {
    orderId,
    shopId,
    customerId: pickFreeflowCallbackString(payload, "customer_id", "customerId"),
    internalId,
    amount,
    currency:
      pickFreeflowCallbackString(payload, "currency", "fiat_currency") || "RUB",
    isSuccess: normalizeFreeflowCallbackIsSuccess(payload.is_success ?? payload.isSuccess),
    status: pickFreeflowCallbackString(payload, "status"),
    hash,
  };
}

function freeflowCallbackAmountHashCandidates(amount: string): string[] {
  const out = new Set<string>();
  const raw = amount.trim();
  if (raw) out.add(raw);
  const parsed = parseFloat(raw.replace(",", "."));
  if (!Number.isFinite(parsed) || parsed <= 0) return Array.from(out);
  try {
    out.add(formatFreeflowFiatAmount(parsed));
  } catch {
    /* skip */
  }
  if (Number.isInteger(parsed)) {
    out.add(String(Math.trunc(parsed)));
    out.add(`${Math.trunc(parsed)}.00`);
  }
  return Array.from(out);
}

function freeflowCallbackIsSuccessHashCandidates(isSuccess: string): string[] {
  const out = new Set<string>();
  const s = isSuccess.trim();
  if (s) out.add(s);
  const lower = s.toLowerCase();
  if (lower === "true" || s === "True") {
    out.add("True");
    out.add("true");
  } else if (lower === "false" || s === "False") {
    out.add("False");
    out.add("false");
  }
  return Array.from(out);
}

/** Verify callback hash; tries amount / is_success variants allowed by FreeFlow docs. */
export function verifyFreeflowCallbackHashFromPayload(
  fields: FreeflowCallbackFields,
  secret2: string,
): boolean {
  const amounts = freeflowCallbackAmountHashCandidates(fields.amount);
  const successes = freeflowCallbackIsSuccessHashCandidates(fields.isSuccess);
  for (const amount of amounts) {
    for (const isSuccess of successes) {
      if (
        verifyFreeflowCallbackHash({
          amount,
          currency: fields.currency,
          customerId: fields.customerId,
          isSuccess,
          orderId: fields.orderId,
          shopId: fields.shopId,
          internalId: fields.internalId,
          secret2,
          hash: fields.hash,
        })
      ) {
        return true;
      }
    }
  }
  return false;
}

/** Compare callback `amount` with expected RUB using the same formatting rules as create-payment hash. */
export function freeflowCallbackAmountMatches(
  callbackAmount: string,
  expectedFiatRub: number,
): boolean {
  const parsed = parseFloat(callbackAmount.replace(",", "."));
  if (!Number.isFinite(parsed) || parsed <= 0) return false;
  return formatFreeflowFiatAmount(parsed) === formatFreeflowFiatAmount(expectedFiatRub);
}

export function resolveFreeflowCheckoutMode(
  created: FreeflowPayInCreateResult,
): "invoice" | "redirect" | null {
  if (hasPaymentInstructions(created.invoice)) return "invoice";
  if (created.paywall && isValidFreeflowPaywallUrl(created.paywall, created.orderId)) {
    return "redirect";
  }
  return null;
}

/** Re-fetch order when create returned paywall but invoice/requisites were not in the body yet. */
export async function enrichFreeflowPayInWithInvoice(
  config: FreeflowConfig,
  created: FreeflowPayInCreateResult,
): Promise<FreeflowPayInCreateResult> {
  if (hasPaymentInstructions(created.invoice)) return created;
  const refreshed = await getFreeflowPayInOrderByInternal(config, created.internalId);
  if (refreshed?.invoice && hasPaymentInstructions(refreshed.invoice)) {
    return {
      ...created,
      invoice: refreshed.invoice,
      status: refreshed.status || created.status,
      paywall: created.paywall ?? refreshed.paywall,
    };
  }
  return created;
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

type FreeflowUiLang = "en" | "ru" | "es" | "fr" | "de" | "pt" | "zh" | "id" | "tr" | "th" | "vi" | "km" | "ms" | "tl" | "ar";

function normalizeFreeflowLang(lang: string): FreeflowUiLang {
  const l = lang.toLowerCase().slice(0, 2);
  if (l === "ru" || l === "es" || l === "fr" || l === "de" || l === "pt" || l === "zh" || l === "id" || l === "tr" || l === "th" || l === "vi" || l === "km" || l === "ms" || l === "tl" || l === "ar") {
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

/** Flatten nested arrays from FreeFlow OpenAPI list responses. */
function flattenFreeflowListItems(data: unknown): Record<string, unknown>[] {
  const items: Record<string, unknown>[] = [];
  const walk = (node: unknown) => {
    if (Array.isArray(node)) {
      node.forEach(walk);
      return;
    }
    if (node && typeof node === "object") {
      const o = node as Record<string, unknown>;
      if (typeof o.name === "string") items.push(o);
      else Object.values(o).forEach(walk);
    }
  };
  walk(data);
  return items;
}

/**
 * GET /paysystem/v1/payment-methods/{fiat_currency_key}/
 * Returns method `name` values exactly as required in create pay-in `payment_method`.
 */
export async function fetchFreeflowPaymentMethodsFromApi(
  config: Pick<FreeflowConfig, "baseUrl" | "apiToken" | "fiatCurrency">,
): Promise<string[]> {
  const key = encodeURIComponent(config.fiatCurrency.toUpperCase());
  const url = `${config.baseUrl}/paysystem/v1/payment-methods/${key}/`;
  try {
    const res = await fetch(url, {
      headers: {
        Accept: "application/json",
        Authorization: `Token ${config.apiToken}`,
      },
    });
    if (!res.ok) return [];
    const data = await res.json().catch(() => null);
    const names = flattenFreeflowListItems(data)
      .map((x) => (typeof x.name === "string" ? x.name.trim() : ""))
      .filter(Boolean);
    return Array.from(new Set(names));
  } catch {
    return [];
  }
}

/** Env list, optionally replaced/synced from FreeFlow API (FREEFLOW_SYNC_PAYMENT_METHODS=1). */
export async function resolveFreeflowPaymentMethods(config: FreeflowConfig): Promise<string[]> {
  const syncRaw = process.env.FREEFLOW_SYNC_PAYMENT_METHODS?.trim().toLowerCase();
  const syncFromApi = syncRaw === "1" || syncRaw === "true" || syncRaw === "yes";
  if (syncFromApi) {
    const fromApi = await fetchFreeflowPaymentMethodsFromApi(config);
    if (fromApi.length > 0) {
      const allowEnv = process.env.FREEFLOW_PAYMENT_METHODS?.trim();
      if (allowEnv) {
        const allow = new Set(config.paymentMethods);
        const filtered = fromApi.filter((n) => allow.has(n));
        return filtered.length > 0 ? filtered : config.paymentMethods;
      }
      return fromApi;
    }
  }
  return config.paymentMethods;
}

export type FreeflowPayInOrderDetails = FreeflowPayInCreateResult;

/** GET /paysystem/v1/pay-in-orders/{order_id}/ — order status / paywall refresh. */
export async function getFreeflowPayInOrder(
  config: FreeflowConfig,
  orderId: string,
): Promise<FreeflowPayInOrderDetails | null> {
  if (!isFreeflowOrderUuid(orderId)) return null;
  const url = `${config.baseUrl}/paysystem/v1/pay-in-orders/${encodeURIComponent(orderId)}/`;
  try {
    const res = await fetch(url, {
      headers: {
        Accept: "application/json",
        Authorization: `Token ${config.apiToken}`,
      },
    });
    if (!res.ok) return null;
    const data = await res.json().catch(() => null);
    return parseFreeflowPayInResponse(data, "");
  } catch {
    return null;
  }
}

/** GET /paysystem/v1/pay-in-orders/{shop_id}/{internal_id}/ */
export async function getFreeflowPayInOrderByInternal(
  config: FreeflowConfig,
  internalId: string,
): Promise<FreeflowPayInOrderDetails | null> {
  const url = `${config.baseUrl}/paysystem/v1/pay-in-orders/${encodeURIComponent(config.shopId)}/${encodeURIComponent(internalId)}/`;
  try {
    const res = await fetch(url, {
      headers: {
        Accept: "application/json",
        Authorization: `Token ${config.apiToken}`,
      },
    });
    if (!res.ok) return null;
    const data = await res.json().catch(() => null);
    return parseFreeflowPayInResponse(data, internalId);
  } catch {
    return null;
  }
}

/** POST /paysystem/v1/pay-in-orders/{order_id}/cancel/ */
export async function cancelFreeflowPayInOrder(
  config: FreeflowConfig,
  orderId: string,
): Promise<FreeflowPayInOrderDetails | null> {
  if (!isFreeflowOrderUuid(orderId)) return null;
  const url = `${config.baseUrl}/paysystem/v1/pay-in-orders/${encodeURIComponent(orderId)}/cancel/`;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        Accept: "application/json",
        Authorization: `Token ${config.apiToken}`,
      },
    });
    if (!res.ok) return null;
    const data = await res.json().catch(() => null);
    return parseFreeflowPayInResponse(data, "");
  } catch {
    return null;
  }
}

/** GET /paysystem/v1/exchange-rates/?pair=USDT-RUB */
export async function fetchFreeflowExchangeRate(
  config: Pick<FreeflowConfig, "baseUrl" | "apiToken">,
  pair = "USDT-RUB",
): Promise<string | null> {
  const url = `${config.baseUrl}/paysystem/v1/exchange-rates/?pair=${encodeURIComponent(pair)}`;
  try {
    const res = await fetch(url, {
      headers: {
        Accept: "application/json",
        Authorization: `Token ${config.apiToken}`,
      },
    });
    if (!res.ok) return null;
    const data = await res.json().catch(() => null);
    if (Array.isArray(data) && data[0] && typeof data[0] === "object") {
      const rate = (data[0] as { rate?: unknown }).rate;
      return typeof rate === "string" ? rate : typeof rate === "number" ? String(rate) : null;
    }
    return null;
  } catch {
    return null;
  }
}

export type FreeflowDisputeCreateParams = {
  orderId: string;
  appealKind: "pay_in_research" | "pay_in_recalculate";
  finalAmount: string;
  description?: string;
  filesBase64?: string[];
};

/** POST /paysystem/v1/disputes/ */
export async function createFreeflowDispute(
  config: FreeflowConfig,
  params: FreeflowDisputeCreateParams,
): Promise<Record<string, unknown> | null> {
  const url = `${config.baseUrl}/paysystem/v1/disputes/`;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Token ${config.apiToken}`,
      },
      body: JSON.stringify({
        order: params.orderId,
        appeal_kind: params.appealKind,
        description: params.description ?? "",
        final_amount: params.finalAmount,
        files_base64: params.filesBase64 ?? [],
      }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) return null;
    return data && typeof data === "object" ? (data as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

export function parseFreeflowNoteTokens(note: string | null | undefined): {
  internalId: string | null;
  orderId: string | null;
} {
  if (!note) return { internalId: null, orderId: null };
  const internalMatch = /freeflow:order:([^\s]+)/.exec(note);
  const orderMatch = /freeflow:id:([^\s]+)/.exec(note);
  return {
    internalId: internalMatch?.[1] ?? null,
    orderId: orderMatch?.[1] ?? null,
  };
}

const DEFAULT_PAYWALL_BASE = "https://freeflow.fund/paywall";

function pickFreeflowString(obj: Record<string, unknown> | null, ...keys: string[]): string {
  if (!obj) return "";
  for (const key of keys) {
    const v = obj[key];
    if (typeof v === "string" && v.trim()) return v.trim();
    if (typeof v === "number" && Number.isFinite(v)) return String(v);
  }
  return "";
}

function unwrapFreeflowRecord(data: unknown): Record<string, unknown> | null {
  if (!data || typeof data !== "object") return null;
  if (Array.isArray(data)) {
    const first = data[0];
    return first && typeof first === "object" ? (first as Record<string, unknown>) : null;
  }
  let obj = data as Record<string, unknown>;
  for (let depth = 0; depth < 3; depth++) {
    let unwrapped = false;
    for (const key of ["data", "result", "order", "pay_in_order", "payInOrder"]) {
      const inner = obj[key];
      if (inner && typeof inner === "object" && !Array.isArray(inner)) {
        obj = inner as Record<string, unknown>;
        unwrapped = true;
        break;
      }
    }
    if (!unwrapped) break;
  }
  return obj;
}

function normalizeFreeflowPaywallUrl(raw: string, orderId: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith("/")) {
    const base = (process.env.FREEFLOW_PAYWALL_BASE?.trim() || DEFAULT_PAYWALL_BASE).replace(/\/$/, "");
    return `${base}${trimmed.endsWith("/") ? trimmed : `${trimmed}/`}`;
  }
  if (orderId) {
    const base = (process.env.FREEFLOW_PAYWALL_BASE?.trim() || DEFAULT_PAYWALL_BASE).replace(/\/$/, "");
    return `${base}/${orderId}/`;
  }
  return trimmed;
}

function isFreeflowOrderUuid(value: string): boolean {
  return FREEFLOW_ORDER_UUID.test(value.trim());
}

function isValidFreeflowPaywallUrl(url: string, orderId: string): boolean {
  try {
    const u = new URL(url);
    if (!/freeflow\.fund$/i.test(u.hostname) && !u.hostname.endsWith(".freeflow.fund")) {
      return false;
    }
    return /\/paywall\/[^/]+/i.test(u.pathname);
  } catch {
    return false;
  }
}

function buildPaywallFromOrderId(orderId: string): string | null {
  if (!isFreeflowOrderUuid(orderId)) return null;
  const base = (process.env.FREEFLOW_PAYWALL_BASE?.trim() || DEFAULT_PAYWALL_BASE).replace(/\/$/, "");
  return `${base}/${orderId}/`;
}

function parseFreeflowPaymentData(raw: unknown): FreeflowPaymentInstructions | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  const payment: FreeflowPaymentInstructions = {};
  const card = pickFreeflowString(o, "card_number", "cardNumber");
  const holder = pickFreeflowString(o, "holder", "holder_name", "holderName");
  const bank = pickFreeflowString(o, "bank");
  const phone = pickFreeflowString(o, "phone", "phone_number", "phoneNumber");
  const account = pickFreeflowString(o, "account_number", "accountNumber");
  const link = pickFreeflowString(o, "link", "payment_link", "paymentLink", "url");
  const comment = pickFreeflowString(o, "comment", "payment_comment", "purpose");
  if (card) payment.cardNumber = card;
  if (holder) payment.holderName = holder;
  if (bank) payment.bank = bank;
  if (phone) payment.phone = phone;
  if (account) payment.accountNumber = account;
  if (link) payment.link = link;
  if (comment) payment.comment = comment;
  const crossBorder = pickFreeflowString(o, "cross_border_country", "crossBorderCountry");
  if (crossBorder) payment.crossBorderCountry = crossBorder;
  return Object.keys(payment).length > 0 ? payment : null;
}

function parseFreeflowInvoice(obj: Record<string, unknown>): FreeflowInvoice | undefined {
  const inv = obj.invoice;
  if (!inv || typeof inv !== "object" || Array.isArray(inv)) return undefined;
  const invObj = inv as Record<string, unknown>;
  const payment = parseFreeflowPaymentData(invObj.payment_data ?? invObj.paymentData);
  if (!payment) return undefined;
  const fiatAmountRaw = invObj.fiat_amount ?? invObj.fiatAmount;
  const fiatAmount =
    typeof fiatAmountRaw === "number"
      ? fiatAmountRaw
      : typeof fiatAmountRaw === "string"
        ? parseFloat(fiatAmountRaw)
        : NaN;
  const fiatCurrency = pickFreeflowString(invObj, "fiat_currency", "fiatCurrency") || "RUB";
  const timeoutAt = pickFreeflowString(invObj, "timeout_at", "timeoutAt");
  return {
    fiatAmount: Number.isFinite(fiatAmount) ? fiatAmount : 0,
    fiatCurrency,
    timeoutAt: timeoutAt || undefined,
    payment,
  };
}

export function hasPaymentInstructions(invoice?: FreeflowInvoice): boolean {
  if (!invoice?.payment) return false;
  return Object.values(invoice.payment).some((v) => typeof v === "string" && v.trim().length > 0);
}

/** Collect validation / API error messages from FreeFlow JSON body. */
export function extractFreeflowApiErrorMessages(data: unknown): string[] {
  const obj = unwrapFreeflowRecord(data);
  if (!obj) return [];
  const messages: string[] = [];
  const push = (v: unknown) => {
    if (typeof v === "string" && v.trim()) messages.push(v.trim());
    else if (Array.isArray(v)) v.forEach(push);
  };
  push(obj.detail);
  push(obj.message);
  push(obj.error);
  push(obj.non_field_errors);
  for (const [key, val] of Object.entries(obj)) {
    if (["detail", "message", "error", "non_field_errors"].includes(key)) continue;
    if (Array.isArray(val) || typeof val === "string") push(val);
  }
  return messages;
}

export function parseFreeflowPayInResponse(
  data: unknown,
  internalId: string,
): FreeflowPayInCreateResult | null {
  const obj = unwrapFreeflowRecord(data);
  if (!obj) return null;

  let orderId = pickFreeflowString(obj, "order_id", "orderId");
  const idFallback = pickFreeflowString(obj, "id", "uuid");
  if (!orderId && isFreeflowOrderUuid(idFallback)) orderId = idFallback;

  let paywall = pickFreeflowString(obj, "paywall", "paywall_url", "paywallUrl");
  const paywallField = obj.paywall;
  if (!paywall && paywallField && typeof paywallField === "object" && !Array.isArray(paywallField)) {
    paywall = pickFreeflowString(paywallField as Record<string, unknown>, "url", "href", "link");
  }
  if (paywall) {
    paywall = normalizeFreeflowPaywallUrl(paywall, orderId);
    if (!isValidFreeflowPaywallUrl(paywall, orderId)) paywall = "";
  }
  if (!paywall && orderId) {
    const built = buildPaywallFromOrderId(orderId);
    if (built) paywall = built;
  }

  const invoice = parseFreeflowInvoice(obj);
  const status = pickFreeflowString(obj, "status") || "created";
  const resolvedInternal = pickFreeflowString(obj, "internal_id", "internalId") || internalId;

  if (!orderId) return null;
  if (paywall && isValidFreeflowPaywallUrl(paywall, orderId)) {
    return { orderId, paywall, status, internalId: resolvedInternal, invoice };
  }
  if (hasPaymentInstructions(invoice)) {
    return { orderId, paywall: null, status, internalId: resolvedInternal, invoice };
  }
  if (paywall) {
    return { orderId, paywall, status, internalId: resolvedInternal, invoice };
  }
  return null;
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
  // OpenAPI: success response is HTTP 201 Created
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Token ${config.apiToken}`,
    },
    body: JSON.stringify(body),
    redirect: "manual",
  });

  if (res.status >= 301 && res.status <= 308) {
    const location = res.headers.get("Location")?.trim();
    if (location) {
      const orderFromLoc = /\/paywall\/([^/]+)\/?/i.exec(location);
      const orderId = orderFromLoc?.[1] ?? "";
      const paywall = normalizeFreeflowPaywallUrl(location, orderId);
      if (orderId && isValidFreeflowPaywallUrl(paywall, orderId)) {
        return {
          orderId,
          paywall,
          status: "created",
          internalId: params.internalId,
        };
      }
    }
  }

  const rawText = await res.text();
  let data: unknown = null;
  if (rawText.trim()) {
    try {
      data = JSON.parse(rawText) as unknown;
    } catch {
      if (/^https?:\/\//i.test(rawText.trim())) {
        data = { paywall: rawText.trim() };
      }
    }
  }

  const obj = unwrapFreeflowRecord(data);
  const apiErrors = extractFreeflowApiErrorMessages(data);
  const fiatField = obj?.fiat_amount;
  const isMinAmountError =
    apiErrors.some((m) => /minimum amount/i.test(m)) ||
    (Array.isArray(fiatField) && fiatField.some((x) => /minimum amount/i.test(String(x)))) ||
    (typeof fiatField === "string" && /minimum amount/i.test(fiatField));

  if (!res.ok) {
    if (isMinAmountError) {
      const err = new Error("FREEFLOW_MIN_AMOUNT");
      (err as Error & { code: string }).code = "FREEFLOW_MIN_AMOUNT";
      throw err;
    }
    const detail = apiErrors[0] ?? JSON.stringify(data ?? rawText.slice(0, 500));
    const err = new Error(`FreeFlow pay-in failed (${res.status}): ${detail}`);
    (err as Error & { code: string }).code = "FREEFLOW_API_ERROR";
    throw err;
  }

  const parsed = parseFreeflowPayInResponse(data, params.internalId);
  if (parsed) return parsed;

  if (isMinAmountError) {
    const err = new Error("FREEFLOW_MIN_AMOUNT");
    (err as Error & { code: string }).code = "FREEFLOW_MIN_AMOUNT";
    throw err;
  }

  const err = new Error("FREEFLOW_BAD_RESPONSE");
  (err as Error & { code: string }).code = "FREEFLOW_BAD_RESPONSE";
  (err as Error & { apiErrors: string[]; responseKeys: string[] }).apiErrors = apiErrors;
  (err as Error & { responseKeys: string[] }).responseKeys = obj ? Object.keys(obj) : [];
  throw err;
}
