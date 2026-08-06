import { Link, useLocation } from "wouter";
import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle } from "lucide-react";
import { useI18n } from "@/lib/i18n";

type TopupResultPageProps = {
  status: "success" | "failed";
};

export default function TopupResultPage({ status }: TopupResultPageProps) {
  const { t, language } = useI18n();
  const [loc] = useLocation();

  const payloadStatus = useMemo(() => {
    if (typeof window === "undefined") return null;
    const q = new URLSearchParams(window.location.search);
    return q.get("status");
  }, [loc]);

  const isSuccess = status === "success";
  const copyByLang: Record<
    string,
    {
      successTitle: string;
      failedTitle: string;
      successDesc: string;
      failedDesc: string;
      statusLabel: string;
    }
  > = {
    en: {
      successTitle: "Payment received",
      failedTitle: "Payment not completed",
      successDesc: "If the provider already sent SUCCESS callback, units will appear in your balance shortly.",
      failedDesc: "Please try again or use another method.",
      statusLabel: "Status",
    },
    ru: {
      successTitle: "Оплата получена",
      failedTitle: "Платёж не завершён",
      successDesc: "Если провайдер уже отправил callback SUCCESS, юниты скоро появятся на балансе.",
      failedDesc: "Попробуйте снова или используйте другой способ оплаты.",
      statusLabel: "Статус",
    },
    es: {
      successTitle: "Pago recibido",
      failedTitle: "Pago no completado",
      successDesc: "Si el proveedor ya envió el callback SUCCESS, las unidades aparecerán pronto en tu saldo.",
      failedDesc: "Inténtalo de nuevo o usa otro método de pago.",
      statusLabel: "Estado",
    },
    fr: {
      successTitle: "Paiement reçu",
      failedTitle: "Paiement non finalisé",
      successDesc: "Si le fournisseur a déjà envoyé le callback SUCCESS, les unités apparaîtront bientôt sur votre solde.",
      failedDesc: "Réessayez ou utilisez une autre méthode de paiement.",
      statusLabel: "Statut",
    },
    de: {
      successTitle: "Zahlung erhalten",
      failedTitle: "Zahlung nicht abgeschlossen",
      successDesc: "Wenn der Anbieter bereits den SUCCESS-Callback gesendet hat, erscheinen die Einheiten in Kürze in deinem Guthaben.",
      failedDesc: "Bitte versuche es erneut oder nutze eine andere Zahlungsmethode.",
      statusLabel: "Status",
    },
    pt: {
      successTitle: "Pagamento recebido",
      failedTitle: "Pagamento não concluído",
      successDesc: "Se o provedor já enviou o callback SUCCESS, as unidades aparecerão em breve no seu saldo.",
      failedDesc: "Tente novamente ou use outro método de pagamento.",
      statusLabel: "Status",
    },
    zh: {
      successTitle: "支付已收到",
      failedTitle: "支付未完成",
      successDesc: "如果服务商已发送 SUCCESS 回调，单位很快会到账。",
      failedDesc: "请重试或使用其他支付方式。",
      statusLabel: "状态",
    },
    tr: {
      successTitle: "Odeme alindi",
      failedTitle: "Odeme tamamlanmadi",
      successDesc: "Saglayici SUCCESS callback gonderdiyse birimleriniz kisa surede bakiyenize yansir.",
      failedDesc: "Lutfen tekrar deneyin veya baska bir odeme yontemi kullanin.",
      statusLabel: "Durum",
    },
    id: {
      successTitle: "Pembayaran diterima",
      failedTitle: "Pembayaran belum selesai",
      successDesc: "Jika penyedia sudah mengirim callback SUCCESS, unit akan segera masuk ke saldo Anda.",
      failedDesc: "Silakan coba lagi atau gunakan metode pembayaran lain.",
      statusLabel: "Status",
    },
    th: {
      successTitle: "ได้รับการชำระเงินแล้ว",
      failedTitle: "การชำระเงินยังไม่เสร็จสมบูรณ์",
      successDesc: "หากผู้ให้บริการส่ง callback SUCCESS แล้ว หน่วยจะปรากฏในยอดคงเหลือของคุณในไม่ช้า",
      failedDesc: "โปรดลองอีกครั้งหรือใช้วิธีชำระเงินอื่น",
      statusLabel: "สถานะ",
    },
    vi: {
      successTitle: "Đã nhận thanh toán",
      failedTitle: "Thanh toán chưa hoàn tất",
      successDesc: "Nếu nhà cung cấp đã gửi callback SUCCESS, đơn vị sẽ sớm hiển thị trong số dư của bạn.",
      failedDesc: "Vui lòng thử lại hoặc dùng phương thức thanh toán khác.",
      statusLabel: "Trạng thái",
    },
    km: {
      successTitle: "បានទទួលការទូទាត់",
      failedTitle: "ការទូទាត់មិនទាន់បញ្ចប់",
      successDesc: "បើអ្នកផ្តល់សេវាបានផ្ញើ callback SUCCESS រួចហើយ ឯកតានឹងបង្ហាញក្នុងសមតុល្យឆាប់ៗ។",
      failedDesc: "សូមព្យាយាមម្តងទៀត ឬប្រើវិធីទូទាត់ផ្សេង។",
      statusLabel: "ស្ថានភាព",
    },
    ms: {
      successTitle: "Bayaran diterima",
      failedTitle: "Bayaran tidak selesai",
      successDesc: "Jika pembekal sudah hantar callback SUCCESS, unit akan muncul dalam baki anda tidak lama lagi.",
      failedDesc: "Sila cuba lagi atau gunakan kaedah bayaran lain.",
      statusLabel: "Status",
    },
    tl: {
      successTitle: "Natanggap ang bayad",
      failedTitle: "Hindi natapos ang bayad",
      successDesc: "Kung nagpadala na ang provider ng SUCCESS callback, lalabas ang mga unit sa balanse mo sa lalong madaling panahon.",
      failedDesc: "Subukang muli o gumamit ng ibang paraan ng pagbabayad.",
      statusLabel: "Status",
    },
    ar: {
      successTitle: "تم استلام الدفع",
      failedTitle: "لم يكتمل الدفع",
      successDesc: "إذا أرسل المزود بالفعل callback SUCCESS، ستظهر الوحدات في رصيدك قريبًا.",
      failedDesc: "يرجى المحاولة مرة أخرى أو استخدام طريقة دفع أخرى.",
      statusLabel: "الحالة",
    },
  };
  const c = copyByLang[language] ?? copyByLang.en;
  const title = isSuccess ? c.successTitle : c.failedTitle;
  const desc = isSuccess
    ? c.successDesc
    : `${c.failedDesc}${payloadStatus ? ` ${c.statusLabel}: ${payloadStatus}` : ""}`;

  return (
    <div className="max-w-lg mx-auto px-3 sm:px-4 py-6 sm:py-10">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-lg">
            {isSuccess ? (
              <CheckCircle2 className="h-5 w-5 text-green-600" />
            ) : (
              <XCircle className="h-5 w-5 text-destructive" />
            )}
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">{desc}</p>
          <div className="flex flex-wrap gap-2">
            <Button asChild>
              <Link href="/payment">{t.topup.title}</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/dashboard">{t.nav.dashboard}</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
