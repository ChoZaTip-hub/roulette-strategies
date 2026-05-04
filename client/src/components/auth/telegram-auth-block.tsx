import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Link } from "wouter";
import { Loader2 } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

const TELEGRAM_LEGAL_COOKIE = "st_tg_legal";

type TelegramConfigResponse = {
  configured: boolean;
  botUsername: string | null;
  botId: string | null;
};

function buildTelegramOAuthUrl(botId: string, referralCode?: string): string {
  const origin = window.location.origin;
  const returnTo =
    `${origin}/api/auth/telegram/callback` +
    (referralCode && referralCode.length === 10 ? `?ref=${encodeURIComponent(referralCode)}` : "");
  return `https://oauth.telegram.org/auth?bot_id=${encodeURIComponent(botId)}&origin=${encodeURIComponent(origin)}&return_to=${encodeURIComponent(returnTo)}&embed=0&request_access=write`;
}

function setTelegramLegalCookie() {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${TELEGRAM_LEGAL_COOKIE}=1; Path=/; Max-Age=300; SameSite=Lax${secure}`;
}

export type TelegramAuthBlockProps = {
  variant: "login" | "register";
  /** Required when variant=register: main form "accepted legal" checkbox */
  legalAccepted?: boolean;
  referralCode?: string;
};

export function TelegramAuthBlock({ variant, legalAccepted, referralCode }: TelegramAuthBlockProps) {
  const { t } = useI18n();
  const [loginTelegramLegal, setLoginTelegramLegal] = useState(false);

  const { data: config, isLoading } = useQuery({
    queryKey: ["/api/auth/telegram-config"],
    queryFn: async (): Promise<TelegramConfigResponse> => {
      const r = await fetch("/api/auth/telegram-config", { credentials: "include" });
      if (!r.ok) throw new Error("telegram-config");
      return r.json();
    },
    staleTime: 60_000,
  });

  const canProceed =
    variant === "register" ? !!legalAccepted : loginTelegramLegal;

  const oauthUrl = useMemo(() => {
    if (!config?.botId) return null;
    return buildTelegramOAuthUrl(config.botId, referralCode);
  }, [config?.botId, referralCode]);

  const startTelegramOAuth = () => {
    if (!oauthUrl || !canProceed) return;
    setTelegramLegalCookie();
    window.location.assign(oauthUrl);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-3 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
      </div>
    );
  }

  if (!config?.configured || !config.botId) {
    return null;
  }

  return (
    <div className="space-y-3 pt-4 mt-4 border-t border-border/50">
      <p className="text-center text-xs text-muted-foreground">{t.auth.telegramDivider}</p>

      {variant === "login" ? (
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

      {variant === "login" && !loginTelegramLegal ? (
        <p className="text-center text-[10px] text-muted-foreground">{t.auth.telegramLegalRequired}</p>
      ) : null}
      {variant === "register" && !legalAccepted ? (
        <p className="text-center text-[10px] text-muted-foreground">{t.auth.telegramLegalRequired}</p>
      ) : null}

      <Button
        type="button"
        variant="secondary"
        className="w-full"
        disabled={!canProceed}
        onClick={startTelegramOAuth}
        data-testid="button-telegram-sign-in"
      >
        {t.auth.telegramSignIn}
      </Button>
    </div>
  );
}
