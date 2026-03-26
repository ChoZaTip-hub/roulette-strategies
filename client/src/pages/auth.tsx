import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Link } from "wouter";
import { z } from "zod";
import { parsePhoneNumberFromString } from "libphonenumber-js";
import { registerSchema, loginSchema } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import PhoneNumberInput from "@/components/phone-number-input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { Loader2, CircleDot, ArrowLeft, X } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";

function LoginForm() {
  const [, navigate] = useLocation();
  const { refetch } = useAuth();
  const { toast } = useToast();
  const { t, language } = useI18n();

  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { identifier: "", password: "" },
  });

  const mutation = useMutation({
    mutationFn: async (data: z.infer<typeof loginSchema>) => {
      const res = await apiRequest("POST", "/api/auth/login", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      refetch();
      navigate("/");
    },
    onError: (error: Error) => {
      toast({ title: t.auth.loginFailed, description: error.message, variant: "destructive" });
    },
  });

  const [resetOpen, setResetOpen] = useState(false);
  const [resetStep, setResetStep] = useState<"choose" | "code" | "newPassword" | "done">("choose");
  const [resetMethod, setResetMethod] = useState<"email" | "phone">("email");
  const [resetContact, setResetContact] = useState("");
  const [resetCode, setResetCode] = useState("");
  const [resetNewPassword, setResetNewPassword] = useState("");
  const [resetConfirmPassword, setResetConfirmPassword] = useState("");
  const [resetDebugCode, setResetDebugCode] = useState<string | null>(null);

  const requestResetCodeMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/auth/password-reset/request", {
        method: resetMethod,
        contact: resetContact,
      });
      return res.json() as Promise<{ debugCode?: string }>;
    },
    onSuccess: (data) => {
      setResetDebugCode(data.debugCode ?? null);
      setResetStep("code");
      toast({ title: t.auth.resetCodeSentStubTitle, description: t.auth.resetCodeSentStubDesc });
    },
    onError: (error: Error) => {
      toast({ title: t.auth.resetSendFailedTitle, description: error.message, variant: "destructive" });
    },
  });

  const confirmResetPasswordMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/auth/password-reset/confirm", {
        method: resetMethod,
        contact: resetContact,
        code: resetCode,
        newPassword: resetNewPassword,
      });
      return res.json();
    },
    onSuccess: () => {
      setResetStep("done");
      toast({ title: t.auth.passwordChangedTitle });
      setTimeout(() => {
        setResetOpen(false);
        setResetStep("choose");
        setResetMethod("email");
        setResetContact("");
        setResetCode("");
        setResetNewPassword("");
        setResetConfirmPassword("");
        setResetDebugCode(null);
      }, 1200);
    },
    onError: (error: Error) => {
      toast({ title: t.auth.passwordResetConfirmFailed, description: error.message, variant: "destructive" });
    },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit((d) => mutation.mutate(d))} className="space-y-4">
        <FormField
          control={form.control}
          name="identifier"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t.auth.email}</FormLabel>
              <FormControl>
                <Input
                  type="text"
                  placeholder={t.auth.emailPlaceholder}
                  data-testid="input-login-identifier"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t.auth.password}</FormLabel>
              <FormControl>
                <Input type="password" placeholder={t.auth.passwordPlaceholder} data-testid="input-login-password" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" disabled={mutation.isPending} data-testid="button-login-submit">
          {mutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {t.auth.signIn}
        </Button>

        <div className="text-center">
          <button
            type="button"
            className="mt-1 text-sm text-primary underline underline-offset-2 hover:text-primary/80"
            onClick={() => {
              setResetOpen(true);
              setResetStep("choose");
              setResetMethod("email");
              setResetContact("");
              setResetCode("");
              setResetNewPassword("");
              setResetConfirmPassword("");
              setResetDebugCode(null);
            }}
            data-testid="button-forgot-password"
          >
            {t.auth.forgotPassword}
          </button>
        </div>
      </form>

      {resetOpen && (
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
                  <PhoneNumberInput
                    value={resetContact}
                    onChange={setResetContact}
                    placeholder={undefined}
                    inputTestId="input-reset-contact-phone"
                    language={language}
                    defaultCountry={language === "ru" ? "RU" : "US"}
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
              <Input
                type="password"
                value={resetNewPassword}
                onChange={(e) => setResetNewPassword(e.target.value)}
                placeholder={t.auth.passwordRegisterPlaceholder}
                data-testid="input-reset-new-password"
              />
              <Input
                type="password"
                value={resetConfirmPassword}
                onChange={(e) => setResetConfirmPassword(e.target.value)}
                placeholder={t.auth.confirmPasswordLabel}
                data-testid="input-reset-confirm-password"
              />
              <Button
                type="button"
                className="w-full"
                disabled={confirmResetPasswordMutation.isPending || !resetNewPassword.trim() || !resetConfirmPassword.trim()}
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
            <p className="text-sm text-muted-foreground">
              {t.auth.passwordChangedReturnSignIn}
            </p>
          )}
        </div>
      )}
    </Form>
  );
}

function RegisterForm() {
  const [, navigate] = useLocation();
  const { refetch } = useAuth();
  const { toast } = useToast();
  const { t, language } = useI18n();

  const [contactMethod, setContactMethod] = useState<"email" | "phone">("email");

  // Email verification after signup (code sent to email).
  const [emailVerifyOpen, setEmailVerifyOpen] = useState(false);
  const [emailVerifyCode, setEmailVerifyCode] = useState("");
  const [emailVerifyDebugCode, setEmailVerifyDebugCode] = useState<string | null>(null);
  const [phoneVerifyOpen, setPhoneVerifyOpen] = useState(false);
  const [phoneVerifyCode, setPhoneVerifyCode] = useState("");
  const [phoneVerifyValue, setPhoneVerifyValue] = useState("");
  const [phoneVerifyDebugCode, setPhoneVerifyDebugCode] = useState<string | null>(null);

  const form = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: { email: "", phone: "", password: "", acceptedLegal: false },
  });

  const { data: phonePolicy } = useQuery<{ restricted: boolean; allowedCountries: string[] }>({
    queryKey: ["/api/auth/phone-registration-policy"],
  });

  const phoneValue = form.watch("phone");
  const phoneCountryIso = (() => {
    const raw = String(phoneValue ?? "").trim();
    if (!raw) return "";
    const parsed = parsePhoneNumberFromString(raw);
    return parsed?.country ? String(parsed.country).toUpperCase() : "";
  })();
  const phoneCountryNotSupported =
    contactMethod === "phone" &&
    !!phoneValue &&
    !!phonePolicy?.restricted &&
    (!!phoneCountryIso ? !phonePolicy.allowedCountries.includes(phoneCountryIso) : true);

  const mutation = useMutation({
    mutationFn: async (data: z.infer<typeof registerSchema>) => {
      const res = await apiRequest("POST", "/api/auth/register", data);
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      refetch();
      if (data?.emailVerificationRequired) {
        setEmailVerifyDebugCode(data?.emailVerificationDebugCode ?? null);
        setEmailVerifyCode("");
        setEmailVerifyOpen(true);
        return;
      }
      if (data?.phoneVerificationRequired) {
        setPhoneVerifyValue(typeof data?.phone === "string" ? data.phone : "");
        setPhoneVerifyDebugCode(data?.phoneVerificationDebugCode ?? null);
        setPhoneVerifyCode("");
        setPhoneVerifyOpen(true);
        return;
      }
      navigate("/");
    },
    onError: (error: Error) => {
      toast({ title: t.auth.registrationFailed, description: error.message, variant: "destructive" });
    },
  });

  const confirmEmailVerifyMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/auth/email-verify/confirm", { code: emailVerifyCode.trim() });
      return res.json();
    },
    onSuccess: () => {
      setEmailVerifyOpen(false);
      setEmailVerifyCode("");
      setEmailVerifyDebugCode(null);
      toast({ title: t.accountPage.emailSaved });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      refetch();
      navigate("/");
    },
    onError: (error: Error) => {
      toast({ title: t.common.error, description: error.message, variant: "destructive" });
    },
  });

  const confirmPhoneVerifyMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/auth/phone-verify/confirm", {
        phone: phoneVerifyValue,
        code: phoneVerifyCode.trim(),
      });
      return res.json();
    },
    onSuccess: () => {
      setPhoneVerifyOpen(false);
      setPhoneVerifyCode("");
      setPhoneVerifyDebugCode(null);
      setPhoneVerifyValue("");
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      refetch();
      navigate("/");
    },
    onError: (error: Error) => {
      toast({ title: t.common.error, description: error.message, variant: "destructive" });
    },
  });

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(
          (d) => mutation.mutate(d),
          (errors) => {
            const parts = Object.entries(errors).map(([name, err]) => {
              const e: any = err;
              return `${name}: ${e?.message || e?.root?.message || "Invalid"}`;
            });
            toast({
              title: t.auth.registrationFailed,
              description: parts.join("; ") || "Check the form fields.",
              variant: "destructive",
            });
          },
        )}
        className="space-y-4"
      >
        <Tabs
          value={contactMethod}
          onValueChange={(v) => {
            const next = v as "email" | "phone";
            setContactMethod(next);
            if (next === "email") form.setValue("phone", "");
            else form.setValue("email", "");
          }}
        >
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="email">{t.auth.email}</TabsTrigger>
            <TabsTrigger value="phone">{t.auth.phone}</TabsTrigger>
          </TabsList>
          <TabsContent value="email">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t.auth.email}</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder={t.auth.emailPlaceholder} data-testid="input-register-email" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </TabsContent>
          <TabsContent value="phone">
            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t.auth.phone}</FormLabel>
                  <FormControl>
                    <PhoneNumberInput
                      value={field.value ?? ""}
                      onChange={field.onChange}
                      placeholder={undefined}
                      inputTestId="input-register-phone"
                      language={language}
                      defaultCountry={language === "ru" ? "RU" : "US"}
                      className="w-full"
                    />
                  </FormControl>
                  {phoneCountryNotSupported ? (
                    <p className="text-xs text-amber-300">
                      {language === "ru"
                        ? "В вашей стране регистрация по телефону недоступна. Используйте регистрацию по почте."
                        : "Phone registration is not available in your country. Please use email registration."}
                    </p>
                  ) : null}
                  <FormMessage />
                </FormItem>
              )}
            />
          </TabsContent>
        </Tabs>
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t.auth.password}</FormLabel>
              <FormControl>
                <Input type="password" placeholder={t.auth.passwordRegisterPlaceholder} data-testid="input-register-password" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="acceptedLegal"
          render={({ field }) => (
            <FormItem>
              <div className="flex items-start gap-2">
                <FormControl>
                  <Checkbox
                    checked={!!field.value}
                    onCheckedChange={(checked) => field.onChange(checked === true)}
                    data-testid="checkbox-register-accepted-legal"
                  />
                </FormControl>
                <FormLabel className="text-xs sm:text-sm leading-5 font-normal">
                  {t.auth.acceptLegalPrefix}{" "}
                  <Link href="/legal/privacy" className="font-medium text-primary underline underline-offset-2 hover:text-primary/80">
                    {t.auth.privacyPolicy}
                  </Link>
                  ,{" "}
                  <Link href="/legal/terms" className="font-medium text-primary underline underline-offset-2 hover:text-primary/80">
                    {t.auth.publicOffer}
                  </Link>{" "}
                  {t.auth.andWord}{" "}
                  <Link href="/legal/disclaimer" className="font-medium text-primary underline underline-offset-2 hover:text-primary/80">
                    {t.auth.disclaimerDoc}
                  </Link>
                  .
                </FormLabel>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button
          type="submit"
          className="w-full"
          disabled={mutation.isPending || phoneCountryNotSupported}
          data-testid="button-register-submit"
        >
          {mutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {t.auth.createAccount}
        </Button>
      </form>

      <Dialog
        open={emailVerifyOpen}
        onOpenChange={(open) => {
          setEmailVerifyOpen(open);
          if (!open) {
            setEmailVerifyCode("");
            setEmailVerifyDebugCode(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t.accountPage.contactVerifyTitle}</DialogTitle>
            <DialogDescription>{t.accountPage.contactVerifyHint}</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <Input
              value={emailVerifyCode}
              onChange={(e) => setEmailVerifyCode(e.target.value)}
              placeholder={t.accountPage.verificationCodePlaceholder}
              inputMode="numeric"
              autoComplete="one-time-code"
              data-testid="input-email-verify-code"
            />
            {emailVerifyDebugCode ? (
              <p className="text-xs text-muted-foreground">
                {t.auth.testResetCode}: <span className="font-mono font-medium">{emailVerifyDebugCode}</span>
              </p>
            ) : null}
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              type="button"
              onClick={() => setEmailVerifyOpen(false)}
              disabled={confirmEmailVerifyMutation.isPending}
            >
              {t.adminUsers.cancel}
            </Button>
            <Button
              type="button"
              disabled={confirmEmailVerifyMutation.isPending || !emailVerifyCode.trim()}
              onClick={() => confirmEmailVerifyMutation.mutate()}
              data-testid="button-confirm-email-verify"
            >
              {confirmEmailVerifyMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {t.accountPage.confirmWithCode}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={phoneVerifyOpen}
        onOpenChange={(open) => {
          setPhoneVerifyOpen(open);
          if (!open) {
            setPhoneVerifyCode("");
            setPhoneVerifyDebugCode(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t.accountPage.contactVerifyTitle}</DialogTitle>
            <DialogDescription>{t.accountPage.contactVerifyHint}</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <Input
              value={phoneVerifyCode}
              onChange={(e) => setPhoneVerifyCode(e.target.value)}
              placeholder={t.accountPage.verificationCodePlaceholder}
              inputMode="numeric"
              autoComplete="one-time-code"
              data-testid="input-phone-verify-code"
            />
            {phoneVerifyDebugCode ? (
              <p className="text-xs text-muted-foreground">
                {t.auth.testResetCode}: <span className="font-mono font-medium">{phoneVerifyDebugCode}</span>
              </p>
            ) : null}
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              type="button"
              onClick={() => setPhoneVerifyOpen(false)}
              disabled={confirmPhoneVerifyMutation.isPending}
            >
              {t.adminUsers.cancel}
            </Button>
            <Button
              type="button"
              disabled={confirmPhoneVerifyMutation.isPending || !phoneVerifyCode.trim()}
              onClick={() => confirmPhoneVerifyMutation.mutate()}
              data-testid="button-confirm-phone-verify"
            >
              {confirmPhoneVerifyMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {t.accountPage.confirmWithCode}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Form>
  );
}

export default function AuthPage() {
  const { t } = useI18n();
  const [, navigate] = useLocation();

  const handleClose = () => {
    if (window.history.length > 1) {
      window.history.back();
      return;
    }
    navigate("/");
  };

  return (
    <div className="relative min-h-[calc(100vh-3.5rem)] sm:min-h-screen flex items-start sm:items-center justify-center px-4 py-6 sm:py-12">
      <div className="absolute inset-0 casino-gradient pointer-events-none" />
      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-6 sm:mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-md bg-red-700 mb-3 sm:mb-4">
            <CircleDot className="h-6 w-6 sm:h-8 sm:w-8 text-amber-400" />
          </div>
          <h1 className="text-xl sm:text-2xl font-display font-bold tracking-wider" data-testid="text-auth-title">SpinStrategy</h1>
          <p className="text-sm text-muted-foreground mt-1">{t.auth.signInToAccess}</p>
        </div>

        <div className="mb-2 flex justify-end">
          <button
            type="button"
            onClick={handleClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border/60 bg-card/80 text-muted-foreground hover:text-foreground hover:bg-muted/80"
            aria-label="Back"
            data-testid="button-auth-close"
          >
            <ArrowLeft className="h-4 w-4 md:hidden" />
            <X className="hidden h-4 w-4 md:block" />
          </button>
        </div>

        <Card>
          <Tabs defaultValue="login" className="w-full">
            <CardHeader className="pb-0 px-4 sm:px-6">
              <TabsList className="w-full">
                <TabsTrigger value="login" className="flex-1" data-testid="tab-login">
                  {t.auth.signIn}
                </TabsTrigger>
                <TabsTrigger value="register" className="flex-1" data-testid="tab-register">
                  {t.auth.register}
                </TabsTrigger>
              </TabsList>
            </CardHeader>
            <CardContent className="pt-6 px-4 sm:px-6">
              <TabsContent value="login" className="mt-0">
                <LoginForm />
              </TabsContent>
              <TabsContent value="register" className="mt-0">
                <RegisterForm />
              </TabsContent>
            </CardContent>
          </Tabs>
        </Card>

        <p className="text-center text-[10px] sm:text-xs text-muted-foreground mt-4 sm:mt-6">
          {t.auth.disclaimer}
        </p>
      </div>
    </div>
  );
}
