import { Scale } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { LegalPageHeader, legalPageBodyTextClass } from "@/components/legal-page-header";

const TERMS_TEXT: Record<
  string,
  { title: string; intro: string; nature: string; noGuarantee: string; responsibility: string }
> = {
  en: {
    title: "Public Offer & Terms of Use",
    intro:
      "This page describes the basic public offer and conditions for using the SpinStrategy Premium platform.",
    nature:
      "The platform provides analytical tools and strategy recommendations for roulette in an informational and educational format only. It is not a gambling operator, broker, or financial advisor and does not accept or process bets or payments on game outcomes.",
    noGuarantee:
      "All strategies, recommendations and results are provided without any guarantee of winnings or profit. Past outcomes do not guarantee future results. You are solely responsible for how you use any information from the platform.",
    responsibility:
      "By using the platform you confirm that you are at least 18 years old (or older if required in your jurisdiction), understand the risks of gambling and agree to play responsibly. The service team is not liable for any losses or consequences arising from the use of strategies or recommendations.",
  },
  ru: {
    title: "Публичная оферта и условия использования",
    intro:
      "На этой странице описаны основные условия публичной оферты и использования платформы SpinStrategy Premium.",
    nature:
      "Платформа предоставляет аналитические инструменты и рекомендации по стратегиям для рулетки исключительно в информационном и обучающем формате. Это не оператор азартных игр, не брокер и не финансовый консультант, и она не принимает и не обрабатывает ставки или платежи по игровым исходам.",
    noGuarantee:
      "Все стратегии, рекомендации и результаты предоставляются без каких‑либо гарантий выигрыша или прибыли. Прошлые результаты не гарантируют будущих. Вы самостоятельно принимаете решения о том, как использовать любую информацию с платформы.",
    responsibility:
      "Используя платформу, вы подтверждаете, что вам не менее 18 лет (либо больше, если того требует законодательство вашей страны), осознаёте риски азартных игр и согласны играть ответственно. Команда сервиса не несёт ответственности за какие‑либо потери или последствия, связанные с использованием стратегий или рекомендаций.",
  },
  es: {
    title: "Oferta pública y condiciones de uso",
    intro:
      "Esta página describe la oferta pública básica y las condiciones de uso de la plataforma SpinStrategy Premium.",
    nature:
      "La plataforma proporciona herramientas analíticas y recomendaciones de estrategia para la ruleta únicamente con fines informativos y educativos. No es un operador de juego, bróker ni asesor financiero y no acepta ni procesa apuestas ni pagos sobre resultados de juego.",
    noGuarantee:
      "Todas las estrategias, recomendaciones y resultados se ofrecen sin ninguna garantía de ganancias o beneficios. Los resultados pasados no garantizan resultados futuros. Eres el único responsable de cómo utilizas cualquier información de la plataforma.",
    responsibility:
      "Al utilizar la plataforma, confirmas que tienes al menos 18 años (o más si así lo exige tu jurisdicción), comprendes los riesgos del juego y aceptas jugar de forma responsable. El equipo del servicio no se hace responsable de pérdidas ni consecuencias derivadas del uso de las estrategias o recomendaciones.",
  },
  fr: {
    title: "Offre publique et conditions d’utilisation",
    intro:
      "Cette page décrit l’offre publique de base et les conditions d’utilisation de la plateforme SpinStrategy Premium.",
    nature:
      "La plateforme fournit des outils d’analyse et des recommandations de stratégies pour la roulette uniquement à des fins informatives et pédagogiques. Elle n’est ni un opérateur de jeux d’argent, ni un courtier, ni un conseiller financier et n’accepte ni ne traite de mises ou de paiements liés aux résultats de jeu.",
    noGuarantee:
      "Toutes les stratégies, recommandations et résultats sont fournis sans aucune garantie de gain ou de profit. Les performances passées ne garantissent pas les résultats futurs. Vous êtes seul responsable de l’usage que vous faites des informations fournies par la plateforme.",
    responsibility:
      "En utilisant la plateforme, vous confirmez avoir au moins 18 ans (ou plus si la législation de votre pays l’exige), comprendre les risques liés aux jeux d’argent et accepter de jouer de manière responsable. L’équipe du service n’est pas responsable des pertes ou conséquences liées à l’utilisation des stratégies ou recommandations.",
  },
  de: {
    title: "Öffentliches Angebot & Nutzungsbedingungen",
    intro:
      "Auf dieser Seite werden das grundlegende öffentliche Angebot und die Nutzungsbedingungen der SpinStrategy Premium‑Plattform beschrieben.",
    nature:
      "Die Plattform stellt Analyse‑Tools und Strategievorschläge für Roulette ausschließlich in einem informativen und schulenden Rahmen bereit. Sie ist kein Glücksspielanbieter, kein Broker und kein Finanzberater und nimmt keine Einsätze oder Zahlungen auf Spielergebnisse entgegen.",
    noGuarantee:
      "Alle Strategien, Empfehlungen und Ergebnisse werden ohne Garantie auf Gewinne oder Profit bereitgestellt. Vergangene Ergebnisse sind keine Garantie für zukünftige. Sie tragen die alleinige Verantwortung dafür, wie Sie die bereitgestellten Informationen nutzen.",
    responsibility:
      "Mit der Nutzung der Plattform bestätigen Sie, dass Sie mindestens 18 Jahre alt sind (oder älter, falls dies in Ihrem Land erforderlich ist), die Risiken von Glücksspielen verstehen und verantwortungsvoll spielen. Das Serviceteam haftet nicht für Verluste oder Konsequenzen, die aus der Nutzung von Strategien oder Empfehlungen entstehen.",
  },
  pt: {
    title: "Oferta pública e termos de uso",
    intro:
      "Esta página descreve a oferta pública básica e as condições de utilização da plataforma SpinStrategy Premium.",
    nature:
      "A plataforma fornece ferramentas de análise e recomendações de estratégias para roleta apenas em formato informativo e educativo. Não é um operador de jogo, corretora nem consultor financeiro e não aceita nem processa apostas ou pagamentos sobre resultados de jogo.",
    noGuarantee:
      "Todas as estratégias, recomendações e resultados são fornecidos sem qualquer garantia de ganhos ou lucros. Resultados passados não garantem resultados futuros. Você é o único responsável pela forma como utiliza as informações da plataforma.",
    responsibility:
      "Ao utilizar a plataforma, confirma que tem pelo menos 18 anos (ou mais, se exigido na sua jurisdição), compreende os riscos dos jogos de azar e concorda em jogar de forma responsável. A equipa do serviço não é responsável por perdas ou consequências decorrentes da utilização de estratégias ou recomendações.",
  },
  zh: {
    title: "公开要约与使用条款",
    intro:
      "本页面说明使用 SpinStrategy Premium 平台的基本公开要约和使用条件。",
    nature:
      "本平台仅以信息和教育形式提供轮盘策略分析工具和建议。平台不是赌博运营商、经纪商或金融顾问，也不接受或处理与游戏结果相关的投注或付款。",
    noGuarantee:
      "所有策略、建议和结果均不对盈利或收益作出任何保证。过去的结果不能保证未来表现。您对如何使用平台上的任何信息负全部责任。",
    responsibility:
      "使用本平台即表示您确认已年满 18 岁（或在您所在司法辖区法律要求的更高年龄），理解赌博风险并同意理性参与。服务团队不对因使用策略或建议而产生的任何损失或后果承担责任。",
  },
  id: {
    title: "Penawaran umum & syarat penggunaan",
    intro:
      "Halaman ini menjelaskan penawaran umum dasar dan ketentuan penggunaan platform SpinStrategy Premium.",
    nature:
      "Platform menyediakan alat analitik dan rekomendasi strategi roulette hanya dalam format informasi dan edukasi. Ini bukan operator perjudian, pialang, atau penasihat keuangan dan tidak menerima atau memproses taruhan atau pembayaran atas hasil permainan.",
    noGuarantee:
      "Semua strategi, rekomendasi, dan hasil diberikan tanpa jaminan kemenangan atau keuntungan. Hasil masa lalu tidak menjamin hasil di masa depan. Anda sepenuhnya bertanggung jawab atas cara menggunakan informasi dari platform.",
    responsibility:
      "Dengan menggunakan platform Anda mengonfirmasi berusia minimal 18 tahun (atau lebih jika diwajibkan di yurisdiksi Anda), memahami risiko perjudian, dan setuju bermain secara bertanggung jawab. Tim layanan tidak bertanggung jawab atas kerugian atau konsekuensi dari penggunaan strategi atau rekomendasi.",
  },
  tr: {
    title: "Kamu teklifi ve kullanım şartları",
    intro:
      "Bu sayfa SpinStrategy Premium platformunun temel kamu teklifi ve kullanım koşullarını açıklar.",
    nature:
      "Platform, rulet için yalnızca bilgilendirici ve eğitim amaçlı analitik araçlar ve strateji önerileri sunar. Kumar operatörü, aracı kurum veya finansal danışman değildir; oyun sonuçlarına yönelik bahis veya ödeme kabul etmez veya işlemez.",
    noGuarantee:
      "Tüm stratejiler, öneriler ve sonuçlar kazanç veya kar garantisi olmaksızın sunulur. Geçmiş sonuçlar geleceği garanti etmez. Platformdaki bilgileri nasıl kullandığınızdan yalnızca siz sorumlusunuz.",
    responsibility:
      "Platformu kullanarak en az 18 yaşında olduğunuzu (veya yargı bölgenizde daha yüksek bir yaş gerekiyorsa buna uyduğunuzu), kumar risklerini anladığınızı ve sorumlu oynayacağınızı onaylarsınız. Hizmet ekibi, strateji veya önerilerin kullanımından doğan kayıplardan veya sonuçlardan sorumlu tutulamaz.",
  },
  th: {
    title: "ข้อเสนอสาธารณะและเงื่อนไขการใช้งาน",
    intro:
      "หน้านี้อธิบายข้อเสนอสาธารณะพื้นฐานและเงื่อนไขการใช้แพลตฟอร์ม SpinStrategy Premium",
    nature:
      "แพลตฟอร์มให้เครื่องมือวิเคราะห์และคำแนะนำกลยุทธ์รูเล็ตเพื่อการให้ข้อมูลและการศึกษาเท่านั้น ไม่ใช่ผู้ให้บริการพนัน นายหน้า หรือที่ปรึกษาการเงิน และไม่รับหรือประมวลผลเดิมพันหรือการชำระเงินจากผลการเล่น",
    noGuarantee:
      "กลยุทธ์ คำแนะนำ และผลลัพธ์ทั้งหมดไม่มีการรับประกันกำไรหรือการชนะ ผลในอดีตไม่ได้รับประกันผลในอนาคต คุณรับผิดชอบต่อการใช้ข้อมูลจากแพลตฟอร์มด้วยตนเอง",
    responsibility:
      "การใช้แพลตฟอร์มถือว่าคุณยืนยันว่ามีอายุอย่างน้อย 18 ปี (หรือมากกว่าตามกฎหมายในประเทศของคุณ) เข้าใจความเสี่ยงของการพนัน และยอมเล่นอย่างมีความรับผิดชอบ ทีมบริการไม่รับผิดชอบต่อความสูญเสียหรือผลที่ตามมาจากการใช้กลยุทธ์หรือคำแนะนำ",
  },
  vi: {
    title: "Điều khoản sử dụng & điều kiện công khai",
    intro:
      "Trang này mô tả điều khoản công khai cơ bản và điều kiện sử dụng nền tảng SpinStrategy Premium.",
    nature:
      "Nền tảng cung cấp công cụ phân tích và gợi ý chiến lược roulette chỉ nhằm mục đích thông tin và giáo dục. Không phải nhà vận hành cờ bạc, môi giới hay cố vấn tài chính và không nhận hoặc xử lý cược hay thanh toán theo kết quả trò chơi.",
    noGuarantee:
      "Mọi chiến lược, gợi ý và kết quả được cung cấp không có bảo đảm thắng hay lợi nhuận. Kết quả trong quá khứ không đảm bảo kết quả tương lai. Bạn tự chịu trách nhiệm về cách sử dụng thông tin trên nền tảng.",
    responsibility:
      "Khi sử dụng nền tảng, bạn xác nhận đủ 18 tuổi (hoặc cao hơn nếu luật địa phương yêu cầu), hiểu rủi ro cờ bạc và đồng ý chơi có trách nhiệm. Đội ngũ dịch vụ không chịu trách nhiệm về thiệt hại hoặc hậu quả phát sinh từ việc sử dụng chiến lược hoặc gợi ý.",
  },
  km: {
    title: "ការផ្តល់ជូនសាធារណៈ & លក្ខខណ្ឌប្រើប្រាស់",
    intro:
      "ទំព័រនេះពិពណ៌នាអំពីការផ្តល់ជូនសាធារណៈមូលដ្ឋាន និងលក្ខខណ្ឌសម្រាប់ប្រើប្រាស់វេទិកា SpinStrategy Premium។",
    nature:
      "វេទិកាផ្តល់ឧបករណ៍វិភាគ និងការណែនាំយុទ្ធសាស្ត្រ roulette សម្រាប់ព័ត៌មាន និងការអប់រំប៉ុណ្ណោះ។ វាមិនមែនជាអ្នកប្រតិបត្តិល្បែង ឈ្មួញ ឬទីប្រឹក្សាហិរញ្ញវត្ថុ ហើយមិនទទួល ឬដំណើរការភ្នាល់ ឬការទូទាត់តាមលទ្ធផលហ្គេមទេ។",
    noGuarantee:
      "យុទ្ធសាស្ត្រ ការណែនាំ និងលទ្ធផលទាំងអស់ត្រូវបានផ្តល់ដោយគ្មានការធានាប្រាក់ឈ្នះ ឬប្រាក់ចំណេញ។ លទ្ធផលមុនមិនធានាលទ្ធផលអនាគត។ អ្នកទទួលខុសត្រូវពេញលេញចំពោះការប្រើព័ត៌មានពីវេទិកា។",
    responsibility:
      "ដោយប្រើវេទិកា អ្នកបញ្ជាក់ថាអាយុយ៉ាងហោចណាស់ 18 ឆ្នាំ (ឬច្រើនជាង បើតម្រូវដោយច្បាប់) យល់ដឹងអំពីសក្ហិបនៃការលេងភ្នាល់ និងយល់ព្រមលេងដោយមានទំហឹង។ ក្រុមសេវាមិនទទួលខុសត្រូវចំពោះការខាតបង់ ឬផលវិបាកពីការប្រើយុទ្ធសាស្ត្រ ឬការណែនាំទេ។",
  },
  ms: {
    title: "Tawaran Awam & Terma Penggunaan",
    intro:
      "Halaman ini menerangkan tawaran awam asas dan syarat penggunaan platform SpinStrategy Premium.",
    nature:
      "Platform menyediakan alat analitik dan cadangan strategi roulette hanya untuk maklumat dan pendidikan. Ia bukan pengendali perjudian, broker, atau penasihat kewangan dan tidak menerima atau memproses pertaruhan atau pembayaran ke atas hasil permainan.",
    noGuarantee:
      "Semua strategi, cadangan dan keputusan disediakan tanpa jaminan kemenangan atau keuntungan. Keputusan lalu tidak menjamin keputusan masa depan. Anda bertanggungjawab sepenuhnya terhadap cara menggunakan maklumat dari platform.",
    responsibility:
      "Dengan menggunakan platform, anda mengesahkan berumur sekurang-kurangnya 18 tahun (atau lebih jika dikehendaki undang-undang), memahami risiko perjudian, dan bersetuju bermain secara bertanggungjawab. Pasukan perkhidmatan tidak bertanggungjawab atas kerugian atau akibat daripada penggunaan strategi atau cadangan.",
  },
  tl: {
    title: "Pampublikong Alok at Mga Tuntunin ng Paggamit",
    intro:
      "Inilalarawan ng pahinang ito ang pangunahing pampublikong alok at mga kondisyon sa paggamit ng platform na SpinStrategy Premium.",
    nature:
      "Ang platform ay nagbibigay ng mga tool sa pagsusuri at rekomendasyon sa estratehiya sa roulette para sa impormasyon at edukasyon lamang. Hindi ito operator ng pagsusugal, broker, o tagpayo sa pananalapi at hindi tumatanggap o nagpoproseso ng taya o bayad batay sa resulta ng laro.",
    noGuarantee:
      "Lahat ng estratehiya, rekomendasyon at resulta ay ibinibigay nang walang anumang garantiya ng panalo o kita. Ang mga nakaraang resulta ay hindi ginagarantiyahan ang hinaharap. Ikaw lamang ang responsable sa paggamit ng anumang impormasyon mula sa platform.",
    responsibility:
      "Sa paggamit ng platform, kinukumpirma mong hindi bababa sa 18 taong gulang ka (o mas matanda kung kinakailangan ng batas), nauunawaan mo ang mga panganib ng pagsusugal, at sumasang-ayon kang maglaro nang responsable. Hindi mananagot ang koponan ng serbisyo sa anumang pagkalugi o bunga mula sa paggamit ng mga estratehiya o rekomendasyon.",
  },
  ar: {
    title: "العرض العام وشروط الاستخدام",
    intro:
      "تصف هذه الصفحة العرض العام الأساسي وشروط استخدام منصة SpinStrategy Premium.",
    nature:
      "توفر المنصة أدوات تحليلية وتوصيات استراتيجية للروليت لأغراض إعلامية وتعليمية فقط. ليست مشغّل قمار أو وسيطًا أو مستشارًا ماليًا ولا تقبل أو تعالج رهانات أو مدفوعات على نتائج اللعب.",
    noGuarantee:
      "تُقدَّم جميع الاستراتيجيات والتوصيات والنتائج دون أي ضمان للربح أو الأرباح. النتائج السابقة لا تضمن النتائج المستقبلية. أنت وحدك المسؤول عن كيفية استخدام أي معلومات من المنصة.",
    responsibility:
      "باستخدام المنصة، تؤكد أن عمرك 18 عامًا على الأقل (أو أكثر إذا تطلب القانون)، وتفهم مخاطر القمار، وتوافق على اللعب بمسؤولية. فريق الخدمة غير مسؤول عن أي خسائر أو عواقب ناتجة عن استخدام الاستراتيجيات أو التوصيات.",
  },
};

export default function TermsPage() {
  const { language } = useI18n();
  const t = TERMS_TEXT[language] ?? TERMS_TEXT.en;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      <LegalPageHeader icon={Scale} title={t.title} />
      <p className={legalPageBodyTextClass}>{t.intro}</p>
      <p className={legalPageBodyTextClass}>{t.nature}</p>
      <p className={legalPageBodyTextClass}>{t.noGuarantee}</p>
      <p className={legalPageBodyTextClass}>{t.responsibility}</p>
    </div>
  );
}

