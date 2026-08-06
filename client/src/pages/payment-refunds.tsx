import { useI18n } from "@/lib/i18n";
import { CreditCard } from "lucide-react";

const PAYMENT_REFUNDS_I18N: Record<
  string,
  {
    title: string;
    intro: string;
    paymentTitle: string;
    payment: string;
    refundTitle: string;
    refund: string;
    exchangeTitle: string;
    exchange: string;
  }
> = {
  en: {
    title: "Payment, refunds & exchange",
    intro:
      "How you pay for internal units on SpinStrategy Premium, when refunds may apply, and our policy on exchanging purchases.",
    paymentTitle: "Payment",
    payment:
      "Top-ups are paid in the checkout flow using the methods offered there (for example, card or cryptocurrency, depending on availability). You receive internal units credited to your wallet; units are not cash or a bank balance.",
    refundTitle: "Refunds",
    refund:
      "Refunds of money paid for unit top-ups may be considered on a case-by-case basis where required by law or where we acknowledge a clear billing or technical error on our side. Units already spent on strategy access are generally non-refundable. Contact support with your payment details if you believe a refund applies.",
    exchangeTitle: "Exchange",
    exchange:
      "We do not offer exchange of one product or balance type for another. Purchased strategy access and spent units are not convertible or swappable.",
  },
  ru: {
    title: "Оплата, возврат, обмен",
    intro:
      "Как оплачиваются внутренние единицы на SpinStrategy Premium, в каких случаях возможен возврат денег и политика по обмену.",
    paymentTitle: "Оплата",
    payment:
      "Пополнение выполняется в процессе оформления оплаты доступными способами (например, карта или криптовалюта — в зависимости от настроек). На кошелёк зачисляются внутренние единицы; это не наличные и не банковский остаток.",
    refundTitle: "Возврат",
    refund:
      "Возврат денежных средств за пополнение единицами может рассматриваться в индивидуальном порядке, если это предусмотрено законом или если мы  ស្ពាន់កំហុស់ជាក់ём явную ошибку списания или технический сбой с нашей стороны. Уже потраченные на доступ к стратегиям единицы - возврату не подлежат. Для уточнения обратитесь в поддержку с данными платежа.",
    exchangeTitle: "Обмен",
    exchange:
      "Обмен одного вида продукта или баланса на другой не предусмотрен. Купленный доступ к стратегиям и потраченные единицы не конвертируются и не меняются.",
  },
  es: {
    title: "Pago, reembolsos e intercambio",
    intro:
      "Cómo pagas las unidades internas en SpinStrategy Premium, cuándo pueden aplicarse reembolsos y nuestra política sobre intercambios.",
    paymentTitle: "Pago",
    payment:
      "Las recargas se pagan en el flujo de pago con los métodos ofrecidos (por ejemplo, tarjeta o criptomoneda, según disponibilidad). Recibes unidades internas en tu monedero; las unidades no son efectivo ni saldo bancario.",
    refundTitle: "Reembolsos",
    refund:
      "Los reembolsos del dinero pagado por recargas pueden valorarse caso por caso cuando lo exija la ley o si reconocemos un error claro de facturación o técnico de nuestra parte. Las unidades ya gastadas en acceso a estrategias suelen no ser reembolsables. Contacta con soporte con los datos del pago si crees que aplica un reembolso.",
    exchangeTitle: "Intercambio",
    exchange:
      "No ofrecemos intercambio de un producto o tipo de saldo por otro. El acceso a estrategias comprado y las unidades gastadas no son convertibles ni intercambiables.",
  },
  fr: {
    title: "Paiement, remboursements et échange",
    intro:
      "Comment vous payez les unités internes sur SpinStrategy Premium, quand un remboursement peut s’appliquer, et notre politique concernant les échanges.",
    paymentTitle: "Paiement",
    payment:
      "Les rechargements sont payés dans le parcours de paiement via les moyens proposés (par exemple carte ou cryptomonnaie, selon la disponibilité). Vous recevez des unités internes créditées sur votre portefeuille ; les unités ne sont pas de l’argent liquide ni un solde bancaire.",
    refundTitle: "Remboursements",
    refund:
      "Le remboursement des sommes payées pour des recharges peut être examiné au cas par cas lorsque la loi l’exige ou si nous reconnaissons une erreur de facturation ou technique de notre côté. Les unités déjà dépensées pour l’accès aux stratégies ne sont en général pas remboursables. Contactez le support avec les détails du paiement si vous estimez qu’un remboursement s’applique.",
    exchangeTitle: "Échange",
    exchange:
      "Nous n’offrons pas d’échange d’un produit ou type de solde contre un autre. L’accès aux stratégies acheté et les unités dépensées ne sont ni convertibles ni échangeables.",
  },
  de: {
    title: "Zahlung, Rückerstattung und Umtausch",
    intro:
      "Wie Sie interne Einheiten auf SpinStrategy Premium bezahlen, wann Rückerstattungen infrage kommen, und unsere Regeln zum Umtausch.",
    paymentTitle: "Zahlung",
    payment:
      "Aufladungen werden im Checkout mit den angebotenen Zahlungsarten beglichen (z. B. Karte oder Kryptowährung, je nach Verfügbarkeit). Ihre Wallet wird mit internen Einheiten gutgeschrieben; Einheiten sind kein Bargeld und kein Bankguthaben.",
    refundTitle: "Rückerstattung",
    refund:
      "Rückerstattungen für bezahlte Aufladungen können im Einzelfall geprüft werden, wenn dies gesetzlich vorgeschrieben ist oder wir einen klaren Abrechnungs- oder technischen Fehler auf unserer Seite anerkennen. Bereits für Strategiezugänge ausgegebene Einheiten sind in der Regel nicht erstattungsfähig. Wenden Sie sich mit Zahlungsdetails an den Support, wenn Sie glauben, dass eine Rückerstattung zutrifft.",
    exchangeTitle: "Umtausch",
    exchange:
      "Wir bieten keinen Umtausch eines Produkts oder Saldotyps gegen einen anderen. Gekaufter Strategiezugang und ausgegebene Einheiten sind nicht umtausch- oder konvertierbar.",
  },
  pt: {
    title: "Pagamento, reembolsos e troca",
    intro:
      "Como paga pelas unidades internas na SpinStrategy Premium, quando podem aplicar-se reembolsos e a nossa política sobre trocas.",
    paymentTitle: "Pagamento",
    payment:
      "As recargas são pagas no fluxo de checkout com os métodos disponíveis (por exemplo, cartão ou criptomoeda, conforme disponibilidade). Recebe unidades internas creditadas na carteira; as unidades não são numerário nem saldo bancário.",
    refundTitle: "Reembolsos",
    refund:
      "O reembolso do dinheiro pago por recargas pode ser analisado caso a caso quando a lei o exige ou quando reconhecemos um erro claro de faturação ou técnico da nossa parte. As unidades já gastas em acesso a estratégias não são normalmente reembolsáveis. Contacte o suporte com os dados do pagamento se considerar que se aplica um reembolso.",
    exchangeTitle: "Troca",
    exchange:
      "Não oferecemos troca de um produto ou tipo de saldo por outro. O acesso a estratégias comprado e as unidades gastas não são convertíveis nem permutáveis.",
  },
  zh: {
    title: "付款、退款与兑换",
    intro:
      "说明在 SpinStrategy Premium 上如何为内部单位付款、何种情况可能退款，以及我们不提供「兑换」类服务的政策。",
    paymentTitle: "付款",
    payment:
      "充值在结账流程中完成，可使用页面提供的支付方式（例如银行卡或加密货币，视可用性而定）。到账的是内部单位，并非现金或银行存款。",
    refundTitle: "退款",
    refund:
      "针对单位充值的退款可能在法律要求或我们确认存在明确的计费/技术错误时个案处理。已用于购买策略访问权限的单位通常不予退款。若您认为符合退款条件，请携带支付信息联系客服。",
    exchangeTitle: "兑换",
    exchange:
      "我们不提供将一种产品或余额类型换成另一种的服务。已购策略访问与已消耗的单位不可互换或折算。",
  },
  id: {
    title: "Pembayaran, pengembalian dana & penukaran",
    intro:
      "Cara Anda membayar unit internal di SpinStrategy Premium, kapan pengembalian dana dapat berlaku, dan kebijakan kami tentang penukaran.",
    paymentTitle: "Pembayaran",
    payment:
      "Isi ulang dibayar di alur checkout dengan metode yang ditawarkan (misalnya kartu atau kripto, tergantung ketersediaan). Anda menerima unit internal yang dikreditkan ke dompet; unit bukan uang tunai atau saldo bank.",
    refundTitle: "Pengembalian dana",
    refund:
      "Pengembalian dana untuk isi ulang unit dapat dipertimbangkan secara kasus demi kasus jika diwajibkan hukum atau jika kami mengakui kesalahan penagihan atau teknis yang jelas dari pihak kami. Unit yang sudah dipakai untuk akses strategi umumnya tidak dapat dikembalikan. Hubungi dukungan dengan detail pembayaran jika menurut Anda berhak atas pengembalian dana.",
    exchangeTitle: "Penukaran",
    exchange:
      "Kami tidak menawarkan penukaran satu produk atau jenis saldo dengan yang lain. Akses strategi yang dibeli dan unit yang sudah dipakai tidak dapat dikonversi atau ditukar.",
  },
  tr: {
    title: "Ödeme, iadeler ve değişim",
    intro:
      "SpinStrategy Premium’da dahili birimler için nasıl ödeme yaptığınız, hangi durumlarda iade olabileceği ve değişim politikamız.",
    paymentTitle: "Ödeme",
    payment:
      "Yüklemeler, sunulan yöntemlerle ödeme akışında yapılır (ör. kart veya kripto, müsaitliğe göre). Cüzdanınıza dahili birimler yüklenir; birimler nakit veya banka bakiyesi değildir.",
    refundTitle: "İadeler",
    refund:
      "Birim yüklemeleri için para iadesi, yasa gerektiğinde veya tarafımızdan net bir faturalama veya teknik hata tanındığında duruma göre değerlendirilebilir. Strateji erişiminde harcanmış birimler genelde iade edilmez. İade hakkınız olduğunu düşünüyorsanız ödeme bilgileriyle desteğe yazın.",
    exchangeTitle: "Değişim",
    exchange:
      "Bir ürün veya bakiye türünü başka birine çevirme hizmeti sunmuyoruz. Satın alınan strateji erişimi ve harcanmış birimler dönüştürülemez veya takas edilemez.",
  },
  th: {
    title: "การชำระเงิน การคืนเงิน และการแลกเปลี่ยน",
    intro:
      "วิธีชำระเงินสำหรับหน่วยภายในใน SpinStrategy Premium เมื่อใดที่อาจคืนเงินได้ และนโยบายการแลกเปลี่ยนของเรา",
    paymentTitle: "การชำระเงิน",
    payment:
      "การเติมเงินชำระในขั้นตอนชำระเงินด้วยวิธีที่มี (เช่น บัตรหรือคริปโต ตามความพร้อม) คุณได้รับหน่วยภายในที่เครดิตเข้ากระเป๋า หน่วยไม่ใช่เงินสดหรือยอดธนาคาร",
    refundTitle: "การคืนเงิน",
    refund:
      "การคืนเงินสำหรับการเติมหน่วยอาจพิจารณเป็นรายกรณีเมื่อกฎหมายกำหนดหรือเมื่อเรายอมรับข้อผิดพลาดการเรียกเก็บหรือทางเทคนิคที่ชัดเจนจากฝ่ายเรา หน่วยที่ใช้ไปแล้วสำหรับการเข้าถึงกลยุทธ์มักไม่คืน ติดต่อฝ่ายสนับสนุนพร้อมรายละเอียดการชำระหากคิดว่ามีสิทธิ์คืนเงิน",
    exchangeTitle: "การแลกเปลี่ยน",
    exchange:
      "เราไม่มีบริการแปลงผลิตภัณฑ์หรือประเภทยอดหนึ่งเป็นอีกประเภท การเข้าถึงกลยุทธ์ที่ซื้อและหน่วยที่ใช้แล้วแปลงหรือแลกไม่ได้",
  },
  vi: {
    title: "Thanh toán, hoàn tiền & đổi",
    intro:
      "Cách bạn thanh toán đơn vị nội bộ trên SpinStrategy Premium, khi nào có thể hoàn tiền và chính sách đổi của chúng tôi.",
    paymentTitle: "Thanh toán",
    payment:
      "Nạp tiền được thanh toán tại bước checkout bằng phương thức được cung cấp (ví dụ thẻ hoặc crypto tùy khả dụng). Bạn nhận đơn vị nội bộ vào ví; đơn vị không phải tiền mặt hay số dư ngân hàng.",
    refundTitle: "Hoàn tiền",
    refund:
      "Hoàn tiền cho nạp đơn vị có thể xem xét từng trường hợp khi luật yêu cầu hoặc khi chúng tôi thừa nhận lỗi thanh toán hoặc kỹ thuật rõ ràng từ phía chúng tôi. Đơn vị đã dùng cho quyền truy cập chiến lược thường không hoàn. Liên hệ hỗ trợ kèm chi tiết thanh toán nếu bạn cho rằng được hoàn.",
    exchangeTitle: "Đổi",
    exchange:
      "Chúng tôi không cung cấp đổi một sản phẩm hoặc loại số dư sang loại khác. Quyền truy cập chiến lược đã mua và đơn vị đã dùng không thể chuyển đổi hay trao đổi.",
  },
  km: {
    title: "ការទូទាត់ ការសងប្រាក់ & ការផ្លាស់ប្តូរ",
    intro:
      "របៀបទូទាត់ឯកតាផ្ទៃក្នុងលើ SpinStrategy Premium ពេលណាអាចសងប្រាក់ និងគោលការណ៍ផ្លាស់ប្តូររបស់យើង។",
    paymentTitle: "ការទូទាត់",
    payment:
      "ការបញ្ចូលប្រាក់បង់ក្នុងដំណើរការ checkout ដោយវិធីដែលមាន (ឧ. កាត ឬ crypto)។ អ្នកទទួលឯកតាផ្ទៃក្នុងចូលកាបូប; ឯកតាមិនមែនសាច់ប្រាក់ ឬសមតុល្យធនាគារ។",
    refundTitle: "ការសងប្រាក់",
    refund:
      "ការសងប្រាក់សម្រាប់ការបញ្ចូលឯកតាអាចពិចារណាតាមករណី នៅពេលច្បាប់តម្រូវ ឬពេលយើងទទួលយល់ព្រមថាមានកំហុសការទូទាត់ ឬបច្ចេកទេសច្បាស់ពីខាងយើង។ ឯកតាដែលបានប្រើសម្រាប់ការចូលប្រើយុទ្ធសាស្ត្រជាទូទៅមិនសង។ ទាក់ទងជំនួយជាមួយព័ត៌មានការទូទាត់ បើអ្នក គិតថាអ្នកមានសិទ្ធិសងប្រាក់។",
    exchangeTitle: "ការផ្លាស់ប្តូរ",
    exchange:
      "យើងមិនផ្តល់សេវាផ្លាស់ប្តូរផលិតផល ឬប្រភេទសមតុល្យមួយទៅមួយទៀតទេ។ ការចូលប្រើយុទ្ធសាស្ត្រដែលបានទិញ និងឯកតាដែលបានប្រើមិនអាចបម្លែង ឬផ្លាស់ប្តូរបានទេ។",
  },
  ms: {
    title: "Bayaran, bayaran balik & pertukaran",
    intro:
      "Cara anda membayar unit dalaman di SpinStrategy Premium, bila bayaran balik boleh terpakai, dan dasar pertukaran kami.",
    paymentTitle: "Bayaran",
    payment:
      "Top-up dibayar dalam aliran checkout dengan kaedah yang ditawarkan (cth. kad atau kripto). Anda menerima unit dalaman ke dompet; unit bukan wang tunai atau baki bank.",
    refundTitle: "Bayaran balik",
    refund:
      "Bayaran balik wang untuk top-up unit boleh dipertimbangkan kes demi kes jika dikehendaki undang-undang atau jika kami mengakui ralat bil atau teknikal. Unit yang sudah digunakan untuk akses strategi biasanya tidak dikembalikan. Hubungi sokongan dengan butiran bayaran.",
    exchangeTitle: "Pertukaran",
    exchange:
      "Kami tidak menawarkan pertukaran satu produk atau jenis baki dengan yang lain. Akses strategi yang dibeli dan unit yang digunakan tidak boleh ditukar atau ditukar-ganti.",
  },
  tl: {
    title: "Bayad, refund at palitan",
    intro:
      "Paano mo binabayaran ang internal na unit sa SpinStrategy Premium, kailan maaaring mag-refund, at aming patakaran sa palitan.",
    paymentTitle: "Bayad",
    payment:
      "Ang top-up ay binabayaran sa checkout gamit ang mga available na paraan (hal. card o crypto). Makakatanggap ka ng internal na unit sa wallet; hindi pera o bank balance ang unit.",
    refundTitle: "Refund",
    refund:
      "Ang refund para sa top-up ng unit ay maaaring suriin case-by-case kung kinakailangan ng batas o kung kinikilala namin ang malinaw na billing o teknikal na error. Ang unit na nagamit na para sa access sa estratehiya ay karaniwang hindi refundable. Makipag-ugnayan sa support kasama ang detalye ng bayad.",
    exchangeTitle: "Palitan",
    exchange:
      "Hindi kami nag-aalok ng palitan ng isang produkto o uri ng balanse sa iba. Ang biniling access sa estratehiya at nagamit na unit ay hindi ma-convert o ma-swap.",
  },
  ar: {
    title: "الدفع والاسترداد والتبادل",
    intro:
      "كيف تدفع مقابل الوحدات الداخلية على SpinStrategy Premium، ومتى قد ينطبق الاسترداد، وسياسة التبادل لدينا.",
    paymentTitle: "الدفع",
    payment:
      "تُدفع عمليات الشحن في مسار الدفع بالطرق المتاحة (مثل البطاقة أو العملات المشفرة). تتلقى وحدات داخلية في محفظتك؛ الوحدات ليست نقدًا أو رصيدًا بنكيًا.",
    refundTitle: "الاسترداد",
    refund:
      "قد يُنظر في استرداد المبالغ المدفوعة لشحن الوحدات حسب الحالة عندما يقتضي القانون أو عندما نعترف بخطأ واضح في الفوترة أو تقنيًا. الوحدات المستخدمة للوصول إلى الاستراتيجيات عادة غير قابلة للاسترداد. تواصل مع الدعم مع تفاصيل الدفع.",
    exchangeTitle: "التبادل",
    exchange:
      "لا نقدم تبادل منتج أو نوع رصيد بآخر. الوصول المشترى للاستراتيجيات والوحدات المستخدمة غير قابل للتحويل أو المبادلة.",
  },
};

export default function PaymentRefundsPage() {
  const { language } = useI18n();
  const t = PAYMENT_REFUNDS_I18N[language] ?? PAYMENT_REFUNDS_I18N.en;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-md bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
          <CreditCard className="h-5 w-5 text-amber-500" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight">{t.title}</h1>
      </div>
      <p className="font-description text-base text-muted-foreground leading-relaxed">{t.intro}</p>
      <section>
        <h2 className="font-display text-base font-semibold text-amber-500/90 uppercase tracking-wider mb-2">
          {t.paymentTitle}
        </h2>
        <p className="font-description text-base text-muted-foreground leading-relaxed">{t.payment}</p>
      </section>
      <section>
        <h2 className="font-display text-base font-semibold text-amber-500/90 uppercase tracking-wider mb-2">
          {t.refundTitle}
        </h2>
        <p className="font-description text-base text-muted-foreground leading-relaxed">{t.refund}</p>
      </section>
      <section>
        <h2 className="font-display text-base font-semibold text-amber-500/90 uppercase tracking-wider mb-2">
          {t.exchangeTitle}
        </h2>
        <p className="font-description text-base text-muted-foreground leading-relaxed">{t.exchange}</p>
      </section>
    </div>
  );
}
