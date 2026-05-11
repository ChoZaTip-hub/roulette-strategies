import { useEffect, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useI18n } from "@/lib/i18n";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/password-input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { KeyRound, Mail, Smartphone, Loader2, Users, Copy, Link2, Settings } from "lucide-react";
import { ReferralProgramPyramid } from "@/components/referral-program-pyramid";

function buildReferralRegistrationUrl(referralCode: string): string {
  const params = new URLSearchParams({ tab: "register", ref: referralCode });
  return `${window.location.origin}/auth?${params.toString()}`;
}

type AccountData = {
  email: string | null;
  phone: string | null;
  referralCode?: string;
  referralInvitedCount?: number;
  referralRewardedCount?: number;
  referralUnitsEarned?: number;
  referralNextPercent?: number;
  referralNextTierPercent?: number;
  referralAdminBonusPercent?: number;
};

function formatReferralPct(n: number): string {
  if (!Number.isFinite(n)) return "0";
  const rounded = Math.round(n * 100) / 100;
  if (Number.isInteger(rounded)) return String(rounded);
  return String(rounded);
}

type ContactField = "email" | "phone";

/** Как заголовок «Аккаунт» (font-display + bold + tracking), без увеличения кегля секций. */
const accountSectionHeadingClass = "font-display font-bold tracking-wide";

export default function AccountPage() {
  const { toast } = useToast();
  const { t } = useI18n();
  const a = t.accountPage;
  const pw = { show: t.auth.showPassword, hide: t.auth.hidePassword };

  const { data: account, isLoading } = useQuery<AccountData>({
    queryKey: ["/api/account"],
    queryFn: async () => {
      const res = await fetch("/api/account", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to load account");
      return res.json();
    },
  });

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const changePasswordMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("PUT", "/api/account/password", {
        currentPassword,
        newPassword,
      });
      return res.json();
    },
    onSuccess: () => {
      toast({ title: a.passwordUpdated });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    },
    onError: (error: Error) => {
      toast({ title: t.common.error, description: error.message, variant: "destructive" });
    },
  });

  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  useEffect(() => {
    setEmail(account?.email ?? "");
  }, [account?.email]);

  useEffect(() => {
    setPhone(account?.phone ?? "");
  }, [account?.phone]);

  /** Contact verification dialog */
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [verifyField, setVerifyField] = useState<ContactField | null>(null);
  const [pendingContactValue, setPendingContactValue] = useState("");
  const [contactCode, setContactCode] = useState("");
  const [contactDebugCode, setContactDebugCode] = useState<string | null>(null);

  const requestContactCodeMutation = useMutation({
    mutationFn: async ({ field, value }: { field: ContactField; value: string }) => {
      const res = await apiRequest("POST", "/api/account/contact-change/request", { field, value });
      return res.json() as Promise<{ debugCode?: string }>;
    },
    onSuccess: (data, variables) => {
      setVerifyField(variables.field);
      setPendingContactValue(variables.value);
      setContactCode("");
      setContactDebugCode(data.debugCode ?? null);
      setVerifyOpen(true);
      toast({ title: a.codeSentToast });
    },
    onError: (error: Error) => {
      toast({ title: t.common.error, description: error.message, variant: "destructive" });
    },
  });

  const confirmContactMutation = useMutation({
    mutationFn: async () => {
      if (!verifyField) throw new Error("No field");
      const res = await apiRequest("POST", "/api/account/contact-change/confirm", {
        field: verifyField,
        value: pendingContactValue,
        code: contactCode.trim(),
      });
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: verifyField === "email" ? a.emailSaved : a.phoneSaved,
      });
      setVerifyOpen(false);
      setVerifyField(null);
      setPendingContactValue("");
      setContactCode("");
      setContactDebugCode(null);
      queryClient.invalidateQueries({ queryKey: ["/api/account"] });
    },
    onError: (error: Error) => {
      toast({ title: t.common.error, description: error.message, variant: "destructive" });
    },
  });

  const startEmailChange = () => {
    const trimmed = email.trim();
    if (!trimmed) {
      toast({ title: a.fillAllFields, variant: "destructive" });
      return;
    }
    const basic = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!basic.test(trimmed)) {
      toast({ title: t.common.error, description: "Invalid email", variant: "destructive" });
      return;
    }
    requestContactCodeMutation.mutate({ field: "email", value: trimmed });
  };

  const startPhoneChange = () => {
    const trimmed = phone.trim();
    if (!trimmed) {
      toast({ title: a.fillAllFields, variant: "destructive" });
      return;
    }
    if (!/^\+?[0-9][0-9\s\-]{6,20}$/.test(trimmed)) {
      toast({ title: t.common.error, description: t.auth.phonePlaceholder, variant: "destructive" });
      return;
    }
    requestContactCodeMutation.mutate({ field: "phone", value: trimmed });
  };

  if (isLoading || !account) {
    return (
      <div className="max-w-3xl mx-auto px-3 sm:px-4 py-4 sm:py-8">
        <Skeleton className="h-8 w-64 mb-4" />
        <Skeleton className="h-48 w-full mb-4" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-3 sm:px-4 py-4 sm:py-8">
      <div className="mb-6 sm:mb-8">
        <h1 className="inline-flex items-center gap-2 text-xl sm:text-2xl font-display font-bold tracking-wide">
          <Settings className="h-5 w-5 sm:h-6 sm:w-6 shrink-0 text-amber-500/80" aria-hidden />
          <span>{t.nav.account}</span>
        </h1>
        <p className="text-sm text-muted-foreground tracking-wide">{a.subtitle}</p>
      </div>

      <div className="space-y-4">
        <Card>
          <CardContent className="p-4 sm:p-6 space-y-4">
            <div className="flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-primary" />
              <h2 className={accountSectionHeadingClass}>{a.passwordSection}</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>{a.currentPassword}</Label>
                <PasswordInput
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  data-testid="input-current-password"
                  showLabel={pw.show}
                  hideLabel={pw.hide}
                  autoComplete="current-password"
                />
              </div>
              <div className="space-y-2">
                <Label>{a.newPassword}</Label>
                <PasswordInput
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  data-testid="input-new-password"
                  showLabel={pw.show}
                  hideLabel={pw.hide}
                  autoComplete="new-password"
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label>{a.confirmPassword}</Label>
                <PasswordInput
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  data-testid="input-confirm-password"
                  showLabel={pw.show}
                  hideLabel={pw.hide}
                  autoComplete="new-password"
                />
              </div>
            </div>

            <Button
              className="w-full sm:w-auto"
              onClick={() => {
                if (newPassword !== confirmPassword) {
                  toast({ title: a.passwordsMismatch, variant: "destructive" });
                  return;
                }
                if (!currentPassword || !newPassword || !confirmPassword) {
                  toast({ title: a.fillAllFields, variant: "destructive" });
                  return;
                }
                changePasswordMutation.mutate();
              }}
              disabled={changePasswordMutation.isPending}
              data-testid="button-change-password"
            >
              {changePasswordMutation.isPending ? "..." : a.save}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 sm:p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-primary" />
              <h2 className={accountSectionHeadingClass}>{a.emailFieldLabel}</h2>
              {account.email ? (
                <Badge variant="secondary" className="ml-2">{a.emailSet}</Badge>
              ) : (
                <Badge variant="secondary" className="ml-2">{a.emailNotSet}</Badge>
              )}
            </div>

            <div className="space-y-2">
              <Label>{a.emailFieldLabel}</Label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.auth.emailPlaceholder}
                data-testid="input-email"
              />
            </div>

            <Button
              className="w-full sm:w-auto inline-flex items-center gap-2"
              onClick={() => startEmailChange()}
              disabled={requestContactCodeMutation.isPending || !email.trim()}
              data-testid="button-save-email"
            >
              {requestContactCodeMutation.isPending &&
              requestContactCodeMutation.variables?.field === "email" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : null}
              {a.saveEmail}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 sm:p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Smartphone className="h-4 w-4 text-primary" />
              <h2 className={accountSectionHeadingClass}>{a.phoneFieldLabel}</h2>
              {account.phone ? (
                <Badge variant="secondary" className="ml-2">{a.phoneSet}</Badge>
              ) : (
                <Badge variant="secondary" className="ml-2">{a.phoneNotSet}</Badge>
              )}
            </div>

            <div className="space-y-2">
              <Label>{a.phoneFieldLabel}</Label>
              <Input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder=""
                data-testid="input-phone"
              />
            </div>

            <Button
              className="w-full sm:w-auto inline-flex items-center gap-2"
              onClick={() => startPhoneChange()}
              disabled={requestContactCodeMutation.isPending || !phone.trim()}
              data-testid="button-save-phone"
            >
              {requestContactCodeMutation.isPending &&
              requestContactCodeMutation.variables?.field === "phone" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : null}
              {a.savePhone}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 sm:p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-primary" />
              <h2 className={accountSectionHeadingClass}>{a.referralSection}</h2>
            </div>
            <div className="space-y-2">
              <Label>{a.referralCodeLabel}</Label>
              <div className="flex flex-col gap-2">
                <Input
                  readOnly
                  value={account.referralCode ?? "—"}
                  className="font-mono tracking-widest sm:flex-1"
                  data-testid="input-referral-code"
                />
                <div className="flex w-full min-w-0 flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-stretch">
                  <Button
                    type="button"
                    variant="secondary"
                    className="h-auto min-h-9 w-full min-w-0 justify-center whitespace-normal px-3 py-2.5 text-center leading-snug sm:flex-1 sm:basis-0"
                    disabled={!account.referralCode}
                    onClick={async () => {
                      const code = account.referralCode;
                      if (!code) return;
                      try {
                        await navigator.clipboard.writeText(code);
                        toast({ title: a.referralCopied });
                      } catch {
                        toast({ title: t.common.error, variant: "destructive" });
                      }
                    }}
                    data-testid="button-copy-referral"
                  >
                    <Copy className="h-4 w-4 mr-2" />
                    {a.referralCopy}
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    className="h-auto min-h-9 w-full min-w-0 justify-center whitespace-normal px-3 py-2.5 text-center leading-snug sm:flex-1 sm:basis-0"
                    disabled={!account.referralCode}
                    onClick={async () => {
                      const code = account.referralCode;
                      if (!code) return;
                      try {
                        const url = buildReferralRegistrationUrl(code);
                        const text = a.referralShareClipboard.replace("{url}", url);
                        await navigator.clipboard.writeText(text);
                        toast({ title: a.referralLinkCopied });
                      } catch {
                        toast({ title: t.common.error, variant: "destructive" });
                      }
                    }}
                    data-testid="button-copy-referral-link"
                  >
                    <Link2 className="h-4 w-4 mr-2" />
                    {a.referralCopyLink}
                  </Button>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">{a.referralInvited}</p>
                <p className="font-medium tabular-nums text-base">{account.referralInvitedCount ?? 0}</p>
              </div>
              <div>
                <p className="text-muted-foreground">{a.referralQualifiedFirstTopup}</p>
                <p className="font-medium tabular-nums text-base">{account.referralRewardedCount ?? 0}</p>
              </div>
              <div>
                <p className="text-muted-foreground">{a.referralEarned}</p>
                <p className="font-medium tabular-nums text-base">{account.referralUnitsEarned ?? 0}</p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-muted-foreground">{a.referralNextBonus}</p>
                <p className="font-medium tabular-nums text-base">
                  {(() => {
                    const tier = account.referralNextTierPercent ?? 2;
                    const bonus = account.referralAdminBonusPercent ?? 0;
                    const total = account.referralNextPercent ?? tier;
                    if (Math.abs(bonus) < 1e-9) {
                      return `${formatReferralPct(total)}%`;
                    }
                    return a.referralNextBonusFormula
                      .replace("{tier}", formatReferralPct(tier))
                      .replace("{bonus}", formatReferralPct(bonus))
                      .replace("{total}", formatReferralPct(total));
                  })()}
                </p>
              </div>
            </div>
            <ReferralProgramPyramid />
            <p className="text-xs text-muted-foreground leading-relaxed border-t pt-3">{a.referralTierNote}</p>
          </CardContent>
        </Card>

      </div>

      <Dialog open={verifyOpen} onOpenChange={(open) => {
        setVerifyOpen(open);
        if (!open) {
          setContactCode("");
          setContactDebugCode(null);
          setVerifyField(null);
        }
      }}>
        <DialogContent className="sm:max-w-md" data-testid="dialog-contact-verify">
          <DialogHeader>
            <DialogTitle>{a.contactVerifyTitle}</DialogTitle>
            <DialogDescription>{a.contactVerifyHint}</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <Input
              value={contactCode}
              onChange={(e) => setContactCode(e.target.value)}
              placeholder={a.verificationCodePlaceholder}
              inputMode="numeric"
              autoComplete="one-time-code"
              data-testid="input-contact-code"
            />
            {contactDebugCode && (
              <p className="text-xs text-muted-foreground">
                {t.auth.testResetCode}: <span className="font-mono font-medium">{contactDebugCode}</span>
              </p>
            )}
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" type="button" onClick={() => setVerifyOpen(false)}>
              {t.adminUsers.cancel}
            </Button>
            <Button
              type="button"
              disabled={confirmContactMutation.isPending || !contactCode.trim()}
              onClick={() => confirmContactMutation.mutate()}
              data-testid="button-confirm-contact"
            >
              {confirmContactMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {a.confirmWithCode}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
