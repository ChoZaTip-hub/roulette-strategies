import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import passport from "passport";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import rateLimit from "express-rate-limit";
import { storage, type IStorage } from "./storage";
import { parsePhoneNumberFromString } from "libphonenumber-js";
import {
  configureSendGridClient,
  logAndWrapSendGridError,
  sgMail,
} from "./sendgrid-mail";
import {
  sendCustomOtpSms,
  isSmsNotConfiguredError,
  isSmsCustomBodyNotSupportedError,
} from "./sms/otpSms";
import { runSupportChat, type SupportChatMessage } from "./supportChat";
import { handleTelegramBotWebhook } from "./telegram-bot";
import {
  createDokuCheckoutSession,
  formatDokuCheckoutError,
  getDokuConfig,
  getDokuCredentialWarnings,
  isDokuConfigured,
  maskDokuClientId,
  verifyDokuNotificationSignature,
} from "./doku";
import {
  cancelFreeflowPayInOrder,
  createFreeflowDispute,
  createFreeflowPayInOrder,
  fetchFreeflowExchangeRate,
  fetchFreeflowPaymentMethodsFromApi,
  formatFreeflowFiatAmount,
  formatFreeflowMinAmountMessage,
  freeflowCallbackAmountMatches,
  freeflowMinUnits,
  freeflowPaymentCreateFailedMessage,
  getFreeflowConfig,
  getFreeflowPayInOrder,
  getFreeflowPayInOrderByInternal,
  parseFreeflowNoteTokens,
  enrichFreeflowPayInWithInvoice,
  resolveFreeflowCheckoutMode,
  resolveFreeflowPaymentMethods,
  parseFreeflowCallbackPayload,
  verifyFreeflowCallbackHashFromPayload,
} from "./freeflow";

type AdminStrategyPayload = Parameters<IStorage["createStrategy"]>[0];

type CardPaymentMethodOption = {
  id: string;
  label: string;
  provider: "freeflow" | "doku" | "esmartlink";
  /** Shown in checkout UI (e.g. RUB, IDR, USD/EUR/IDR). */
  currency: string;
  paymentMethod?: string;
};

function parseRouteParamId(param: string | string[] | undefined): number {
  const raw = Array.isArray(param) ? param[0] : param;
  return parseInt(String(raw ?? ""), 10);
}

/**
 * Esmartlink (Pakar Digital) order callback: verify `data.signature` as SHA256 hex of the concatenation
 *   order_id + amount + channel + transaction_time + email_credential
 * where `email_credential` is the merchant credential from the provider (env: ESMARTLINK_EMAIL_CREDENTIAL or ESMARTLINK_WEBHOOK_SECRET).
 */
function normalizeEsmartlinkAmountForSignature(amount: string | number): string {
  if (typeof amount === "number" && Number.isFinite(amount)) {
    return String(Math.trunc(amount));
  }
  return String(amount).trim();
}

function buildEsmartlinkSignaturePlaintext(
  orderId: string,
  amount: string | number,
  channel: string,
  transactionTime: string,
  emailCredential: string,
): string {
  return `${orderId}${normalizeEsmartlinkAmountForSignature(amount)}${channel}${transactionTime}${emailCredential}`;
}

/** Builds a typed payload for create/update strategy from admin JSON body */
function adminStrategyPayloadFromBody(body: unknown): AdminStrategyPayload {
  const raw =
    typeof body === "object" && body !== null
      ? (body as Record<string, unknown> & { tables?: AdminStrategyPayload["tables"]; rules?: unknown[]; selectedTableIds?: unknown[] })
      : {};
  const description = typeof raw.description === "string" ? raw.description : "";
  const parsedMaxWins = Number(raw.maxWins);
  const maxWins = Number.isFinite(parsedMaxWins) ? Math.max(1, Math.floor(parsedMaxWins)) : 1;
  let tables = raw.tables;
  if (!tables && Array.isArray(raw.rules)) {
    tables = [
      {
        name: "Table 1",
        sortOrder: 0,
        rules: raw.rules as AdminStrategyPayload["tables"][number]["rules"],
      },
    ];
  }
  const tablesFinal = tables ?? [{ name: "Table 1", sortOrder: 0, rules: [] }];
  const selectedTableIds = Array.isArray(raw.selectedTableIds)
    ? raw.selectedTableIds
        .map((v) => Number(v))
        .filter((v) => Number.isInteger(v) && v > 0)
    : [];

  const parsedCooldown = Number(raw.repurchaseCooldownHours);
  const repurchaseCooldownHours = Number.isFinite(parsedCooldown)
    ? Math.min(8760, Math.max(0, Math.floor(parsedCooldown)))
    : 24;

  return {
    name: typeof raw.name === "string" ? raw.name : "",
    description,
    priceUnits: Math.max(0, Math.floor(Number(raw.priceUnits) || 0)),
    recommendedCount: coerceStrategyRecommendedCount(raw.recommendedCount),
    winLimit: (() => {
      const parsed = Number(raw.winLimit);
      if (!Number.isFinite(parsed)) return 0;
      const n = Math.floor(parsed);
      return n <= 0 ? 0 : Math.max(1, n);
    })(),
    maxWins,
    repurchaseCooldownHours,
    tables: tablesFinal,
    selectedTableIds,
  };
}
import { setupAuth, requireAuth, requireAdmin } from "./auth";
import {
  verifyTelegramWidgetAuth,
  telegramBotNumericIdFromToken,
  type TelegramAuthIdentity,
  type TelegramWidgetAuthPayload,
} from "./telegram-widget";
import { verifyTelegramOidcIdToken } from "./telegram-oidc";
import {
  verifyTelegramWebAppInitData,
  clientMessageForTelegramInitDataError,
  isTelegramInitDataVerifyError,
} from "./telegram-init-data";
import type { TelegramInitDataVerifyCode } from "./telegram-init-data";
import { verifyGoogleIdToken, getGoogleClientId } from "./google-auth";
import { verifyAppleIdentityToken, getAppleClientId } from "./apple-auth";
import { performSocialAuthLogin } from "./social-auth";
import { applyOneInputRound, type MutableRoundState } from "./game-session-round";
import {
  registerSchema,
  loginSchema,
  getBetSize,
  getMaxBetStepForRecommendedCount,
  contactFormSchema,
  insertSiteReviewSchema,
  SITE_CONTACT_EMAIL,
  normalizeRouletteRecommendedNumbers,
  coerceStrategyRecommendedCount,
  calculatePlayedOutChips,
} from "@shared/schema";
import { parseStrategyDescriptionLocaleQuery } from "@shared/strategyDescription";
import { z } from "zod";
import { getOnlineUsersCount, getOnlineWindowSeconds } from "./online";

const topupMethodSchema = z.enum(["CARD", "CRYPTO"]);
const dvnetTransactionSchema = z.object({
  amount: z.string().optional(),
  amount_usd: z.string().optional(),
  bc_uniq_key: z.string().optional(),
  blockchain: z.string().optional(),
  created_at: z.string().optional(),
  currency: z.string().optional(),
  currency_id: z.string().optional(),
  tx_hash: z.string().min(1).optional(),
  tx_id: z.string().min(1).optional(),
});
const dvnetMempoolTransactionSchema = z.object({
  unconfirmed_amount: z.string().optional(),
  unconfirmed_amount_usd: z.string().optional(),
  unconfirmed_bc_uniq_key: z.string().optional(),
  unconfirmed_blockchain: z.string().optional(),
  unconfirmed_created_at: z.string().optional(),
  unconfirmed_currency: z.string().optional(),
  unconfirmed_currency_id: z.string().optional(),
  unconfirmed_tx_hash: z.string().min(1).optional(),
  unconfirmed_tx_id: z.string().min(1).optional(),
});
const dvnetMempoolWebhookSchema = z.object({
  unconfirmed_amount: z.string().optional(),
  unconfirmed_created_at: z.string().optional(),
  unconfirmed_paid_at: z.string().optional(),
  unconfirmed_status: z.string().optional(),
  unconfirmed_transactions: z
    .union([dvnetMempoolTransactionSchema, z.array(dvnetMempoolTransactionSchema)])
    .optional(),
  unconfirmed_type: z.string().optional(),
  unconfirmed_wallet: z
    .object({
      unconfirmed_id: z.string().optional(),
      unconfirmed_store_external_id: z.string().optional(),
    })
    .optional(),
});
const dvnetSuccessWebhookSchema = z.object({
  amount: z.string().optional(),
  created_at: z.string().optional(),
  paid_at: z.string().optional(),
  status: z.string().optional(),
  type: z.string().optional(),
  transactions: z.union([dvnetTransactionSchema, z.array(dvnetTransactionSchema)]).optional(),
  wallet: z.object({
    id: z.string().optional(),
    store_external_id: z.string().optional(),
  }).optional(),
});
const esmartlinkCallbackSchema = z.object({
  status: z.string().optional(),
  code: z.union([z.string(), z.number()]).optional(),
  message: z.string().optional(),
  data: z.object({
    transaction_id: z.string().optional(),
    signature: z.string().optional(),
    order_id: z.string(),
    channel: z.string(),
    payment_code: z.string().optional(),
    amount: z.union([z.string(), z.number()]),
    issuer: z.string().optional(),
    payment_mode: z.string().optional(),
    transaction_time: z.string(),
    status: z.string(),
  }),
});

/** Pakar PUT /api/payment/update-order/{transaction_id} — query params (VA_BRI + PENDING only per provider). */
const esmartlinkUpdateOrderBodySchema = z.object({
  amount: z.coerce.number().int().positive(),
  description: z.string().min(1),
  payment_code: z.string().min(1),
  expired_time: z.string().min(1),
});

const passwordResetStore = new Map<
  string,
  { code: string; expiresAt: number }
>();

// Email verification for signup: in-memory stub.
// Keyed by userId (as string).
const emailSignupVerificationStore = new Map<
  string,
  { code: string; expiresAt: number }
>();

/** Pending email/phone change per user (in-memory stub; use SMS/email service in production) */
const accountContactChangeStore = new Map<
  string,
  { code: string; expiresAt: number; normalizedValue: string }
>();

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  setupAuth(app);

  const normalizePhone = (input: string): string => {
    const trimmed = input.trim();
    const digitsOnly = trimmed.replace(/[^\d]/g, "");
    return digitsOnly;
  };

  const toE164Phone = (input: string): string => {
    const digits = normalizePhone(input);
    return digits ? `+${digits}` : "";
  };

  // Country policy for phone registration.
  // Set PHONE_REG_ALLOWED_COUNTRIES to comma-separated ISO2 list (e.g. "RU,UA,KZ").
  // Empty/unset means phone registration is allowed for all countries.
  const allowedPhoneRegistrationCountries = new Set(
    String(process.env.PHONE_REG_ALLOWED_COUNTRIES ?? "")
      .split(",")
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean),
  );
  // By default, do NOT enforce app-level country blocking (avoid false negatives by parsing/policy drift).
  // Enable only when explicitly needed via PHONE_REG_ENFORCE_COUNTRY_POLICY=1.
  const enforcePhoneCountryPolicy = String(process.env.PHONE_REG_ENFORCE_COUNTRY_POLICY ?? "").trim() === "1";

  const getPhoneCountryIso = (input: string): string | null => {
    const e164 = toE164Phone(input);
    if (!e164) return null;
    const parsed = parsePhoneNumberFromString(e164);
    return parsed?.country ? String(parsed.country).toUpperCase() : null;
  };

  const isPhoneRegistrationCountryAllowed = (input: string): boolean => {
    if (!enforcePhoneCountryPolicy) return true;
    if (allowedPhoneRegistrationCountries.size === 0) return true;
    const country = getPhoneCountryIso(input);
    // If country cannot be inferred, do not hard-block registration.
    if (!country) return true;
    return allowedPhoneRegistrationCountries.has(country);
  };
  const allowedPhoneCountriesList = () => Array.from(allowedPhoneRegistrationCountries.values());

  const getUiLang = (req: Request): string => {
    const al = String(req.headers["accept-language"] ?? "").toLowerCase();
    if (al.startsWith("ru")) return "ru";
    if (al.startsWith("es")) return "es";
    if (al.startsWith("fr")) return "fr";
    if (al.startsWith("de")) return "de";
    if (al.startsWith("pt")) return "pt";
    if (al.startsWith("zh")) return "zh";
    if (al.startsWith("id")) return "id";
    if (al.startsWith("tr")) return "tr";
    if (al.startsWith("th")) return "th";
    if (al.startsWith("vi")) return "vi";
    if (al.startsWith("km")) return "km";
    if (al.startsWith("ms")) return "ms";
    if (al.startsWith("fil") || al.startsWith("tl")) return "tl";
    if (al.startsWith("ar")) return "ar";
    return "en";
  };

  type UiLanguage =
    | "en"
    | "ru"
    | "es"
    | "fr"
    | "de"
    | "pt"
    | "zh"
    | "id"
    | "tr"
    | "th"
    | "vi"
    | "km"
    | "ms"
    | "tl"
    | "ar";
  const SUPPORTED_UI_LANGS = new Set<UiLanguage>([
    "en",
    "ru",
    "es",
    "fr",
    "de",
    "pt",
    "zh",
    "id",
    "tr",
    "th",
    "vi",
    "km",
    "ms",
    "tl",
    "ar",
  ]);
  const COUNTRY_TO_UI_LANG: Record<string, UiLanguage> = {
    RU: "ru",
    BY: "ru",
    KZ: "ru",
    KG: "ru",
    UA: "ru",
    ES: "es",
    MX: "es",
    AR: "es",
    CO: "es",
    CL: "es",
    PE: "es",
    UY: "es",
    PY: "es",
    BO: "es",
    EC: "es",
    VE: "es",
    DO: "es",
    GT: "es",
    HN: "es",
    SV: "es",
    NI: "es",
    CR: "es",
    PA: "es",
    CU: "es",
    FR: "fr",
    DE: "de",
    AT: "de",
    CH: "de",
    PT: "pt",
    BR: "pt",
    CN: "zh",
    TW: "zh",
    HK: "zh",
    MO: "zh",
    ID: "id",
    TR: "tr",
    TH: "th",
    VN: "vi",
    KH: "km",
    SG: "ms",
    MY: "ms",
    BN: "ms",
    PH: "tl",
    SA: "ar",
    AE: "ar",
    EG: "ar",
    QA: "ar",
    KW: "ar",
    BH: "ar",
    OM: "ar",
    JO: "ar",
    LB: "ar",
    IQ: "ar",
    MA: "ar",
    DZ: "ar",
    TN: "ar",
    LY: "ar",
    YE: "ar",
    SD: "ar",
  };
  const extractCountryFromHeaders = (req: Request): string | null => {
    const candidates = [
      req.header("cf-ipcountry"),
      req.header("x-vercel-ip-country"),
      req.header("x-country-code"),
      req.header("x-appengine-country"),
      req.header("cloudfront-viewer-country"),
      req.header("fastly-client-country-code"),
      req.header("x-geo-country"),
    ];
    for (const raw of candidates) {
      const cc = String(raw ?? "").trim().toUpperCase();
      if (/^[A-Z]{2}$/.test(cc)) return cc;
    }
    return null;
  };
  const detectUiLanguage = (req: Request): { language: UiLanguage; source: "country" | "accept-language" | "default" } => {
    const country = extractCountryFromHeaders(req);
    if (country && COUNTRY_TO_UI_LANG[country]) {
      return { language: COUNTRY_TO_UI_LANG[country], source: "country" };
    }
    const byAcceptLanguage = getUiLang(req) as UiLanguage;
    if (SUPPORTED_UI_LANGS.has(byAcceptLanguage)) {
      return { language: byAcceptLanguage, source: "accept-language" };
    }
    return { language: "en", source: "default" };
  };

  app.get("/api/i18n/detect-language", (req, res) => {
    const detected = detectUiLanguage(req);
    return res.json({ language: detected.language, source: detected.source });
  });

  const deletedAccountReregisterMessage = (req: Request): string => {
    const lang = getUiLang(req);
    const M: Record<string, string> = {
      en: "This email or phone was previously used by an account that was removed from the platform. Registration with the same email or phone number is not allowed.",
      ru: "Этот e-mail или номер телефона ранее принадлежали аккаунту, удалённому с платформы. Повторная регистрация с тем же адресом почты или номером телефона недоступна.",
      es: "Este correo o teléfono perteneció a una cuenta eliminada de la plataforma. No se permite registrarse de nuevo con el mismo correo o número.",
      fr: "Cet e-mail ou ce numéro a appartenu à un compte supprimé de la plateforme. Une nouvelle inscription avec les mêmes identifiants n’est pas autorisée.",
      de: "Diese E-Mail oder Telefonnummer gehörte zu einem von der Plattform entfernten Konto. Eine erneute Registrierung mit denselben Daten ist nicht möglich.",
      pt: "Este e-mail ou telefone pertenceu a uma conta removida da plataforma. Não é permitido registar-se novamente com os mesmos dados.",
      zh: "该邮箱或手机号曾属于已被平台移除的账户，无法使用相同邮箱或手机号再次注册。",
      id: "Email atau nomor telepon ini pernah terdaftar pada akun yang dihapus dari platform. Pendaftaran ulang dengan email atau nomor yang sama tidak diizinkan.",
    };
    return M[lang] ?? M.en;
  };

  const phoneRegCopy = (req: Request) => {
    const lang = getUiLang(req);
    const copy: Record<string, {
      unavailable: string;
      invalidPhone: string;
      pendingAgain: string;
      codeExpiredAgain: string;
      invalidCode: string;
      smsServiceError: string;
      smsSendFailed: string;
      smsInvalidNumber: string;
      smsProviderBlockedCountry: string;
      smsRateLimited: string;
      smsTemporarilyUnavailable: string;
      trialRestriction: string;
      smsNotConfigured: string;
      smsCustomBodyNotSupported: string;
      invalidReferralCode: string;
      invalidWelcomeBonusCode: string;
    }> = {
      en: {
        unavailable: "Phone registration is not available in your country. Please use email registration.",
        invalidPhone: "Invalid phone number.",
        pendingAgain: "No pending phone verification. Register again.",
        codeExpiredAgain: "Code expired. Register again.",
        invalidCode: "Invalid code.",
        smsServiceError: "SMS verification service error.",
        smsSendFailed: "Failed to send verification SMS. Please try again later or use email registration.",
        smsInvalidNumber: "This phone number cannot receive verification SMS. Please check the number or use email registration.",
        smsProviderBlockedCountry:
          "SMS was blocked for this destination (provider geo/sender rules, not always “wrong country”). Use email sign-up or another SMS channel — see README (SMS.RU, HTTP).",
        smsRateLimited: "Too many verification attempts. Please wait a bit and try again.",
        smsTemporarilyUnavailable: "SMS verification is temporarily unavailable. Please try again later or use email registration.",
        trialRestriction: "SMS code was not sent: your Twilio trial account can send messages only to numbers in Verified Caller IDs.",
        smsNotConfigured: "SMS verification is temporarily unavailable.",
        smsCustomBodyNotSupported:
          "This action needs an SMS provider with a custom message (Vonage, Infobip, SMS.RU, Twilio SMS, or HTTP). Twilio Verify alone only supports sign-up.",
        invalidReferralCode: "Invalid referral code.",
        invalidWelcomeBonusCode: "Invalid or expired welcome bonus code.",
      },
      ru: {
        unavailable: "В вашей стране регистрация по телефону недоступна. Используйте регистрацию по почте.",
        invalidPhone: "Некорректный номер телефона.",
        pendingAgain: "Нет ожидающей проверки телефона. Повторите регистрацию.",
        codeExpiredAgain: "Срок действия кода истёк. Повторите регистрацию.",
        invalidCode: "Неверный код.",
        smsServiceError: "Ошибка сервиса SMS-подтверждения.",
        smsSendFailed: "Не удалось отправить SMS-код. Попробуйте позже или используйте регистрацию по почте.",
        smsInvalidNumber: "На этот номер нельзя отправить SMS с кодом. Проверьте номер или используйте регистрацию по почте.",
        smsProviderBlockedCountry:
          "SMS не ушла: провайдер блокирует доставку на этот номер (гео, отправитель или политика региона — не всегда «не та страна»). Используйте почту или другой канал SMS (в README: SMS.RU, HTTP).",
        smsRateLimited: "Слишком много попыток подтверждения. Подождите немного и попробуйте снова.",
        smsTemporarilyUnavailable: "SMS-подтверждение временно недоступно. Попробуйте позже или используйте регистрацию по почте.",
        trialRestriction: "SMS с кодом не отправлен: на trial-аккаунте Twilio разрешены только номера из списка Verified Caller IDs.",
        smsNotConfigured: "SMS-подтверждение временно недоступно.",
        smsCustomBodyNotSupported:
          "Для этого действия нужен SMS-провайдер с произвольным текстом (Vonage, Infobip, SMS.RU, Twilio SMS или HTTP). Один только Twilio Verify поддерживает только регистрацию.",
        invalidReferralCode: "Неверный реферальный код.",
        invalidWelcomeBonusCode: "Неверный или просроченный бонусный код.",
      },
      es: {
        unavailable: "El registro por teléfono no está disponible en tu país. Usa el registro por correo.",
        invalidPhone: "Número de teléfono no válido.",
        pendingAgain: "No hay verificación de teléfono pendiente. Regístrate de nuevo.",
        codeExpiredAgain: "El código caducó. Regístrate de nuevo.",
        invalidCode: "Código inválido.",
        smsServiceError: "Error del servicio de verificación por SMS.",
        smsSendFailed: "No se pudo enviar el SMS con el código. Inténtalo más tarde o usa el registro por correo.",
        smsInvalidNumber: "No se puede enviar el SMS de verificación a este número. Verifica el número o usa el registro por correo.",
        smsProviderBlockedCountry:
          "SMS bloqueada al destino (geo/remitente del proveedor). Usa correo u otro canal SMS; ver README (SMS.RU, HTTP).",
        smsRateLimited: "Demasiados intentos de verificación. Espera un poco e inténtalo de nuevo.",
        smsTemporarilyUnavailable: "La verificación por SMS no está disponible temporalmente. Inténtalo más tarde o usa el registro por correo.",
        trialRestriction: "No se envió el SMS: la cuenta de prueba de Twilio solo puede enviar a números de Verified Caller IDs.",
        smsNotConfigured: "La verificación por SMS no está disponible temporalmente.",
        smsCustomBodyNotSupported:
          "Esta acción requiere un proveedor SMS con mensaje personalizado (Vonage, Infobip, SMS.RU, Twilio SMS o HTTP). Solo Twilio Verify no es suficiente.",
        invalidReferralCode: "Código de referido no válido.",
        invalidWelcomeBonusCode: "Invalid or expired welcome bonus code.",
      },
      fr: {
        unavailable: "L'inscription par téléphone n'est pas disponible dans votre pays. Utilisez l'inscription par e-mail.",
        invalidPhone: "Numéro de téléphone invalide.",
        pendingAgain: "Aucune vérification de téléphone en attente. Recommencez l'inscription.",
        codeExpiredAgain: "Le code a expiré. Recommencez l'inscription.",
        invalidCode: "Code invalide.",
        smsServiceError: "Erreur du service de vérification SMS.",
        smsSendFailed: "Impossible d'envoyer le SMS de vérification. Réessayez plus tard ou utilisez l'inscription par e-mail.",
        smsInvalidNumber: "Ce numéro ne peut pas recevoir le SMS de vérification. Vérifiez le numéro ou utilisez l'inscription par e-mail.",
        smsProviderBlockedCountry:
          "SMS bloquée vers ce destinataire (géo/expéditeur). Utilisez l'e-mail ou un autre canal ; voir README (SMS.RU, HTTP).",
        smsRateLimited: "Trop de tentatives de vérification. Attendez un peu puis réessayez.",
        smsTemporarilyUnavailable: "La vérification SMS est temporairement indisponible. Réessayez plus tard ou utilisez l'inscription par e-mail.",
        trialRestriction: "Le SMS n'a pas été envoyé : le compte d'essai Twilio ne peut envoyer qu'aux numéros des Verified Caller IDs.",
        smsNotConfigured: "La vérification SMS est temporairement indisponible.",
        smsCustomBodyNotSupported:
          "Cette action nécessite un fournisseur SMS avec message personnalisé (Vonage, Infobip, SMS.RU, Twilio SMS ou HTTP). Twilio Verify seul ne suffit pas.",
        invalidReferralCode: "Code de parrainage invalide.",
        invalidWelcomeBonusCode: "Invalid or expired welcome bonus code.",
      },
      de: {
        unavailable: "Die Registrierung per Telefon ist in Ihrem Land nicht verfügbar. Bitte nutzen Sie die E-Mail-Registrierung.",
        invalidPhone: "Ungültige Telefonnummer.",
        pendingAgain: "Keine ausstehende Telefonverifizierung. Bitte erneut registrieren.",
        codeExpiredAgain: "Code abgelaufen. Bitte erneut registrieren.",
        invalidCode: "Ungültiger Code.",
        smsServiceError: "Fehler beim SMS-Verifizierungsdienst.",
        smsSendFailed: "SMS-Code konnte nicht gesendet werden. Bitte später erneut versuchen oder E-Mail-Registrierung nutzen.",
        smsInvalidNumber: "An diese Nummer kann kein Verifizierungs-SMS gesendet werden. Bitte Nummer prüfen oder E-Mail-Registrierung nutzen.",
        smsProviderBlockedCountry:
          "SMS vom Anbieter für dieses Ziel blockiert (Geo/Absender). Bitte E-Mail oder anderen Kanal nutzen; siehe README (SMS.RU, HTTP).",
        smsRateLimited: "Zu viele Verifizierungsversuche. Bitte kurz warten und erneut versuchen.",
        smsTemporarilyUnavailable: "SMS-Verifizierung ist vorübergehend nicht verfügbar. Bitte später erneut versuchen oder E-Mail-Registrierung nutzen.",
        trialRestriction: "SMS wurde nicht gesendet: Beim Twilio-Testkonto sind nur Nummern in Verified Caller IDs erlaubt.",
        smsNotConfigured: "SMS-Verifizierung ist vorübergehend nicht verfügbar.",
        smsCustomBodyNotSupported:
          "Diese Aktion erfordert einen SMS-Anbieter mit eigenem Text (Vonage, Infobip, SMS.RU, Twilio SMS oder HTTP). Nur Twilio Verify reicht nicht.",
        invalidReferralCode: "Ungültiger Empfehlungscode.",
        invalidWelcomeBonusCode: "Invalid or expired welcome bonus code.",
      },
      pt: {
        unavailable: "O registo por telefone não está disponível no seu país. Use o registo por e-mail.",
        invalidPhone: "Número de telefone inválido.",
        pendingAgain: "Não há verificação de telefone pendente. Faça o registo novamente.",
        codeExpiredAgain: "O código expirou. Faça o registo novamente.",
        invalidCode: "Código inválido.",
        smsServiceError: "Erro no serviço de verificação por SMS.",
        smsSendFailed: "Não foi possível enviar o SMS de verificação. Tente mais tarde ou use o registo por e-mail.",
        smsInvalidNumber: "Não é possível enviar SMS de verificação para este número. Verifique o número ou use o registo por e-mail.",
        smsProviderBlockedCountry:
          "SMS bloqueada pelo provedor para este destino. Use e-mail ou outro canal; veja README (SMS.RU, HTTP).",
        smsRateLimited: "Muitas tentativas de verificação. Aguarde um pouco e tente novamente.",
        smsTemporarilyUnavailable: "A verificação por SMS está temporariamente indisponível. Tente mais tarde ou use o registo por e-mail.",
        trialRestriction: "SMS não enviado: a conta de teste Twilio só pode enviar para números em Verified Caller IDs.",
        smsNotConfigured: "A verificação por SMS está temporariamente indisponível.",
        smsCustomBodyNotSupported:
          "Esta ação precisa de um fornecedor SMS com mensagem personalizada (Vonage, Infobip, SMS.RU, Twilio SMS ou HTTP). Só Twilio Verify não chega.",
        invalidReferralCode: "Código de indicação inválido.",
        invalidWelcomeBonusCode: "Invalid or expired welcome bonus code.",
      },
      zh: {
        unavailable: "您所在国家/地区暂不支持手机号注册。请使用邮箱注册。",
        invalidPhone: "手机号无效。",
        pendingAgain: "没有待处理的手机号验证，请重新注册。",
        codeExpiredAgain: "验证码已过期，请重新注册。",
        invalidCode: "验证码无效。",
        smsServiceError: "短信验证服务错误。",
        smsSendFailed: "无法发送短信验证码，请稍后重试或使用邮箱注册。",
        smsInvalidNumber: "该手机号无法接收短信验证码，请检查号码或使用邮箱注册。",
        smsProviderBlockedCountry:
          "短信被服务商拦截（地区/发件人策略）。请用邮箱注册或更换短信通道，见 README（SMS.RU、HTTP）。",
        smsRateLimited: "验证尝试次数过多，请稍后再试。",
        smsTemporarilyUnavailable: "短信验证暂时不可用，请稍后重试或使用邮箱注册。",
        trialRestriction: "短信未发送：Twilio 试用账号只能向 Verified Caller IDs 中的号码发送短信。",
        smsNotConfigured: "短信验证暂时不可用。",
        smsCustomBodyNotSupported:
          "此操作需要可发送自定义短信的服务商（Vonage、Infobip、SMS.RU、Twilio 短信或 HTTP）。仅 Twilio Verify 不足以支持。",
        invalidReferralCode: "推荐码无效。",
        invalidWelcomeBonusCode: "Invalid or expired welcome bonus code.",
      },
      id: {
        unavailable: "Pendaftaran lewat telepon tidak tersedia di negara Anda. Gunakan pendaftaran email.",
        invalidPhone: "Nomor telepon tidak valid.",
        pendingAgain: "Tidak ada verifikasi telepon yang tertunda. Daftar ulang.",
        codeExpiredAgain: "Kode kedaluwarsa. Daftar ulang.",
        invalidCode: "Kode tidak valid.",
        smsServiceError: "Kesalahan layanan verifikasi SMS.",
        smsSendFailed: "Gagal mengirim kode verifikasi SMS. Coba lagi nanti atau gunakan pendaftaran email.",
        smsInvalidNumber: "Nomor ini tidak bisa menerima SMS verifikasi. Periksa nomor atau gunakan pendaftaran email.",
        smsProviderBlockedCountry:
          "SMS diblokir penyedia untuk tujuan ini. Gunakan email atau saluran lain; lihat README (SMS.RU, HTTP).",
        smsRateLimited: "Terlalu banyak percobaan verifikasi. Tunggu sebentar lalu coba lagi.",
        smsTemporarilyUnavailable: "Verifikasi SMS sedang tidak tersedia. Coba lagi nanti atau gunakan pendaftaran email.",
        trialRestriction: "SMS tidak terkirim: akun trial Twilio hanya bisa mengirim ke nomor di Verified Caller IDs.",
        smsNotConfigured: "Verifikasi SMS sedang tidak tersedia.",
        smsCustomBodyNotSupported:
          "Tindakan ini memerlukan penyedia SMS dengan pesan kustom (Vonage, Infobip, SMS.RU, Twilio SMS, atau HTTP). Hanya Twilio Verify tidak cukup.",
        invalidReferralCode: "Kode referral tidak valid.",
        invalidWelcomeBonusCode: "Invalid or expired welcome bonus code.",
      },
    };
    return copy[lang] ?? copy.en;
  };

  /** Same copy as the phone-country hint on the registration form (RU / EN). */
  const getPhoneRegistrationUnavailableMessage = (req: Request): string => {
    return phoneRegCopy(req).unavailable;
  };

  const safeCompare = (a: string, b: string): boolean => {
    const aa = Buffer.from(a, "utf8");
    const bb = Buffer.from(b, "utf8");
    if (aa.length !== bb.length) return false;
    return crypto.timingSafeEqual(aa, bb);
  };

  const safeCompareHex = (a: string, b: string): boolean => {
    const na = a.replace(/^sha256=/i, "").trim().toLowerCase();
    const nb = b.replace(/^sha256=/i, "").trim().toLowerCase();
    if (na.length !== nb.length || !/^[0-9a-f]+$/i.test(na) || !/^[0-9a-f]+$/i.test(nb)) return false;
    return safeCompare(na, nb);
  };

  /**
   * DV.net: SHA256(raw JSON body + secret), header X-Sign (see https://docs.dv.net/en/integration/webhook-signature-verification.html).
   * Set DVNET_WEBHOOK_SECRET to the same value as «Секретный ключ для проверки» in DV.net settings.
   * Additional HMAC/header fallbacks remain for compatibility.
   */
  const verifyDvnetWebhook = (req: any): boolean => {
    if (/^(1|true|yes)$/i.test(String(process.env.DVNET_WEBHOOK_SKIP_VERIFY ?? "").trim())) {
      console.warn("[dvnet] webhook: DVNET_WEBHOOK_SKIP_VERIFY is set — verification disabled (not for production)");
      return true;
    }

    const secret = process.env.DVNET_WEBHOOK_SECRET?.trim();
    if (!secret) {
      if (process.env.NODE_ENV === "production") {
        console.warn("[dvnet] webhook rejected: set DVNET_WEBHOOK_SECRET in production");
        return false;
      }
      return true;
    }

    const rawBodyBuffer = Buffer.isBuffer(req.rawBody)
      ? req.rawBody
      : Buffer.from(typeof req.rawBody === "string" ? req.rawBody : JSON.stringify(req.body ?? {}), "utf8");

    const xSign = req.header("x-sign");
    if (xSign) {
      const dvExpected = crypto
        .createHash("sha256")
        .update(Buffer.concat([rawBodyBuffer, Buffer.from(secret, "utf8")]))
        .digest("hex");
      if (safeCompareHex(String(xSign).trim(), dvExpected)) return true;
    }

    const expectedHex = crypto.createHmac("sha256", secret).update(rawBodyBuffer).digest("hex");
    const expectedB64 = crypto.createHmac("sha256", secret).update(rawBodyBuffer).digest("base64");
    const expectedB64Url = expectedB64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

    const signatureCandidates = [
      req.header("x-dvnet-signature"),
      req.header("x-signature"),
      req.header("x-webhook-signature"),
      req.header("x-hub-signature-256"),
    ].filter(Boolean) as string[];

    for (const raw of signatureCandidates) {
      const candidate = String(raw).trim();
      // sha256=deadbeef... (GitHub-style)
      const gh = candidate.replace(/^sha256=/i, "").trim();
      if (safeCompareHex(candidate, expectedHex) || safeCompareHex(gh, expectedHex)) return true;
      if (safeCompare(candidate, expectedB64) || safeCompare(candidate, expectedB64Url)) return true;
      // "v1,<hex>" or comma-separated
      const parts = candidate.split(/[,;\s]+/).map((p) => p.replace(/^sha256=/i, "").trim());
      for (const p of parts) {
        if (p.length >= 32 && safeCompareHex(p, expectedHex)) return true;
      }
    }

    const auth = req.header("authorization");
    if (auth?.startsWith("Bearer ")) {
      const token = auth.slice(7).trim();
      if (token && safeCompare(token, secret)) return true;
    }

    const secretHeaders = [
      req.header("x-dvnet-secret"),
      req.header("x-webhook-secret"),
      req.header("x-dvnet-webhook-secret"),
      req.header("x-api-secret"),
    ];
    for (const h of secretHeaders) {
      if (h && safeCompare(String(h).trim(), secret)) return true;
    }

    return false;
  };

  /** Public site origin for DV.net return redirects (success / cancel). */
  const resolvePublicAppOrigin = (): string | null => {
    const raw =
      process.env.APP_PUBLIC_URL?.trim() ||
      process.env.PUBLIC_APP_URL?.trim() ||
      process.env.RENDER_EXTERNAL_URL?.trim();
    if (!raw) return null;
    try {
      const u = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
      return u.origin;
    } catch {
      return null;
    }
  };

  const buildCryptoReturnUrls = (origin: string) => ({
    success: `${origin}/payment/crypto/result?status=success`,
    cancel: `${origin}/payment/crypto/result?status=cancelled`,
  });
  const resolveEsmartlinkOrigin = (): string => {
    const fromEnv = resolvePublicAppOrigin();
    if (fromEnv) return fromEnv;
    return "https://your-domain.com";
  };
  const buildEsmartlinkReturnUrls = (origin: string) => ({
    callback: `${origin}/api/payments/esmartlink/callback`,
    success: `${origin}/topup/success`,
    failed: `${origin}/topup/failed`,
  });
  const resolveCardPaymentProvider = (): "doku" | "esmartlink" | null => {
    const forced = process.env.CARD_PAYMENT_PROVIDER?.trim().toLowerCase();
    if (forced === "doku" && isDokuConfigured()) return "doku";
    if (forced === "esmartlink") return "esmartlink";
    if (isDokuConfigured()) return "doku";
    const hasEsmartlink =
      Boolean(process.env.ESMARTLINK_USERNAME?.trim()) &&
      Boolean(process.env.ESMARTLINK_PASSWORD?.trim()) &&
      Boolean(
        process.env.ESMARTLINK_CHANNEL?.trim() || process.env.ESMARTLINK_CARD_CHANNEL?.trim(),
      );
    return hasEsmartlink ? "esmartlink" : null;
  };
  const listAvailableCardPaymentMethods = async (): Promise<CardPaymentMethodOption[]> => {
    const methods: CardPaymentMethodOption[] = [];
    const legacy = resolveCardPaymentProvider();
    if (legacy === "doku") {
      methods.push({
        id: "legacy:doku",
        label: "DOKU",
        provider: "doku",
        currency: "USD/EUR/IDR",
      });
    }
    const freeflow = getFreeflowConfig();
    if (freeflow) {
      const paymentMethods = await resolveFreeflowPaymentMethods(freeflow);
      for (const pm of paymentMethods) {
        methods.push({
          id: `freeflow:${pm}`,
          label: pm,
          provider: "freeflow",
          currency: "RUB",
          paymentMethod: pm,
        });
      }
    }
    if (legacy === "esmartlink") {
      methods.push({
        id: "legacy:esmartlink",
        label: "Pakar",
        provider: "esmartlink",
        currency: "IDR",
      });
    }
    return methods;
  };
  const buildDokuReturnUrls = (origin: string) => ({
    success: `${origin}/topup/success`,
    failed: `${origin}/topup/failed`,
    notification: `${origin}/api/payments/doku/notification`,
  });
  const resolveRequestOrigin = (req: Request): string | null => {
    const host = req.get("host");
    if (!host) return null;
    return `${req.protocol}://${host}`;
  };

  app.post("/api/auth/register", async (req, res, next) => {
    try {
      const copy = phoneRegCopy(req);
      const data = registerSchema.parse(req.body);
      const email = typeof data.email === "string" ? data.email.trim().toLowerCase() : undefined;
      const phone = typeof data.phone === "string" ? normalizePhone(data.phone) : undefined;

      if (await storage.isDeletedRegistrationBlocked(email ?? null, phone ?? null)) {
        return res.status(403).json({ message: deletedAccountReregisterMessage(req) });
      }

      let existing = undefined;
      if (email) existing = await storage.getUserByEmail(email);
      else if (phone) existing = await storage.getUserByPhone(phone);

      if (existing) {
        // If user exists but is not verified yet (signup by email), resend verification code
        // and keep the user unlogged until verification completes.
        if (email && !existing.isEmailVerified) {
          const code = String(Math.floor(100000 + Math.random() * 900000));
          emailSignupVerificationStore.set(String(existing.id), { code, expiresAt: Date.now() + 15 * 60 * 1000 });

          try {
            await sendOtpEmail(email, code, "email_change");
          } catch (e: any) {
            return res.status(503).json({ message: e?.message ?? "Failed to send verification email" });
          }

          const { passwordHash: _, ...safeUser } = existing;
          return req.login(safeUser as Express.User, (err) => {
            if (err) return next(err);
            return res.json({
              ...safeUser,
              emailVerificationRequired: true,
              emailVerificationDebugCode: process.env.OTP_DEBUG === "1" ? code : undefined,
            });
          });
        }

        return res.status(400).json({ message: "User already registered" });
      }

      let referredByUserId: number | null = null;
      if (data.referralCode) {
        const refUser = await storage.getUserByReferralCode(data.referralCode);
        if (!refUser) {
          return res.status(400).json({ message: copy.invalidReferralCode });
        }
        referredByUserId = refUser.id;
      }

      const passwordHash = await bcrypt.hash(data.password, 10);

      const user = await storage.createUser({
        email: email ?? null,
        phone: phone ?? null,
        passwordHash,
        role: "CLIENT",
        referredByUserId,
      });

      if (data.welcomeBonusCode) {
        const redeemed = await storage.redeemWelcomeBonusCode(data.welcomeBonusCode, user.id);
        if (!redeemed) {
          try {
            await storage.deleteUser(user.id, { skipRegistrationBlock: true });
          } catch {
            /* ignore */
          }
          return res.status(400).json({ message: copy.invalidWelcomeBonusCode });
        }
      }

      const { passwordHash: _, ...safeUser } = user;

      // If user registered with email, require email verification. Phone sign-up has no SMS step.
      let emailVerificationRequired = false;
      let emailVerificationCode: string | undefined;

      if (email) {
        emailVerificationRequired = true;
        emailVerificationCode = String(Math.floor(100000 + Math.random() * 900000));

        // Save code for confirm endpoint (stub in-memory storage).
        emailSignupVerificationStore.set(String(user.id), {
          code: emailVerificationCode,
          expiresAt: Date.now() + 15 * 60 * 1000,
        });

        try {
          await sendOtpEmail(email, emailVerificationCode, "email_change");
        } catch (e: any) {
          // Don't leave a half-registered user behind when verification email fails.
          emailSignupVerificationStore.delete(String(user.id));
          try {
            await storage.deleteUser(user.id, { skipRegistrationBlock: true });
          } catch {
            // Ignore deletion failures (best-effort cleanup).
          }
          return res.status(503).json({ message: e?.message ?? "Failed to send verification email" });
        }
      }

      req.login(safeUser as Express.User, (err) => {
        if (err) return next(err);
        return res.json({
          ...safeUser,
          emailVerificationRequired,
          isNewRegistration: true,
          emailVerificationDebugCode:
            process.env.OTP_DEBUG === "1" ? emailVerificationCode : undefined,
        });
      });
    } catch (err: any) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      next(err);
    }
  });

  // Confirm email verification after signup.
  // In this project it uses in-memory store (stub) keyed by userId.
  app.post("/api/auth/email-verify/confirm", requireAuth, async (req, res, next) => {
    try {
      const bodySchema = z.object({
        code: z.string().min(1),
      });
      const body = bodySchema.parse(req.body);

      const userId = req.user!.id;
      const key = String(userId);
      const entry = emailSignupVerificationStore.get(key);

      if (!entry) return res.status(400).json({ message: "No pending email verification. Request a new one." });
      if (Date.now() > entry.expiresAt) {
        emailSignupVerificationStore.delete(key);
        return res.status(400).json({ message: "Code expired. Request a new one." });
      }
      if (entry.code !== body.code.trim()) return res.status(400).json({ message: "Invalid code" });

      await storage.updateUser(userId, { isEmailVerified: true });
      emailSignupVerificationStore.delete(key);
      return res.json({ message: "Email verified", isNewRegistration: true });
    } catch (err) {
      next(err);
    }
  });

  app.post("/api/auth/login", (req, res, next) => {
    passport.authenticate("local", (err: any, user: any, info: any) => {
      if (err) return next(err);
      if (!user) return res.status(401).json({ message: info?.message || "Login failed" });
      req.login(user, (err) => {
        if (err) return next(err);
        return res.json(user);
      });
    })(req, res, next);
  });

  app.post("/api/auth/logout", (req, res) => {
    req.logout((err) => {
      if (err) return res.status(500).json({ message: "Logout failed" });
      res.json({ message: "Logged out" });
    });
  });

  app.get("/api/auth/me", (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Not authenticated" });
    res.json(req.user);
  });

  app.get("/api/auth/phone-registration-policy", (_req, res) => {
    const countries = Array.from(allowedPhoneRegistrationCountries.values());
    return res.json({
      restricted: countries.length > 0,
      allowedCountries: countries,
    });
  });

  function loginExpressUser(req: Request, user: Express.User): Promise<void> {
    return new Promise((resolve, reject) => {
      req.login(user, (err) => (err ? reject(err) : resolve()));
    });
  }

  let telegramBotUsernameCache: string | null | undefined;
  const resolveTelegramBotUsername = async (): Promise<string | null> => {
    const fromEnv = process.env.TELEGRAM_BOT_USERNAME?.trim().replace(/^@/, "");
    if (fromEnv) return fromEnv;
    const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
    if (!token) return null;
    if (telegramBotUsernameCache !== undefined) return telegramBotUsernameCache;
    try {
      const r = await fetch(`https://api.telegram.org/bot${token}/getMe`);
      const j = (await r.json()) as { ok?: boolean; result?: { username?: string } };
      telegramBotUsernameCache =
        j?.ok && j?.result?.username && String(j.result.username).trim()
          ? String(j.result.username).trim()
          : null;
    } catch {
      telegramBotUsernameCache = null;
    }
    return telegramBotUsernameCache;
  };

  app.post("/api/telegram/webhook", async (req, res) => {
    const secret = process.env.TELEGRAM_WEBHOOK_SECRET?.trim();
    if (secret) {
      const header = req.get("X-Telegram-Bot-Api-Secret-Token");
      if (header !== secret) {
        return res.sendStatus(403);
      }
    }
    try {
      await handleTelegramBotWebhook(req.body, storage);
    } catch (e) {
      console.error("[telegram-bot] webhook handler error:", e);
    }
    return res.sendStatus(200);
  });

  async function performTelegramLogin(
    req: Request,
    res: Response,
    next: NextFunction,
    payload: TelegramAuthIdentity,
    ctx: {
      /** For new accounts only: legal acceptance from the client (Telegram login + POST). */
      legalOkForNewUser: boolean;
      referralCode?: string | null;
      welcomeBonusCode?: string | null;
    },
  ): Promise<void> {
    const telegramUserId = String(payload.id);
    const existing = await storage.getUserByTelegramUserId(telegramUserId);
    if (existing) {
      if (existing.blockedUntil && new Date(existing.blockedUntil) > new Date()) {
        res.status(403).json({ message: "Account blocked" });
        return;
      }
      await storage.updateUser(existing.id, {
        lastLoginAt: new Date(),
        failedLoginCount: 0,
        telegramUsername: payload.username?.trim() || existing.telegramUsername || null,
      });
      const fresh = await storage.getUser(existing.id);
      if (!fresh) {
        res.status(500).json({ message: "User not found" });
        return;
      }
      const { passwordHash: _, ...safeUser } = fresh;
      try {
        await loginExpressUser(req, safeUser as Express.User);
      } catch (e) {
        return next(e);
      }
      res.json(safeUser);
      return;
    }

    if (!ctx.legalOkForNewUser) {
      res.status(400).json({
        message: "You must accept the legal terms before signing in with Telegram",
      });
      return;
    }

    let referredByUserId: number | null = null;
    const refRaw = typeof ctx.referralCode === "string" ? ctx.referralCode : "";
    const refNorm = refRaw.trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10);
    if (refNorm.length === 10) {
      const refUser = await storage.getUserByReferralCode(refNorm);
      if (!refUser) {
        res.status(400).json({ message: phoneRegCopy(req).invalidReferralCode });
        return;
      }
      referredByUserId = refUser.id;
    }

    const passwordHash = await bcrypt.hash(
      `telegram:${telegramUserId}:${crypto.randomBytes(24).toString("hex")}`,
      10,
    );

    const user = await storage.createUser({
      email: null,
      phone: null,
      passwordHash,
      role: "CLIENT",
      referredByUserId,
      telegramUserId,
      telegramUsername: payload.username?.trim() || null,
    });

    const welcomeRaw = typeof ctx.welcomeBonusCode === "string" ? ctx.welcomeBonusCode : "";
    const welcomeNorm = welcomeRaw.trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 9);
    if (welcomeNorm.length === 9) {
      const redeemed = await storage.redeemWelcomeBonusCode(welcomeNorm, user.id);
      if (!redeemed) {
        try {
          await storage.deleteUser(user.id, { skipRegistrationBlock: true });
        } catch {
          /* ignore */
        }
        res.status(400).json({ message: phoneRegCopy(req).invalidWelcomeBonusCode });
        return;
      }
    }

    await storage.updateUser(user.id, { lastLoginAt: new Date(), failedLoginCount: 0 });
    const fresh = await storage.getUser(user.id);
    if (!fresh) {
      res.status(500).json({ message: "User not found" });
      return;
    }
    const { passwordHash: __, ...safeUser } = fresh;
    try {
      await loginExpressUser(req, safeUser as Express.User);
    } catch (e) {
      return next(e);
    }
    res.json({ ...safeUser, isNewRegistration: true });
  }

  app.get("/api/auth/telegram-config", async (_req, res) => {
    try {
      const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
      if (!token) {
        return res.json({
          configured: false,
          botUsername: null as string | null,
          botId: null as string | null,
        });
      }
      const botId = telegramBotNumericIdFromToken(token);
      if (!botId) {
        return res.json({
          configured: false,
          botUsername: null as string | null,
          botId: null as string | null,
        });
      }
      const botUsername = await resolveTelegramBotUsername();
      return res.json({
        configured: true,
        botUsername: botUsername ?? null,
        botId,
      });
    } catch {
      return res.json({
        configured: false,
        botUsername: null as string | null,
        botId: null as string | null,
      });
    }
  });

  const telegramAuthBodySchema = z.object({
    id: z.coerce.number().int().positive(),
    first_name: z.string().optional(),
    last_name: z.string().optional(),
    username: z.string().optional(),
    photo_url: z.string().optional(),
    auth_date: z.coerce.number().int(),
    hash: z.string().min(1),
    referralCode: z.string().optional(),
    welcomeBonusCode: z.string().optional(),
    acceptedLegal: z.boolean().optional(),
  });

  const telegramOidcBodySchema = z.object({
    id_token: z.string().min(20),
    referralCode: z.string().optional(),
    welcomeBonusCode: z.string().optional(),
    acceptedLegal: z.boolean().optional(),
  });

  const telegramMiniAppAuthLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 60,
    standardHeaders: true,
    legacyHeaders: false,
  });

  const telegramMiniAppBodySchema = z.object({
    initData: z.string().min(1).max(50_000),
    referralCode: z.string().optional(),
    welcomeBonusCode: z.string().optional(),
    acceptedLegal: z.boolean().optional(),
  });

  app.post("/api/auth/telegram-miniapp", telegramMiniAppAuthLimiter, async (req, res, next) => {
    try {
      const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
      if (!token) {
        return res.status(503).json({ message: "Telegram login is not configured" });
      }
      const body = telegramMiniAppBodySchema.parse(req.body);
      let verified;
      try {
        verified = verifyTelegramWebAppInitData(body.initData, token, { maxAgeSeconds: 86400 });
      } catch (e) {
        if (isTelegramInitDataVerifyError(e)) {
          const code = (e as { code: TelegramInitDataVerifyCode }).code;
          console.warn("[auth/telegram-miniapp] initData verify failed:", code);
          return res.status(401).json({
            message: clientMessageForTelegramInitDataError(code),
            code,
          });
        }
        console.warn("[auth/telegram-miniapp] initData verify unexpected error:", e);
        return res.status(401).json({
          message: "Invalid Telegram init data (server verify). Check server logs.",
          code: "unknown",
        });
      }
      const { user } = verified;
      const refRaw = typeof body.referralCode === "string" ? body.referralCode : "";
      const refNorm = refRaw.trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10);
      const welcomeRaw = typeof body.welcomeBonusCode === "string" ? body.welcomeBonusCode : "";
      const welcomeNorm = welcomeRaw.trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 9);
      await performTelegramLogin(req, res, next, { id: user.id, username: user.username ?? null }, {
        legalOkForNewUser: body.acceptedLegal === true,
        referralCode: refNorm.length === 10 ? refNorm : undefined,
        welcomeBonusCode: welcomeNorm.length === 9 ? welcomeNorm : undefined,
      });
    } catch (err: any) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0]?.message ?? "Invalid request" });
      }
      next(err);
    }
  });

  app.post("/api/auth/telegram", async (req, res, next) => {
    try {
      const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
      if (!token) {
        return res.status(503).json({ message: "Telegram login is not configured" });
      }
      const botId = telegramBotNumericIdFromToken(token);
      if (!botId) {
        return res.status(503).json({ message: "Telegram login is not configured" });
      }

      const rawBody = req.body;
      if (rawBody && typeof rawBody === "object" && typeof (rawBody as { id_token?: unknown }).id_token === "string") {
        const body = telegramOidcBodySchema.parse(rawBody);
        let identity: { telegramUserId: number; username: string | null };
        try {
          identity = await verifyTelegramOidcIdToken(body.id_token, botId);
        } catch {
          return res.status(401).json({ message: "Invalid Telegram session" });
        }
        const refRaw = typeof body.referralCode === "string" ? body.referralCode : "";
        const refNorm = refRaw.trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10);
        const welcomeRaw = typeof body.welcomeBonusCode === "string" ? body.welcomeBonusCode : "";
        const welcomeNorm = welcomeRaw.trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 9);
        await performTelegramLogin(
          req,
          res,
          next,
          { id: identity.telegramUserId, username: identity.username },
          {
            legalOkForNewUser: body.acceptedLegal === true,
            referralCode: refNorm.length === 10 ? refNorm : undefined,
            welcomeBonusCode: welcomeNorm.length === 9 ? welcomeNorm : undefined,
          },
        );
        return;
      }

      const body = telegramAuthBodySchema.parse(req.body);
      const widgetPayload: TelegramWidgetAuthPayload = {
        id: body.id,
        first_name: body.first_name,
        last_name: body.last_name,
        username: body.username,
        photo_url: body.photo_url,
        auth_date: body.auth_date,
        hash: body.hash,
      };
      if (!verifyTelegramWidgetAuth(widgetPayload, token)) {
        return res.status(401).json({ message: "Invalid Telegram auth data" });
      }

      const refRaw = typeof body.referralCode === "string" ? body.referralCode : "";
      const refNorm = refRaw.trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10);
      const welcomeRaw = typeof body.welcomeBonusCode === "string" ? body.welcomeBonusCode : "";
      const welcomeNorm = welcomeRaw.trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 9);

      await performTelegramLogin(req, res, next, widgetPayload, {
        legalOkForNewUser: body.acceptedLegal === true,
        referralCode: refNorm.length === 10 ? refNorm : undefined,
        welcomeBonusCode: welcomeNorm.length === 9 ? welcomeNorm : undefined,
      });
    } catch (err: any) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0]?.message ?? "Invalid request" });
      }
      next(err);
    }
  });

  const googleAuthBodySchema = z.object({
    idToken: z.string().min(20),
    acceptedLegal: z.boolean().optional(),
    referralCode: z.string().optional(),
    welcomeBonusCode: z.string().optional(),
  });

  const appleAuthBodySchema = z.object({
    identityToken: z.string().min(20),
    acceptedLegal: z.boolean().optional(),
    referralCode: z.string().optional(),
    welcomeBonusCode: z.string().optional(),
    user: z
      .object({
        email: z.string().email().optional(),
        name: z
          .object({
            firstName: z.string().optional(),
            lastName: z.string().optional(),
          })
          .optional(),
      })
      .optional(),
  });

  function parseSocialReferral(raw: string | undefined): string | undefined {
    const refNorm = (raw ?? "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10);
    return refNorm.length === 10 ? refNorm : undefined;
  }

  function parseSocialWelcomeBonus(raw: string | undefined): string | undefined {
    const norm = (raw ?? "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 9);
    return norm.length === 9 ? norm : undefined;
  }

  function socialAuthMessages(req: Request) {
    const copy = phoneRegCopy(req);
    return {
      invalidReferralMessage: copy.invalidReferralCode,
      invalidWelcomeBonusMessage: copy.invalidWelcomeBonusCode,
      legalRequiredMessage:
        "You must accept the legal terms before signing in with Google or Apple",
    };
  }

  app.get("/api/auth/google-config", (_req, res) => {
    const clientId = getGoogleClientId();
    res.json({ configured: Boolean(clientId), clientId: clientId ?? null });
  });

  app.get("/api/auth/apple-config", (_req, res) => {
    const clientId = getAppleClientId();
    res.json({ configured: Boolean(clientId), clientId: clientId ?? null });
  });

  app.post("/api/auth/google", async (req, res, next) => {
    try {
      if (!getGoogleClientId()) {
        return res.status(503).json({ message: "Google sign-in is not configured" });
      }
      const body = googleAuthBodySchema.parse(req.body);
      let identity;
      try {
        identity = await verifyGoogleIdToken(body.idToken);
      } catch {
        return res.status(401).json({ message: "Invalid Google session" });
      }
      const msgs = socialAuthMessages(req);
      await performSocialAuthLogin(
        req,
        res,
        next,
        storage,
        loginExpressUser,
        {
          provider: "google",
          subject: identity.sub,
          email: identity.email,
          emailVerified: identity.emailVerified,
          displayName: identity.name,
        },
        {
          legalOkForNewUser: body.acceptedLegal === true,
          referralCode: parseSocialReferral(body.referralCode),
          welcomeBonusCode: parseSocialWelcomeBonus(body.welcomeBonusCode),
          ...msgs,
        },
      );
    } catch (err: unknown) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0]?.message ?? "Invalid request" });
      }
      next(err);
    }
  });

  app.post("/api/auth/apple", async (req, res, next) => {
    try {
      if (!getAppleClientId()) {
        return res.status(503).json({ message: "Apple sign-in is not configured" });
      }
      const body = appleAuthBodySchema.parse(req.body);
      let tokenIdentity;
      try {
        tokenIdentity = await verifyAppleIdentityToken(body.identityToken);
      } catch {
        return res.status(401).json({ message: "Invalid Apple session" });
      }
      const firstTimeEmail =
        typeof body.user?.email === "string" ? body.user.email.trim().toLowerCase() : null;
      const email = tokenIdentity.email ?? firstTimeEmail;
      const emailVerified = tokenIdentity.emailVerified || Boolean(firstTimeEmail);
      const nameParts = [
        body.user?.name?.firstName?.trim(),
        body.user?.name?.lastName?.trim(),
      ].filter(Boolean);
      const displayName = nameParts.length > 0 ? nameParts.join(" ") : null;
      const msgs = socialAuthMessages(req);
      await performSocialAuthLogin(
        req,
        res,
        next,
        storage,
        loginExpressUser,
        {
          provider: "apple",
          subject: tokenIdentity.sub,
          email,
          emailVerified,
          displayName,
        },
        {
          legalOkForNewUser: body.acceptedLegal === true,
          referralCode: parseSocialReferral(body.referralCode),
          welcomeBonusCode: parseSocialWelcomeBonus(body.welcomeBonusCode),
          ...msgs,
        },
      );
    } catch (err: unknown) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0]?.message ?? "Invalid request" });
      }
      next(err);
    }
  });

  app.get("/api/reviews", async (req, res, next) => {
    try {
      const parsedLimit = Number(req.query.limit);
      const limit = Number.isFinite(parsedLimit) ? parsedLimit : 12;
      const reviews = await storage.getPublicSiteReviews(limit);
      return res.json(reviews);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/reviews/me", requireAuth, async (req, res, next) => {
    try {
      const userId = (req.user as any).id as number;
      const review = await storage.getUserSiteReview(userId);
      return res.json(review ?? null);
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/reviews", requireAuth, async (req, res, next) => {
    try {
      const userId = (req.user as any).id as number;
      const data = insertSiteReviewSchema.parse(req.body);
      const review = await storage.upsertUserSiteReview(userId, data);
      return res.json(review);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/admin/reviews", requireAdmin, async (_req, res, next) => {
    try {
      const rows = await storage.getAdminSiteReviews(500);
      return res.json(rows);
    } catch (error) {
      next(error);
    }
  });

  app.patch("/api/admin/reviews/:id", requireAdmin, async (req, res, next) => {
    try {
      const id = parseRouteParamId(req.params.id);
      if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ message: "Invalid review id" });
      }
      const body = z
        .object({
          isPublic: z.boolean().optional(),
          adminReply: z.string().max(2000).nullable().optional(),
        })
        .parse(req.body);
      const updated = await storage.adminUpdateSiteReview(id, {
        isPublic: body.isPublic,
        adminReply: body.adminReply,
      });
      if (!updated) return res.status(404).json({ message: "Review not found" });
      return res.json(updated);
    } catch (error) {
      next(error);
    }
  });

  app.delete("/api/admin/reviews/:id", requireAdmin, async (req, res, next) => {
    try {
      const id = parseRouteParamId(req.params.id);
      if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ message: "Invalid review id" });
      }
      const ok = await storage.adminDeleteSiteReview(id);
      if (!ok) return res.status(404).json({ message: "Review not found" });
      return res.json({ ok: true });
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/auth/password-reset/request", async (req, res, next) => {
    try {
      const bodySchema = z.object({
        method: z.enum(["email", "phone"]),
        contact: z.string().min(1),
      });

      const body = bodySchema.parse(req.body);
      const normalizedContact = body.method === "phone"
        ? normalizePhone(body.contact)
        : body.contact.trim().toLowerCase();

      const key = `${body.method}:${normalizedContact}`;

      const user = body.method === "phone"
        ? await storage.getUserByPhone(normalizedContact)
        : await storage.getUserByEmail(normalizedContact);

      // For stub mode: code only exists in server memory. If user doesn't exist, we still return success.
      const code = user ? String(Math.floor(100000 + Math.random() * 900000)) : undefined;
      if (code) {
        if (body.method === "email") {
          await sendOtpEmail(normalizedContact, code, "password_reset");
        } else {
          try {
            await sendCustomOtpSms(toE164Phone(normalizedContact), normalizedContact, code);
          } catch (e: any) {
            if (isSmsCustomBodyNotSupportedError(e)) {
              return res.status(503).json({ message: phoneRegCopy(req).smsCustomBodyNotSupported });
            }
            if (isSmsNotConfiguredError(e)) {
              return res.status(503).json({ message: phoneRegCopy(req).smsNotConfigured });
            }
            console.error("[sms] password-reset phone failed", e);
            return res.status(503).json({ message: phoneRegCopy(req).smsSendFailed });
          }
        }

        passwordResetStore.set(key, { code, expiresAt: Date.now() + 15 * 60 * 1000 });
      }

      res.json({
        message: body.method === "email" ? "If the account exists, the code has been sent" : "If the account exists, the code has been sent",
        debugCode: process.env.OTP_DEBUG === "1" ? code : undefined,
      });
    } catch (err) { next(err); }
  });

  app.post("/api/auth/password-reset/confirm", async (req, res, next) => {
    try {
      const bodySchema = z.object({
        method: z.enum(["email", "phone"]),
        contact: z.string().min(1),
        code: z.string().min(1),
        newPassword: z.string()
          .min(6, "Password must be at least 6 characters")
          .regex(/[a-zA-Z]/, "Password must contain at least one letter")
          .regex(/[0-9]/, "Password must contain at least one number"),
      });

      const body = bodySchema.parse(req.body);
      const normalizedContact = body.method === "phone"
        ? normalizePhone(body.contact)
        : body.contact.trim().toLowerCase();

      const key = `${body.method}:${normalizedContact}`;
      const entry = passwordResetStore.get(key);

      if (!entry) return res.status(400).json({ message: "Invalid or expired code" });
      if (Date.now() > entry.expiresAt) {
        passwordResetStore.delete(key);
        return res.status(400).json({ message: "Invalid or expired code" });
      }
      if (entry.code !== body.code) return res.status(400).json({ message: "Invalid code" });

      const user = body.method === "phone"
        ? await storage.getUserByPhone(normalizedContact)
        : await storage.getUserByEmail(normalizedContact);

      if (!user) return res.status(404).json({ message: "User not found" });

      const passwordHash = await bcrypt.hash(body.newPassword, 10);
      await storage.updateUser(user.id, { passwordHash });
      passwordResetStore.delete(key);

      res.json({ message: "Password updated" });
    } catch (err) { next(err); }
  });

  app.get("/api/account", requireAuth, async (req, res, next) => {
    try {
      const user = await storage.getUser(req.user!.id);
      if (!user) return res.status(404).json({ message: "User not found" });
      const referral = await storage.getReferralStatsForUser(user.id);
      res.json({
        email: user.email,
        phone: user.phone,
        preferredPaymentMethod: user.preferredPaymentMethod,
        cardBrand: user.cardBrand,
        cardLast4: user.cardLast4,
        referralCode: referral.referralCode,
        referralInvitedCount: referral.invitedCount,
        referralRewardedCount: referral.rewardedReferralsCount,
        referralUnitsEarned: referral.unitsEarnedFromReferrals,
        referralNextPercent: referral.nextReferralPercent,
        referralNextTierPercent: referral.nextTierPercent,
        referralAdminBonusPercent: referral.nextAdminBonusPercent,
      });
    } catch (err) { next(err); }
  });

  app.put("/api/account/password", requireAuth, async (req, res, next) => {
    try {
      const bodySchema = z.object({
        currentPassword: z.string().min(1),
        newPassword: z.string()
          .min(6, "Password must be at least 6 characters")
          .regex(/[a-zA-Z]/, "Password must contain at least one letter")
          .regex(/[0-9]/, "Password must contain at least one number"),
      });
      const body = bodySchema.parse(req.body);

      const user = await storage.getUser(req.user!.id);
      if (!user) return res.status(404).json({ message: "User not found" });

      const valid = await bcrypt.compare(body.currentPassword, user.passwordHash);
      if (!valid) return res.status(400).json({ message: "Current password is invalid" });

      const passwordHash = await bcrypt.hash(body.newPassword, 10);
      await storage.updateUser(user.id, { passwordHash });

      res.json({ message: "Password updated" });
    } catch (err) { next(err); }
  });

  const contactFieldSchema = z.enum(["email", "phone"]);

  const sendOtpEmail = async (toEmail: string, code: string, purpose: "password_reset" | "email_change"): Promise<void> => {
    const { fromEmail } = configureSendGridClient();

    const appOrigin = resolvePublicAppOrigin() ?? "";
    const subject = purpose === "password_reset" ? "Your password reset code" : "Your verification code";

    const text = [
      `Your verification code is: ${code}`,
      "",
      "This code will expire in 15 minutes.",
      appOrigin ? `If you did not request this, you can ignore this email. (${appOrigin})` : "If you did not request this, you can ignore this email.",
    ].join("\n");

    const html = `
      <div>
        <p>Your verification code is:</p>
        <p style="font-size: 22px; font-weight: 700; letter-spacing: 0.1em;">${code}</p>
        <p>This code will expire in 15 minutes.</p>
      </div>
    `;

    try {
      const msg = {
        to: toEmail,
        from: fromEmail,
        subject,
        text,
        html,
      };
      const [result] = await sgMail.send(msg);
      console.log("[sendgrid] otp email sent", {
        to: toEmail,
        from: fromEmail,
        purpose,
        messageId: (result as { messageId?: string })?.messageId,
      });
    } catch (err: unknown) {
      throw logAndWrapSendGridError(err, { to: toEmail, from: fromEmail, purpose });
    }
  };

  const sendContactInquiryEmail = async (payload: {
    name: string;
    email: string;
    phone: string;
    message: string;
    source?: "contact_page" | "support_chat";
  }): Promise<void> => {
    const { fromEmail } = configureSendGridClient();
    const toEmail = process.env.CONTACT_FORM_TO_EMAIL?.trim() || SITE_CONTACT_EMAIL;

    const esc = (s: string) =>
      s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    const { name, email, phone, message, source } = payload;
    const subjectBase =
      source === "support_chat" ? `[SpinStrategy] Support chat: ${name}` : `[SpinStrategy] Contact: ${name}`;
    const subject = subjectBase.slice(0, 998);
    const text = [
      `Name: ${name}`,
      `Email: ${email}`,
      `Phone: ${phone || "(not provided)"}`,
      "",
      message,
    ].join("\n");

    const html = `
      <div style="font-family: system-ui, sans-serif; line-height: 1.5;">
        <p><strong>Name:</strong> ${esc(name)}</p>
        <p><strong>Email:</strong> ${esc(email)}</p>
        <p><strong>Phone:</strong> ${esc(phone || "(not provided)")}</p>
        <hr />
        <pre style="white-space: pre-wrap; font-family: inherit;">${esc(message)}</pre>
      </div>
    `;

    try {
      const msg = {
        to: toEmail,
        from: fromEmail,
        replyTo: email,
        subject,
        text,
        html,
      };
      const [result] = await sgMail.send(msg);
      console.log("[sendgrid] contact form sent", {
        to: toEmail,
        from: fromEmail,
        replyTo: email,
        messageId: (result as { messageId?: string })?.messageId,
      });
    } catch (err: unknown) {
      throw logAndWrapSendGridError(err, { to: toEmail, from: fromEmail, purpose: "contact_form" });
    }
  };

  const supportChatLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 40,
    standardHeaders: true,
    legacyHeaders: false,
  });

  const supportChatSchema = z.object({
    messages: z
      .array(
        z.object({
          role: z.enum(["user", "assistant"]),
          content: z.string().min(1).max(8000),
        }),
      )
      .min(1)
      .max(28),
    locale: z.string().max(24).optional(),
  });

  app.post("/api/support/chat", supportChatLimiter, async (req, res, next) => {
    try {
      const body = supportChatSchema.parse(req.body);
      const result = await runSupportChat(body.messages as SupportChatMessage[], body.locale ?? "en");
      res.json(result);
    } catch (err: any) {
      if (err?.name === "ZodError") {
        return res.status(400).json({ message: "Invalid chat payload" });
      }
      next(err);
    }
  });

  app.post("/api/contact", async (req, res, next) => {
    try {
      const body = contactFormSchema.parse(req.body);
      await sendContactInquiryEmail({
        name: body.name.trim(),
        email: body.email.trim().toLowerCase(),
        phone: (body.phone ?? "").trim(),
        message: body.message.trim(),
        source: body.source,
      });
      res.json({ ok: true });
    } catch (err: any) {
      if (err?.name === "ZodError") {
        return res.status(400).json({ message: "Invalid form data" });
      }
      const msg = String(err?.message ?? err);
      if (msg.includes("SendGrid is not configured")) {
        return res.status(503).json({ message: "Email is not configured on the server." });
      }
      console.error("[contact] send failed", err);
      return res.status(503).json({ message: "Failed to send message. Please try again later." });
    }
  });

  app.post("/api/account/contact-change/request", requireAuth, async (req, res, next) => {
    try {
      const bodySchema = z.object({
        field: contactFieldSchema,
        value: z.string().min(1, "Value is required"),
      });
      const body = bodySchema.parse(req.body);
      const userId = req.user!.id;
      const user = await storage.getUser(userId);
      if (!user) return res.status(404).json({ message: "User not found" });

      let normalizedValue: string;
      if (body.field === "email") {
        const email = z.string().email("Invalid email address").parse(body.value.trim().toLowerCase());
        normalizedValue = email;
        if ((user.email ?? "").trim().toLowerCase() === normalizedValue) {
          return res.status(400).json({ message: "This is already your email" });
        }
        const existing = await storage.getUserByEmail(normalizedValue);
        if (existing && existing.id !== userId) {
          return res.status(400).json({ message: "Email already in use" });
        }
      } else {
        const raw = body.value.trim();
        z.string()
          .regex(/^\+?[0-9][0-9\s\-]{6,20}$/, "Invalid phone number")
          .parse(raw);
        normalizedValue = normalizePhone(raw);
        if (normalizedValue.length < 7) {
          return res.status(400).json({ message: "Phone number is too short" });
        }
        if ((user.phone ?? "") === normalizedValue) {
          return res.status(400).json({ message: "This is already your phone number" });
        }
        const existing = await storage.getUserByPhone(normalizedValue);
        if (existing && existing.id !== userId) {
          return res.status(400).json({ message: "Phone already in use" });
        }
      }

      const code = String(Math.floor(100000 + Math.random() * 900000));
      const key = `${userId}:${body.field}`;

      if (body.field === "email") {
        await sendOtpEmail(normalizedValue, code, "email_change");
      } else {
        try {
          await sendCustomOtpSms(toE164Phone(normalizedValue), normalizedValue, code);
        } catch (e: any) {
          if (isSmsCustomBodyNotSupportedError(e)) {
            return res.status(503).json({ message: phoneRegCopy(req).smsCustomBodyNotSupported });
          }
          if (isSmsNotConfiguredError(e)) {
            return res.status(503).json({ message: phoneRegCopy(req).smsNotConfigured });
          }
          console.error("[sms] contact-change phone failed", e);
          return res.status(503).json({ message: phoneRegCopy(req).smsSendFailed });
        }
      }

      accountContactChangeStore.set(key, {
        code,
        expiresAt: Date.now() + 15 * 60 * 1000,
        normalizedValue,
      });

      res.json({
        message: "Verification code sent",
        debugCode: process.env.OTP_DEBUG === "1" ? code : undefined,
      });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0]?.message ?? "Invalid input" });
      }
      next(err);
    }
  });

  app.post("/api/account/contact-change/confirm", requireAuth, async (req, res, next) => {
    try {
      const bodySchema = z.object({
        field: contactFieldSchema,
        value: z.string().min(1),
        code: z.string().min(1, "Code is required"),
      });
      const body = bodySchema.parse(req.body);
      const userId = req.user!.id;
      const key = `${userId}:${body.field}`;

      let normalizedValue: string;
      if (body.field === "email") {
        normalizedValue = z.string().email().parse(body.value.trim().toLowerCase());
      } else {
        const raw = body.value.trim();
        z.string()
          .regex(/^\+?[0-9][0-9\s\-]{6,20}$/, "Invalid phone number")
          .parse(raw);
        normalizedValue = normalizePhone(raw);
      }

      const entry = accountContactChangeStore.get(key);
      if (!entry) {
        return res.status(400).json({ message: "No pending change. Request a new code." });
      }
      if (Date.now() > entry.expiresAt) {
        accountContactChangeStore.delete(key);
        return res.status(400).json({ message: "Code expired. Request a new code." });
      }
      if (entry.normalizedValue !== normalizedValue) {
        return res.status(400).json({ message: "Value does not match the pending change" });
      }
      if (entry.code !== body.code.trim()) {
        return res.status(400).json({ message: "Invalid code" });
      }

      if (body.field === "email") {
        await storage.updateUser(userId, { email: normalizedValue, isEmailVerified: false });
      } else {
        await storage.updateUser(userId, { phone: normalizedValue });
      }
      accountContactChangeStore.delete(key);
      res.json({ message: body.field === "email" ? "Email updated" : "Phone updated" });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0]?.message ?? "Invalid input" });
      }
      next(err);
    }
  });

  app.put("/api/account/payment-method", requireAuth, async (req, res, next) => {
    try {
      const bodySchema = z.object({
        preferredPaymentMethod: z.enum(["CARD", "CRYPTO"]),
        cardBrand: z.string().min(1).optional(),
        cardLast4: z.string().min(1).optional(),
      });
      const body = bodySchema.parse(req.body);

      const update: any = { preferredPaymentMethod: body.preferredPaymentMethod };
      if (body.preferredPaymentMethod === "CARD") {
        if (body.cardBrand) update.cardBrand = body.cardBrand;
        if (body.cardLast4) update.cardLast4 = body.cardLast4;
      }

      await storage.updateUser(req.user!.id, update);
      res.json({ message: "Payment method updated" });
    } catch (err) { next(err); }
  });

  app.get("/api/wallet", requireAuth, async (req, res, next) => {
    try {
      const wallet = await storage.getWallet(req.user!.id);
      res.json(wallet);
    } catch (err) { next(err); }
  });

  app.post("/api/topups", requireAuth, async (req, res, next) => {
    try {
      // Legacy endpoint that credited the wallet immediately (no payment gateway).
      // Disabled in production — real top-ups must go through Esmartlink / DV.net flows.
      if (process.env.ALLOW_UNSAFE_DIRECT_TOPUPS !== "true") {
        return res.status(403).json({
          message:
            "Direct top-up is disabled. Use the payment page (/payment) to add units after card or crypto payment.",
        });
      }
      const { unitsAmount, paymentMethod, cardBrand, cardLast4 } = req.body;
      if (!unitsAmount || unitsAmount < 10) {
        return res.status(400).json({ message: "Minimum 10 units" });
      }
      const method = paymentMethod ? topupMethodSchema.parse(paymentMethod) : "CARD";
      const topup = await storage.createTopup(req.user!.id, unitsAmount, {
        note: "Self top-up",
        paymentMethod: method,
      });

      // Stub card binding: store brand/last4 when user tops up with CARD.
      const update: any = { preferredPaymentMethod: method };
      if (method === "CARD") {
        if (typeof cardBrand === "string" && cardBrand.trim()) update.cardBrand = cardBrand.trim();
        if (typeof cardLast4 === "string" && cardLast4.trim()) update.cardLast4 = cardLast4.trim();
      }
      if (Object.keys(update).length > 0) {
        await storage.updateUser(req.user!.id, update);
      }

      res.json(topup);
    } catch (err) { next(err); }
  });

  app.get("/api/topups", requireAuth, async (req, res, next) => {
    try {
      const topups = await storage.getTopups(req.user!.id);
      res.json(topups);
    } catch (err) { next(err); }
  });

  /** Issue a 9-char welcome bonus code for guest promo banner (24h validity). */
  app.get("/api/billing/welcome-bonus-code", async (_req, res, next) => {
    try {
      const code = await storage.issueWelcomeBonusCode();
      res.json({ code });
    } catch (err) {
      next(err);
    }
  });

  /** Promo pop-up timing and bonus percent (public). */
  app.get("/api/billing/promo-popup", async (_req, res, next) => {
    try {
      const s = await storage.getSettings();
      const delayRaw = s.promoPopupDelaySeconds ?? 3;
      const delaySeconds = Number.isFinite(delayRaw)
        ? Math.max(0, Math.min(120, Math.round(delayRaw)))
        : 3;
      const bonusPercent = Math.max(
        0,
        Math.min(200, Math.round(s.firstTopupBonusPercent ?? 100)),
      );
      res.json({
        enabled: s.promoPopupEnabled !== false,
        delaySeconds,
        bonusPercent,
      });
    } catch (err) {
      next(err);
    }
  });

  /** Per-user promo top-up link code and first top-up bonus eligibility. */
  app.get("/api/account/promo-topup", requireAuth, async (req, res, next) => {
    try {
      const status = await storage.getPromoTopupStatus(req.user!.id);
      res.json({
        ...status,
        paymentPath: `/payment?pt=${encodeURIComponent(status.promoTopupCode)}`,
      });
    } catch (err) {
      next(err);
    }
  });

  /** Public minimum unit amounts for card vs crypto (checkout + top-up page). */
  app.get("/api/billing/min-units", async (_req, res, next) => {
    try {
      const s = await storage.getSettings();
      const freeflow = getFreeflowConfig();
      const siteCardMin = Math.max(1, s.minUnitsPurchaseCard);
      const ffMinUnits = freeflow ? freeflowMinUnits(freeflow) : null;
      res.json({
        minUnitsPurchaseCard: siteCardMin,
        minUnitsPurchaseCrypto: Math.max(1, s.minUnitsPurchaseCrypto),
        minUnitsPurchaseCardFreeflow:
          ffMinUnits != null ? Math.max(siteCardMin, ffMinUnits) : null,
        freeflowMinFiatRub: freeflow?.minFiatRub ?? null,
      });
    } catch (err) {
      next(err);
    }
  });

  /** Card payment options (FreeFlow RUB methods + legacy DOKU/Pakar IDR). */
  app.get("/api/billing/card-methods", async (_req, res, next) => {
    try {
      const methods = await listAvailableCardPaymentMethods();
      const legacy = resolveCardPaymentProvider();
      const freeflow = getFreeflowConfig();
      const exchangeRateUsdtRub =
        freeflow != null ? await fetchFreeflowExchangeRate(freeflow) : null;
      res.json({
        methods,
        configured: methods.length > 0,
        legacyProvider: legacy,
        rubMultiplier: freeflow?.amountMultiplier ?? null,
        freeflowMinFiatRub: freeflow?.minFiatRub ?? null,
        freeflowMinUnits: freeflow ? freeflowMinUnits(freeflow) : null,
        exchangeRateUsdtRub,
        paymentMethodsSyncedFromApi:
          process.env.FREEFLOW_SYNC_PAYMENT_METHODS?.trim() === "1" ||
          process.env.FREEFLOW_SYNC_PAYMENT_METHODS?.trim()?.toLowerCase() === "true",
      });
    } catch (err) {
      next(err);
    }
  });

  /** Which card acquirer is active (DOKU preferred when configured). */
  app.get("/api/billing/card-provider", async (_req, res, next) => {
    try {
      const methods = await listAvailableCardPaymentMethods();
      const legacy = resolveCardPaymentProvider();
      res.json({
        provider: legacy,
        configured: methods.length > 0,
        methods,
      });
    } catch (err) {
      next(err);
    }
  });

  /** Admin: FreeFlow connectivity (methods, rate) — no secrets. */
  app.get("/api/admin/billing/freeflow-health", requireAdmin, async (_req, res, next) => {
    try {
      const config = getFreeflowConfig();
      if (!config) {
        return res.json({
          configured: false,
          hints: [
            "Set FREEFLOW_API_TOKEN, FREEFLOW_SHOP_ID, FREEFLOW_SECRET1, FREEFLOW_SECRET2 on Render.",
            "See docs/FREEFLOW_SETUP.md",
          ],
        });
      }
      const [methodsFromApi, exchangeRateUsdtRub] = await Promise.all([
        fetchFreeflowPaymentMethodsFromApi(config),
        fetchFreeflowExchangeRate(config),
      ]);
      return res.json({
        configured: true,
        shopId: config.shopId,
        fiatCurrency: config.fiatCurrency,
        amountMultiplier: config.amountMultiplier,
        minFiatRub: config.minFiatRub,
        envPaymentMethods: config.paymentMethods,
        apiPaymentMethods: methodsFromApi,
        exchangeRateUsdtRub,
        syncPaymentMethodsFromApi:
          process.env.FREEFLOW_SYNC_PAYMENT_METHODS?.trim() === "1" ||
          process.env.FREEFLOW_SYNC_PAYMENT_METHODS?.trim()?.toLowerCase() === "true",
      });
    } catch (err) {
      next(err);
    }
  });

  /** Admin: FreeFlow order status by topup id, internal_id (TOPUP-…), or FreeFlow order_id. */
  app.get("/api/admin/billing/freeflow-order", requireAdmin, async (req, res, next) => {
    try {
      const config = getFreeflowConfig();
      if (!config) {
        return res.status(503).json({ message: "FreeFlow not configured" });
      }
      const topupIdRaw = req.query.topupId;
      const internalIdQ = typeof req.query.internalId === "string" ? req.query.internalId.trim() : "";
      const orderIdQ = typeof req.query.orderId === "string" ? req.query.orderId.trim() : "";

      let internalId = internalIdQ;
      let orderId = orderIdQ;

      if (topupIdRaw != null && String(topupIdRaw).trim()) {
        const topupId = parseInt(String(topupIdRaw), 10);
        if (!Number.isFinite(topupId)) {
          return res.status(400).json({ message: "Invalid topupId" });
        }
        const topup = await storage.getTopupById(topupId);
        if (!topup) return res.status(404).json({ message: "Top-up not found" });
        const tokens = parseFreeflowNoteTokens(topup.note);
        internalId = tokens.internalId ?? internalId;
        orderId = tokens.orderId ?? orderId;
      }

      let order = orderId ? await getFreeflowPayInOrder(config, orderId) : null;
      if (!order && internalId) {
        order = await getFreeflowPayInOrderByInternal(config, internalId);
      }
      if (!order) {
        return res.status(404).json({ message: "FreeFlow order not found" });
      }
      return res.json({ order, internalId: order.internalId || internalId, orderId: order.orderId });
    } catch (err) {
      next(err);
    }
  });

  /** Admin: cancel FreeFlow pay-in (processing/created) and expire local PENDING topup. */
  app.post("/api/admin/billing/freeflow-order/cancel", requireAdmin, async (req, res, next) => {
    try {
      const config = getFreeflowConfig();
      if (!config) {
        return res.status(503).json({ message: "FreeFlow not configured" });
      }
      const bodySchema = z.object({
        topupId: z.coerce.number().int().positive().optional(),
        orderId: z.string().trim().optional(),
      });
      const body = bodySchema.parse(req.body ?? {});

      let orderId = body.orderId ?? "";
      let topup = body.topupId != null ? await storage.getTopupById(body.topupId) : null;
      if (topup) {
        const tokens = parseFreeflowNoteTokens(topup.note);
        orderId = tokens.orderId ?? orderId;
      }
      if (!orderId) {
        return res.status(400).json({ message: "orderId or topupId with freeflow:id required" });
      }

      const cancelled = await cancelFreeflowPayInOrder(config, orderId);
      if (!cancelled) {
        return res.status(502).json({ message: "FreeFlow cancel failed" });
      }
      if (topup && topup.status === "PENDING") {
        await storage.expireTopupById(topup.id, {
          note: `${topup.note ?? ""} admin-cancelled`.trim(),
        });
      }
      return res.json({ ok: true, order: cancelled });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0]?.message ?? "Invalid body" });
      }
      next(err);
    }
  });

  /** Admin: open FreeFlow dispute for an order (payment not credited). */
  app.post("/api/admin/billing/freeflow-dispute", requireAdmin, async (req, res, next) => {
    try {
      const config = getFreeflowConfig();
      if (!config) {
        return res.status(503).json({ message: "FreeFlow not configured" });
      }
      const bodySchema = z.object({
        topupId: z.coerce.number().int().positive().optional(),
        orderId: z.string().trim().optional(),
        appealKind: z.enum(["pay_in_research", "pay_in_recalculate"]),
        description: z.string().trim().optional(),
        finalAmount: z.string().trim().min(1),
        filesBase64: z.array(z.string()).optional(),
      });
      const body = bodySchema.parse(req.body ?? {});

      let orderId = body.orderId ?? "";
      if (body.topupId != null) {
        const topup = await storage.getTopupById(body.topupId);
        if (!topup) return res.status(404).json({ message: "Top-up not found" });
        orderId = parseFreeflowNoteTokens(topup.note).orderId ?? orderId;
      }
      if (!orderId) {
        return res.status(400).json({ message: "orderId or topupId with freeflow:id required" });
      }

      const dispute = await createFreeflowDispute(config, {
        orderId,
        appealKind: body.appealKind,
        description: body.description,
        finalAmount: body.finalAmount,
        filesBase64: body.filesBase64,
      });
      if (!dispute) {
        return res.status(502).json({ message: "FreeFlow dispute create failed" });
      }
      return res.json({ ok: true, dispute });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0]?.message ?? "Invalid body" });
      }
      next(err);
    }
  });

  /** Admin: DOKU env sanity check (no secrets returned). */
  app.get("/api/admin/billing/doku-health", requireAdmin, (_req, res) => {
    const config = getDokuConfig();
    if (!config) {
      return res.json({
        configured: false,
        warnings: ["Set DOKU_CLIENT_ID (BRN-…) and DOKU_SECRET_KEY (SK-…) on the server."],
      });
    }
    const warnings = getDokuCredentialWarnings(config.clientId, config.secretKey);
    return res.json({
      configured: true,
      environment: config.environment,
      baseUrl: config.baseUrl,
      clientIdPreview: maskDokuClientId(config.clientId),
      secretKeyPreview: config.secretKey.startsWith("SK-")
        ? `${config.secretKey.slice(0, 6)}…`
        : "***",
      warnings,
    });
  });

  /**
   * Creates a DV.net payment wallet and returns pay_url.
   * store_external_id MUST be the logged-in user's id (string) so
   * /api/dvnet/webhook/success can credit the correct account.
   *
   * Two modes:
   * - Form without API: set DVNET_PAY_STORE_PREFIX to the URL through the store UUID, e.g.
   *   https://cloud.dv.net/pay/store/f05f5a40-288e-4b5e-95cb-5bb33fa5cd69
   *   (no trailing slash). payUrl becomes PREFIX/{userId} per DV.net docs.
   * - API: DVNET_API_BASE + DVNET_API_KEY → POST /api/v1/external/wallet
   *
   * Return URLs for DV.net redirects: success → /payment/crypto/result?status=success,
   * cancel → …?status=cancelled. Set APP_PUBLIC_URL or rely on RENDER_EXTERNAL_URL on Render.
   *
   * Registered as both /api/payments/dvnet/create and /api/payments/crypto/create.
   */
  const createDvnetPaymentWallet = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const bodySchema = z.object({
        amount: z.union([z.string().min(1), z.number()]),
      });
      const parsedBody = bodySchema.parse(req.body);

      const settings = await storage.getSettings();
      const minCrypto = Math.max(1, settings.minUnitsPurchaseCrypto);
      const rawAmt = parsedBody.amount;
      const units =
        typeof rawAmt === "string"
          ? parseInt(String(rawAmt).trim(), 10)
          : Math.floor(Number(rawAmt));
      if (!Number.isFinite(units) || units < minCrypto) {
        return res.status(400).json({
          message: `Minimum crypto top-up is ${minCrypto} units`,
        });
      }

      const storeExternalId = String(req.user!.id);

      const payStorePrefix = process.env.DVNET_PAY_STORE_PREFIX?.trim().replace(/\/$/, "");
      if (payStorePrefix) {
        const u = new URL(`${payStorePrefix}/${encodeURIComponent(storeExternalId)}`);
        // DV.net "form without API" demo passes the payment amount via URL query params.
        // We set it so that user's chosen units == amount in USD (1:1).
        u.searchParams.set("amount", String(units));
        u.searchParams.set("store_external_id", storeExternalId);
        const origin = resolvePublicAppOrigin() ?? resolveRequestOrigin(req);
        if (origin) {
          const { success, cancel } = buildCryptoReturnUrls(origin);
          u.searchParams.set("success_url", success);
          u.searchParams.set("cancel_url", cancel);
          u.searchParams.set("return_url", success);
        }
        res.json({ payUrl: u.toString(), storeExternalId, mode: "pay_store_form" as const });
        return;
      }

      const baseRaw = process.env.DVNET_API_BASE?.trim().replace(/\/$/, "");
      const apiKey = process.env.DVNET_API_KEY?.trim();
      if (!baseRaw || !apiKey) {
        return res.status(503).json({
          message:
            "DV.net crypto is not configured: set DVNET_PAY_STORE_PREFIX (form without API) or DVNET_API_BASE and DVNET_API_KEY",
        });
      }

      const origin = resolvePublicAppOrigin() ?? resolveRequestOrigin(req);
      const returnUrls = origin ? buildCryptoReturnUrls(origin) : null;
      const walletPayload: Record<string, unknown> = {
        amount: units,
        store_external_id: storeExternalId,
      };
      if (returnUrls) {
        walletPayload.success_url = returnUrls.success;
        walletPayload.cancel_url = returnUrls.cancel;
        walletPayload.return_url = returnUrls.success;
      }

      const dvRes = await fetch(`${baseRaw}/api/v1/external/wallet`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
        },
        body: JSON.stringify(walletPayload),
      });

      let dvData: unknown;
      try {
        dvData = await dvRes.json();
      } catch {
        dvData = null;
      }

      if (!dvRes.ok) {
        console.error("[dvnet] wallet create failed", dvRes.status, dvData);
        return res.status(502).json({
          message: "DV.net API error",
          status: dvRes.status,
          details: dvData,
        });
      }

      const record = dvData && typeof dvData === "object" ? (dvData as Record<string, unknown>) : {};
      let payUrl = typeof record.pay_url === "string" ? record.pay_url : undefined;
      if (!payUrl) {
        console.error("[dvnet] missing pay_url in response", dvData);
        return res.status(502).json({ message: "DV.net response missing pay_url", details: dvData });
      }

      if (returnUrls) {
        try {
          const u = new URL(payUrl);
          if (!u.searchParams.get("success_url") && !u.searchParams.get("return_url")) {
            u.searchParams.set("success_url", returnUrls.success);
            u.searchParams.set("cancel_url", returnUrls.cancel);
            u.searchParams.set("return_url", returnUrls.success);
            payUrl = u.toString();
          }
        } catch {
          /* keep payUrl from API */
        }
      }

      res.json({
        payUrl,
        storeExternalId,
      });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0]?.message ?? "Invalid body" });
      }
      next(err);
    }
  };

  app.post("/api/payments/dvnet/create", requireAuth, createDvnetPaymentWallet);
  app.post("/api/payments/crypto/create", requireAuth, createDvnetPaymentWallet);

  app.post("/api/payments/doku/create", requireAuth, async (req, res, next) => {
    try {
      const bodySchema = z.object({
        amount: z.coerce.number().int().min(1),
      });
      const body = bodySchema.parse(req.body ?? {});

      const dokuConfig = getDokuConfig();
      if (!dokuConfig) {
        return res.status(503).json({
          message:
            "DOKU is not configured: set DOKU_CLIENT_ID and DOKU_SECRET_KEY (Secret Key from DOKU dashboard, not the API Key label)",
        });
      }

      const settings = await storage.getSettings();
      const minCard = Math.max(1, settings.minUnitsPurchaseCard);
      if (body.amount < minCard) {
        return res.status(400).json({
          message: `Minimum card top-up is ${minCard} units`,
        });
      }

      const user = await storage.getUser(req.user!.id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const invoiceNumber = `TOPUP-${user.id}-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
      const amountIdr = Math.round(body.amount * dokuConfig.amountMultiplier);
      if (!Number.isFinite(amountIdr) || amountIdr < 1) {
        return res.status(400).json({ message: "Invalid amount for DOKU" });
      }

      const pending = await storage.createPendingTopup(user.id, body.amount, {
        paymentMethod: "CARD",
        note: `DOKU pending doku:order:${invoiceNumber} idr:${amountIdr}`,
      });

      const origin = resolveEsmartlinkOrigin();
      const urls = buildDokuReturnUrls(origin);

      const email = user.email?.trim() || `user${user.id}@spin-strategy.io`;
      const nameSource = (user.email || user.phone || "Customer").trim();
      const nameParts = nameSource
        .replace(/[^A-Za-z\s]/g, " ")
        .split(/\s+/)
        .filter(Boolean);
      const firstName = (nameParts[0] || "Customer").slice(0, 60);
      const lastName = (nameParts.slice(1).join(" ") || "User").slice(0, 60);

      try {
        const { paymentUrl } = await createDokuCheckoutSession(dokuConfig, {
          invoiceNumber,
          amountIdr,
          unitsAmount: body.amount,
          customer: {
            id: String(user.id),
            email,
            firstName,
            lastName,
            phone: user.phone || "",
            address: "Jakarta",
            city: "Jakarta",
            postcode: "12345",
            state: "JK",
            country: "ID",
          },
          callbackUrl: urls.success,
          callbackUrlCancel: urls.failed,
          notifyUrl: urls.notification,
        });

        return res.json({
          payUrl: paymentUrl,
          orderId: invoiceNumber,
          provider: "doku",
          amountIdr,
          topupId: pending.id,
        });
      } catch (err: unknown) {
        const rawMsg = err instanceof Error ? err.message : String(err);
        const userMsg = formatDokuCheckoutError(err, dokuConfig);
        const credentialWarnings = getDokuCredentialWarnings(
          dokuConfig.clientId,
          dokuConfig.secretKey,
        );
        console.error("[doku] create checkout failed", {
          invoiceNumber,
          amountIdr,
          environment: dokuConfig.environment,
          baseUrl: dokuConfig.baseUrl,
          clientIdPreview: maskDokuClientId(dokuConfig.clientId),
          credentialWarnings,
          msg: rawMsg,
        });
        await storage.expireTopupById(pending.id, {
          note: `DOKU create failed doku:order:${invoiceNumber}`,
        });
        return res.status(502).json({
          message: userMsg,
        });
      }
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0]?.message ?? "Invalid body" });
      }
      next(err);
    }
  });

  app.post("/api/payments/doku/notification", async (req, res, next) => {
    try {
      const dokuConfig = getDokuConfig();
      if (!dokuConfig) {
        return res.status(503).json({ message: "DOKU not configured" });
      }

      const rawBody =
        req.rawBody instanceof Buffer
          ? req.rawBody.toString("utf8")
          : typeof req.rawBody === "string"
            ? req.rawBody
            : JSON.stringify(req.body ?? {});

      if (
        !verifyDokuNotificationSignature({
          headers: req.headers,
          rawBody,
          secret: dokuConfig.secretKey,
        })
      ) {
        return res.status(400).json({ message: "Invalid signature" });
      }

      let payload: Record<string, unknown>;
      try {
        payload = JSON.parse(rawBody) as Record<string, unknown>;
      } catch {
        return res.status(400).json({ message: "Invalid JSON" });
      }

      const order = payload.order as Record<string, unknown> | undefined;
      const transaction = payload.transaction as Record<string, unknown> | undefined;
      const invoiceNumber =
        order && typeof order.invoice_number === "string" ? order.invoice_number : "";
      const amountRaw = order?.amount;
      const amountIdr =
        typeof amountRaw === "number"
          ? amountRaw
          : typeof amountRaw === "string"
            ? parseInt(amountRaw, 10)
            : NaN;
      const txStatus =
        transaction && typeof transaction.status === "string"
          ? transaction.status.toUpperCase()
          : "";

      if (!invoiceNumber) {
        return res.status(400).json({ message: "Missing invoice_number" });
      }

      const topup = await storage.getTopupByNoteToken(`doku:order:${invoiceNumber}`);
      if (!topup || topup.status !== "PENDING") {
        return res.status(404).json({ message: "Top-up not found or not pending" });
      }

      const expectedIdr = Math.round(topup.unitsAmount * dokuConfig.amountMultiplier);
      if (Number.isFinite(amountIdr) && amountIdr > 0 && amountIdr !== expectedIdr) {
        console.warn("[doku] amount mismatch", {
          invoiceNumber,
          amountIdr,
          expectedIdr,
          topupId: topup.id,
        });
        return res.status(400).json({ message: "Amount mismatch" });
      }

      if (txStatus === "SUCCESS") {
        await storage.confirmTopupById(topup.id, {
          note: `DOKU success doku:order:${invoiceNumber} idr:${amountIdr}`,
        });
        return res.json({ ok: true, status: "SUCCESS" });
      }

      if (txStatus === "FAILED") {
        await storage.expireTopupById(topup.id, {
          note: `DOKU failed doku:order:${invoiceNumber}`,
        });
        return res.json({ ok: true, status: "FAILED" });
      }

      return res.json({ ok: true, status: txStatus || "IGNORED" });
    } catch (err) {
      next(err);
    }
  });

  app.post("/api/payments/freeflow/create", requireAuth, async (req, res, next) => {
    try {
      const freeflowConfig = getFreeflowConfig();
      if (!freeflowConfig) {
        return res.status(503).json({
          message:
            "FreeFlow is not configured: set FREEFLOW_API_TOKEN, FREEFLOW_SHOP_ID, FREEFLOW_SECRET1, FREEFLOW_SECRET2",
        });
      }

      const bodySchema = z.object({
        amount: z.coerce.number().int().min(1),
        paymentMethod: z.string().trim().min(1),
      });
      const body = bodySchema.parse(req.body ?? {});

      const allowedMethods = await resolveFreeflowPaymentMethods(freeflowConfig);
      if (!allowedMethods.includes(body.paymentMethod)) {
        return res.status(400).json({ message: "Unknown FreeFlow payment method" });
      }

      const settings = await storage.getSettings();
      const siteCardMin = Math.max(1, settings.minUnitsPurchaseCard);
      const providerMinUnits = freeflowMinUnits(freeflowConfig);
      const minCard = Math.max(siteCardMin, providerMinUnits);
      const uiLang = getUiLang(req);
      if (body.amount < minCard) {
        return res.status(400).json({
          message: formatFreeflowMinAmountMessage(freeflowConfig, body.amount, uiLang),
          minUnits: minCard,
          minFiatRub: freeflowConfig.minFiatRub,
        });
      }

      const user = await storage.getUser(req.user!.id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const internalId = `TOPUP-${user.id}-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
      const fiatAmountRub = Math.round(body.amount * freeflowConfig.amountMultiplier);
      if (!Number.isFinite(fiatAmountRub) || fiatAmountRub < 1) {
        return res.status(400).json({ message: "Invalid amount for FreeFlow" });
      }
      if (fiatAmountRub < freeflowConfig.minFiatRub) {
        return res.status(400).json({
          message: formatFreeflowMinAmountMessage(freeflowConfig, body.amount, uiLang),
          minUnits: minCard,
          minFiatRub: freeflowConfig.minFiatRub,
        });
      }

      const pending = await storage.createPendingTopup(user.id, body.amount, {
        paymentMethod: "CARD",
        note: `FreeFlow pending freeflow:order:${internalId} rub:${fiatAmountRub} method:${body.paymentMethod}`,
      });

      const origin = resolveEsmartlinkOrigin();
      const callbackUrl = `${origin}/api/payments/freeflow/callback`;

      try {
        let created = await createFreeflowPayInOrder(freeflowConfig, {
          internalId,
          fiatAmountRub,
          paymentMethod: body.paymentMethod,
          callbackUrl,
          customer: {
            uid: String(user.id),
            email: user.email,
            phone: user.phone,
          },
        });
        created = await enrichFreeflowPayInWithInvoice(freeflowConfig, created);

        await storage.updateTopupNoteById(
          pending.id,
          `FreeFlow pending freeflow:order:${internalId} freeflow:id:${created.orderId} rub:${fiatAmountRub} method:${body.paymentMethod}`,
        );

        const mode = resolveFreeflowCheckoutMode(created);
        if (!mode) {
          throw Object.assign(new Error("FREEFLOW_BAD_RESPONSE"), {
            code: "FREEFLOW_BAD_RESPONSE",
          });
        }

        return res.json({
          mode,
          payUrl: created.paywall,
          orderId: internalId,
          provider: "freeflow",
          freeflowOrderId: created.orderId,
          freeflowStatus: created.status,
          amountRub: fiatAmountRub,
          fiatAmount: formatFreeflowFiatAmount(fiatAmountRub),
          paymentMethod: body.paymentMethod,
          topupId: pending.id,
          invoice: created.invoice ?? null,
        });
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        const code = err instanceof Error ? (err as Error & { code?: string }).code : undefined;
        const apiErrors =
          err instanceof Error && Array.isArray((err as Error & { apiErrors?: string[] }).apiErrors)
            ? (err as Error & { apiErrors: string[] }).apiErrors
            : [];
        const responseKeys =
          err instanceof Error && Array.isArray((err as Error & { responseKeys?: string[] }).responseKeys)
            ? (err as Error & { responseKeys: string[] }).responseKeys
            : [];
        console.error("[freeflow] create pay-in failed", {
          internalId,
          msg,
          code,
          apiErrors,
          responseKeys,
          paymentMethod: body.paymentMethod,
          fiatAmountRub,
        });
        await storage.expireTopupById(pending.id, {
          note: `FreeFlow create failed freeflow:order:${internalId}`,
        });
        if (code === "FREEFLOW_MIN_AMOUNT" || /minimum amount is/i.test(msg)) {
          const minMatch = /minimum amount is ([\d.]+)/i.exec(msg);
          const apiMinRub = minMatch
            ? Math.ceil(parseFloat(minMatch[1]))
            : freeflowConfig.minFiatRub;
          const minU = Math.max(freeflowMinUnits({ ...freeflowConfig, minFiatRub: apiMinRub }), minCard);
          return res.status(400).json({
            message: formatFreeflowMinAmountMessage(
              { ...freeflowConfig, minFiatRub: apiMinRub },
              body.amount,
              uiLang,
            ),
            minUnits: minU,
            minFiatRub: apiMinRub,
          });
        }
        return res.status(502).json({ message: freeflowPaymentCreateFailedMessage(uiLang) });
      }
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0]?.message ?? "Invalid body" });
      }
      next(err);
    }
  });

  app.post("/api/payments/freeflow/callback", async (req, res, next) => {
    try {
      const freeflowConfig = getFreeflowConfig();
      if (!freeflowConfig) {
        return res.status(503).json({ message: "FreeFlow not configured" });
      }

      const payload = req.body as Record<string, unknown>;
      const fields = parseFreeflowCallbackPayload(payload);
      if (!fields) {
        return res.status(400).json({ message: "Missing callback fields" });
      }

      if (fields.shopId !== freeflowConfig.shopId) {
        return res.status(400).json({ message: "shop_id mismatch" });
      }

      if (!verifyFreeflowCallbackHashFromPayload(fields, freeflowConfig.secret2)) {
        console.warn("[freeflow] callback invalid hash", {
          orderId: fields.orderId,
          internalId: fields.internalId,
          amount: fields.amount,
          currency: fields.currency,
          isSuccess: fields.isSuccess,
          customerIdPresent: fields.customerId.length > 0,
          hashPrefix: fields.hash.slice(0, 8),
        });
        return res.status(401).json({ message: "Invalid hash" });
      }

      const { orderId, internalId, amount, isSuccess, status } = fields;

      const topup = await storage.getTopupByNoteToken(`freeflow:order:${internalId}`);
      if (!topup || topup.status !== "PENDING") {
        return res.status(404).json({ message: "Top-up not found or not pending" });
      }

      const expectedRub = Math.round(topup.unitsAmount * freeflowConfig.amountMultiplier);
      if (!freeflowCallbackAmountMatches(amount, expectedRub)) {
        console.warn("[freeflow] amount mismatch", {
          internalId,
          amount,
          expectedRub,
          expectedFormatted: formatFreeflowFiatAmount(expectedRub),
          topupId: topup.id,
        });
        return res.status(400).json({ message: "Amount mismatch" });
      }

      const success =
        isSuccess === "True" ||
        isSuccess === "true" ||
        status.toLowerCase() === "completed";
      if (success) {
        await storage.confirmTopupById(topup.id, {
          note: `FreeFlow success freeflow:order:${internalId} freeflow:id:${orderId}`,
        });
        return res.json({ ok: true, status: "completed" });
      }

      if (["cancelled", "canceled", "failed"].includes(status.toLowerCase())) {
        await storage.expireTopupById(topup.id, {
          note: `FreeFlow ${status} freeflow:order:${internalId}`,
        });
      }

      return res.json({ ok: true, status: status || "ignored" });
    } catch (err) {
      next(err);
    }
  });

  app.post("/api/payments/esmartlink/create", requireAuth, async (req, res, next) => {
    try {
      const bodySchema = z.object({
        amount: z.coerce.number().int().min(1),
      });
      const body = bodySchema.parse(req.body ?? {});

      const settings = await storage.getSettings();
      const minCard = Math.max(1, settings.minUnitsPurchaseCard);
      if (body.amount < minCard) {
        return res.status(400).json({
          message: `Minimum card top-up is ${minCard} units`,
        });
      }

      const username = process.env.ESMARTLINK_USERNAME?.trim();
      const password = process.env.ESMARTLINK_PASSWORD?.trim();
      /** Pakar payment channel id (VA, card, etc.). Prefer `ESMARTLINK_CHANNEL`; `ESMARTLINK_CARD_CHANNEL` is a legacy alias. */
      const cardChannel =
        process.env.ESMARTLINK_CHANNEL?.trim() || process.env.ESMARTLINK_CARD_CHANNEL?.trim();
      /**
       * This endpoint serves CARD checkout flow only. If a VA/wallet/OTC channel is configured
       * by mistake, fail early with an explicit message instead of opening a non-card page.
       */
      const normalizedChannel = (cardChannel || "").toUpperCase();
      const nonCardPrefixes = ["VA_", "WALLET_", "OTC_", "QR_"];
      const looksLikeNonCard = nonCardPrefixes.some((p) => normalizedChannel.startsWith(p));
      /** IDR per 1 site unit for Pakar card flow (rupiah sent as `amount`). Override with ESMARTLINK_AMOUNT_MULTIPLIER. */
      const amountMultiplierRaw = process.env.ESMARTLINK_AMOUNT_MULTIPLIER?.trim();
      const amountMultiplierParsed = Number(amountMultiplierRaw || "18200");
      const amountMultiplier =
        Number.isFinite(amountMultiplierParsed) && amountMultiplierParsed > 0
          ? Math.round(amountMultiplierParsed)
          : 18200;
      const baseUrl = (process.env.ESMARTLINK_BASE_URL?.trim() || "https://payment-service-sbx.pakar-digital.com").replace(/\/$/, "");
      /** Pakar API: only `"json"` or `"payment-page"`. Default `payment-page` returns `data.payment_url` for redirect. */
      const rawReqType = process.env.ESMARTLINK_REQUEST_TYPE?.trim().toLowerCase();
      const requestType: "json" | "payment-page" =
        rawReqType === "json" || rawReqType === "payment-page" ? rawReqType : "payment-page";
      /**
       * VA: `CLOSE` = fixed nominal (our unit→IDR top-up). `OPEN` = Pakar requires root `amount` 0 (open/variable flow).
       * Default `CLOSE`. Set `ESMARTLINK_PAYMENT_MODE=OPEN` only if Pakar configured an open-amount flow for your channel.
       */
      const paymentModeRaw = process.env.ESMARTLINK_PAYMENT_MODE?.trim().toUpperCase();
      const paymentMode: "OPEN" | "CLOSE" = paymentModeRaw === "OPEN" ? "OPEN" : "CLOSE";
      const expiredTime = process.env.ESMARTLINK_EXPIRED_TIME?.trim() ?? "";
      if (!username || !password || !cardChannel) {
        return res.status(503).json({
          message:
            "Esmartlink is not configured: set ESMARTLINK_USERNAME, ESMARTLINK_PASSWORD, and ESMARTLINK_CHANNEL (or ESMARTLINK_CARD_CHANNEL)",
        });
      }
      if (looksLikeNonCard) {
        return res.status(400).json({
          message:
            `Esmartlink channel "${cardChannel}" is not a card channel. Set ESMARTLINK_CHANNEL to your CARD/CC channel in Pakar (not VA_/WALLET_/OTC_/QR_).`,
        });
      }

      const user = await storage.getUser(req.user!.id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const orderId = `TOPUP-${user.id}-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
      const pending = await storage.createPendingTopup(user.id, body.amount, {
        paymentMethod: "CARD",
        note: `Esmartlink pending esmartlink:order:${orderId}`,
      });
      const customerName = (() => {
        const source = (user.email || user.phone || "").trim();
        const localPart = source.includes("@") ? source.split("@")[0] : source;
        const words = localPart
          .replace(/[^A-Za-z\s]/g, " ")
          .split(/\s+/)
          .filter(Boolean);
        const normalized = words.join(" ").trim();
        return (normalized || "Customer").slice(0, 120);
      })();
      const customerPhone = (() => {
        const digits = (user.phone || "").replace(/\D/g, "");
        if (digits.length >= 5 && digits.length <= 15) return digits;
        return "08123456789";
      })();
      const origin = resolveEsmartlinkOrigin();
      const urls = buildEsmartlinkReturnUrls(origin);
      const authBasic = Buffer.from(`${username}:${password}`).toString("base64");
      const providerAmount = Math.round(body.amount * amountMultiplier);
      if (!Number.isFinite(providerAmount) || providerAmount < 1) {
        return res.status(400).json({
          message: "Invalid amount for card provider",
        });
      }
      // Root `amount` must equal sum(item.amount * item.qty). Pakar: OPEN / QR-STATIC → root amount must be 0.
      const lineAmount = paymentMode === "OPEN" ? 0 : providerAmount;
      const payload: Record<string, unknown> = {
        order_id: orderId,
        amount: lineAmount,
        description: `Top-up ${body.amount} units`,
        customer: {
          name: customerName,
          email: user.email || `user${user.id}@your-domain.com`,
          phone: customerPhone,
        },
        item: [
          {
            name: `${body.amount} units`,
            amount: lineAmount,
            qty: 1,
          },
        ],
        channel: [cardChannel],
        type: requestType,
        callback_url: urls.callback,
        success_redirect_url: urls.success,
        failed_redirect_url: urls.failed,
        expired_time: expiredTime,
        payment_mode: paymentMode,
      };
      if (requestType === "payment-page") {
        payload.return_url = urls.success;
      }

      const esRes = await fetch(`${baseUrl}/api/payment/create-order`, {
        method: "POST",
        headers: {
          Authorization: `Basic ${authBasic}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });
      const esData = await esRes.json().catch(() => null);
      const esObj = esData && typeof esData === "object" ? (esData as Record<string, unknown>) : null;
      const dataRaw = esObj?.data;
      const data = dataRaw && typeof dataRaw === "object" ? (dataRaw as Record<string, unknown>) : null;
      const topStatus = esObj?.status != null ? String(esObj.status).toLowerCase() : "";
      const apiOk =
        esRes.ok &&
        esObj &&
        (topStatus === "success" || esObj.code === 0 || esObj.code === "0");
      const paymentUrl = data && typeof data.payment_url === "string" ? data.payment_url : null;
      const transactionId = data && typeof data.transaction_id === "string" ? data.transaction_id : null;

      const persistTxNote = async () => {
        if (transactionId?.trim()) {
          await storage.updateTopupNoteById(
            pending.id,
            `Esmartlink pending esmartlink:order:${orderId} esmartlink:tx:${transactionId}`,
          );
        }
      };

      if (apiOk && data && paymentUrl) {
        await persistTxNote();
        return res.json({
          payUrl: paymentUrl,
          orderId,
          mode: "payment-page",
          transactionId: transactionId ?? null,
        });
      }

      // Hosted checkout only: we require `data.payment_url` for redirect. If Pakar returns only VA/QR details, use a channel that exposes payment_url for `type: payment-page`, or ask Pakar.
      if (apiOk && data && !paymentUrl) {
        await storage.expireTopupById(pending.id, {
          note: `Esmartlink create no payment_url esmartlink:order:${orderId}`,
        });
        return res.status(502).json({
          message:
            "Esmartlink: hosted payment URL (payment_url) was not returned. Checkout only redirects to the provider page. Use create-order type payment-page (default) and a channel that returns payment_url, or contact Pakar to enable hosted checkout for your merchant.",
          details: esData,
        });
      }

      console.error("[esmartlink] create-order failed", {
        status: esRes.status,
        orderId,
        baseUrl,
        channel: cardChannel,
        requestType,
        amount: body.amount,
        providerAmount,
        amountMultiplier,
        response: esData,
      });
      await storage.expireTopupById(pending.id, {
        note: `Esmartlink create failed esmartlink:order:${orderId}`,
      });
      const providerMessage =
        esObj && typeof esObj.message === "string" ? esObj.message : null;
      const channelNotFound =
        typeof providerMessage === "string" &&
        providerMessage.toLowerCase().includes("payment channel not found");
      const message = channelNotFound
        ? `Esmartlink: channel "${cardChannel}" was rejected by Pakar (Payment Channel Not Found). Set ESMARTLINK_CHANNEL to a code listed for your merchant in the Pakar dashboard. If several codes (e.g. CC_* and VA_*) all fail, your Basic Auth user/password usually do not match this environment: use the same sandbox vs production host as ESMARTLINK_BASE_URL (${baseUrl}), or ask Pakar support which merchant ID and channels are enabled.`
        : providerMessage
          ? `Failed to create Esmartlink payment: ${providerMessage}`
          : "Failed to create Esmartlink payment";
      return res.status(502).json({
        message,
        details: esData,
      });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0]?.message ?? "Invalid body" });
      }
      next(err);
    }
  });

  app.post("/api/payments/esmartlink/callback", async (req, res, next) => {
    try {
      const parsed = esmartlinkCallbackSchema.parse(req.body ?? {});
      const secret =
        process.env.ESMARTLINK_EMAIL_CREDENTIAL?.trim() || process.env.ESMARTLINK_WEBHOOK_SECRET?.trim();
      if (!secret) {
        return res.status(503).json({
          message:
            "Callback signing secret not configured: set ESMARTLINK_EMAIL_CREDENTIAL (or ESMARTLINK_WEBHOOK_SECRET)",
        });
      }

      const payload = parsed.data;
      const plaintext = buildEsmartlinkSignaturePlaintext(
        payload.order_id,
        payload.amount,
        payload.channel,
        payload.transaction_time,
        secret,
      );
      const expectedSignature = crypto.createHash("sha256").update(plaintext, "utf8").digest("hex");
      const receivedSignature = (payload.signature || "").trim().toLowerCase();
      if (!receivedSignature || !safeCompareHex(receivedSignature, expectedSignature)) {
        return res.status(401).json({ message: "Invalid signature" });
      }

      const topup = await storage.getTopupByNoteToken(`esmartlink:order:${payload.order_id}`);
      if (!topup) {
        return res.status(404).json({ message: "Top-up not found for order_id" });
      }

      const paymentStatus = String(payload.status || "").toUpperCase();
      const txSuffix = payload.transaction_id ? ` esmartlink:tx:${payload.transaction_id}` : "";
      if (paymentStatus === "SUCCESS") {
        await storage.confirmTopupById(topup.id, {
          note: `Esmartlink success esmartlink:order:${payload.order_id}${txSuffix}`,
        });
      } else if (["FAILED", "EXPIRED", "CANCELED", "CANCELLED"].includes(paymentStatus)) {
        await storage.expireTopupById(topup.id, {
          note: `Esmartlink ${paymentStatus.toLowerCase()} esmartlink:order:${payload.order_id}${txSuffix}`,
        });
      }

      return res.json({ ok: true });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid callback body", issues: err.issues });
      }
      next(err);
    }
  });

  const esmartlinkGetConfig = (): { baseUrl: string; authHeader: string } | null => {
    const username = process.env.ESMARTLINK_USERNAME?.trim();
    const password = process.env.ESMARTLINK_PASSWORD?.trim();
    const baseUrl = (process.env.ESMARTLINK_BASE_URL?.trim() || "https://payment-service-sbx.pakar-digital.com").replace(
      /\/$/,
      "",
    );
    if (!username || !password) return null;
    return {
      baseUrl,
      authHeader: `Basic ${Buffer.from(`${username}:${password}`).toString("base64")}`,
    };
  };

  /** Ensures this transaction_id was created for a pending top-up of the logged-in user (note contains esmartlink:tx:…). */
  const esmartlinkAssertUserTransaction = async (userId: number, transactionId: string) => {
    const tid = transactionId.trim();
    if (!tid) return undefined;
    const topup = await storage.getTopupByNoteToken(`esmartlink:tx:${tid}`);
    if (!topup || topup.userId !== userId) return undefined;
    return topup;
  };

  app.get("/api/payments/esmartlink/inquiry/:transactionId", requireAuth, async (req, res, next) => {
    try {
      const cfg = esmartlinkGetConfig();
      if (!cfg) {
        return res.status(503).json({ message: "Esmartlink is not configured: set ESMARTLINK_USERNAME, ESMARTLINK_PASSWORD" });
      }
      const transactionId = typeof req.params.transactionId === "string" ? req.params.transactionId.trim() : "";
      if (!transactionId) {
        return res.status(400).json({ message: "transactionId is required" });
      }
      const owned = await esmartlinkAssertUserTransaction(req.user!.id, transactionId);
      if (!owned) {
        return res.status(404).json({ message: "Transaction not found" });
      }

      const url = `${cfg.baseUrl}/api/payment/inquiry-order/${encodeURIComponent(transactionId)}`;
      const r = await fetch(url, {
        method: "GET",
        headers: {
          Authorization: cfg.authHeader,
          Accept: "application/json",
        },
      });
      const data = await r.json().catch(() => null);
      return res.status(r.status).json(data ?? { message: "Empty response from provider" });
    } catch (err) {
      next(err);
    }
  });

  app.post("/api/payments/esmartlink/cancel/:transactionId", requireAuth, async (req, res, next) => {
    try {
      const cfg = esmartlinkGetConfig();
      if (!cfg) {
        return res.status(503).json({ message: "Esmartlink is not configured: set ESMARTLINK_USERNAME, ESMARTLINK_PASSWORD" });
      }
      const transactionId = typeof req.params.transactionId === "string" ? req.params.transactionId.trim() : "";
      if (!transactionId) {
        return res.status(400).json({ message: "transactionId is required" });
      }
      const owned = await esmartlinkAssertUserTransaction(req.user!.id, transactionId);
      if (!owned) {
        return res.status(404).json({ message: "Transaction not found" });
      }

      const url = `${cfg.baseUrl}/api/payment/cancel-order/${encodeURIComponent(transactionId)}`;
      const r = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: cfg.authHeader,
          Accept: "application/json",
          "Content-Type": "application/json",
        },
      });
      const data = await r.json().catch(() => null);
      return res.status(r.status).json(data ?? { message: "Empty response from provider" });
    } catch (err) {
      next(err);
    }
  });

  app.put("/api/payments/esmartlink/update-order/:transactionId", requireAuth, async (req, res, next) => {
    try {
      const cfg = esmartlinkGetConfig();
      if (!cfg) {
        return res.status(503).json({ message: "Esmartlink is not configured: set ESMARTLINK_USERNAME, ESMARTLINK_PASSWORD" });
      }
      const transactionId = typeof req.params.transactionId === "string" ? req.params.transactionId.trim() : "";
      if (!transactionId) {
        return res.status(400).json({ message: "transactionId is required" });
      }
      const owned = await esmartlinkAssertUserTransaction(req.user!.id, transactionId);
      if (!owned) {
        return res.status(404).json({ message: "Transaction not found" });
      }

      const body = esmartlinkUpdateOrderBodySchema.parse(req.body ?? {});
      const u = new URL(`${cfg.baseUrl}/api/payment/update-order/${encodeURIComponent(transactionId)}`);
      u.searchParams.set("amount", String(body.amount));
      u.searchParams.set("description", body.description);
      u.searchParams.set("payment_code", body.payment_code);
      u.searchParams.set("expired_time", body.expired_time);

      const r = await fetch(u.toString(), {
        method: "PUT",
        headers: {
          Authorization: cfg.authHeader,
          Accept: "application/json",
          "Content-Type": "application/json",
        },
      });
      const data = await r.json().catch(() => null);
      return res.status(r.status).json(data ?? { message: "Empty response from provider" });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0]?.message ?? "Invalid body" });
      }
      next(err);
    }
  });

  app.post("/api/dvnet/webhook/mempool", async (req, res, next) => {
    try {
      if (!verifyDvnetWebhook(req)) {
        return res.status(401).json({ message: "Invalid webhook signature" });
      }

      const parsed = dvnetMempoolWebhookSchema.parse(req.body ?? {});
      if (parsed.unconfirmed_type !== "PaymentNotConfirmed" || parsed.unconfirmed_status !== "completed") {
        return res.json({ ok: true, skipped: true, reason: "event is not completed PaymentNotConfirmed" });
      }

      const tx = Array.isArray(parsed.unconfirmed_transactions)
        ? parsed.unconfirmed_transactions[0]
        : parsed.unconfirmed_transactions;
      const txHash = tx?.unconfirmed_tx_hash?.trim();
      const txId = tx?.unconfirmed_tx_id?.trim();
      const bcUniqKey = tx?.unconfirmed_bc_uniq_key?.trim();
      const txRef = [txHash, txId, bcUniqKey].filter(Boolean).join(":");
      const storeExternalId = parsed.unconfirmed_wallet?.unconfirmed_store_external_id?.trim() || null;
      const userIdParsed = Number(storeExternalId ?? "");
      const userId = Number.isInteger(userIdParsed) && userIdParsed > 0 ? userIdParsed : null;
      const amountUsdRaw = tx?.unconfirmed_amount_usd ?? parsed.unconfirmed_amount ?? "";
      const amountUsdParsed = Number.parseFloat(String(amountUsdRaw).replace(",", "."));
      const amountUsd = Number.isFinite(amountUsdParsed) ? amountUsdParsed : null;

      if (txRef) {
        await storage.upsertDvnetMempoolEvent({
          txRef,
          userId,
          storeExternalId,
          amountUsd,
          blockchain: tx?.unconfirmed_blockchain ?? null,
          currency: tx?.unconfirmed_currency ?? null,
          payload: parsed,
        });
      }

      // Informational only: no wallet credit in mempool stage.
      res.json({
        ok: true,
        event: "mempool",
        webhookType: parsed.unconfirmed_type,
        storeExternalId: parsed.unconfirmed_wallet?.unconfirmed_store_external_id ?? null,
        txRef: txRef || null,
        credited: false,
        message: "Payment is in mempool and waits for confirmations. Credit is applied on PaymentReceived.",
      });
    } catch (err) { next(err); }
  });

  app.post("/api/dvnet/webhook/success", async (req, res, next) => {
    try {
      if (!verifyDvnetWebhook(req)) {
        return res.status(401).json({ message: "Invalid webhook signature" });
      }

      const parsed = dvnetSuccessWebhookSchema.parse(req.body ?? {});
      if (parsed.type !== "PaymentReceived" || parsed.status !== "completed") {
        return res.json({ ok: true, skipped: true, reason: "event is not completed PaymentReceived" });
      }

      const tx = Array.isArray(parsed.transactions) ? parsed.transactions[0] : parsed.transactions;
      const txHash = tx?.tx_hash?.trim();
      const txId = tx?.tx_id?.trim();
      const bcUniqKey = tx?.bc_uniq_key?.trim();
      const txRef = [txHash, txId, bcUniqKey].filter(Boolean).join(":");

      const userId = Number(parsed.wallet?.store_external_id ?? "");
      if (!Number.isInteger(userId) || userId <= 0) {
        return res.status(400).json({ message: "Invalid wallet.store_external_id" });
      }

      const usdRaw = tx?.amount_usd ?? parsed.amount ?? "0";
      const amountUsd = Number.parseFloat(String(usdRaw).replace(",", "."));
      if (!Number.isFinite(amountUsd) || amountUsd <= 0) {
        return res.status(400).json({ message: "Invalid amount_usd/amount" });
      }
      const unitsAmount = Math.max(1, Math.round(amountUsd));

      const note = `DVNET PaymentReceived completed${txRef ? ` tx:${txRef}` : ""} usd:${amountUsd}`;

      // Idempotency: do not create duplicate top-up for the same tx.
      if (txRef) {
        const existing = await storage.getTopups(userId);
        const duplicated = existing.find((t) => (t.note || "").includes(`tx:${txRef}`));
        if (duplicated) {
          await storage.markDvnetMempoolConfirmedByTxRef(txRef, duplicated.id);
          return res.json({ ok: true, duplicate: true, topupId: duplicated.id });
        }
      }

      const topup = await storage.createTopup(userId, unitsAmount, {
        note,
        paymentMethod: "CRYPTO",
      });
      if (txRef) {
        await storage.markDvnetMempoolConfirmedByTxRef(txRef, topup.id);
      }
      return res.json({ ok: true, topupId: topup.id, userId, unitsAmount });
    } catch (err) { next(err); }
  });

  app.get("/api/admin/finances/dvnet-mempool", requireAdmin, async (req, res, next) => {
    try {
      const search = typeof req.query.search === "string" ? req.query.search : undefined;
      const fromStr = typeof req.query.from === "string" ? req.query.from : undefined;
      const toStr = typeof req.query.to === "string" ? req.query.to : undefined;
      const statusRaw = typeof req.query.status === "string" ? req.query.status : undefined;
      const status = statusRaw ? z.enum(["PENDING_CONFIRMATION", "CONFIRMED"]).parse(statusRaw) : undefined;

      let from: Date | undefined = undefined;
      let to: Date | undefined = undefined;
      if (fromStr) from = new Date(`${fromStr}T00:00:00.000Z`);
      if (toStr) {
        const toDay = new Date(`${toStr}T00:00:00.000Z`);
        to = new Date(toDay.getTime() + 24 * 60 * 60 * 1000);
      }

      const rows = await storage.getAdminDvnetMempoolEvents({ search, from, to, status: status as any });
      res.json({ rows });
    } catch (err) { next(err); }
  });

  app.get("/api/admin/finances/topups", requireAdmin, async (req, res, next) => {
    try {
      const search = typeof req.query.search === "string" ? req.query.search : undefined;
      const paymentMethod = typeof req.query.paymentMethod === "string" ? req.query.paymentMethod : undefined;
      const fromStr = typeof req.query.from === "string" ? req.query.from : undefined; // YYYY-MM-DD
      const toStr = typeof req.query.to === "string" ? req.query.to : undefined; // YYYY-MM-DD (inclusive)
      const month = typeof req.query.month === "string" ? req.query.month : undefined; // YYYY-MM
      const statusRaw = typeof req.query.status === "string" ? req.query.status : undefined;
      const monthYmRaw = typeof req.query.monthYm === "string" ? req.query.monthYm : undefined;
      const method = paymentMethod ? z.enum(["CARD", "CRYPTO", "ADMIN"]).parse(paymentMethod) : undefined;
      const status = statusRaw ? z.enum(["CONFIRMED", "PENDING", "EXPIRED"]).parse(statusRaw) : undefined;

      let from: Date | undefined = undefined;
      let to: Date | undefined = undefined; // exclusive

      if (month) {
        // YYYY-MM
        const fromDate = new Date(`${month}-01T00:00:00.000Z`);
        const toDate = new Date(new Date(fromDate).setUTCMonth(fromDate.getUTCMonth() + 1));
        from = fromDate;
        to = toDate;
      } else {
        if (fromStr) {
          from = new Date(`${fromStr}T00:00:00.000Z`);
        }
        if (toStr) {
          const toDay = new Date(`${toStr}T00:00:00.000Z`);
          // toDay is inclusive -> add 1 day for exclusive upper bound
          to = new Date(toDay.getTime() + 24 * 60 * 60 * 1000);
        }
      }

      const monthYm =
        monthYmRaw && /^\d{4}-\d{2}$/.test(monthYmRaw.trim()) ? monthYmRaw.trim() : (() => {
          const d = new Date();
          return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
        })();
      const monthFrom = new Date(`${monthYm}-01T00:00:00.000Z`);
      const monthTo = new Date(monthFrom.getTime());
      monthTo.setUTCMonth(monthTo.getUTCMonth() + 1);

      const topupsPageSize = 40;
      const pageRaw = typeof req.query.page === "string" ? req.query.page : undefined;
      const pageParsed = pageRaw ? parseInt(pageRaw, 10) : 1;
      const topupsPage =
        Number.isFinite(pageParsed) && pageParsed >= 1 ? Math.floor(pageParsed) : 1;
      const topupsOffset = (topupsPage - 1) * topupsPageSize;

      const topupFilters = { search, paymentMethod: method as any, from, to, status };
      const totalTopups = await storage.getAdminTopupsCount(topupFilters);
      const rows = await storage.getAdminTopups(topupFilters, {
        limit: topupsPageSize,
        offset: topupsOffset,
      });
      const summary = await storage.getAdminTopupsSummary({ search, paymentMethod: method as any, from, to });
      const monthSummaryRow = await storage.getAdminTopupsSummary({
        search,
        paymentMethod: method as any,
        from: monthFrom,
        to: monthTo,
      });
      res.json({
        rows,
        summary,
        monthSummary: { monthYm, totalAll: monthSummaryRow.totalAll },
        topupsTotal: totalTopups,
        topupsPage,
        topupsPageSize,
      });
    } catch (err) { next(err); }
  });

  app.get("/api/admin/online-count", requireAdmin, async (req, res, next) => {
    try {
      res.json({ count: getOnlineUsersCount(), windowSeconds: getOnlineWindowSeconds() });
    } catch (err) { next(err); }
  });

  /** Public catalog: active strategies + latest published version (same pool as /strategies for logged-in users). */
  app.get("/api/strategies/catalog", async (_req, res, next) => {
    try {
      const strats = await storage.getActiveStrategies();
      const rows = strats.map((s) => ({
        id: s.id,
        latestVersion: {
          nameSnapshot: s.latestVersion.nameSnapshot,
          descriptionSnapshot: s.latestVersion.descriptionSnapshot,
          descriptionTranslations: s.latestVersion.descriptionTranslations ?? null,
          versionNumber: s.latestVersion.versionNumber,
          priceUnitsSnapshot: s.latestVersion.priceUnitsSnapshot,
          recommendedCount: s.latestVersion.recommendedCount,
          winLimit: s.latestVersion.winLimit,
          maxWins: s.latestVersion.maxWins ?? 1,
        },
      }));
      res.json(rows);
    } catch (err) { next(err); }
  });

  app.get("/api/strategies/available", requireAuth, async (req, res, next) => {
    try {
      const strats = await storage.getActiveStrategies();
      const result: any[] = [];
      for (const s of strats) {
        const lastPurchase = await storage.getLastPurchaseForStrategy(req.user!.id, s.id);
        const purchaseExpiresAt = lastPurchase?.expiresAt ?? null;
        const isOwnedNow = await storage.hasUnconsumedPurchaseForStrategy(req.user!.id, s.id);
        const canBuyNow = !lastPurchase || new Date(lastPurchase.expiresAt).getTime() <= Date.now();

        let chipsResult: number | null = null;
        const isPlayedOut = false;

        result.push({
          ...s,
          isPurchased: isOwnedNow,
          isPlayedOut,
          canBuyNow,
          chipsResult,
          purchaseExpiresAt: purchaseExpiresAt ? purchaseExpiresAt.toISOString() : null,
        });
      }

      // Persistent played history: keep all completed runs (including repeated runs of same strategy).
      // This is used only for the "Played-out strategies" section.
      const sessions = await storage.getUserSessions(req.user!.id);
      for (const session of sessions) {
        if (!(session.status === "WON" || session.status === "LOST")) continue;
        const version = await storage.getStrategyVersion(session.strategyVersionId);
        if (!version) continue;
        const baseStrategy = strats.find((x) => x.id === version.strategyId);
        if (!baseStrategy) continue;
        const steps = await storage.getSessionSteps(session.id);
        const chipsResult = calculatePlayedOutChips(
          session.status,
          steps,
          coerceStrategyRecommendedCount(version.recommendedCount),
        );
        const playedAt = session.endedAt ?? session.startedAt ?? null;

        result.push({
          ...baseStrategy,
          latestVersion: version,
          isPurchased: false,
          isPlayedOut: true,
          canBuyNow: false,
          chipsResult,
          purchaseExpiresAt: null,
          playedSessionId: session.id,
          playedAt: playedAt ? new Date(playedAt).toISOString() : null,
        });
      }
      res.json(result);
    } catch (err) { next(err); }
  });

  app.post("/api/strategies/purchase", requireAuth, async (req, res, next) => {
    try {
      const { strategyIds } = req.body;
      if (!Array.isArray(strategyIds) || strategyIds.length === 0) {
        return res.status(400).json({ message: "Select at least one strategy" });
      }

      const wallet = await storage.getWallet(req.user!.id);
      let totalCost = 0;
      const toPurchase: { strategyId: number; versionId: number; price: number }[] = [];

      for (const id of strategyIds) {
        const lastPurchase = await storage.getLastPurchaseForStrategy(req.user!.id, id);
        const canBuyNow = !lastPurchase || new Date(lastPurchase.expiresAt).getTime() <= Date.now();
        if (!canBuyNow) continue;

        const version = await storage.getLatestVersionForStrategy(id);
        if (!version) continue;

        totalCost += version.priceUnitsSnapshot;
        toPurchase.push({ strategyId: id, versionId: version.id, price: version.priceUnitsSnapshot });
      }

      if (totalCost > wallet.balanceUnits) {
        return res.status(400).json({ message: `Insufficient balance. Need ${totalCost} units, have ${wallet.balanceUnits}` });
      }

      for (const item of toPurchase) {
        await storage.purchaseStrategy(req.user!.id, item.versionId, item.price);
      }

      res.json({ message: "Purchased successfully", count: toPurchase.length });
    } catch (err) { next(err); }
  });

  app.post("/api/strategies/played/clear", requireAuth, async (req, res, next) => {
    try {
      await storage.clearPlayedStrategyHistory(req.user!.id);
      res.json({ ok: true });
    } catch (err) { next(err); }
  });

  app.get("/api/purchases", requireAuth, async (req, res, next) => {
    try {
      const purchases = await storage.getUserPurchases(req.user!.id);
      res.json(purchases);
    } catch (err) { next(err); }
  });

  app.get("/api/purchases/playable", requireAuth, async (req, res, next) => {
    try {
      const playable = await storage.getUserPlayableStrategies(req.user!.id);
      res.json(playable);
    } catch (err) { next(err); }
  });

  /** Remove one unconsumed playable purchase owned by the current user (sessions for that purchase are cleared). */
  app.delete("/api/purchases/playable/:purchaseId", requireAuth, async (req, res, next) => {
    try {
      const purchaseId = parseInt(String(req.params.purchaseId), 10);
      if (!Number.isFinite(purchaseId)) {
        return res.status(400).json({ message: "Invalid purchase id" });
      }
      const ok = await storage.adminDiscardOwnPlayablePurchase(req.user!.id, purchaseId);
      if (!ok) return res.status(404).json({ message: "Purchase not found or already cleared" });
      res.json({ ok: true });
    } catch (err) { next(err); }
  });

  /** Admin only: drop one playable purchase from the current user's account (testing / cleanup). */
  app.delete("/api/admin/me/playable-purchases/:purchaseId", requireAdmin, async (req, res, next) => {
    try {
      const purchaseId = parseInt(String(req.params.purchaseId), 10);
      if (!Number.isFinite(purchaseId)) {
        return res.status(400).json({ message: "Invalid purchase id" });
      }
      const ok = await storage.adminDiscardOwnPlayablePurchase(req.user!.id, purchaseId);
      if (!ok) return res.status(404).json({ message: "Purchase not found or already cleared" });
      res.json({ ok: true });
    } catch (err) { next(err); }
  });

  app.post("/api/sessions/start", requireAuth, async (req, res, next) => {
    try {
      const rawPurchaseId = (req.body as { purchaseId?: unknown })?.purchaseId;
      const purchaseId =
        typeof rawPurchaseId === "number"
          ? rawPurchaseId
          : typeof rawPurchaseId === "string"
            ? parseInt(String(rawPurchaseId), 10)
            : NaN;
      if (!Number.isFinite(purchaseId)) {
        return res.status(400).json({ message: "purchaseId required" });
      }

      const purchase = await storage.getPurchaseByIdForUser(req.user!.id, purchaseId);
      if (!purchase || purchase.consumedAt) {
        return res.status(403).json({ message: "You have not purchased this strategy or it is already used" });
      }

      const strategyVersionId = purchase.strategyVersionId;
      const version = await storage.getStrategyVersion(strategyVersionId);
      if (!version) {
        return res.status(404).json({ message: "Strategy version not found" });
      }

      const existing = await storage.getActiveSession(req.user!.id);
      if (existing) {
        return res.status(400).json({ message: "You already have an active session. Stop it first." });
      }

      const lastForPurchase = await storage.getLastSessionForPurchase(req.user!.id, purchaseId);
      if (lastForPurchase?.status === "STOPPED") {
        return res.status(400).json({
          message: "You have a stopped session for this strategy. Continue it instead of starting a new one.",
        });
      }

      const session = await storage.createGameSession(
        req.user!.id,
        strategyVersionId,
        version.winLimit,
        version.maxWins,
        purchaseId,
      );

      res.json(session);
    } catch (err) { next(err); }
  });

  app.get("/api/sessions/active", requireAuth, async (req, res, next) => {
    try {
      const locale = parseStrategyDescriptionLocaleQuery(req.query.locale);
      const session = await storage.getActiveSession(req.user!.id, locale);
      res.json(session);
    } catch (err) { next(err); }
  });

  app.post("/api/sessions/clear-history", requireAuth, async (req, res, next) => {
    try {
      await storage.clearActiveSessionRoundHistory(req.user!.id);
      res.json({ ok: true });
    } catch (err: any) {
      if (err?.message === "No active session") {
        return res.status(400).json({ message: "No active session" });
      }
      next(err);
    }
  });

  app.post("/api/sessions/input", requireAuth, async (req, res, next) => {
    try {
      const { inputNumber, locale: localeRaw } = req.body ?? {};
      const locale = parseStrategyDescriptionLocaleQuery(localeRaw ?? req.query.locale);
      if (inputNumber === undefined || inputNumber < 0 || inputNumber > 36) {
        return res.status(400).json({ message: "Invalid number (0-36)" });
      }

      const ctx = await storage.getGameInputContext(req.user!.id, locale);
      if (!ctx) {
        return res.status(400).json({ message: "No active session" });
      }

      const session = ctx.session;
      const recCap = ctx.recommendedCount;
      const maxBetStep = getMaxBetStepForRecommendedCount(recCap);

      const previousRecommended = ctx.recommendedNumbers;
      const stateIn: MutableRoundState = {
        balanceChips: session.balanceChips,
        stepIndex: session.stepIndex,
        winsCount: session.winsCount ?? 0,
        fifteenLadderStep: session.fifteenLadderStep ?? 1,
        fifteenBetMultiplier: session.fifteenBetMultiplier ?? 1,
        fifteenConsecutiveMisses: session.fifteenConsecutiveMisses ?? 0,
        fifteenAwaitingFirstWin: session.fifteenAwaitingFirstWin ?? true,
      };
      const { next: nextRound, isWin, betSize } = applyOneInputRound(
        stateIn,
        session.fifteenMode,
        previousRecommended,
        inputNumber,
        recCap,
      );
      const newBalance = nextRound.balanceChips;
      const newStepIndex = nextRound.stepIndex;
      const newWinsCount = nextRound.winsCount;
      const newFifteenLadder = nextRound.fifteenLadderStep;
      const newFifteenMult = nextRound.fifteenBetMultiplier;
      const newFifteenMisses = nextRound.fifteenConsecutiveMisses;
      const newFifteenAwaiting = nextRound.fifteenAwaitingFirstWin;

      const recommendedNumbers = await storage.lookupRecommendedNumbersForInput(inputNumber, {
        strategyVersionId: session.strategyVersionId,
        strategyRuleTableId: ctx.strategyRuleTableId,
        recommendedCount: recCap,
      });

      const step = await storage.addGameStep({
        sessionId: session.id,
        inputNumber,
        previousRecommendedNumbers: previousRecommended,
        recommendedNumbers,
        betSize,
        isWin,
        balanceAfter: newBalance,
      });

      let sessionEnded = false;
      let finalStatus = "ACTIVE";
      const playedFinalProgressionStep =
        !session.fifteenMode && previousRecommended.length > 0 && (session.stepIndex + 1) >= maxBetStep;

      let endedByChipCap = false;
      if (newWinsCount >= (session.maxWins ?? 1)) {
        sessionEnded = true;
        finalStatus = "WON";
      } else if (playedFinalProgressionStep && !isWin) {
        sessionEnded = true;
        finalStatus = "LOST";
      } else if ((session.winLimit ?? 0) > 0 && newBalance >= session.winLimit) {
        sessionEnded = true;
        finalStatus = "WON";
        endedByChipCap = true;
      }

      await storage.updateGameSession(session.id, {
        balanceChips: newBalance,
        stepIndex: newStepIndex,
        winsCount: newWinsCount,
        lastWinningNumber: inputNumber,
        ...(session.fifteenMode
          ? {
              fifteenLadderStep: newFifteenLadder,
              fifteenBetMultiplier: newFifteenMult,
              fifteenConsecutiveMisses: newFifteenMisses,
              fifteenAwaitingFirstWin: newFifteenAwaiting,
            }
          : {}),
        ...(sessionEnded
          ? {
              status: finalStatus as any,
              endedAt: new Date(),
              cooldownUntil: null,
            }
          : {}),
      });

      if (sessionEnded) {
        try {
          if (session.strategyPurchaseId != null) {
            await storage.consumePurchaseById(req.user!.id, session.strategyPurchaseId);
          } else {
            await storage.consumePurchaseForSessionComplete(
              req.user!.id,
              session.strategyVersionId,
              new Date(session.startedAt as any),
            );
          }
        } catch (e) {
          console.error("[purchase] failed to consume purchase for completed session", e);
        }
      }

      const nextBetSize = session.fifteenMode
        ? Math.max(1, newFifteenLadder) * Math.max(1, newFifteenMult)
        : getBetSize(newStepIndex + 1, recCap);

      let freshSession: Awaited<ReturnType<typeof storage.getActiveSession>> = null;
      if (!sessionEnded) {
        const steps = await storage.getSessionSteps(session.id);
        // Steps from DB already include the step we just inserted; prior must not duplicate it.
        const prior = storage.toActiveGameSessionFromInput(
          ctx,
          steps.length > 0 ? steps.slice(0, -1) : [],
        );
        freshSession = storage.composeActiveSessionAfterStep(prior, {
          step,
          recommendedNumbers,
          balanceChips: newBalance,
          stepIndex: newStepIndex,
          winsCount: newWinsCount,
          lastWinningNumber: inputNumber,
          fifteenLadderStep: newFifteenLadder,
          fifteenBetMultiplier: newFifteenMult,
          fifteenConsecutiveMisses: newFifteenMisses,
          fifteenAwaitingFirstWin: newFifteenAwaiting,
        });
      }

      res.json({
        step,
        isWin,
        newBalance,
        sessionEnded,
        status: finalStatus,
        endedByChipCap,
        recommendedNumbers,
        betSize: nextBetSize,
        session: freshSession,
      });
    } catch (err) { next(err); }
  });

  app.post("/api/sessions/undo-last-step", requireAuth, async (req, res, next) => {
    try {
      await storage.undoLastGameInput(req.user!.id);
      res.json({ ok: true });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg === "UNDO_LIMIT_EXCEEDED") {
        return res.status(403).json({ message: "UNDO_LIMIT_EXCEEDED" });
      }
      if (msg === "No active session" || msg === "Nothing to undo") {
        return res.status(400).json({ message: msg });
      }
      next(err);
    }
  });

  app.post("/api/sessions/anchor", requireAuth, async (req, res, next) => {
    try {
      const raw = (req.body as { anchorIndex?: unknown })?.anchorIndex;
      const anchorIndex = typeof raw === "number" ? raw : parseInt(String(raw ?? ""), 10);
      if (!Number.isFinite(anchorIndex)) {
        return res.status(400).json({ message: "anchorIndex required" });
      }

      const session = await storage.getActiveSession(req.user!.id);
      if (!session) {
        return res.status(400).json({ message: "No active session" });
      }
      if (!session.fifteenMode) {
        return res.status(400).json({ message: "Anchor is only available in 15-number mode" });
      }

      const full = normalizeRouletteRecommendedNumbers(session.recommendedNumbers, 15);
      const len = full.length;
      if (len === 0) {
        return res.status(400).json({ message: "No recommendation list yet" });
      }
      const clamped = Math.max(0, Math.min(Math.floor(anchorIndex), len - 1));

      await storage.updateGameSession(session.id, { fifteenAnchorIndex: clamped });
      res.json({ ok: true, fifteenAnchorIndex: clamped });
    } catch (err) { next(err); }
  });

  app.post("/api/sessions/stop", requireAuth, async (req, res, next) => {
    try {
      const session = await storage.getActiveSession(req.user!.id);
      if (!session) {
        return res.status(400).json({ message: "No active session" });
      }

      await storage.updateGameSession(session.id, {
        status: "STOPPED",
        endedAt: new Date(),
        cooldownUntil: null,
      });

      res.json({ message: "Session stopped" });
    } catch (err) { next(err); }
  });

  app.post("/api/sessions/resume", requireAuth, async (req, res, next) => {
    try {
      const sessionId = Number(req.body?.sessionId);
      if (!sessionId || Number.isNaN(sessionId)) {
        return res.status(400).json({ message: "sessionId required" });
      }
      const session = await storage.resumeGameSession(sessionId, req.user!.id);
      if (!session) {
        return res.status(400).json({ message: "No stopped session to resume" });
      }
      res.json(session);
    } catch (err) { next(err); }
  });

  app.get("/api/sessions", requireAuth, async (req, res, next) => {
    try {
      const sessions = await storage.getUserSessions(req.user!.id);
      res.json(sessions);
    } catch (err) { next(err); }
  });

  app.get("/api/admin/settings", requireAdmin, async (req, res, next) => {
    try {
      const settings = await storage.getSettings();
      res.json(settings);
    } catch (err) { next(err); }
  });

  app.put("/api/admin/settings", requireAdmin, async (req, res, next) => {
    try {
      const settings = await storage.updateSettings(req.body);
      res.json(settings);
    } catch (err) { next(err); }
  });

  app.get("/api/admin/strategies", requireAdmin, async (req, res, next) => {
    try {
      const strats = await storage.getAllStrategies();
      res.json(strats);
    } catch (err) { next(err); }
  });

  app.get("/api/admin/strategies/play-stats", requireAdmin, async (req, res, next) => {
    try {
      const stats = await storage.getAdminStrategyPlayStats();
      res.json(stats);
    } catch (err) { next(err); }
  });

  app.get("/api/admin/tables", requireAdmin, async (req, res, next) => {
    try {
      const tables = await storage.getAdminRuleTables();
      res.json(tables);
    } catch (err) { next(err); }
  });

  app.post("/api/admin/tables", requireAdmin, async (req, res, next) => {
    try {
      const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
      const sortOrder = Number(req.body?.sortOrder ?? 0);
      const rules = Array.isArray(req.body?.rules) ? req.body.rules : [];
      if (!name) return res.status(400).json({ message: "Table name is required" });
      const created = await storage.createAdminRuleTable({
        name,
        sortOrder: Number.isFinite(sortOrder) ? Math.floor(sortOrder) : 0,
        rules: rules
          .map((r: any) => ({
            lastNumber: Number(r?.lastNumber),
            recommendedNumbers: Array.isArray(r?.recommendedNumbers)
              ? r.recommendedNumbers.map((n: unknown) => Number(n)).filter((n: number) => Number.isInteger(n) && n >= 0 && n <= 36)
              : [],
          }))
          .filter((r: { lastNumber: number; recommendedNumbers: number[] }) => Number.isInteger(r.lastNumber) && r.lastNumber >= 0 && r.lastNumber <= 36),
      });
      res.json(created);
    } catch (err) { next(err); }
  });

  app.put("/api/admin/tables/:id", requireAdmin, async (req, res, next) => {
    try {
      const id = parseRouteParamId(req.params.id);
      const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
      const sortOrder = Number(req.body?.sortOrder ?? 0);
      const rules = Array.isArray(req.body?.rules) ? req.body.rules : [];
      if (!name) return res.status(400).json({ message: "Table name is required" });
      const updated = await storage.updateAdminRuleTable(id, {
        name,
        sortOrder: Number.isFinite(sortOrder) ? Math.floor(sortOrder) : 0,
        rules: rules
          .map((r: any) => ({
            lastNumber: Number(r?.lastNumber),
            recommendedNumbers: Array.isArray(r?.recommendedNumbers)
              ? r.recommendedNumbers.map((n: unknown) => Number(n)).filter((n: number) => Number.isInteger(n) && n >= 0 && n <= 36)
              : [],
          }))
          .filter((r: { lastNumber: number; recommendedNumbers: number[] }) => Number.isInteger(r.lastNumber) && r.lastNumber >= 0 && r.lastNumber <= 36),
      });
      res.json(updated);
    } catch (err) { next(err); }
  });

  app.delete("/api/admin/tables/:id", requireAdmin, async (req, res, next) => {
    try {
      const id = parseRouteParamId(req.params.id);
      await storage.deleteAdminRuleTable(id);
      res.json({ message: "Table deleted" });
    } catch (err) { next(err); }
  });

  app.post("/api/admin/strategies", requireAdmin, async (req, res, next) => {
    try {
      const { strategy, descriptionTranslation } = await storage.createStrategy(
        adminStrategyPayloadFromBody(req.body),
      );
      res.json({ strategy, descriptionTranslation });
    } catch (err) { next(err); }
  });

  app.put("/api/admin/strategies/:id", requireAdmin, async (req, res, next) => {
    try {
      const id = parseRouteParamId(req.params.id);
      const { strategy, descriptionTranslation } = await storage.updateStrategy(
        id,
        adminStrategyPayloadFromBody(req.body),
      );
      res.json({ strategy, descriptionTranslation });
    } catch (err) { next(err); }
  });

  app.delete("/api/admin/strategies/:id", requireAdmin, async (req, res, next) => {
    try {
      const id = parseRouteParamId(req.params.id);
      await storage.deleteStrategy(id);
      res.json({ message: "Strategy deleted" });
    } catch (err) { next(err); }
  });

  app.patch("/api/admin/strategies/:id/active", requireAdmin, async (req, res, next) => {
    try {
      const id = parseRouteParamId(req.params.id);
      const isActive = req.body?.isActive === true;
      await storage.setStrategyActive(id, isActive);
      res.json({ message: isActive ? "Strategy resumed" : "Strategy paused" });
    } catch (err) { next(err); }
  });

  app.post("/api/admin/strategies/:id/reset-timer", requireAdmin, async (req, res, next) => {
    try {
      const strategyId = parseRouteParamId(req.params.id);
      const { userId } = req.body as { userId?: number };
      if (!userId || typeof userId !== "number") {
        return res.status(400).json({ message: "userId is required" });
      }

      const lastPurchase = await storage.getLastPurchaseForStrategy(userId, strategyId);
      if (!lastPurchase) {
        return res.status(404).json({ message: "No purchase found for this user/strategy" });
      }

      // Invalidate all purchases for this strategy (across versions), otherwise
      // an older still-valid purchase can continue blocking re-purchase.
      await storage.invalidateUserStrategyPurchasesByStrategy(userId, strategyId);
      res.json({ message: "Timer reset" });
    } catch (err) { next(err); }
  });

  app.get("/api/admin/users", requireAdmin, async (req, res, next) => {
    try {
      const search = typeof req.query.search === "string" ? req.query.search : undefined;
      const page = Math.max(1, parseInt(String(req.query.page ?? "1"), 10) || 1);
      const pageSize = Math.min(100, Math.max(1, parseInt(String(req.query.pageSize ?? "20"), 10) || 20));
      const payload = await storage.getAllUsers({ search, page, pageSize });
      res.json(payload);
    } catch (err) { next(err); }
  });

  app.get("/api/admin/referrals", requireAdmin, async (req, res, next) => {
    try {
      const search = typeof req.query.search === "string" ? req.query.search : undefined;
      const rows = await storage.getAdminReferralSummaries(search);
      res.json(rows);
    } catch (err) { next(err); }
  });

  app.get("/api/admin/referrals/users/:id", requireAdmin, async (req, res, next) => {
    try {
      const userId = parseRouteParamId(req.params.id);
      if (!Number.isFinite(userId) || userId < 1) {
        return res.status(400).json({ message: "Invalid user id" });
      }
      const detail = await storage.getAdminReferralUserDetail(userId);
      res.json(detail);
    } catch (err) {
      if (err instanceof Error && err.message === "User not found") {
        return res.status(404).json({ message: "User not found" });
      }
      next(err);
    }
  });

  app.patch("/api/admin/referrals/users/:id", requireAdmin, async (req, res, next) => {
    try {
      const userId = parseRouteParamId(req.params.id);
      if (!Number.isFinite(userId) || userId < 1) {
        return res.status(400).json({ message: "Invalid user id" });
      }
      const bodySchema = z.object({
        referralAdminBonusPercent: z.coerce.number().min(-100).max(100),
      });
      const body = bodySchema.parse(req.body);
      const target = await storage.getUser(userId);
      if (!target) return res.status(404).json({ message: "User not found" });
      await storage.updateUser(userId, { referralAdminBonusPercent: body.referralAdminBonusPercent });
      const detail = await storage.getAdminReferralUserDetail(userId);
      res.json(detail);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid body", issues: err.issues });
      }
      next(err);
    }
  });

  app.post("/api/admin/users/:id/topup", requireAdmin, async (req, res, next) => {
    try {
      const userId = parseRouteParamId(req.params.id);
      const { amount } = req.body;
      if (!amount || amount < 1) {
        return res.status(400).json({ message: "Invalid amount" });
      }
      const topup = await storage.createTopup(userId, amount, {
        note: "Admin top-up",
        paymentMethod: "ADMIN",
        createdByAdminId: req.user!.id,
      });
      res.json(topup);
    } catch (err) { next(err); }
  });

  app.post("/api/admin/users/:id/deduct", requireAdmin, async (req, res, next) => {
    try {
      const userId = parseRouteParamId(req.params.id);
      const { amount } = req.body;
      if (!amount || amount < 1) {
        return res.status(400).json({ message: "Invalid amount" });
      }
      try {
        const row = await storage.createAdminDeduction(userId, amount, req.user!.id);
        res.json(row);
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        if (msg === "Insufficient balance") {
          return res.status(400).json({ message: msg });
        }
        if (msg === "Invalid amount") {
          return res.status(400).json({ message: msg });
        }
        throw e;
      }
    } catch (err) { next(err); }
  });

  app.delete("/api/admin/users/:id", requireAdmin, async (req, res, next) => {
    try {
      const id = parseRouteParamId(req.params.id);
      if (req.user!.id === id) {
        return res.status(400).json({ message: "Cannot delete yourself" });
      }
      const user = await storage.getUser(id);
      if (!user) return res.status(404).json({ message: "User not found" });
      if (user.role === "ADMIN") {
        return res.status(400).json({ message: "Cannot delete admin user" });
      }
      await storage.deleteUser(id);
      res.json({ message: "User deleted" });
    } catch (err) { next(err); }
  });

  const BLOCK_DURATIONS: Record<string, number | null> = {
    "1d": 24 * 60 * 60 * 1000,
    "3d": 3 * 24 * 60 * 60 * 1000,
    "1w": 7 * 24 * 60 * 60 * 1000,
    "1m": 30 * 24 * 60 * 60 * 1000,
    forever: null,
  };

  app.post("/api/admin/users/:id/block", requireAdmin, async (req, res, next) => {
    try {
      const id = parseRouteParamId(req.params.id);
      const { duration } = req.body;
      if (req.user!.id === id) {
        return res.status(400).json({ message: "Cannot block yourself" });
      }
      const user = await storage.getUser(id);
      if (!user) return res.status(404).json({ message: "User not found" });
      if (user.role === "ADMIN") {
        return res.status(400).json({ message: "Cannot block admin user" });
      }
      const ms = duration === "forever" ? null : BLOCK_DURATIONS[duration];
      if (ms === undefined) {
        return res.status(400).json({ message: "Invalid duration. Use: 1d, 3d, 1w, 1m, forever" });
      }
      const blockedUntil =
        ms === null ? new Date("9999-12-31T23:59:59.999Z") : new Date(Date.now() + ms);
      await storage.updateUser(id, { blockedUntil });
      res.json({ blockedUntil: blockedUntil.toISOString() });
    } catch (err) { next(err); }
  });

  app.post("/api/admin/users/:id/unblock", requireAdmin, async (req, res, next) => {
    try {
      const id = parseRouteParamId(req.params.id);
      const user = await storage.getUser(id);
      if (!user) return res.status(404).json({ message: "User not found" });
      await storage.updateUser(id, { blockedUntil: null });
      res.json({ message: "User unblocked" });
    } catch (err) { next(err); }
  });

  app.get("/api/admin/users/:id/purchase-history", requireAdmin, async (req, res, next) => {
    try {
      const userId = parseRouteParamId(req.params.id);
      const rows = await storage.getAdminUserPurchaseHistory(userId);
      res.json(rows);
    } catch (err) { next(err); }
  });

  app.get(
    "/api/admin/users/:id/purchases/:purchaseId/play-details",
    requireAdmin,
    async (req, res, next) => {
      try {
        const userId = parseRouteParamId(req.params.id);
        const purchaseId = parseRouteParamId(req.params.purchaseId);
        if (!Number.isFinite(purchaseId) || purchaseId < 1) {
          return res.status(400).json({ message: "Invalid purchase id" });
        }
        const data = await storage.getAdminPurchasePlayDetails(userId, purchaseId);
        if (!data) {
          return res.status(404).json({ message: "Purchase not found" });
        }
        res.json(data);
      } catch (err) {
        next(err);
      }
    },
  );

  app.get("/api/admin/users/:id/strategy-management", requireAdmin, async (req, res, next) => {
    try {
      const userId = parseRouteParamId(req.params.id);
      const data = await storage.getAdminUserStrategyManagement(userId);
      res.json(data);
    } catch (err) { next(err); }
  });

  app.post("/api/admin/users/:id/grant-strategy", requireAdmin, async (req, res, next) => {
    try {
      const userId = parseRouteParamId(req.params.id);
      const raw = (req.body as { strategyId?: unknown })?.strategyId;
      const strategyId =
        typeof raw === "number" ? raw : typeof raw === "string" ? parseInt(String(raw), 10) : NaN;
      if (!Number.isFinite(strategyId)) {
        return res.status(400).json({ message: "strategyId required" });
      }
      const purchase = await storage.adminGrantActiveStrategyToUser(userId, strategyId);
      res.json({ purchase });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg === "Strategy not found or inactive") {
        return res.status(404).json({ message: msg });
      }
      if (msg === "User already has this strategy") {
        return res.status(400).json({ message: msg });
      }
      next(err);
    }
  });

  app.post("/api/admin/users/:id/revoke-strategy", requireAdmin, async (req, res, next) => {
    try {
      const userId = parseRouteParamId(req.params.id);
      const raw = (req.body as { strategyId?: unknown })?.strategyId;
      const strategyId =
        typeof raw === "number" ? raw : typeof raw === "string" ? parseInt(String(raw), 10) : NaN;
      if (!Number.isFinite(strategyId)) {
        return res.status(400).json({ message: "strategyId required" });
      }
      const removed = await storage.adminRevokeUserStrategyPlayable(userId, strategyId);
      res.json({ removed });
    } catch (err) { next(err); }
  });

  return httpServer;
}
