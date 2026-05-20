import { useMemo } from "react";
import { Link, useLocation } from "wouter";
import { useI18n } from "@/lib/i18n";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Copy } from "lucide-react";

const STORAGE_KEY = "freeflow_payment_session";

export type FreeflowPaymentSession = {
  mode: "invoice" | "redirect";
  orderId: string;
  freeflowOrderId?: string;
  amountRub: number;
  paymentMethod: string;
  units?: number;
  invoice?: {
    fiatAmount: number;
    fiatCurrency: string;
    timeoutAt?: string;
    payment: {
      cardNumber?: string;
      holderName?: string;
      bank?: string;
      phone?: string;
      accountNumber?: string;
      link?: string;
      comment?: string;
      crossBorderCountry?: string;
    };
  } | null;
  payUrl?: string | null;
};

function loadSession(): FreeflowPaymentSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as FreeflowPaymentSession;
  } catch {
    return null;
  }
}

function CopyRow({ label, value }: { label: string; value: string }) {
  const copy = () => {
    void navigator.clipboard?.writeText(value);
  };
  return (
    <div className="rounded-md border border-border/60 bg-muted/20 px-3 py-2.5 space-y-1">
      <p className="text-[11px] uppercase tracking-wide text-muted-foreground">{label}</p>
      <div className="flex items-start gap-2">
        <p className="text-sm font-medium break-all flex-1">{value}</p>
        <Button type="button" variant="ghost" size="icon" className="shrink-0 h-8 w-8" onClick={copy}>
          <Copy className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}

export default function PaymentFreeflowPage() {
  const { t } = useI18n();
  const pc = t.paymentCheckout;
  const [loc] = useLocation();
  const session = useMemo(() => loadSession(), [loc]);

  if (!session?.invoice?.payment) {
    return (
      <div className="max-w-lg mx-auto px-3 py-8 text-center space-y-4">
        <p className="text-sm text-muted-foreground">{pc.cardUnavailable}</p>
        <Button asChild variant="outline">
          <Link href="/payment">{pc.back}</Link>
        </Button>
      </div>
    );
  }

  const { payment } = session.invoice;
  const amount =
    session.invoice.fiatAmount > 0
      ? `${session.invoice.fiatAmount} ${session.invoice.fiatCurrency}`
      : `${session.amountRub} ₽`;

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
          <CardTitle className="text-lg sm:text-xl font-display">{pc.freeflowPayTitle}</CardTitle>
          <p className="text-sm text-muted-foreground">{pc.freeflowPaySubtitle}</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 px-4 py-3 text-center">
            <p className="text-xs text-muted-foreground uppercase tracking-wide">{pc.freeflowAmount}</p>
            <p className="text-2xl font-display font-bold casino-gold-text">{amount}</p>
            <p className="text-xs text-muted-foreground mt-1">{session.paymentMethod}</p>
          </div>

          <p className="text-sm text-muted-foreground leading-relaxed">{pc.freeflowTransferHint}</p>

          <div className="space-y-2">
            {payment.cardNumber ? (
              <CopyRow label={pc.freeflowCardNumber} value={payment.cardNumber} />
            ) : null}
            {payment.phone ? <CopyRow label={pc.freeflowPhone} value={payment.phone} /> : null}
            {payment.accountNumber ? (
              <CopyRow label={pc.freeflowAccount} value={payment.accountNumber} />
            ) : null}
            {payment.holderName ? (
              <CopyRow label={pc.freeflowHolder} value={payment.holderName} />
            ) : null}
            {payment.bank ? <CopyRow label={pc.freeflowBank} value={payment.bank} /> : null}
            {payment.comment ? <CopyRow label={pc.freeflowComment} value={payment.comment} /> : null}
            {payment.crossBorderCountry ? (
              <CopyRow label={pc.freeflowCrossBorder} value={payment.crossBorderCountry} />
            ) : null}
          </div>

          {session.invoice.timeoutAt ? (
            <p className="text-xs text-muted-foreground">
              {pc.freeflowExpires.replace("{time}", new Date(session.invoice.timeoutAt).toLocaleString())}
            </p>
          ) : null}

          <p className="text-xs text-muted-foreground leading-relaxed">{pc.freeflowAfterPay}</p>

          {session.payUrl ? (
            <Button className="w-full" variant="outline" asChild>
              <a href={session.payUrl} target="_blank" rel="noopener noreferrer">
                {pc.freeflowOpenPaywall}
              </a>
            </Button>
          ) : null}

          <Button className="w-full" asChild>
            <Link href="/topup/success">{pc.freeflowDone}</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
