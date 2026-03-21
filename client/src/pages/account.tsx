import { useEffect, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useI18n } from "@/lib/i18n";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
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
import { Coins, KeyRound, Mail, CreditCard, Smartphone, Loader2 } from "lucide-react";

type AccountData = {
  email: string | null;
  phone: string | null;
  preferredPaymentMethod: "CARD" | "CRYPTO";
  cardBrand: string | null;
  cardLast4: string | null;
};

type ContactField = "email" | "phone";

export default function AccountPage() {
  const { toast } = useToast();
  const { t } = useI18n();
  const a = t.accountPage;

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

  const [preferredPaymentMethod, setPreferredPaymentMethod] = useState<"CARD" | "CRYPTO">("CARD");
  useEffect(() => {
    if (!account) return;
    setPreferredPaymentMethod(account.preferredPaymentMethod);
  }, [account]);

  const [cardBrand, setCardBrand] = useState("");
  const [cardLast4, setCardLast4] = useState("");
  useEffect(() => {
    setCardBrand(account?.cardBrand ?? "");
    setCardLast4(account?.cardLast4 ?? "");
  }, [account]);

  const updatePaymentMethodMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("PUT", "/api/account/payment-method", {
        preferredPaymentMethod,
        ...(preferredPaymentMethod === "CARD" ? { cardBrand, cardLast4 } : {}),
      });
      return res.json();
    },
    onSuccess: () => {
      toast({ title: a.paymentUpdated });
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
        <h1 className="text-xl sm:text-2xl font-display font-bold tracking-wide">{t.nav.account}</h1>
        <p className="text-sm text-muted-foreground">{a.subtitle}</p>
      </div>

      <div className="space-y-4">
        <Card>
          <CardContent className="p-4 sm:p-6 space-y-4">
            <div className="flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-primary" />
              <h2 className="font-semibold">{a.passwordSection}</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>{a.currentPassword}</Label>
                <Input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  data-testid="input-current-password"
                />
              </div>
              <div className="space-y-2">
                <Label>{a.newPassword}</Label>
                <Input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  data-testid="input-new-password"
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label>{a.confirmPassword}</Label>
                <Input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  data-testid="input-confirm-password"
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
              <h2 className="font-semibold">{a.emailFieldLabel}</h2>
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
              <h2 className="font-semibold">{a.phoneFieldLabel}</h2>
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
                placeholder={t.auth.phonePlaceholder}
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
              <Coins className="h-4 w-4 text-primary" />
              <h2 className="font-semibold">{a.paymentSection}</h2>
            </div>

            <div className="space-y-2">
              <Label>{a.preferredMethod}</Label>
              <RadioGroup value={preferredPaymentMethod} onValueChange={(v) => setPreferredPaymentMethod(v as "CARD" | "CRYPTO")}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <label className="flex items-center gap-2 rounded-md border border-border/60 bg-muted/30 px-3 py-2 cursor-pointer">
                    <RadioGroupItem value="CARD" />
                    <span className="text-sm">{a.methodCardShort}</span>
                  </label>
                  <label className="flex items-center gap-2 rounded-md border border-border/60 bg-muted/30 px-3 py-2 cursor-pointer">
                    <RadioGroupItem value="CRYPTO" />
                    <span className="text-sm">{a.methodCryptoShort}</span>
                  </label>
                </div>
              </RadioGroup>
            </div>

            {preferredPaymentMethod === "CARD" && (
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-primary" />
                  <Label>{a.cardBindingStub}</Label>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label>{a.cardBrandLabel}</Label>
                    <Input value={cardBrand} onChange={(e) => setCardBrand(e.target.value)} placeholder="Visa/Mastercard" />
                  </div>
                  <div className="space-y-2">
                    <Label>{a.cardLast4Label}</Label>
                    <Input value={cardLast4} onChange={(e) => setCardLast4(e.target.value)} placeholder="1234" />
                  </div>
                </div>

                <p className="text-xs text-muted-foreground">
                  {a.currentValue}: {account.cardBrand && account.cardLast4 ? `${account.cardBrand} •••• ${account.cardLast4}` : "—"}
                </p>
              </div>
            )}

            <Button
              className="w-full sm:w-auto"
              onClick={() => updatePaymentMethodMutation.mutate()}
              disabled={updatePaymentMethodMutation.isPending}
              data-testid="button-save-payment-method"
            >
              {updatePaymentMethodMutation.isPending ? "..." : a.save}
            </Button>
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
