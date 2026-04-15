import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { useI18n } from "@/lib/i18n";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ArrowLeft, CreditCard, Loader2, Wallet } from "lucide-react";

type BillingMinUnits = {
  minUnitsPurchaseCard: number;
  minUnitsPurchaseCrypto: number;
};

type EsmartlinkJsonProvider = {
  channel?: unknown;
  payment_details: {
    amount?: unknown;
    expired_time?: unknown;
    transaction_description?: unknown;
    payment_code?: string;
    qr_string?: string;
    payment_system?: unknown;
  } | null;
};

export default function PaymentCheckoutPage() {
  const { t } = useI18n();
  const pc = t.paymentCheckout;

  const [loc] = useLocation();
  const units = useMemo(() => {
    if (typeof window === "undefined") return NaN;
    const q = new URLSearchParams(window.location.search).get("amount");
    const n = parseInt(q || "", 10);
    return Number.isFinite(n) ? n : NaN;
  }, [loc]);

  const { data: minUnits } = useQuery<BillingMinUnits>({
    queryKey: ["/api/billing/min-units"],
    placeholderData: { minUnitsPurchaseCard: 10, minUnitsPurchaseCrypto: 10 },
  });
  const cardMin = minUnits?.minUnitsPurchaseCard ?? 10;
  const cryptoMin = minUnits?.minUnitsPurchaseCrypto ?? 10;
  const minContinue = Math.min(cardMin, cryptoMin);

  const [method, setMethod] = useState<"CARD" | "CRYPTO">("CARD");
  const [cryptoError, setCryptoError] = useState<string | null>(null);
  const [cardError, setCardError] = useState<string | null>(null);
  const [configHint, setConfigHint] = useState(false);
  const [cryptoLoading, setCryptoLoading] = useState(false);
  const [cardLoading, setCardLoading] = useState(false);
  const [esmartlinkProvider, setEsmartlinkProvider] = useState<EsmartlinkJsonProvider | null>(null);

  if (!Number.isFinite(units) || units < minContinue) {
    return (
      <div className="max-w-lg mx-auto px-3 py-8 text-center">
        <p className="text-sm text-muted-foreground mb-4">
          {pc.invalidAmount.replace("{min}", String(minContinue))}
        </p>
        <Button asChild variant="outline">
          <Link href="/payment">{pc.back}</Link>
        </Button>
      </div>
    );
  }

  const startCrypto = async () => {
    setCryptoError(null);
    setConfigHint(false);
    try {
      const res = await fetch("/api/payments/crypto/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ amount: units }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 503) {
        setConfigHint(true);
        setCryptoError(typeof data.message === "string" ? data.message : pc.configRequiredTitle);
        return;
      }
      if (!res.ok) {
        setCryptoError(
          typeof data.message === "string" ? data.message : pc.dvnetError,
        );
        return;
      }
      if (data.payUrl && typeof data.payUrl === "string") {
        // Keep payment flow in the same tab.
        window.location.href = data.payUrl;
        return;
      }
      setCryptoError(pc.dvnetError);
    } catch {
      setCryptoError(pc.dvnetError);
    }
  };

  const handleCryptoClick = async () => {
    setCryptoLoading(true);
    try {
      await startCrypto();
    } finally {
      setCryptoLoading(false);
    }
  };

  const handleCardClick = async () => {
    setCardError(null);
    setEsmartlinkProvider(null);
    setCardLoading(true);
    try {
      const res = await fetch("/api/payments/esmartlink/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ amount: units }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const providerHint =
          data && typeof data === "object" && data.details && typeof data.details.message === "string"
            ? ` (${data.details.message})`
            : "";
        setCardError(typeof data.message === "string" ? `${data.message}${providerHint}` : pc.cardUnavailable);
        return;
      }
      if (typeof data.payUrl === "string" && data.payUrl) {
        window.location.href = data.payUrl;
        return;
      }
      if (data.mode === "json" && data.provider && typeof data.provider === "object") {
        setEsmartlinkProvider(data.provider as EsmartlinkJsonProvider);
        return;
      }
      setCardError(pc.cardUnavailable);
    } catch {
      setCardError(pc.cardUnavailable);
    } finally {
      setCardLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto px-3 sm:px-4 py-4 sm:py-8">
      <Button variant="ghost" size="sm" className="mb-4 -ml-2 text-muted-foreground" asChild>
        <Link href="/payment">
          <ArrowLeft className="h-4 w-4 mr-1" />
          {pc.back}
        </Link>
      </Button>

      <Card className="casino-border-glow">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg sm:text-xl font-display">{pc.title}</CardTitle>
          <p className="text-sm text-muted-foreground font-description">{pc.subtitle}</p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 px-4 py-3 text-center space-y-1.5">
            <p className="text-xs text-muted-foreground uppercase tracking-wide">{pc.amountLabel}</p>
            <p className="text-2xl font-display font-bold casino-gold-text">
              +{units} {t.topup.units}
            </p>
            <p className="text-[11px] sm:text-xs text-muted-foreground leading-snug px-1">
              {method === "CARD" ? t.billing.unitIdrParity : t.billing.unitUsdParity}
            </p>
          </div>

          <div>
            <Label className="text-sm font-medium mb-3 block">{pc.chooseMethod}</Label>
            <RadioGroup
              value={method}
              onValueChange={(v) => {
                setMethod(v === "CRYPTO" ? "CRYPTO" : "CARD");
                setEsmartlinkProvider(null);
              }}
              className="grid grid-cols-1 gap-2"
            >
              <label className="flex items-center gap-3 rounded-md border border-border/60 bg-muted/30 px-3 py-3 cursor-pointer">
                <RadioGroupItem value="CARD" id="pm-card" />
                <CreditCard className="h-4 w-4 text-amber-500 shrink-0" />
                <span className="text-sm">{pc.payCard}</span>
              </label>
              <label className="flex items-center gap-3 rounded-md border border-border/60 bg-muted/30 px-3 py-3 cursor-pointer">
                <RadioGroupItem value="CRYPTO" id="pm-crypto" />
                <Wallet className="h-4 w-4 text-amber-500 shrink-0" />
                <span className="text-sm">{pc.payCrypto}</span>
              </label>
            </RadioGroup>
          </div>

          {method === "CARD" && (
            <div className="space-y-3">
              {units < cardMin ? (
                <p className="text-xs text-muted-foreground">
                  {pc.minForCard.replace("{n}", String(cardMin))}
                </p>
              ) : null}
              {cardError ? (
                <Alert variant="destructive">
                  <AlertTitle>{pc.cardUnavailable}</AlertTitle>
                  <AlertDescription className="text-sm mt-1">{cardError}</AlertDescription>
                </Alert>
              ) : null}
              {esmartlinkProvider?.payment_details &&
              (esmartlinkProvider.payment_details.payment_code || esmartlinkProvider.payment_details.qr_string) ? (
                <Alert className="border-amber-500/30 bg-amber-500/5">
                  <AlertTitle className="text-sm">{pc.payCard}</AlertTitle>
                  <AlertDescription className="text-sm mt-2 space-y-3">
                    <p className="text-muted-foreground">{pc.esmartlinkJsonHint}</p>
                    {esmartlinkProvider.payment_details.expired_time ? (
                      <p className="text-xs text-muted-foreground">
                        {String(esmartlinkProvider.payment_details.expired_time)}
                      </p>
                    ) : null}
                    {esmartlinkProvider.payment_details.payment_code ? (
                      <div>
                        <Label className="text-xs text-muted-foreground">{pc.esmartlinkVaCode}</Label>
                        <pre className="mt-1 p-2 rounded-md bg-muted/50 text-sm font-mono overflow-x-auto">
                          {esmartlinkProvider.payment_details.payment_code}
                        </pre>
                      </div>
                    ) : null}
                    {esmartlinkProvider.payment_details.qr_string ? (
                      <div>
                        <Label className="text-xs text-muted-foreground">{pc.esmartlinkQrString}</Label>
                        <pre className="mt-1 p-2 rounded-md bg-muted/50 text-[10px] sm:text-xs font-mono whitespace-pre-wrap break-all max-h-40 overflow-y-auto">
                          {esmartlinkProvider.payment_details.qr_string}
                        </pre>
                      </div>
                    ) : null}
                  </AlertDescription>
                </Alert>
              ) : null}
              <Button
                className="w-full"
                disabled={cardLoading || units < cardMin}
                onClick={handleCardClick}
              >
                {cardLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : pc.confirmCard}
              </Button>
            </div>
          )}

          {method === "CRYPTO" && (
            <div className="space-y-3">
              {units < cryptoMin ? (
                <p className="text-xs text-muted-foreground">
                  {pc.minForCrypto.replace("{n}", String(cryptoMin))}
                </p>
              ) : null}
              <p className="text-xs text-muted-foreground">{pc.cryptoHint}</p>
              {configHint && (
                <Alert variant="destructive" className="border-amber-600/40 bg-amber-950/20">
                  <AlertTitle>{pc.configRequiredTitle}</AlertTitle>
                  <AlertDescription className="text-sm mt-1">{pc.configRequiredBody}</AlertDescription>
                </Alert>
              )}
              {cryptoError && !configHint && (
                <Alert variant="destructive">
                  <AlertTitle>{pc.dvnetError}</AlertTitle>
                  <AlertDescription className="text-sm mt-1">{cryptoError}</AlertDescription>
                </Alert>
              )}
              <Button
                className="w-full"
                disabled={cryptoLoading || units < cryptoMin}
                onClick={handleCryptoClick}
              >
                {cryptoLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : pc.continueCrypto}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

    </div>
  );
}
