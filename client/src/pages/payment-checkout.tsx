import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import type { FreeflowPaymentSession } from "@/pages/payment-freeflow";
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
  minUnitsPurchaseCardFreeflow?: number | null;
  freeflowMinFiatRub?: number | null;
};

export type CardPaymentMethodOption = {
  id: string;
  label: string;
  provider: "freeflow" | "doku" | "esmartlink";
  currency: string;
  paymentMethod?: string;
};

type CardMethodsResponse = {
  methods: CardPaymentMethodOption[];
  configured: boolean;
  legacyProvider: "doku" | "esmartlink" | null;
  rubMultiplier: number | null;
  freeflowMinFiatRub: number | null;
  freeflowMinUnits: number | null;
};

export default function PaymentCheckoutPage() {
  const { t } = useI18n();
  const pc = t.paymentCheckout;

  const [loc, navigate] = useLocation();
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

  const [method, setMethod] = useState<"CARD" | "CRYPTO">("CRYPTO");
  const [cardMethodId, setCardMethodId] = useState<string>("");
  const [cryptoError, setCryptoError] = useState<string | null>(null);
  const [cardError, setCardError] = useState<string | null>(null);
  const [configHint, setConfigHint] = useState(false);
  const [cryptoLoading, setCryptoLoading] = useState(false);
  const [cardLoading, setCardLoading] = useState(false);

  const { data: cardMethodsData, isLoading: cardMethodsLoading } = useQuery<CardMethodsResponse>({
    queryKey: ["/api/billing/card-methods"],
  });
  const cardMethods = cardMethodsData?.methods ?? [];
  const cardConfigured = (cardMethodsData?.configured ?? false) && cardMethods.length > 0;
  const cardMethodsReady = !cardMethodsLoading && cardMethodsData != null;

  const selectedCardMethod = useMemo(
    () => cardMethods.find((m) => m.id === cardMethodId) ?? cardMethods[0],
    [cardMethods, cardMethodId],
  );

  useEffect(() => {
    if (cardMethods.length > 0 && !cardMethods.some((m) => m.id === cardMethodId)) {
      setCardMethodId(cardMethods[0].id);
    }
  }, [cardMethods, cardMethodId]);

  const effectiveCardMin = useMemo(() => {
    if (selectedCardMethod?.provider === "freeflow") {
      const ffMin = minUnits?.minUnitsPurchaseCardFreeflow ?? cardMethodsData?.freeflowMinUnits;
      if (ffMin != null) return Math.max(cardMin, ffMin);
    }
    return cardMin;
  }, [
    selectedCardMethod?.provider,
    cardMin,
    minUnits?.minUnitsPurchaseCardFreeflow,
    cardMethodsData?.freeflowMinUnits,
  ]);

  const freeflowMinRub =
    cardMethodsData?.freeflowMinFiatRub ?? minUnits?.freeflowMinFiatRub ?? null;
  const rubMult = cardMethodsData?.rubMultiplier ?? 74;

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
        setCryptoError(typeof data.message === "string" ? data.message : pc.dvnetError);
        return;
      }
      if (data.payUrl && typeof data.payUrl === "string") {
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

  const startCard = async () => {
    setCardError(null);
    setConfigHint(false);
    const picked = selectedCardMethod;
    if (!picked) {
      setCardError(pc.cardUnavailable);
      return;
    }

    let endpoint = "/api/payments/doku/create";
    let body: Record<string, unknown> = { amount: units };

    if (picked.provider === "freeflow") {
      endpoint = "/api/payments/freeflow/create";
      body = { amount: units, paymentMethod: picked.paymentMethod ?? picked.label };
    } else if (picked.provider === "esmartlink") {
      endpoint = "/api/payments/esmartlink/create";
    }

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 503) {
        setConfigHint(true);
        setCardError(typeof data.message === "string" ? data.message : pc.cardUnavailable);
        return;
      }
      if (!res.ok) {
        setCardError(typeof data.message === "string" ? data.message : pc.cardUnavailable);
        return;
      }
      if (picked.provider === "freeflow") {
        if (data.mode === "invoice" && data.invoice) {
          try {
            const session: FreeflowPaymentSession = {
              mode: "invoice",
              orderId: data.orderId,
              freeflowOrderId: data.freeflowOrderId,
              amountRub: data.amountRub,
              paymentMethod: data.paymentMethod ?? picked.label,
              units,
              invoice: data.invoice,
            };
            sessionStorage.setItem("freeflow_payment_session", JSON.stringify(session));
          } catch {
            setCardError(pc.cardUnavailable);
            return;
          }
          navigate("/payment/freeflow");
          return;
        }
        setCardError(pc.cardUnavailable);
        return;
      }
      if (data.payUrl && typeof data.payUrl === "string") {
        window.location.href = data.payUrl.trim();
        return;
      }
      setCardError(pc.cardUnavailable);
    } catch {
      setCardError(pc.cardUnavailable);
    }
  };

  const handleCardClick = async () => {
    setCardLoading(true);
    try {
      await startCard();
    } finally {
      setCardLoading(false);
    }
  };

  const rubMultiplier = cardMethodsData?.rubMultiplier;
  const cardParityText =
    selectedCardMethod?.provider === "doku"
      ? t.billing.unitIdrParity
      : selectedCardMethod?.currency === "RUB" && rubMultiplier != null
        ? t.billing.unitRubParity.replace("{multiplier}", String(rubMultiplier))
        : selectedCardMethod?.currency === "IDR"
          ? t.billing.unitIdrParity
          : null;

  const cardMethodLabel = (m: CardPaymentMethodOption) =>
    m.provider === "doku" ? pc.bankCreditCard : m.label;
  const cardMethodCurrency = (m: CardPaymentMethodOption) =>
    m.provider === "doku" ? pc.bankCreditCardCurrencies : m.currency;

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
            {method === "CRYPTO" ? (
              <p className="text-[11px] sm:text-xs text-muted-foreground leading-snug px-1">
                {t.billing.unitUsdParity}
              </p>
            ) : method === "CARD" && cardParityText ? (
              <p className="text-[11px] sm:text-xs text-muted-foreground leading-snug px-1">
                {cardParityText}
              </p>
            ) : null}
          </div>

          <div>
            <Label className="text-sm font-medium mb-3 block">{pc.chooseMethod}</Label>
            <RadioGroup
              value={method}
              onValueChange={(v) => {
                setMethod(v === "CRYPTO" ? "CRYPTO" : "CARD");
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
              {units < effectiveCardMin ? (
                <p className="text-xs text-muted-foreground">
                  {selectedCardMethod?.provider === "freeflow" && freeflowMinRub != null
                    ? pc.minForFreeflowCard
                        .replace("{n}", String(effectiveCardMin))
                        .replace("{rub}", String(effectiveCardMin * rubMult))
                        .replace("{minRub}", String(freeflowMinRub))
                    : pc.minForCard.replace("{n}", String(effectiveCardMin))}
                </p>
              ) : null}

              {cardMethodsLoading ? (
                <div className="flex items-center justify-center gap-2 py-6 text-muted-foreground">
                  <Loader2 className="h-5 w-5 animate-spin shrink-0" aria-hidden />
                </div>
              ) : cardConfigured && cardMethods.length > 0 ? (
                <div>
                  <Label className="text-sm font-medium mb-2 block">
                    {pc.chooseCardProvider}
                    <span className="text-muted-foreground font-normal">
                      {" "}
                      ({cardMethods.length})
                    </span>
                  </Label>
                  <RadioGroup
                    value={cardMethodId || cardMethods[0]?.id}
                    onValueChange={setCardMethodId}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-2"
                  >
                    {cardMethods.map((m) => (
                      <label
                        key={m.id}
                        className="flex items-start gap-2.5 rounded-md border border-border/60 bg-muted/20 px-3 py-2.5 cursor-pointer min-h-[2.75rem]"
                      >
                        <RadioGroupItem value={m.id} id={`card-${m.id}`} className="mt-0.5 shrink-0" />
                        <span
                          className={`text-sm leading-snug flex-1 min-w-0 ${
                            m.provider === "doku" ? "whitespace-pre-line" : "break-words"
                          }`}
                        >
                          {cardMethodLabel(m)}
                        </span>
                        <span className="text-[10px] text-muted-foreground uppercase shrink-0 pt-0.5">
                          {cardMethodCurrency(m)}
                        </span>
                      </label>
                    ))}
                  </RadioGroup>
                </div>
              ) : cardMethodsReady ? (
                <Alert className="border-border/80 bg-muted/40 text-foreground">
                  <AlertDescription className="text-sm leading-relaxed">
                    {pc.cardDisabledNotice}
                  </AlertDescription>
                </Alert>
              ) : null}
              {configHint && (
                <Alert variant="destructive" className="border-amber-600/40 bg-amber-950/20">
                  <AlertTitle>{pc.configRequiredTitle}</AlertTitle>
                  <AlertDescription className="text-sm mt-1">{pc.configRequiredBody}</AlertDescription>
                </Alert>
              )}
              {cardError && !configHint && (
                <Alert variant="destructive">
                  <AlertTitle>{pc.cardUnavailable}</AlertTitle>
                  <AlertDescription className="text-sm mt-1">{cardError}</AlertDescription>
                </Alert>
              )}
              <Button
                className="w-full"
                type="button"
                disabled={
                  cardLoading ||
                  cardMethodsLoading ||
                  !cardConfigured ||
                  units < effectiveCardMin ||
                  !selectedCardMethod
                }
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
