import crypto from "crypto";

const CHECKOUT_PATH = "/checkout/v1/payment";
const NOTIFICATION_REQUEST_TARGET = "/api/payments/doku/notification";

export type DokuEnvironment = "sandbox" | "production";

export type DokuConfig = {
  clientId: string;
  secretKey: string;
  baseUrl: string;
  environment: DokuEnvironment;
  amountMultiplier: number;
  paymentDueMinutes: number;
};

/** Strip whitespace and accidental surrounding quotes from Render/env copy-paste. */
export function normalizeDokuEnvValue(raw: string | undefined): string {
  if (!raw) return "";
  let s = raw.trim();
  if (
    (s.startsWith('"') && s.endsWith('"')) ||
    (s.startsWith("'") && s.endsWith("'"))
  ) {
    s = s.slice(1, -1).trim();
  }
  return s;
}

/** Common misconfiguration hints before calling DOKU API. */
export function getDokuCredentialWarnings(clientId: string, secretKey: string): string[] {
  const warnings: string[] = [];
  if (clientId.startsWith("doku_key_")) {
    warnings.push(
      "DOKU_CLIENT_ID looks like an API Key (doku_key_…). Use Client ID (BRN-…) from DOKU Back Office → API Keys.",
    );
  }
  if (secretKey.startsWith("doku_key_")) {
    warnings.push(
      "DOKU_SECRET_KEY looks like an API Key. Use Secret Key (SK-…) for HMAC signing, not the doku_key_ field.",
    );
  }
  if (clientId.startsWith("SK-")) {
    warnings.push(
      "DOKU_CLIENT_ID looks like a Secret Key (SK-…). Put BRN-… in DOKU_CLIENT_ID and SK-… in DOKU_SECRET_KEY.",
    );
  }
  if (secretKey.startsWith("BRN-")) {
    warnings.push(
      "DOKU_SECRET_KEY looks like a Client ID (BRN-…). Swap Client ID and Secret Key values.",
    );
  }
  return warnings;
}

export function maskDokuClientId(clientId: string): string {
  if (clientId.length <= 8) return "***";
  return `${clientId.slice(0, 8)}…`;
}

export function isDokuConfigured(): boolean {
  return Boolean(
    normalizeDokuEnvValue(process.env.DOKU_CLIENT_ID) &&
      normalizeDokuEnvValue(process.env.DOKU_SECRET_KEY),
  );
}

export function getDokuConfig(): DokuConfig | null {
  const clientId = normalizeDokuEnvValue(process.env.DOKU_CLIENT_ID);
  const secretKey = normalizeDokuEnvValue(process.env.DOKU_SECRET_KEY);
  if (!clientId || !secretKey) return null;

  const env = (normalizeDokuEnvValue(process.env.DOKU_ENV).toLowerCase() ||
    "sandbox") as DokuEnvironment;
  const baseUrl =
    env === "production"
      ? "https://api.doku.com"
      : process.env.DOKU_BASE_URL?.trim() || "https://api-sandbox.doku.com";

  const multRaw = Number(process.env.DOKU_AMOUNT_MULTIPLIER?.trim() || "18200");
  const amountMultiplier =
    Number.isFinite(multRaw) && multRaw > 0 ? Math.round(multRaw) : 18200;

  const dueRaw = Number(process.env.DOKU_PAYMENT_DUE_MINUTES?.trim() || "60");
  const paymentDueMinutes =
    Number.isFinite(dueRaw) && dueRaw > 0 ? Math.min(Math.round(dueRaw), 10080) : 60;

  return {
    clientId,
    secretKey,
    baseUrl: baseUrl.replace(/\/$/, ""),
    environment: env === "production" ? "production" : "sandbox",
    amountMultiplier,
    paymentDueMinutes,
  };
}

export function formatDokuCheckoutError(err: unknown, config: DokuConfig): string {
  const msg = err instanceof Error ? err.message : String(err);
  if (!msg.includes("invalid_client_id")) return msg.slice(0, 400);

  const envLabel = config.environment;
  const credentialWarnings = getDokuCredentialWarnings(config.clientId, config.secretKey);
  const hint =
    credentialWarnings[0] ??
    `Use the ${envLabel} Client ID (BRN-…) and Secret Key (SK-…) pair from DOKU Back Office. Set DOKU_ENV=${envLabel} — sandbox keys do not work on production API and vice versa.`;

  return `Invalid DOKU Client ID (${envLabel}, ${config.baseUrl}). ${hint}`;
}

function decodeSecret(secret: string): string {
  return secret
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'");
}

function requestTimestamp(): string {
  return new Date().toISOString().slice(0, 19) + "Z";
}

function signRequest(opts: {
  clientId: string;
  requestId: string;
  requestTimestamp: string;
  requestTarget: string;
  body?: string;
  secret: string;
}): string {
  const secret = decodeSecret(opts.secret);
  const lines = [
    `Client-Id:${opts.clientId}`,
    `Request-Id:${opts.requestId}`,
    `Request-Timestamp:${opts.requestTimestamp}`,
    `Request-Target:${opts.requestTarget}`,
  ];
  if (opts.body !== undefined) {
    const digest = crypto.createHash("sha256").update(opts.body, "utf8").digest("base64");
    lines.push(`Digest:${digest}`);
  }
  const raw = lines.join("\n");
  const sig = crypto.createHmac("sha256", secret).update(raw, "utf8").digest("base64");
  return `HMACSHA256=${sig}`;
}

export function verifyDokuNotificationSignature(opts: {
  headers: Record<string, string | string[] | undefined>;
  rawBody: string;
  secret: string;
}): boolean {
  const pick = (name: string): string => {
    const key = name.toLowerCase();
    const v = opts.headers[key] ?? opts.headers[name];
    if (Array.isArray(v)) return String(v[0] ?? "");
    return typeof v === "string" ? v : "";
  };

  const incoming = pick("signature");
  if (!incoming) return false;

  const clientId = pick("client-id") || pick("client_id");
  const requestId = pick("request-id") || pick("request_id");
  const requestTimestamp = pick("request-timestamp") || pick("request_timestamp");
  if (!clientId || !requestId || !requestTimestamp) return false;

  const digest = crypto.createHash("sha256").update(opts.rawBody, "utf8").digest("base64");
  const secret = decodeSecret(opts.secret);
  const rawSignature = [
    `Client-Id:${clientId}`,
    `Request-Id:${requestId}`,
    `Request-Timestamp:${requestTimestamp}`,
    `Request-Target:${NOTIFICATION_REQUEST_TARGET}`,
    `Digest:${digest}`,
  ].join("\n");
  const expected =
    "HMACSHA256=" +
    crypto.createHmac("sha256", secret).update(rawSignature, "utf8").digest("base64");

  const a = Buffer.from(incoming.trim());
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function removeNullValues<T>(value: T): T {
  if (value === null || value === undefined) return value;
  if (Array.isArray(value)) {
    return value.map((item) => removeNullValues(item)) as T;
  }
  if (typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v === null || v === undefined) continue;
      out[k] = removeNullValues(v);
    }
    return out as T;
  }
  return value;
}

export function formatDokuPhone(phone: string | null | undefined): string {
  const digits = (phone || "").replace(/\D/g, "");
  if (digits.startsWith("08")) return `62${digits.slice(1)}`;
  if (digits.startsWith("62")) return digits;
  if (digits.length >= 9 && digits.length <= 15) return digits;
  return "628123456789";
}

export type DokuCheckoutParams = {
  invoiceNumber: string;
  amountIdr: number;
  unitsAmount: number;
  customer: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    phone: string;
    address: string;
    city: string;
    postcode: string;
    state: string;
    country: string;
  };
  callbackUrl: string;
  callbackUrlCancel: string;
  notifyUrl: string;
};

export type DokuCheckoutApiResponse = {
  message?: string[];
  response?: {
    payment?: { url?: string };
  };
};

export async function createDokuCheckoutSession(
  config: DokuConfig,
  params: DokuCheckoutParams,
): Promise<{ paymentUrl: string; raw: DokuCheckoutApiResponse }> {
  const lineName = `${params.unitsAmount} units`.replace(/[^A-Za-z0-9? .,_-]/g, " ").trim() || "Top up";
  const lineItems = [
    {
      id: "topup",
      price: params.amountIdr,
      quantity: 1,
      name: lineName.slice(0, 120),
      sku: "topup",
      type: "produk",
      category: "topup",
    },
  ];

  const payload = removeNullValues({
    order: {
      invoice_number: params.invoiceNumber,
      line_items: lineItems,
      amount: params.amountIdr,
      callback_url: params.callbackUrl,
      callback_url_cancel: params.callbackUrlCancel,
      currency: "IDR",
      auto_redirect: true,
      disable_retry_payment: true,
    },
    payment: {
      payment_due_date: config.paymentDueMinutes,
    },
    customer: {
      id: params.customer.id,
      name: params.customer.firstName,
      last_name: params.customer.lastName,
      email: params.customer.email,
      phone: formatDokuPhone(params.customer.phone),
      country: params.customer.country || "ID",
      postcode: params.customer.postcode || "12345",
      state: params.customer.state || "JK",
      city: params.customer.city || "Jakarta",
      address: params.customer.address || "Jakarta",
    },
    shipping_address: {
      first_name: params.customer.firstName,
      last_name: params.customer.lastName,
      address: params.customer.address || "Jakarta",
      city: params.customer.city || "Jakarta",
      postal_code: params.customer.postcode || "12345",
      phone: formatDokuPhone(params.customer.phone),
      country_code: "IDN",
    },
    billing_address: {
      first_name: params.customer.firstName,
      last_name: params.customer.lastName,
      address: params.customer.address || "Jakarta",
      city: params.customer.city || "Jakarta",
      postal_code: params.customer.postcode || "12345",
      phone: formatDokuPhone(params.customer.phone),
      country_code: "IDN",
    },
    additional_info: {
      integration: {
        name: "spin-strategy",
        version: "1.0.0",
      },
      method: "DOKU Checkout",
      doku_wallet_notify_url: params.notifyUrl,
    },
  });

  const body = JSON.stringify(payload);
  const requestId = crypto.randomUUID();
  const ts = requestTimestamp();
  const signature = signRequest({
    clientId: config.clientId,
    requestId,
    requestTimestamp: ts,
    requestTarget: CHECKOUT_PATH,
    body,
    secret: config.secretKey,
  });

  const res = await fetch(`${config.baseUrl}${CHECKOUT_PATH}`, {
    method: "POST",
    headers: {
      "Client-Id": config.clientId,
      "Request-Id": requestId,
      "Request-Timestamp": ts,
      "Request-Target": CHECKOUT_PATH,
      Signature: signature,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body,
    signal: AbortSignal.timeout(45_000),
  });

  const raw = (await res.json().catch(() => ({}))) as DokuCheckoutApiResponse;
  if (!res.ok) {
    throw new Error(
      `DOKU checkout HTTP ${res.status}: ${JSON.stringify(raw).slice(0, 500)}`,
    );
  }

  const msg0 = raw.message?.[0];
  const paymentUrl = raw.response?.payment?.url;
  if (msg0 !== "SUCCESS" || !paymentUrl) {
    throw new Error(
      `DOKU checkout rejected: ${msg0 ?? "unknown"} ${JSON.stringify(raw).slice(0, 400)}`,
    );
  }

  return { paymentUrl, raw };
}

export { NOTIFICATION_REQUEST_TARGET };
