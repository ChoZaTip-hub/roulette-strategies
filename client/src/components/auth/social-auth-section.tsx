import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { OAuthLegalCheckbox } from "@/components/auth/oauth-legal-checkbox";
import { TelegramAuthBlock } from "@/components/auth/telegram-auth-block";
import { GoogleAuthBlock } from "@/components/auth/google-auth-block";
import { AppleAuthBlock } from "@/components/auth/apple-auth-block";

export type SocialAuthSectionProps = {
  variant: "login" | "register";
  /** Register tab: main form legal checkbox */
  legalAccepted?: boolean;
  referralCode?: string;
  welcomeBonusCode?: string;
  postAuthPath?: string;
};

export function SocialAuthSection({
  variant,
  legalAccepted,
  referralCode,
  welcomeBonusCode,
  postAuthPath = "/",
}: SocialAuthSectionProps) {
  const { t } = useI18n();
  const [loginLegal, setLoginLegal] = useState(false);
  const canProceed = variant === "register" ? !!legalAccepted : loginLegal;

  return (
    <div className="space-y-3 pt-4 mt-4 border-t border-border/50">
      <p className="text-center text-xs text-muted-foreground">{t.auth.oauthDivider}</p>

      {variant === "login" ? (
        <OAuthLegalCheckbox
          id="oauth-legal-login"
          checked={loginLegal}
          onCheckedChange={setLoginLegal}
          testId="checkbox-oauth-legal-login"
        />
      ) : null}

      {variant === "login" && !canProceed ? (
        <p className="text-center text-[10px] text-muted-foreground">{t.auth.oauthLegalRequired}</p>
      ) : null}
      {variant === "register" && !legalAccepted ? (
        <p className="text-center text-[10px] text-muted-foreground">{t.auth.oauthLegalRequired}</p>
      ) : null}

      <div className="flex flex-nowrap items-center justify-center gap-5">
        <TelegramAuthBlock
          variant={variant}
          canProceed={canProceed}
          referralCode={referralCode}
          welcomeBonusCode={welcomeBonusCode}
          postAuthPath={postAuthPath}
          embedded
          iconOnly
        />
        <GoogleAuthBlock
          canProceed={canProceed}
          referralCode={referralCode}
          welcomeBonusCode={welcomeBonusCode}
          postAuthPath={postAuthPath}
          iconOnly
        />
        <AppleAuthBlock
          canProceed={canProceed}
          referralCode={referralCode}
          welcomeBonusCode={welcomeBonusCode}
          postAuthPath={postAuthPath}
          iconOnly
        />
      </div>
    </div>
  );
}
