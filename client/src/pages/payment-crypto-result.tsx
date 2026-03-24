import { Link } from "wouter";
import { useI18n } from "@/lib/i18n";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle } from "lucide-react";

const PAYMENT_CRYPTO_RESULT: Record<
  string,
  {
    title: string;
    successTitle: string;
    failedTitle: string;
    successHint: string;
    failedHint: string;
    backTopup: string;
    backDashboard: string;
  }
> = {
  en: {
    title: "Crypto Payment Result",
    successTitle: "Payment processed successfully",
    failedTitle: "Payment failed",
    successHint: "Balance will be updated after transaction confirmation.",
    failedHint: "Please try again or choose another payment method.",
    backTopup: "Back to top-up",
    backDashboard: "Go to dashboard",
  },
  ru: {
    title: "Результат крипто-платежа",
    successTitle: "Платеж успешно обработан",
    failedTitle: "Платеж не прошел",
    successHint: "Баланс будет обновлен после подтверждения транзакции.",
    failedHint: "Попробуйте снова или выберите другой способ оплаты.",
    backTopup: "Вернуться к пополнению",
    backDashboard: "На панель",
  },
  id: {
    title: "Hasil pembayaran kripto",
    successTitle: "Pembayaran berhasil diproses",
    failedTitle: "Pembayaran gagal",
    successHint: "Saldo akan diperbarui setelah transaksi dikonfirmasi.",
    failedHint: "Coba lagi atau pilih metode pembayaran lain.",
    backTopup: "Kembali ke isi saldo",
    backDashboard: "Ke dasbor",
  },
};

export default function PaymentCryptoResultPage() {
  const { language } = useI18n();
  const params = new URLSearchParams(window.location.search);
  const status = params.get("status");
  const ok = status === "success";

  const text = PAYMENT_CRYPTO_RESULT[language] ?? PAYMENT_CRYPTO_RESULT.en;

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
            <Link href="/payment">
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

