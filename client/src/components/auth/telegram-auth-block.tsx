import { useMutation, useQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "wouter";
import { Loader2 } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { useI18n } from "@/lib/i18n";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/lib/auth";

type TelegramAuthUser = {
  id: number;
  first_name?: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
  auth_date: number;
  hash: string;
};

declare global {
  interface Window {
    __spinStrategyTelegramAuth?: (user: TelegramAuthUser) => void;
  }
}

type TelegramConfigResponse = { configured: boolean; botUsername: string | null };

export function TelegramAuthBlock({ referralCode }: { referralCode?: string }) {
  const { toast } = useToast();
  const { t } = useI18n();
  const [, navigate] = useLocation();
  const { refetch } = useAuth();
  const containerRef = useRef<HTMLDivElement>(null);
  const [accepted, setAccepted] = useState(false);
  const onTelegramUserRef = useRef<(user: TelegramAuthUser) => void>((_u) => {});

  const { data: config, isLoading } = useQuery({
    queryKey: ["/api/auth/telegram-config"],
    queryFn: async (): Promise<TelegramConfigResponse> => {
      const r = await fetch("/api/auth/telegram-config", { credentials: "include" });
      if (!r.ok) throw new Error("telegram-config");
      return r.json();
    },
    staleTime: 60_000,
  });

  const mutation = useMutation({
    mutationFn: async (user: TelegramAuthUser) => {
      const res = await apiRequest("POST", "/api/auth/telegram", {
        ...user,
        referralCode: referralCode?.trim() ? referralCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10) : undefined,
        acceptedLegal: true,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      refetch();
      navigate("/");
    },
    onError: (e: Error) => {
      toast({
        title: t.auth.telegramAuthFailed,
        description: e.message,
        variant: "destructive",
      });
    },
  });

  onTelegramUserRef.current = (user: TelegramAuthUser) => {
    mutation.mutate(user);
  };

  useEffect(() => {
    if (!config?.configured || !config.botUsername || !accepted) return;
    const el = containerRef.current;
    if (!el) return;

    window.__spinStrategyTelegramAuth = (user: TelegramAuthUser) => {
      onTelegramUserRef.current(user);
    };

    el.innerHTML = "";
    const script = document.createElement("script");
    script.src = "https://telegram.org/js/telegram-widget.js?22";
    script.async = true;
    script.setAttribute("data-telegram-login", config.botUsername);
    script.setAttribute("data-size", "large");
    script.setAttribute("data-radius", "8");
    script.setAttribute("data-onauth", "__spinStrategyTelegramAuth(user)");
    script.setAttribute("data-request-access", "write");
    el.appendChild(script);

    return () => {
      delete window.__spinStrategyTelegramAuth;
      el.innerHTML = "";
    };
  }, [config?.configured, config?.botUsername, accepted]);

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
      <div className="flex items-start gap-2">
        <Checkbox
          id="tg-legal"
          checked={accepted}
          onCheckedChange={(c) => setAccepted(c === true)}
          data-testid="checkbox-telegram-legal"
        />
        <label htmlFor="tg-legal" className="text-xs leading-snug text-muted-foreground cursor-pointer">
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
      {!accepted ? (
        <p className="text-center text-[10px] text-muted-foreground">{t.auth.telegramLegalRequired}</p>
      ) : null}
      <div ref={containerRef} className="flex justify-center min-h-[44px]" data-testid="telegram-widget-host" />
    </div>
  );
}
