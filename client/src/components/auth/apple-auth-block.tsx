import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { OAuthIconButton } from "@/components/auth/oauth-icon-button";
import { AppleBrandIcon } from "@/components/auth/oauth-brand-icons";
import { useI18n } from "@/lib/i18n";
import { apiRequest } from "@/lib/queryClient";
import { completeAuthFromResponse } from "@/lib/signup-conversion";
import { useToast } from "@/hooks/use-toast";

const APPLE_SCRIPT = "https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/en_US/appleid.auth.js";

type AppleConfigResponse = {
  configured: boolean;
  clientId: string | null;
};

type AppleAuthUser = {
  email?: string;
  name?: { firstName?: string; lastName?: string };
};

type AppleSignInResult = {
  authorization: { id_token: string; code?: string };
  user?: AppleAuthUser;
};

type AppleAuthAPI = {
  init: (config: {
    clientId: string;
    scope: string;
    redirectURI: string;
    state?: string;
    usePopup?: boolean;
  }) => void;
  signIn: () => Promise<AppleSignInResult>;
};

function getAppleAuth(): AppleAuthAPI | null {
  const w = window as unknown as { AppleID?: { auth: AppleAuthAPI } };
  return w.AppleID?.auth ?? null;
}

function loadAppleScript(): Promise<AppleAuthAPI> {
  return new Promise((resolve, reject) => {
    const existing = getAppleAuth();
    if (existing) {
      resolve(existing);
      return;
    }
    const prev = document.querySelector(`script[src="${APPLE_SCRIPT}"]`);
    const finish = () => {
      const api = getAppleAuth();
      if (api) resolve(api);
      else reject(new Error("Apple Sign In API missing"));
    };
    if (prev) {
      prev.addEventListener("load", finish);
      prev.addEventListener("error", () => reject(new Error("Apple script failed")));
      return;
    }
    const s = document.createElement("script");
    s.src = APPLE_SCRIPT;
    s.async = true;
    s.onload = finish;
    s.onerror = () => reject(new Error("Apple script failed"));
    document.head.appendChild(s);
  });
}

export type AppleAuthBlockProps = {
  canProceed: boolean;
  referralCode?: string;
  welcomeBonusCode?: string;
  postAuthPath?: string;
  iconOnly?: boolean;
};

export function AppleAuthBlock({
  canProceed,
  referralCode,
  welcomeBonusCode,
  postAuthPath = "/",
  iconOnly,
}: AppleAuthBlockProps) {
  const { t } = useI18n();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const [pending, setPending] = useState(false);
  const [sdkReady, setSdkReady] = useState(false);
  const failTitleRef = useRef(t.auth.oauthAuthFailed);
  failTitleRef.current = t.auth.oauthAuthFailed;
  const postExtrasRef = useRef({
    acceptedLegal: false,
    referralCode: undefined as string | undefined,
    welcomeBonusCode: undefined as string | undefined,
  });
  postExtrasRef.current = {
    acceptedLegal: canProceed,
    referralCode: referralCode?.length === 10 ? referralCode : undefined,
    welcomeBonusCode: welcomeBonusCode?.length === 9 ? welcomeBonusCode : undefined,
  };

  const { data: config, isLoading } = useQuery({
    queryKey: ["/api/auth/apple-config"],
    queryFn: async (): Promise<AppleConfigResponse> => {
      const r = await fetch("/api/auth/apple-config", { credentials: "include" });
      if (!r.ok) throw new Error("apple-config");
      return r.json();
    },
    staleTime: 60_000,
  });

  useEffect(() => {
    if (!config?.configured || !config.clientId) return;
    let cancelled = false;
    void loadAppleScript()
      .then((api) => {
        if (cancelled) return;
        const redirectURI = `${window.location.origin}/auth`;
        api.init({
          clientId: config.clientId!,
          scope: "name email",
          redirectURI,
          usePopup: true,
        });
        setSdkReady(true);
      })
      .catch(() => {
        if (!cancelled) setSdkReady(false);
      });
    return () => {
      cancelled = true;
    };
  }, [config?.clientId, config?.configured]);

  if (isLoading) {
    return iconOnly ? (
      <div className="flex h-11 w-11 items-center justify-center">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" aria-hidden />
      </div>
    ) : (
      <div className="flex justify-center py-2">
        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" aria-hidden />
      </div>
    );
  }

  if (!config?.configured || !config.clientId) {
    return null;
  }

  const startApple = async () => {
    if (!canProceed || pending || !sdkReady) return;
    setPending(true);
    try {
      const api = getAppleAuth();
      if (!api) throw new Error("Apple Sign In unavailable");
      const result = await api.signIn();
      const token = result.authorization?.id_token;
      if (!token) throw new Error("Missing Apple token");
      const { acceptedLegal, referralCode: ref, welcomeBonusCode: welcome } = postExtrasRef.current;
      const res = await apiRequest("POST", "/api/auth/apple", {
        identityToken: token,
        acceptedLegal,
        referralCode: ref,
        welcomeBonusCode: welcome,
        user: result.user,
      });
      await queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      await completeAuthFromResponse(navigate, postAuthPath, res, "apple");
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      if (!/popup closed|user_cancelled|cancel/i.test(msg)) {
        toast({ title: failTitleRef.current, description: msg, variant: "destructive" });
      }
    } finally {
      setPending(false);
    }
  };

  if (iconOnly) {
    return (
      <OAuthIconButton
        label={t.auth.appleSignIn}
        disabled={!canProceed || !sdkReady}
        pending={pending}
        testId="button-apple-sign-in"
        onClick={() => void startApple()}
      >
        <AppleBrandIcon />
      </OAuthIconButton>
    );
  }

  return (
    <Button
      type="button"
      variant={canProceed ? "outline" : "secondary"}
      className="w-full"
      disabled={!canProceed || pending || !sdkReady}
      onClick={() => void startApple()}
      data-testid="button-apple-sign-in"
    >
      {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      {t.auth.appleSignIn}
    </Button>
  );
}
