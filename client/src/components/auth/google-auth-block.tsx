import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { useLocation } from "wouter";
import { GoogleOAuthProvider, GoogleLogin, type CredentialResponse } from "@react-oauth/google";
import { Loader2 } from "lucide-react";
import { OAuthIconButton } from "@/components/auth/oauth-icon-button";
import { GoogleBrandIcon } from "@/components/auth/oauth-brand-icons";
import { useI18n } from "@/lib/i18n";
import { apiRequest } from "@/lib/queryClient";
import { completeAuthFromResponse } from "@/lib/signup-conversion";
import { useToast } from "@/hooks/use-toast";

type GoogleConfigResponse = {
  configured: boolean;
  clientId: string | null;
};

export type GoogleAuthBlockProps = {
  canProceed: boolean;
  referralCode?: string;
  welcomeBonusCode?: string;
  postAuthPath?: string;
  iconOnly?: boolean;
};

function GoogleSignInButton({
  canProceed,
  referralCode,
  welcomeBonusCode,
  postAuthPath = "/",
  iconOnly,
}: GoogleAuthBlockProps) {
  const { t } = useI18n();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const [pending, setPending] = useState(false);
  const hiddenGoogleRef = useRef<HTMLDivElement>(null);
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

  const finishLogin = async (idToken: string) => {
    const { acceptedLegal, referralCode: ref, welcomeBonusCode: welcome } = postExtrasRef.current;
    const res = await apiRequest("POST", "/api/auth/google", {
      idToken,
      acceptedLegal,
      referralCode: ref,
      welcomeBonusCode: welcome,
    });
    await queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
    await completeAuthFromResponse(navigate, postAuthPath, res, "google");
  };

  const onSuccess = (response: CredentialResponse) => {
    if (!canProceed) return;
    const token = response.credential;
    if (!token) {
      toast({
        title: failTitleRef.current,
        description: "Missing Google credential",
        variant: "destructive",
      });
      return;
    }
    setPending(true);
    void finishLogin(token)
      .catch((e) => {
        const msg = e instanceof Error ? e.message : String(e);
        toast({ title: failTitleRef.current, description: msg, variant: "destructive" });
      })
      .finally(() => setPending(false));
  };

  const onError = () => {
    toast({
      title: failTitleRef.current,
      description: "Google popup closed or failed",
      variant: "destructive",
    });
  };

  const triggerHiddenGoogle = () => {
    if (!canProceed || pending) return;
    const host = hiddenGoogleRef.current;
    if (!host) return;
    const target =
      host.querySelector<HTMLElement>('[role="button"]') ??
      host.querySelector<HTMLElement>("div[tabindex]") ??
      host.querySelector<HTMLElement>("iframe");
    target?.click();
  };

  if (iconOnly) {
    return (
      <>
        <OAuthIconButton
          label={t.auth.googleSignIn}
          disabled={!canProceed}
          pending={pending}
          testId="button-google-sign-in"
          onClick={triggerHiddenGoogle}
        >
          <GoogleBrandIcon />
        </OAuthIconButton>
        <div
          ref={hiddenGoogleRef}
          className="pointer-events-none fixed left-0 top-0 h-px w-px overflow-hidden opacity-0"
          aria-hidden
        >
          <GoogleLogin
            onSuccess={onSuccess}
            onError={onError}
            useOneTap={false}
            type="standard"
            size="large"
            theme="filled_black"
            text="signin_with"
            shape="rectangular"
          />
        </div>
      </>
    );
  }

  return (
    <div className="space-y-2">
      <div
        className={
          canProceed && !pending ? "flex justify-center" : "flex justify-center pointer-events-none opacity-50"
        }
      >
        <GoogleLogin
          onSuccess={onSuccess}
          onError={onError}
          useOneTap={false}
          theme="outline"
          size="large"
          text="continue_with"
          shape="rectangular"
          width={320}
        />
      </div>
      {pending ? (
        <div className="flex justify-center py-1 text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
        </div>
      ) : null}
    </div>
  );
}

export function GoogleAuthBlock(props: GoogleAuthBlockProps) {
  const { data: config, isLoading } = useQuery({
    queryKey: ["/api/auth/google-config"],
    queryFn: async (): Promise<GoogleConfigResponse> => {
      const r = await fetch("/api/auth/google-config", { credentials: "include" });
      if (!r.ok) throw new Error("google-config");
      return r.json();
    },
    staleTime: 60_000,
  });

  if (isLoading) {
    return props.iconOnly ? (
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

  return (
    <GoogleOAuthProvider clientId={config.clientId}>
      <GoogleSignInButton {...props} />
    </GoogleOAuthProvider>
  );
}
