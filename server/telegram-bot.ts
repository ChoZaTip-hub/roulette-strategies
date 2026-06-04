import type { IStorage } from "./storage";

type TelegramChat = { id?: number };
type TelegramUser = { id?: number; language_code?: string };
type TelegramMessage = {
  message_id?: number;
  from?: TelegramUser;
  chat?: TelegramChat;
  text?: string;
};

export type TelegramUpdate = {
  update_id?: number;
  message?: TelegramMessage;
};

type InlineKeyboardButton =
  | { text: string; url: string }
  | { text: string; web_app: { url: string } };

export function resolvePublicAppOrigin(): string | null {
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
}

function getBotToken(): string | null {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  return token || null;
}

async function telegramApi(method: string, body: Record<string, unknown>): Promise<void> {
  const token = getBotToken();
  if (!token) {
    console.warn("[telegram-bot] TELEGRAM_BOT_TOKEN missing");
    return;
  }
  try {
    const r = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!r.ok) {
      const text = await r.text();
      console.error(`[telegram-bot] ${method} HTTP ${r.status}:`, text.slice(0, 500));
    }
  } catch (e) {
    console.error(`[telegram-bot] ${method} failed:`, e);
  }
}

async function sendBotMessage(
  chatId: number,
  text: string,
  replyMarkup?: { inline_keyboard: InlineKeyboardButton[][] },
): Promise<void> {
  const body: Record<string, unknown> = {
    chat_id: chatId,
    text,
    disable_web_page_preview: true,
  };
  if (replyMarkup) body.reply_markup = replyMarkup;
  await telegramApi("sendMessage", body);
}

const MESSAGES = {
  needAuth: {
    ru: "Добро пожаловать в SpinStrategy.\n\nДля авторизации через Telegram перейдите на сайт и нажмите «Войти через Telegram» на странице входа.",
    en: "Welcome to SpinStrategy.\n\nTo sign in with Telegram, open our website and use «Sign in with Telegram» on the login page.",
  },
  welcomeBack: {
    ru: "С возвращением! Откройте мини-приложение, чтобы играть по стратегиям.",
    en: "Welcome back! Open the mini app to play with your strategies.",
  },
  btnAuth: { ru: "Перейти к авторизации", en: "Open sign-in page" },
  btnMiniApp: { ru: "Открыть приложение", en: "Open mini app" },
} as const;

function pickLang(languageCode?: string): "ru" | "en" {
  const code = (languageCode ?? "").toLowerCase();
  if (code.startsWith("ru") || code.startsWith("uk") || code.startsWith("be")) return "ru";
  return "en";
}

function isStartCommand(text: string): boolean {
  const t = text.trim();
  if (!t.startsWith("/start")) return false;
  const rest = t.slice("/start".length);
  return rest === "" || rest.startsWith("@") || rest.startsWith(" ");
}

export async function handleTelegramBotWebhook(
  update: TelegramUpdate,
  storage: IStorage,
): Promise<void> {
  const message = update.message;
  if (!message?.text || message.chat?.id == null) return;
  if (!isStartCommand(message.text)) return;

  const telegramUserId = message.from?.id;
  if (telegramUserId == null) return;

  const lang = pickLang(message.from?.language_code);
  const chatId = message.chat.id;
  const origin = resolvePublicAppOrigin();

  const existing = await storage.getUserByTelegramUserId(String(telegramUserId));

  if (existing) {
    const miniAppUrl = origin ? `${origin}/mini-app` : null;
    const keyboard: InlineKeyboardButton[][] = miniAppUrl
      ? [[{ text: MESSAGES.btnMiniApp[lang], web_app: { url: miniAppUrl } }]]
      : [];
    await sendBotMessage(
      chatId,
      MESSAGES.welcomeBack[lang],
      keyboard.length ? { inline_keyboard: keyboard } : undefined,
    );
    return;
  }

  const authUrl = origin ? `${origin}/auth` : null;
  if (!authUrl) {
    console.error("[telegram-bot] /start: PUBLIC_APP_URL (or APP_PUBLIC_URL) is not set");
    await sendBotMessage(chatId, MESSAGES.needAuth[lang]);
    return;
  }

  await sendBotMessage(chatId, MESSAGES.needAuth[lang], {
    inline_keyboard: [[{ text: MESSAGES.btnAuth[lang], url: authUrl }]],
  });
}
