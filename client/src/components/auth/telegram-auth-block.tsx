import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "wouter";
import { Loader2 } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

type TelegramConfigResponse = {
  configured: boolean;
  botUsername: string | null;
  botId: string | null;
};

type TelegramWidgetUser = {
  id: number;
  first_name?: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
  auth_date: number;
  hash: string;
};

type TelegramAuthGlobal = Record<string, ((user: TelegramWidgetUser) => void | Promise<void>) | undefined>;

export type TelegramAuthBlockProps = {
  variant: "login" | "register";
  /** Required when variant=register: main form "accepted legal" checkbox */
  legalAccepted?: boolean;
  referralCode?: string;
};

export function TelegramAuthBlock({ variant, legalAccepted, referralCode }: TelegramAuthBlockProps) {
  const { t } = useI18n();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const toastRef = useRef(toast);
  const telegramFailTitleRef = useRef(t.auth.telegramAuthFailed);
  toastRef.current = toast;
  telegramFailTitleRef.current = t.auth.telegramAuthFailed;
  const [loginTelegramLegal, setLoginTelegramLegal] = useState(false);
  const [widgetActive, setWidgetActive] = useState(false);
  const [authPending, setAuthPending] = useState(false);
  const widgetHostRef = useRef<HTMLDivElement>(null);
  const scriptInjectedRef = useRef(false);
  const callbackNameRef = useRef(`__stTelegramAuth_${Math.random().toString(36).slice(2, 12)}`);
  const postExtrasRef = useRef({
    acceptedLegal: false,
    referralCode: "" as string | undefined,
  });

  const canProceed = variant === "register" ? !!legalAccepted : loginTelegramLegal;

  postExtrasRef.current = {
    acceptedLegal: canProceed,
    referralCode: referralCode?.length === 10 ? referralCode : undefined,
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

  useEffect(() => {
    if (!widgetActive || !config?.botUsername || !widgetHostRef.current) return;

    const host = widgetHostRef.current;
    const cbName = callbackNameRef.current;

    if (scriptInjectedRef.current) return;
    scriptInjectedRef.current = true;

    const win = window as unknown as TelegramAuthGlobal;

    const handler = async (user: TelegramWidgetUser) => {
      const { acceptedLegal, referralCode: ref } = postExtrasRef.current;
      setAuthPending(true);
      try {
        await apiRequest("POST", "/api/auth/telegram", {
          id: user.id,
          first_name: user.first_name,
          last_name: user.last_name,
          username: user.username,
          photo_url: user.photo_url,
          auth_date: user.auth_date,
          hash: user.hash,
          acceptedLegal,
          referralCode: ref,
        });
        delete win[cbName];
        queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
        navigate("/");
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
    };

    win[cbName] = handler;

    const script = document.createElement("script");
    script.src = "https://telegram.org/js/telegram-widget.js?22";
    script.async = true;
    script.setAttribute("data-telegram-login", config.botUsername);
    script.setAttribute("data-size", "large");
    script.setAttribute("data-onauth", cbName);
    script.setAttribute("data-request-access", "write");
    host.replaceChildren(script);

    return () => {
      host.replaceChildren();
      delete (window as unknown as TelegramAuthGlobal)[cbName];
      scriptInjectedRef.current = false;
    };
  }, [widgetActive, config?.botUsername, queryClient, navigate]);

  const revealWidget = () => {
    if (!canProceed || authPending) return;
    setWidgetActive(true);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-3 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
      </div>
    );
  }

  if (!config?.configured || !config.botUsername) {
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

      {!widgetActive ? (
        <Button
          type="button"
          variant={canProceed ? "default" : "secondary"}
          className="w-full"
          disabled={!canProceed || authPending}
          onClick={revealWidget}
          data-testid="button-telegram-sign-in"
        >
          {t.auth.telegramSignIn}
        </Button>
      ) : (
        <div className="space-y-2">
          <p className="text-center text-[10px] text-muted-foreground">{t.auth.telegramUseWidgetBelow}</p>
          <div ref={widgetHostRef} className="flex min-h-[44px] justify-center [&_iframe]:max-w-full" />
          {authPending ? (
            <div className="flex justify-center py-1 text-muted-foreground">
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
            </div>
          ) : null}
          <button
            type="button"
            className="w-full text-center text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground"
            onClick={() => {
              setWidgetActive(false);
            }}
          >
            {t.auth.telegramHideWidget}
          </button>
        </div>
      )}
    </div>
  );
}
