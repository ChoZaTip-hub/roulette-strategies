import type { UseMutationResult } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/password-input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { useI18n } from "@/lib/i18n";
import { LazyPhoneNumberInput } from "@/components/auth/lazy-phone-number-input";
import { Loader2 } from "lucide-react";

export type LoginPasswordResetPanelProps = {
  resetStep: "choose" | "code" | "newPassword" | "done";
  setResetStep: (s: "choose" | "code" | "newPassword" | "done") => void;
  resetMethod: "email" | "phone";
  setResetMethod: (m: "email" | "phone") => void;
  resetContact: string;
  setResetContact: (v: string) => void;
  resetCode: string;
  setResetCode: (v: string) => void;
  resetNewPassword: string;
  setResetNewPassword: (v: string) => void;
  resetConfirmPassword: string;
  setResetConfirmPassword: (v: string) => void;
  resetDebugCode: string | null;
  requestResetCodeMutation: UseMutationResult<unknown, Error, void, unknown>;
  confirmResetPasswordMutation: UseMutationResult<unknown, Error, void, unknown>;
};

export function LoginPasswordResetPanel({
  resetStep,
  setResetStep,
  resetMethod,
  setResetMethod,
  resetContact,
  setResetContact,
  resetCode,
  setResetCode,
  resetNewPassword,
  setResetNewPassword,
  resetConfirmPassword,
  setResetConfirmPassword,
  resetDebugCode,
  requestResetCodeMutation,
  confirmResetPasswordMutation,
}: LoginPasswordResetPanelProps) {
  const { toast } = useToast();
  const { t, language } = useI18n();

  return (
    <div className="mt-4 space-y-3">
      {resetStep === "choose" && (
        <>
          <Tabs
            value={resetMethod}
            onValueChange={(v) => setResetMethod(v as "email" | "phone")}
            className="w-full"
          >
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="email">{t.auth.email}</TabsTrigger>
              <TabsTrigger value="phone">{t.auth.phone}</TabsTrigger>
            </TabsList>
            <TabsContent value="email">
              <Input
                type="email"
                value={resetContact}
                onChange={(e) => setResetContact(e.target.value)}
                placeholder={t.auth.emailPlaceholder}
                data-testid="input-reset-contact-email"
              />
            </TabsContent>
            <TabsContent value="phone">
              <LazyPhoneNumberInput
                value={resetContact}
                onChange={setResetContact}
                placeholder={undefined}
                inputTestId="input-reset-contact-phone"
                language={language}
                defaultCountry={
                  language === "ru"
                    ? "RU"
                    : language === "tr"
                      ? "TR"
                      : language === "th"
                        ? "TH"
                        : language === "vi"
                          ? "VN"
                          : language === "km"
                            ? "KH"
                            : language === "ms"
                              ? "SG"
                              : language === "tl"
                                ? "PH"
                                : language === "ar"
                                  ? "SA"
                                  : "US"
                }
                className="w-full"
              />
            </TabsContent>
          </Tabs>

          <Button
            type="button"
            className="w-full"
            disabled={requestResetCodeMutation.isPending || !resetContact.trim()}
            onClick={() => requestResetCodeMutation.mutate()}
          >
            {requestResetCodeMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            {t.auth.sendResetCode}
          </Button>

          {resetDebugCode && (
            <p className="text-xs text-muted-foreground">
              {t.auth.testResetCode}: <span className="font-mono">{resetDebugCode}</span>
            </p>
          )}
        </>
      )}

      {resetStep === "code" && (
        <>
          <Input
            value={resetCode}
            onChange={(e) => setResetCode(e.target.value)}
            placeholder={t.auth.resetCodeLabel}
            inputMode="numeric"
            data-testid="input-reset-code"
          />
          <Button
            type="button"
            className="w-full"
            disabled={!resetCode.trim()}
            onClick={() => setResetStep("newPassword")}
          >
            {t.auth.nextStep}
          </Button>
        </>
      )}

      {resetStep === "newPassword" && (
        <>
          <PasswordInput
            value={resetNewPassword}
            onChange={(e) => setResetNewPassword(e.target.value)}
            placeholder={t.auth.passwordRegisterPlaceholder}
            data-testid="input-reset-new-password"
            showLabel={t.auth.showPassword}
            hideLabel={t.auth.hidePassword}
            autoComplete="new-password"
          />
          <PasswordInput
            value={resetConfirmPassword}
            onChange={(e) => setResetConfirmPassword(e.target.value)}
            placeholder={t.auth.confirmPasswordLabel}
            data-testid="input-reset-confirm-password"
            showLabel={t.auth.showPassword}
            hideLabel={t.auth.hidePassword}
            autoComplete="new-password"
          />
          <Button
            type="button"
            className="w-full"
            disabled={
              confirmResetPasswordMutation.isPending ||
              !resetNewPassword.trim() ||
              !resetConfirmPassword.trim()
            }
            onClick={() => {
              if (resetNewPassword.length < 6) {
                toast({ title: t.auth.passwordTooShort, variant: "destructive" });
                return;
              }
              if (resetNewPassword !== resetConfirmPassword) {
                toast({ title: t.auth.passwordsMismatch, variant: "destructive" });
                return;
              }
              confirmResetPasswordMutation.mutate();
            }}
          >
            {t.auth.changePasswordSubmit}
          </Button>
        </>
      )}

      {resetStep === "done" && (
        <p className="text-sm text-muted-foreground">{t.auth.passwordChangedReturnSignIn}</p>
      )}
    </div>
  );
}
