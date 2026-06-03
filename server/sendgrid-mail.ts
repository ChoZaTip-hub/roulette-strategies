import sgMail from "@sendgrid/mail";

export function getSendGridConfig(): { apiKey?: string; fromEmail?: string } {
  return {
    apiKey: process.env.SENDGRID_API_KEY?.trim(),
    fromEmail: process.env.SENDGRID_FROM_EMAIL?.trim(),
  };
}

export function ensureSendGridConfigured(): { apiKey: string; fromEmail: string } {
  const { apiKey, fromEmail } = getSendGridConfig();
  if (!apiKey || !fromEmail) {
    throw new Error("SendGrid is not configured: set SENDGRID_API_KEY and SENDGRID_FROM_EMAIL");
  }
  return { apiKey, fromEmail };
}

export function configureSendGridClient(): { fromEmail: string } {
  const { apiKey, fromEmail } = ensureSendGridConfigured();
  sgMail.setApiKey(apiKey);
  if (String(process.env.SENDGRID_DATA_RESIDENCY ?? "").trim().toLowerCase() === "eu") {
    (sgMail as any).setDataResidency?.("eu");
  }
  return { fromEmail };
}

export function logSendGridBootStatus(): void {
  const { apiKey, fromEmail } = getSendGridConfig();
  if (!apiKey || !fromEmail) {
    console.warn("[boot] SendGrid: SENDGRID_API_KEY or SENDGRID_FROM_EMAIL is missing — email OTP/contact will fail.");
    return;
  }
  if (!apiKey.startsWith("SG.")) {
    console.warn("[boot] SendGrid: SENDGRID_API_KEY does not start with SG. — check the key in Render env vars.");
  }
  console.log("[boot] SendGrid: configured (from=%s, key=SG…%s)", fromEmail, apiKey.slice(-4));
}

export function formatSendGridErrorForLog(err: unknown): string {
  const e = err as { response?: { body?: unknown; statusCode?: number }; message?: string; code?: number };
  const body = e?.response?.body;
  if (body != null) {
    try {
      return JSON.stringify(body);
    } catch {
      return String(body);
    }
  }
  return e?.message ?? String(err);
}

/** User-safe message; never expose raw SendGrid "Unauthorized" to clients. */
export function sendGridErrorUserMessage(err: unknown): string {
  const e = err as {
    message?: string;
    code?: number;
    response?: { statusCode?: number; body?: { errors?: Array<{ message?: string }> } };
  };
  const status = e?.code ?? e?.response?.statusCode;
  const sgMessages = Array.isArray(e?.response?.body?.errors)
    ? e.response.body.errors.map((x) => String(x?.message ?? "")).filter(Boolean)
    : [];
  const combined = [e?.message ?? "", ...sgMessages].join(" ").toLowerCase();

  if (status === 401 || combined.includes("unauthorized")) {
    return "Could not send verification email (mail service authentication failed). Please try again later or contact support.";
  }
  if (status === 403 || combined.includes("forbidden")) {
    return "Could not send verification email. Please try again later or contact support.";
  }
  if (combined.includes("sender") || combined.includes("from address") || combined.includes("verified")) {
    return "Could not send verification email (sender address not verified). Please contact support.";
  }

  return "Could not send verification email. Please try again later or contact support.";
}

export function logAndWrapSendGridError(
  err: unknown,
  context: { to: string; from: string; purpose: string },
): Error {
  const e = err as { code?: number; response?: { statusCode?: number } };
  console.error("[sendgrid] email failed", {
    ...context,
    status: e?.code ?? e?.response?.statusCode,
    details: formatSendGridErrorForLog(err),
  });
  return new Error(sendGridErrorUserMessage(err));
}

export { sgMail };
