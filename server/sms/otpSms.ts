/**
 * Pluggable SMS OTP for phone registration and flows that need a custom code in the message.
 *
 * Env overview:
 * - SMS_OTP_PROVIDER: twilio_verify | vonage | infobip | smsru | twilio_sms | http | console (optional; auto-detect if unset)
 * - Infobip (SMS с вашим текстом/кодом): INFOBIP_BASE_URL, INFOBIP_API_KEY, INFOBIP_SMS_FROM
 * - SMS_OTP_MESSAGE_TEMPLATE: optional, default "Your verification code: {code}"
 * - Vonage: VONAGE_API_KEY, VONAGE_API_SECRET, optional VONAGE_SMS_FROM / SMS_SENDER_ID
 * - SMS.RU: SMS_RU_API_ID
 * - Twilio Verify (provider-generated code): TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_VERIFY_SERVICE_SID
 * - Twilio programmable SMS (our code): TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_SMS_FROM (E.164)
 * - HTTP: SMS_HTTP_URL (GET with {phoneE164},{phoneDigits},{code},{message} placeholders) or POST via SMS_HTTP_POST_BODY + SMS_HTTP_METHOD=POST
 */

import twilio from "twilio";

export class SmsNotConfiguredError extends Error {
  constructor(message = "SMS provider is not configured") {
    super(message);
    this.name = "SmsNotConfiguredError";
  }
}

/** Raised when flow needs a custom SMS body but only Twilio Verify is configured. */
export class SmsCustomBodyNotSupportedError extends Error {
  constructor() {
    super(
      "This action needs an SMS provider that sends a custom code (vonage, infobip, smsru, twilio_sms, http). Twilio Verify only supports signup.",
    );
    this.name = "SmsCustomBodyNotSupportedError";
  }
}

export type RegistrationOtpMode = "twilio_verify" | "local_code";

export type ResolvedRegistrationSms =
  | { registrationMode: "twilio_verify" }
  | { registrationMode: "local_code"; transport: "vonage" | "infobip" | "smsru" | "twilio_sms" | "http" | "console" };

function envTrim(key: string): string | undefined {
  const v = process.env[key]?.trim();
  return v || undefined;
}

export function resolveRegistrationSms(): ResolvedRegistrationSms {
  const explicit = envTrim("SMS_OTP_PROVIDER")?.toLowerCase();

  if (explicit === "twilio_verify") {
    if (
      envTrim("TWILIO_ACCOUNT_SID") &&
      envTrim("TWILIO_AUTH_TOKEN") &&
      envTrim("TWILIO_VERIFY_SERVICE_SID")
    ) {
      return { registrationMode: "twilio_verify" };
    }
    throw new SmsNotConfiguredError("Twilio Verify selected but TWILIO_* / TWILIO_VERIFY_SERVICE_SID missing");
  }
  if (explicit === "vonage") {
    if (envTrim("VONAGE_API_KEY") && envTrim("VONAGE_API_SECRET")) {
      return { registrationMode: "local_code", transport: "vonage" };
    }
    throw new SmsNotConfiguredError("Vonage selected but VONAGE_API_KEY / VONAGE_API_SECRET missing");
  }
  if (explicit === "infobip") {
    if (envTrim("INFOBIP_BASE_URL") && envTrim("INFOBIP_API_KEY") && envTrim("INFOBIP_SMS_FROM")) {
      return { registrationMode: "local_code", transport: "infobip" };
    }
    throw new SmsNotConfiguredError(
      "infobip selected but INFOBIP_BASE_URL / INFOBIP_API_KEY / INFOBIP_SMS_FROM missing",
    );
  }
  if (explicit === "smsru") {
    if (envTrim("SMS_RU_API_ID")) return { registrationMode: "local_code", transport: "smsru" };
    throw new SmsNotConfiguredError("smsru selected but SMS_RU_API_ID missing");
  }
  if (explicit === "twilio_sms") {
    if (envTrim("TWILIO_ACCOUNT_SID") && envTrim("TWILIO_AUTH_TOKEN") && envTrim("TWILIO_SMS_FROM")) {
      return { registrationMode: "local_code", transport: "twilio_sms" };
    }
    throw new SmsNotConfiguredError("twilio_sms selected but TWILIO_ACCOUNT_SID / TWILIO_AUTH_TOKEN / TWILIO_SMS_FROM missing");
  }
  if (explicit === "http") {
    if (envTrim("SMS_HTTP_URL") || envTrim("SMS_HTTP_POST_URL")) {
      return { registrationMode: "local_code", transport: "http" };
    }
    throw new SmsNotConfiguredError("http selected but SMS_HTTP_URL or SMS_HTTP_POST_URL missing");
  }
  if (explicit === "console") {
    return { registrationMode: "local_code", transport: "console" };
  }

  // Auto-detect (prefer custom-code providers for broader country coverage)
  if (envTrim("VONAGE_API_KEY") && envTrim("VONAGE_API_SECRET")) {
    return { registrationMode: "local_code", transport: "vonage" };
  }
  if (envTrim("INFOBIP_BASE_URL") && envTrim("INFOBIP_API_KEY") && envTrim("INFOBIP_SMS_FROM")) {
    return { registrationMode: "local_code", transport: "infobip" };
  }
  if (envTrim("SMS_RU_API_ID")) {
    return { registrationMode: "local_code", transport: "smsru" };
  }
  if (
    envTrim("TWILIO_ACCOUNT_SID") &&
    envTrim("TWILIO_AUTH_TOKEN") &&
    envTrim("TWILIO_VERIFY_SERVICE_SID")
  ) {
    return { registrationMode: "twilio_verify" };
  }
  if (envTrim("TWILIO_ACCOUNT_SID") && envTrim("TWILIO_AUTH_TOKEN") && envTrim("TWILIO_SMS_FROM")) {
    return { registrationMode: "local_code", transport: "twilio_sms" };
  }
  if (envTrim("SMS_HTTP_URL") || envTrim("SMS_HTTP_POST_URL")) {
    return { registrationMode: "local_code", transport: "http" };
  }
  if (process.env.NODE_ENV !== "production") {
    console.warn("[sms] No SMS credentials found; using console provider (dev only)");
    return { registrationMode: "local_code", transport: "console" };
  }

  throw new SmsNotConfiguredError();
}

export function registrationOtpMode(resolved: ResolvedRegistrationSms): RegistrationOtpMode {
  return resolved.registrationMode === "twilio_verify" ? "twilio_verify" : "local_code";
}

export function buildOtpSmsText(code: string): string {
  const t = envTrim("SMS_OTP_MESSAGE_TEMPLATE");
  if (t) return t.replace(/\{code\}/g, code);
  return `Your verification code: ${code}`;
}

function getTwilioVerifyClient() {
  const accountSid = envTrim("TWILIO_ACCOUNT_SID");
  const authToken = envTrim("TWILIO_AUTH_TOKEN");
  const verifyServiceSid = envTrim("TWILIO_VERIFY_SERVICE_SID");
  if (!accountSid || !authToken || !verifyServiceSid) {
    throw new SmsNotConfiguredError("Twilio Verify: missing TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, or TWILIO_VERIFY_SERVICE_SID");
  }
  return { client: twilio(accountSid, authToken), verifyServiceSid };
}

export async function sendTwilioVerifySms(e164: string): Promise<void> {
  const to = e164.startsWith("+") ? e164 : `+${e164.replace(/^\+/, "")}`;
  const { client, verifyServiceSid } = getTwilioVerifyClient();
  await client.verify.v2.services(verifyServiceSid).verifications.create({
    to,
    channel: "sms",
  });
}

export async function checkTwilioVerifyCode(e164: string, code: string): Promise<boolean> {
  const to = e164.startsWith("+") ? e164 : `+${e164.replace(/^\+/, "")}`;
  const { client, verifyServiceSid } = getTwilioVerifyClient();
  const check = await client.verify.v2.services(verifyServiceSid).verificationChecks.create({
    to,
    code: code.trim(),
  });
  return check.status === "approved";
}

async function sendInfobip(digitsNoPlus: string, text: string): Promise<void> {
  const baseRaw = envTrim("INFOBIP_BASE_URL");
  const apiKey = envTrim("INFOBIP_API_KEY");
  const from = envTrim("INFOBIP_SMS_FROM");
  if (!baseRaw || !apiKey || !from) {
    throw new SmsNotConfiguredError("Infobip: INFOBIP_BASE_URL, INFOBIP_API_KEY, INFOBIP_SMS_FROM required");
  }
  const base = baseRaw.replace(/\/+$/, "");
  const to = digitsNoPlus.replace(/^\+/, "");
  const url = `${base}/sms/2/text/advanced`;
  const r = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `App ${apiKey}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      messages: [
        {
          from,
          destinations: [{ to }],
          text,
        },
      ],
    }),
  });
  const raw = await r.text();
  if (!r.ok) {
    throw new Error(`Infobip SMS failed (${r.status}): ${raw}`);
  }
  try {
    const j = JSON.parse(raw) as {
      messages?: { status?: { groupName?: string; name?: string } }[];
    };
    const st = j.messages?.[0]?.status;
    const gn = String(st?.groupName ?? "").toUpperCase();
    const n = String(st?.name ?? "").toUpperCase();
    if (gn.includes("REJECT") || gn.includes("UNDELIVERABLE") || n.includes("REJECT")) {
      throw new Error(`Infobip SMS not accepted: ${raw}`);
    }
  } catch (e) {
    if (e instanceof Error && e.message.startsWith("Infobip SMS not accepted")) throw e;
  }
}

async function sendVonage(digitsNoPlus: string, text: string): Promise<void> {
  const key = envTrim("VONAGE_API_KEY");
  const secret = envTrim("VONAGE_API_SECRET");
  if (!key || !secret) throw new SmsNotConfiguredError();
  const from = envTrim("VONAGE_SMS_FROM") || envTrim("SMS_SENDER_ID") || "SpinStrat";
  const r = await fetch("https://rest.nexmo.com/sms/json", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      api_key: key,
      api_secret: secret,
      to: digitsNoPlus.replace(/^\+/, ""),
      from,
      text,
    }),
  });
  const j = (await r.json()) as { messages?: { status?: string; "error-text"?: string }[] };
  const st = j.messages?.[0]?.status;
  if (!r.ok || st !== "0") {
    const errText = j.messages?.[0]?.["error-text"] ?? JSON.stringify(j);
    throw new Error(`Vonage SMS failed: ${errText}`);
  }
}

async function sendSmsRu(digits: string, text: string): Promise<void> {
  const apiId = envTrim("SMS_RU_API_ID");
  if (!apiId) throw new SmsNotConfiguredError();
  const params = new URLSearchParams({
    api_id: apiId,
    to: digits.replace(/^\+/, ""),
    msg: text,
    json: "1",
  });
  const r = await fetch(`https://sms.ru/sms/send?${params.toString()}`);
  const j = (await r.json()) as { status?: string; status_text?: string; sms?: { status_code?: string }[] };
  if (j.status !== "OK") {
    throw new Error(`SMS.RU: ${j.status_text ?? JSON.stringify(j)}`);
  }
  const sc = j.sms?.[0]?.status_code;
  if (sc && sc !== "100") {
    throw new Error(`SMS.RU: status_code ${sc}`);
  }
}

async function sendTwilioProgrammableSms(e164: string, text: string): Promise<void> {
  const sid = envTrim("TWILIO_ACCOUNT_SID");
  const token = envTrim("TWILIO_AUTH_TOKEN");
  const from = envTrim("TWILIO_SMS_FROM");
  if (!sid || !token || !from) throw new SmsNotConfiguredError();
  const to = e164.startsWith("+") ? e164 : `+${e164.replace(/^\+/, "")}`;
  const auth = Buffer.from(`${sid}:${token}`).toString("base64");
  const body = new URLSearchParams({ To: to, From: from, Body: text });
  const r = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
  });
  const raw = await r.text();
  if (!r.ok) {
    throw new Error(`Twilio SMS failed (${r.status}): ${raw}`);
  }
}

function applyTemplate(template: string, vars: Record<string, string>): string {
  let out = template;
  for (const [k, v] of Object.entries(vars)) {
    out = out.split(`{${k}}`).join(v);
  }
  return out;
}

async function sendHttpSms(e164: string, digits: string, code: string, text: string): Promise<void> {
  const postUrl = envTrim("SMS_HTTP_POST_URL");
  if (postUrl) {
    const bodyTemplate =
      envTrim("SMS_HTTP_POST_BODY") ??
      JSON.stringify({ phone: "{phoneE164}", message: "{message}", code: "{code}" });
    const bodyRaw = applyTemplate(bodyTemplate, {
      phoneE164: e164.startsWith("+") ? e164 : `+${digits}`,
      phoneDigits: digits.replace(/^\+/, ""),
      code,
      message: text,
    });
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    const extra = envTrim("SMS_HTTP_HEADERS_JSON");
    if (extra) {
      try {
        Object.assign(headers, JSON.parse(extra) as Record<string, string>);
      } catch {
        throw new Error("SMS_HTTP_HEADERS_JSON must be valid JSON");
      }
    }
    const r = await fetch(postUrl, { method: "POST", headers, body: bodyRaw });
    if (!r.ok) {
      throw new Error(`SMS HTTP POST failed (${r.status}): ${await r.text()}`);
    }
    return;
  }

  const urlTemplate = envTrim("SMS_HTTP_URL");
  if (!urlTemplate) throw new SmsNotConfiguredError("Set SMS_HTTP_URL or SMS_HTTP_POST_URL");
  const url = applyTemplate(urlTemplate, {
    phoneE164: encodeURIComponent(e164.startsWith("+") ? e164 : `+${digits}`),
    phoneDigits: encodeURIComponent(digits.replace(/^\+/, "")),
    code: encodeURIComponent(code),
    message: encodeURIComponent(text),
  });
  const method = (envTrim("SMS_HTTP_METHOD") || "GET").toUpperCase();
  const r = await fetch(url, { method });
  if (!r.ok) {
    throw new Error(`SMS HTTP failed (${r.status}): ${await r.text()}`);
  }
}

async function sendConsole(digits: string, text: string): Promise<void> {
  console.log("[sms:console] OTP to", digits.replace(/^\+/, "").slice(0, 4) + "***", "→", text);
}

/** Send registration OTP (Twilio Verify OR text with embedded code). */
export async function sendRegistrationOtp(
  resolved: ResolvedRegistrationSms,
  e164: string,
  digitsOnly: string,
  localCode: string | null,
): Promise<void> {
  if (resolved.registrationMode === "twilio_verify") {
    await sendTwilioVerifySms(e164);
    return;
  }
  const text = buildOtpSmsText(localCode!);
  switch (resolved.transport) {
    case "vonage":
      return sendVonage(digitsOnly, text);
    case "infobip":
      return sendInfobip(digitsOnly, text);
    case "smsru":
      return sendSmsRu(digitsOnly, text);
    case "twilio_sms":
      return sendTwilioProgrammableSms(e164, text);
    case "http":
      return sendHttpSms(e164, digitsOnly, localCode!, text);
    case "console":
      return sendConsole(digitsOnly, text);
    default:
      throw new SmsNotConfiguredError();
  }
}

/** Password reset / contact change: always custom code in SMS. */
export async function sendCustomOtpSms(e164: string, digitsOnly: string, code: string): Promise<void> {
  let resolved: ResolvedRegistrationSms;
  try {
    resolved = resolveRegistrationSms();
  } catch (e) {
    if (e instanceof SmsNotConfiguredError) throw e;
    throw new SmsNotConfiguredError();
  }
  if (resolved.registrationMode === "twilio_verify") {
    throw new SmsCustomBodyNotSupportedError();
  }
  const text = buildOtpSmsText(code);
  switch (resolved.transport) {
    case "vonage":
      return sendVonage(digitsOnly, text);
    case "infobip":
      return sendInfobip(digitsOnly, text);
    case "smsru":
      return sendSmsRu(digitsOnly, text);
    case "twilio_sms":
      return sendTwilioProgrammableSms(e164, text);
    case "http":
      return sendHttpSms(e164, digitsOnly, code, text);
    case "console":
      return sendConsole(digitsOnly, text);
    default:
      throw new SmsNotConfiguredError();
  }
}

export function isSmsNotConfiguredError(err: unknown): boolean {
  return err instanceof SmsNotConfiguredError || (err as Error)?.name === "SmsNotConfiguredError";
}

export function isSmsCustomBodyNotSupportedError(err: unknown): boolean {
  return (
    err instanceof SmsCustomBodyNotSupportedError ||
    (err as Error)?.name === "SmsCustomBodyNotSupportedError"
  );
}

/** Map provider errors to the same buckets as legacy Twilio handling (for i18n in routes). */
export function smsDeliveryErrorCategory(err: unknown): {
  notConfigured: boolean;
  blockedCountry: boolean;
  invalidNumber: boolean;
  rateLimited: boolean;
  temporary: boolean;
  trialRestriction: boolean;
} {
  const code = Number((err as any)?.code ?? 0);
  const msg = String((err as any)?.message ?? err ?? "").toLowerCase();

  if (isSmsNotConfiguredError(err) || msg.includes("sms provider is not configured") || msg.includes("twilio is not configured")) {
    return {
      notConfigured: true,
      blockedCountry: false,
      invalidNumber: false,
      rateLimited: false,
      temporary: false,
      trialRestriction: false,
    };
  }

  const trialRestriction = /unverified|trial accounts cannot send/i.test(msg);

  // Only treat as "geo / destination policy" when the message clearly says so.
  // A broad "blocked by" substring matched unrelated errors (e.g. other providers) and misled users.
  const blockedCountry =
    code === 60238 ||
    msg.includes("blocked by twilio") ||
    /verification creation attempt blocked/i.test(msg) ||
    /messaging geographic permissions|geo permissions|verify geo permissions/i.test(msg) ||
    /not available in your region|destination.*not.*(allowed|permitted)|unsupported.*destination/i.test(msg);

  const invalidNumber =
    code === 60200 ||
    code === 60203 ||
    code === 60205 ||
    msg.includes("invalid parameter") ||
    msg.includes("invalid phone") ||
    msg.includes("is not a valid phone number") ||
    msg.includes("landline") ||
    msg.includes("invalid number");

  const rateLimited =
    code === 20429 ||
    code === 60202 ||
    msg.includes("too many") ||
    msg.includes("rate limit");

  const temporary =
    code >= 50000 ||
    msg.includes("service unavailable") ||
    msg.includes("timeout") ||
    msg.includes("temporarily") ||
    msg.includes("502") ||
    msg.includes("503");

  return {
    notConfigured: false,
    blockedCountry,
    invalidNumber,
    rateLimited,
    temporary,
    trialRestriction,
  };
}
