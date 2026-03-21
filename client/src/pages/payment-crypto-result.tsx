import { Link } from "wouter";
import { useI18n } from "@/lib/i18n";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle } from "lucide-react";

export default function PaymentCryptoResultPage() {
  const { language } = useI18n();
  const params = new URLSearchParams(window.location.search);
  const status = params.get("status");
  const ok = status === "success";

  const text = {
    title: language === "ru" ? "Результат крипто-платежа" : "Crypto Payment Result",
    successTitle: language === "ru" ? "Платеж успешно обработан" : "Payment processed successfully",
    failedTitle: language === "ru" ? "Платеж не прошел" : "Payment failed",
    successHint:
      language === "ru"
        ? "Баланс будет обновлен после подтверждения транзакции."
        : "Balance will be updated after transaction confirmation.",
    failedHint:
      language === "ru"
        ? "Попробуйте снова или выберите другой способ оплаты."
        : "Please try again or choose another payment method.",
    backTopup: language === "ru" ? "Вернуться к пополнению" : "Back to top-up",
    backDashboard: language === "ru" ? "На панель" : "Go to dashboard",
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle className="font-display tracking-wide">{text.title}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex items-start gap-3">
            {ok ? (
              <CheckCircle2 className="h-6 w-6 text-green-500 mt-0.5" />
            ) : (
              <XCircle className="h-6 w-6 text-red-500 mt-0.5" />
            )}
            <div>
              <p className="text-base font-semibold">{ok ? text.successTitle : text.failedTitle}</p>
              <p className="text-sm text-muted-foreground mt-1">{ok ? text.successHint : text.failedHint}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link href="/topup">
              <Button>{text.backTopup}</Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="outline">{text.backDashboard}</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

