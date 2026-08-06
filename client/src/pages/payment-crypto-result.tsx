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
    cancelledTitle: string;
    successHint: string;
    failedHint: string;
    cancelledHint: string;
    backTopup: string;
    backDashboard: string;
  }
> = {
  en: {
    title: "Crypto Payment Result",
    successTitle: "Payment processed successfully",
    failedTitle: "Payment failed",
    cancelledTitle: "Payment cancelled",
    successHint: "Balance will be updated after transaction confirmation.",
    failedHint: "Please try again or choose another payment method.",
    cancelledHint: "You returned from the payment page without completing the transfer.",
    backTopup: "Back to top-up",
    backDashboard: "Go to dashboard",
  },
  ru: {
    title: "Результат крипто-платежа",
    successTitle: "Платеж успешно обработан",
    failedTitle: "Платеж не прошел",
    cancelledTitle: "Оплата отменена",
    successHint: "Баланс будет обновлен после подтверждения транзакции.",
    failedHint: "Попробуйте снова или выберите другой способ оплаты.",
    cancelledHint: "Вы вернулись со страницы оплаты, не завершив перевод.",
    backTopup: "Вернуться к пополнению",
    backDashboard: "На панель",
  },
  id: {
    title: "Hasil pembayaran kripto",
    successTitle: "Pembayaran berhasil diproses",
    failedTitle: "Pembayaran gagal",
    cancelledTitle: "Pembayaran dibatalkan",
    successHint: "Saldo akan diperbarui setelah transaksi dikonfirmasi.",
    failedHint: "Coba lagi atau pilih metode pembayaran lain.",
    cancelledHint: "Anda kembali dari halaman pembayaran tanpa menyelesaikan transfer.",
    backTopup: "Kembali ke isi saldo",
    backDashboard: "Ke dasbor",
  },
  tr: {
    title: "Kripto ödeme sonucu",
    successTitle: "Ödeme başarıyla işlendi",
    failedTitle: "Ödeme başarısız",
    cancelledTitle: "Ödeme iptal edildi",
    successHint: "Bakiye, işlem onaylandıktan sonra güncellenir.",
    failedHint: "Tekrar deneyin veya başka bir ödeme yöntemi seçin.",
    cancelledHint: "Ödeme sayfasından transferi tamamlamadan döndünüz.",
    backTopup: "Yüklemeye dön",
    backDashboard: "Panele git",
  },
  th: {
    title: "ผลการชำระเงินด้วยคริปโต",
    successTitle: "ชำระเงินสำเร็จ",
    failedTitle: "ชำระเงินไม่สำเร็จ",
    cancelledTitle: "ยกเลิกการชำระเงิน",
    successHint: "ยอดคงเหลือจะอัปเดตหลังจากยืนยันธุรกรรม",
    failedHint: "โปรดลองอีกครั้งหรือเลือกวิธีชำระเงินอื่น",
    cancelledHint: "คุณกลับมาจากหน้าชำระเงินโดยไม่ได้ทำการโอนให้เสร็จสิ้น",
    backTopup: "กลับไปเติมเงิน",
    backDashboard: "ไปที่แดชบอร์ด",
  },
  vi: {
    title: "Kết quả thanh toán crypto",
    successTitle: "Thanh toán đã được xử lý thành công",
    failedTitle: "Thanh toán thất bại",
    cancelledTitle: "Đã hủy thanh toán",
    successHint: "Số dư sẽ được cập nhật sau khi giao dịch được xác nhận.",
    failedHint: "Vui lòng thử lại hoặc chọn phương thức thanh toán khác.",
    cancelledHint: "Bạn quay lại từ trang thanh toán mà chưa hoàn tất chuyển khoản.",
    backTopup: "Quay lại nạp tiền",
    backDashboard: "Đi tới bảng điều khiển",
  },
  km: {
    title: "លទ្ធផលការទូទាត់ crypto",
    successTitle: "ការទូទាត់បានដំណើរការដោយជោគជ័យ",
    failedTitle: "ការទូទាត់បរាជ័យ",
    cancelledTitle: "បានបោះបង់ការទូទាត់",
    successHint: "សមតុល្យនឹងធ្វើបច្ចុប្បន្នភាពបន្ទាប់ពីបញ្ជាក់ប្រតិបត្តិការ។",
    failedHint: "សូមព្យាយាមម្តងទៀត ឬជ្រើសវិធីទូទាត់ផ្សេង។",
    cancelledHint: "អ្នកបានត្រឡប់ពីទំព័រទូទាត់ដោយមិនបានបញ្ចប់ការផ្ទេរ។",
    backTopup: "ត្រឡប់ទៅបញ្ចូល",
    backDashboard: "ទៅផ្ទាំងគ្រប់គ្រង",
  },
  ms: {
    title: "Keputusan bayaran kripto",
    successTitle: "Bayaran berjaya diproses",
    failedTitle: "Bayaran gagal",
    cancelledTitle: "Bayaran dibatalkan",
    successHint: "Baki akan dikemas kini selepas transaksi disahkan.",
    failedHint: "Sila cuba lagi atau pilih kaedah bayaran lain.",
    cancelledHint: "Anda kembali dari halaman bayaran tanpa melengkapkan pemindahan.",
    backTopup: "Kembali ke top-up",
    backDashboard: "Ke papan pemuka",
  },
  tl: {
    title: "Resulta ng crypto payment",
    successTitle: "Matagumpay na naproseso ang bayad",
    failedTitle: "Nabigo ang bayad",
    cancelledTitle: "Kinansela ang bayad",
    successHint: "Ma-a-update ang balanse pagkatapos kumpirmahin ang transaksyon.",
    failedHint: "Subukang muli o pumili ng ibang paraan ng pagbabayad.",
    cancelledHint: "Bumalik ka mula sa pahina ng bayad nang hindi natapos ang transfer.",
    backTopup: "Bumalik sa top-up",
    backDashboard: "Pumunta sa dashboard",
  },
  ar: {
    title: "نتيجة الدفع بالعملات المشفرة",
    successTitle: "تمت معالجة الدفع بنجاح",
    failedTitle: "فشل الدفع",
    cancelledTitle: "تم إلغاء الدفع",
    successHint: "سيُحدَّث الرصيد بعد تأكيد المعاملة.",
    failedHint: "يرجى المحاولة مرة أخرى أو اختيار طريقة دفع أخرى.",
    cancelledHint: "عدت من صفحة الدفع دون إكمال التحويل.",
    backTopup: "العودة إلى الشحن",
    backDashboard: "الذهاب إلى لوحة التحكم",
  },
};

export default function PaymentCryptoResultPage() {
  const { language } = useI18n();
  const params = new URLSearchParams(window.location.search);
  const status = params.get("status");
  const ok = status === "success";
  const cancelled = status === "cancelled" || status === "canceled";

  const text = PAYMENT_CRYPTO_RESULT[language] ?? PAYMENT_CRYPTO_RESULT.en;

  const titleMsg = ok ? text.successTitle : cancelled ? text.cancelledTitle : text.failedTitle;
  const hintMsg = ok ? text.successHint : cancelled ? text.cancelledHint : text.failedHint;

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
            ) : cancelled ? (
              <XCircle className="h-6 w-6 text-amber-500 mt-0.5" />
            ) : (
              <XCircle className="h-6 w-6 text-red-500 mt-0.5" />
            )}
            <div>
              <p className="text-base font-semibold">{titleMsg}</p>
              <p className="text-sm text-muted-foreground mt-1">{hintMsg}</p>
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

