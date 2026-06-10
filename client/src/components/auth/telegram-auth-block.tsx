import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { Link, useLocation } from "wouter";
import { Loader2 } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { OAuthIconButton } from "@/components/auth/oauth-icon-button";
import { TelegramBrandIcon } from "@/components/auth/oauth-brand-icons";
import { useI18n } from "@/lib/i18n";
import { apiRequest } from "@/lib/queryClient";
import { completeAuthFromResponse } from "@/lib/signup-conversion";
import { useToast } from "@/hooks/use-toast";

const TELEGRAM_LOGIN_SCRIPT = "https://telegram.org/js/telegram-login.js";

type TelegramConfigResponse = {
  configured: boolean;
  botUsername: string | null;
  botId: string | null;
};

type TelegramLoginAuthOptions = {
  client_id: number;
  request_access?: string[];
  lang?: string;
};

type TelegramLoginResult =
  | { id_token: string; user: Record<string, unknown> }
  | { error: string };

type TelegramLoginAPI = {
  init: (opts: TelegramLoginAuthOptions, callback?: (result: TelegramLoginResult) => void) => void;
  auth: (opts: TelegramLoginAuthOptions, callback: (result: TelegramLoginResult) => void) => void;
};

function getTelegramLogin(): TelegramLoginAPI | null {
  const w = window as unknown as { Telegram?: { Login?: TelegramLoginAPI } };
  return w.Telegram?.Login ?? null;
}

function loadTelegramLoginScript(): Promise<TelegramLoginAPI> {
  return new Promise((resolve, reject) => {
    const existing = getTelegramLogin();
    if (existing?.auth) {
      resolve(existing);
      return;
    }
    const prev = document.querySelector(`script[src="${TELEGRAM_LOGIN_SCRIPT}"]`);
    const finish = () => {
      const api = getTelegramLogin();
      if (api?.auth) resolve(api);
      else reject(new Error("Telegram Login API missing"));
    };
    if (prev) {
      if (getTelegramLogin()?.auth) {
        finish();
        return;
      }
      prev.addEventListener("load", finish);
      prev.addEventListener("error", () => reject(new Error("Telegram script failed")));
      return;
    }
    const s = document.createElement("script");
    s.src = TELEGRAM_LOGIN_SCRIPT;
    s.async = true;
    s.onload = finish;
    s.onerror = () => reject(new Error("Telegram script failed"));
    document.head.appendChild(s);
  });
}

export type TelegramAuthBlockProps = {
  variant: "login" | "register";
  /** When set (e.g. from SocialAuthSection), skips internal legal UI */
  canProceed?: boolean;
  /** Required when variant=register without canProceed: main form legal checkbox */
  legalAccepted?: boolean;
  referralCode?: string;
  welcomeBonusCode?: string;
  postAuthPath?: string;
  /** Hide top divider (parent shows oauthDivider) */
  embedded?: boolean;
  /** Round icon button only (in SocialAuthSection row) */
  iconOnly?: boolean;
};

export function TelegramAuthBlock({
  variant,
  canProceed: canProceedProp,
  legalAccepted,
  referralCode,
  welcomeBonusCode,
  postAuthPath = "/",
  embedded,
  iconOnly,
}: TelegramAuthBlockProps) {
  const { t } = useI18n();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const toastRef = useRef(toast);
  const telegramFailTitleRef = useRef(t.auth.telegramAuthFailed);
  toastRef.current = toast;
  telegramFailTitleRef.current = t.auth.telegramAuthFailed;
  const [loginTelegramLegal, setLoginTelegramLegal] = useState(false);
  const [authPending, setAuthPending] = useState(false);
  const postExtrasRef = useRef({
    acceptedLegal: false,
    referralCode: undefined as string | undefined,
    welcomeBonusCode: undefined as string | undefined,
  });

  const canProceed =
    canProceedProp !== undefined
      ? canProceedProp
      : variant === "register"
        ? !!legalAccepted
        : loginTelegramLegal;
  const showOwnLegal = canProceedProp === undefined;

  postExtrasRef.current = {
    acceptedLegal: canProceed,
    referralCode: referralCode?.length === 10 ? referralCode : undefined,
    welcomeBonusCode: welcomeBonusCode?.length === 9 ? welcomeBonusCode : undefined,
  };

  const { data: config, isLoading } = useQuery({
    queryKey: ["/api/auth/telegram-config"],
    queryFn: async (): Promise<TelegramConfigResponse> => {
      const r = await fetch("/api/auth/telegram-config", { credentials: "include" });
      if (!r.ok) throw new Error("telegram-config");
      return r.json();
    },
    staleTime: 60_000,
  });

  const startTelegramOidc = async () => {
    if (!canProceed || authPending || !config?.botId) return;
    setAuthPending(true);
    try {
      const login = await loadTelegramLoginScript();
      const clientId = parseInt(config.botId, 10);
      if (!Number.isFinite(clientId) || clientId < 1) {
        throw new Error("Invalid Telegram client id");
      }
      login.auth({ client_id: clientId, request_access: ["write"] }, async (result) => {
        try {
          if (!result || "error" in result) {
            const err = result && "error" in result ? result.error : "unknown";
            if (err !== "popup_closed") {
              toastRef.current({
                title: telegramFailTitleRef.current,
                description: err,
                variant: "destructive",
              });
            }
            return;
          }
          if (!("id_token" in result) || typeof result.id_token !== "string") {
            toastRef.current({
              title: telegramFailTitleRef.current,
              description: "Missing Telegram token",
              variant: "destructive",
            });
            return;
          }
          const { acceptedLegal, referralCode: ref, welcomeBonusCode: welcome } = postExtrasRef.current;
          const res = await apiRequest("POST", "/api/auth/telegram", {
            id_token: result.id_token,
            acceptedLegal,
            referralCode: ref,
            welcomeBonusCode: welcome,
          });
          queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
          await completeAuthFromResponse(navigate, postAuthPath, res, "telegram");
        } catch (e) {
          const msg = e instanceof Error ? e.message : String(e);
          toastRef.current({
            title: telegramFailTitleRef.current,
            description: msg,
            variant: "destructive",
          });
        } finally {
          setAuthPending(false);
        }
      });
    } catch (e) {
      setAuthPending(false);
      const msg = e instanceof Error ? e.message : String(e);
      toastRef.current({
        title: telegramFailTitleRef.current,
        description: msg,
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return iconOnly ? (
      <div className="flex h-11 w-11 items-center justify-center">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" aria-hidden />
      </div>
    ) : (
      <div className="flex justify-center py-3 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
      </div>
    );
  }

  if (!config?.configured || !config.botId) {
    return null;
  }

  if (iconOnly) {
    return (
      <OAuthIconButton
        label={t.auth.telegramSignIn}
        disabled={!canProceed}
        pending={authPending}
        testId="button-telegram-sign-in"
        onClick={() => void startTelegramOidc()}
      >
        <TelegramBrandIcon />
      </OAuthIconButton>
    );
  }

  return (
    <div className={embedded ? "space-y-2" : "space-y-3 pt-4 mt-4 border-t border-border/50"}>
      {!embedded ? (
        <p className="text-center text-xs text-muted-foreground">{t.auth.oauthDivider}</p>
      ) : null}

      {showOwnLegal && variant === "login" ? (
        <div className="flex items-start gap-2">
          <Checkbox
            id="tg-legal-login"
            checked={loginTelegramLegal}
            onCheckedChange={(c) => setLoginTelegramLegal(c === true)}
            data-testid="checkbox-telegram-legal-login"
          />
          <label htmlFor="tg-legal-login" className="text-xs leading-snug text-muted-foreground cursor-pointer">
            {t.auth.acceptLegalPrefix}{" "}
            <Link href="/legal/privacy" className="text-primary underline underline-offset-2">
              {t.auth.privacyPolicy}
            </Link>
            {", "}
            <Link href="/legal/terms" className="text-primary underline underline-offset-2">
              {t.auth.publicOffer}
            </Link>{" "}
            {t.auth.andWord}{" "}
            <Link href="/legal/disclaimer" className="text-primary underline underline-offset-2">
              {t.auth.disclaimerDoc}
            </Link>
            .
          </label>
        </div>
      ) : null}

      {showOwnLegal && variant === "login" && !loginTelegramLegal ? (
        <p className="text-center text-[10px] text-muted-foreground">{t.auth.oauthLegalRequired}</p>
      ) : null}
      {showOwnLegal && variant === "register" && !legalAccepted ? (
        <p className="text-center text-[10px] text-muted-foreground">{t.auth.oauthLegalRequired}</p>
      ) : null}

      {canProceed && !embedded ? (
        <p className="text-center text-[10px] text-muted-foreground">{t.auth.telegramLoginPopupHint}</p>
      ) : null}

      <Button
        type="button"
        variant={canProceed ? "default" : "secondary"}
        className="w-full"
        disabled={!canProceed || authPending}
        onClick={() => void startTelegramOidc()}
        data-testid="button-telegram-sign-in"
      >
        {authPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {t.auth.telegramSignIn}
      </Button>
    </div>
  );
}
