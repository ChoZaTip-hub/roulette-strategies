import { useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import { useI18n } from "@/lib/i18n";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ArrowLeft, CreditCard, Loader2, Wallet } from "lucide-react";

export default function PaymentCheckoutPage() {
  const { t, language } = useI18n();
  const pc = t.paymentCheckout;

  const [loc] = useLocation();
  const units = useMemo(() => {
    if (typeof window === "undefined") return NaN;
    const q = new URLSearchParams(window.location.search).get("amount");
    const n = parseInt(q || "", 10);
    return Number.isFinite(n) ? n : NaN;
  }, [loc]);

  const [method, setMethod] = useState<"CARD" | "CRYPTO">("CARD");
  const [cryptoError, setCryptoError] = useState<string | null>(null);
  const [configHint, setConfigHint] = useState(false);
  const [cardStubOpen, setCardStubOpen] = useState(false);

  if (!Number.isFinite(units) || units < 10) {
    return (
      <div className="max-w-lg mx-auto px-3 py-8 text-center">
        <p className="text-sm text-muted-foreground mb-4">{pc.invalidAmount}</p>
        <Button asChild variant="outline">
          <Link href="/payment">{pc.back}</Link>
        </Button>
      </div>
    );
  }

  const closePayWindow = (w: Window | null) => {
    try {
      w?.close();
    } catch {
      /* ignore */
    }
  };

  const startCrypto = async (payWindow: Window | null) => {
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
        closePayWindow(payWindow);
        setConfigHint(true);
        setCryptoError(typeof data.message === "string" ? data.message : pc.configRequiredTitle);
        return;
      }
      if (!res.ok) {
        closePayWindow(payWindow);
        setCryptoError(
          typeof data.message === "string" ? data.message : pc.dvnetError,
        );
        return;
      }
      if (data.payUrl && typeof data.payUrl === "string") {
        if (payWindow && !payWindow.closed) {
          payWindow.location.href = data.payUrl;
        } else {
          const w = window.open(data.payUrl, "_blank", "noopener,noreferrer");
          if (!w) window.location.href = data.payUrl;
        }
        return;
      }
      closePayWindow(payWindow);
      setCryptoError(pc.dvnetError);
    } catch {
      closePayWindow(payWindow);
      setCryptoError(pc.dvnetError);
    }
  };

  const [cryptoLoading, setCryptoLoading] = useState(false);

  const handleCryptoClick = async () => {
    setCryptoLoading(true);
    const payWindow = window.open("about:blank", "_blank", "noopener,noreferrer");
    try {
      await startCrypto(payWindow);
    } finally {
      setCryptoLoading(false);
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
            <p className="text-[11px] sm:text-xs text-muted-foreground leading-snug px-1">{t.billing.unitUsdParity}</p>
          </div>

          <div>
            <Label className="text-sm font-medium mb-3 block">{pc.chooseMethod}</Label>
            <RadioGroup
              value={method}
              onValueChange={(v) => setMethod(v === "CRYPTO" ? "CRYPTO" : "CARD")}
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
              <Label className="text-xs text-muted-foreground">
                {language === "ru" ? "Оплата картой временно недоступна." : "Card payment is temporarily unavailable."}
              </Label>
              <Button
                className="w-full"
                onClick={() => setCardStubOpen(true)}
              >
                {language === "ru" ? "Продолжить" : "Continue"}
              </Button>
            </div>
          )}

          {method === "CRYPTO" && (
            <div className="space-y-3">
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
              <Button className="w-full" disabled={cryptoLoading} onClick={handleCryptoClick}>
                {cryptoLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : pc.continueCrypto}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={cardStubOpen} onOpenChange={setCardStubOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{language === "ru" ? "Оплата картой" : "Card payment"}</DialogTitle>
            <DialogDescription>
              {language === "ru" ? "В данный момент в разработке" : "Currently in development"}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" onClick={() => setCardStubOpen(false)}>
              {language === "ru" ? "Понятно" : "OK"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
