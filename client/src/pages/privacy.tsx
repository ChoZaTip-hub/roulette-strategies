import { Shield } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { LegalPageHeader, legalPageBodyTextClass } from "@/components/legal-page-header";

const PRIVACY_TEXT: Record<
  string,
  { title: string; intro: string; data: string; cookies: string; responsibility: string }
> = {
  en: {
    title: "Privacy Policy",
    intro:
      "This page explains how we process and protect personal data when you use the SpinStrategy Premium platform.",
    data:
      "We process only the data required to create and maintain your account, provide access to purchased strategies and secure your sessions (such as email and technical logs). We do not sell or share your personal data with third parties for marketing.",
    cookies:
      "The platform may use technical cookies and similar technologies to keep you signed in, remember language preferences and improve security.",
    responsibility:
      "By using the platform, you agree to the described data processing. You can request deletion of your account and related data by contacting support.",
  },
  ru: {
    title: "Политика конфиденциальности",
    intro:
      "На этой странице описано, как мы обрабатываем и защищаем персональные данные при использовании платформы SpinStrategy Premium.",
    data:
      "Мы обрабатываем только те данные, которые необходимы для создания и сопровождения аккаунта, предоставления доступа к приобретённым стратегиям и обеспечения безопасности сессий (например, e‑mail и технические логи). Мы не продаём и не передаём ваши персональные данные третьим лицам в маркетинговых целях.",
    cookies:
      "Платформа может использовать технические cookie и похожие технологии для поддержания авторизации, запоминания выбранного языка и повышения безопасности.",
    responsibility:
      "Используя платформу, вы соглашаетесь с описанной обработкой данных. Вы можете запросить удаление аккаунта и связанных данных, обратившись в службу поддержки.",
  },
  es: {
    title: "Política de privacidad",
    intro:
      "Esta página explica cómo procesamos y protegemos los datos personales cuando utilizas la plataforma SpinStrategy Premium.",
    data:
      "Solo tratamos los datos necesarios para crear y mantener tu cuenta, proporcionar acceso a las estrategias compradas y asegurar tus sesiones (como correo electrónico y registros técnicos). No vendemos ni compartimos tus datos personales con terceros con fines de marketing.",
    cookies:
      "La plataforma puede utilizar cookies técnicas y tecnologías similares para mantener tu sesión iniciada, recordar el idioma y mejorar la seguridad.",
    responsibility:
      "Al utilizar la plataforma, aceptas el tratamiento de datos descrito. Puedes solicitar la eliminación de tu cuenta y de los datos asociados contactando con soporte.",
  },
  fr: {
    title: "Politique de confidentialité",
    intro:
      "Cette page explique comment nous traitons et protégeons les données personnelles lorsque vous utilisez la plateforme SpinStrategy Premium.",
    data:
      "Nous traitons uniquement les données nécessaires pour créer et maintenir votre compte, fournir l’accès aux stratégies achetées et sécuriser vos sessions (par exemple, e‑mail et journaux techniques). Nous ne vendons ni ne partageons vos données personnelles avec des tiers à des fins marketing.",
    cookies:
      "La plateforme peut utiliser des cookies techniques et des technologies similaires pour maintenir votre session, mémoriser la langue choisie et améliorer la sécurité.",
    responsibility:
      "En utilisant la plateforme, vous acceptez le traitement des données décrit. Vous pouvez demander la suppression de votre compte et des données associées en contactant le support.",
  },
  de: {
    title: "Datenschutzerklärung",
    intro:
      "Auf dieser Seite wird erläutert, wie wir personenbezogene Daten verarbeiten und schützen, wenn Sie die SpinStrategy Premium‑Plattform nutzen.",
    data:
      "Wir verarbeiten nur die Daten, die zur Erstellung und Verwaltung Ihres Kontos, zur Bereitstellung des Zugriffs auf gekaufte Strategien und zur Absicherung Ihrer Sitzungen erforderlich sind (z. B. E‑Mail und technische Protokolle). Wir verkaufen oder teilen Ihre personenbezogenen Daten nicht zu Marketingzwecken mit Dritten.",
    cookies:
      "Die Plattform kann technische Cookies und ähnliche Technologien verwenden, um Sie angemeldet zu halten, die Sprache zu speichern und die Sicherheit zu verbessern.",
    responsibility:
      "Durch die Nutzung der Plattform stimmen Sie der beschriebenen Datenverarbeitung zu. Sie können die Löschung Ihres Kontos und der zugehörigen Daten über den Support anfordern.",
  },
  pt: {
    title: "Política de privacidade",
    intro:
      "Esta página explica como tratamos e protegemos os dados pessoais quando você utiliza a plataforma SpinStrategy Premium.",
    data:
      "Processamos apenas os dados necessários para criar e manter a sua conta, fornecer acesso às estratégias adquiridas e proteger as suas sessões (como e‑mail e registos técnicos). Não vendemos nem partilhamos os seus dados pessoais com terceiros para fins de marketing.",
    cookies:
      "A plataforma pode utilizar cookies técnicos e tecnologias semelhantes para manter a sessão iniciada, lembrar o idioma e melhorar a segurança.",
    responsibility:
      "Ao utilizar a plataforma, você concorda com o tratamento de dados descrito. Pode solicitar a eliminação da sua conta e dos dados associados entrando em contacto com o suporte.",
  },
  zh: {
    title: "隐私政策",
    intro:
      "本页面说明在您使用 SpinStrategy Premium 平台时，我们如何处理和保护个人数据。",
    data:
      "我们仅处理创建和维护账户、提供已购策略访问以及保护会话所必需的数据（例如电子邮箱和技术日志）。我们不会将您的个人数据出售或出于营销目的分享给第三方。",
    cookies:
      "本平台可能使用技术性 Cookie 和类似技术，以保持登录状态、记住语言偏好并提升安全性。",
    responsibility:
      "使用本平台即表示您同意上述数据处理方式。您可以联系支持团队申请删除账户及相关数据。",
  },
  id: {
    title: "Kebijakan privasi",
    intro:
      "Halaman ini menjelaskan bagaimana kami memproses dan melindungi data pribadi saat Anda menggunakan platform SpinStrategy Premium.",
    data:
      "Kami hanya memproses data yang diperlukan untuk membuat dan memelihara akun Anda, memberikan akses ke strategi yang dibeli, dan mengamankan sesi Anda (seperti email dan log teknis). Kami tidak menjual atau membagikan data pribadi Anda kepada pihak ketiga untuk pemasaran.",
    cookies:
      "Platform dapat menggunakan cookie teknis dan teknologi serupa agar Anda tetap masuk, mengingat preferensi bahasa, dan meningkatkan keamanan.",
    responsibility:
      "Dengan menggunakan platform, Anda menyetujui pemrosesan data yang dijelaskan. Anda dapat meminta penghapusan akun dan data terkait dengan menghubungi dukungan.",
  },
  tr: {
    title: "Gizlilik politikası",
    intro:
      "Bu sayfa SpinStrategy Premium platformunu kullanırken kişisel verilerinizi nasıl işlediğimizi ve koruduğumuzu açıklar.",
    data:
      "Yalnızca hesabınızı oluşturmak ve sürdürmek, satın alınan stratejilere erişim sağlamak ve oturumlarınızı güvence altına almak için gerekli verileri işleriz (ör. e-posta ve teknik günlükler). Kişisel verilerinizi pazarlama amacıyla üçüncü taraflara satmayız veya paylaşmayız.",
    cookies:
      "Platform, oturumunuzu açık tutmak, dil tercihinizi hatırlamak ve güvenliği artırmak için teknik çerezler ve benzeri teknolojiler kullanabilir.",
    responsibility:
      "Platformu kullanarak açıklanan veri işlemeyi kabul edersiniz. Hesabınızın ve ilgili verilerin silinmesini destek ekibine başvurarak talep edebilirsiniz.",
  },
  th: {
    title: "นโยบายความเป็นส่วนตัว",
    intro:
      "หน้านี้อธิบายวิธีที่เราประมวลผลและปกป้องข้อมูลส่วนบุคคลเมื่อคุณใช้แพลตฟอร์ม SpinStrategy Premium",
    data:
      "เราประมวลผลเฉพาะข้อมูลที่จำเป็นในการสร้างและดูแลบัญชี ให้การเข้าถึงกลยุทธ์ที่ซื้อ และรักษาความปลอดภัยเซสชัน (เช่น อีเมลและบันทึกทางเทคนิค) เราไม่ขายหรือแชร์ข้อมูลส่วนบุคคลกับบุคคลที่สามเพื่อการตลาด",
    cookies:
      "แพลตฟอร์มอาจใช้คุกกี้ทางเทคนิคและเทคโนโลยีที่คล้ายกันเพื่อให้คุณเข้าสู่ระบบคงอยู่ จำการตั้งค่าภาษา และเพิ่มความปลอดภัย",
    responsibility:
      "การใช้แพลตฟอร์มถือว่าคุณยอมรับการประมวลผลข้อมูลตามที่อธิบาย คุณสามารถขอลบบัญชีและข้อมูลที่เกี่ยวข้องโดยติดต่อฝ่ายสนับสนุน",
  },
  vi: {
    title: "Chính sách bảo mật",
    intro:
      "Trang này mô tả cách chúng tôi xử lý và bảo vệ dữ liệu cá nhân khi bạn sử dụng nền tảng SpinStrategy Premium.",
    data:
      "Chúng tôi chỉ xử lý dữ liệu cần thiết để tạo và duy trì tài khoản, cung cấp quyền truy cập chiến lược đã mua và bảo mật phiên (như email và nhật ký kỹ thuật). Chúng tôi không bán hay chia sẻ dữ liệu cá nhân cho bên thứ ba vì mục đích tiếp thị.",
    cookies:
      "Nền tảng có thể dùng cookie kỹ thuật và công nghệ tương tự để giữ đăng nhập, ghi nhớ ngôn ngữ và tăng cường bảo mật.",
    responsibility:
      "Khi sử dụng nền tảng, bạn đồng ý với việc xử lý dữ liệu như mô tả. Bạn có thể yêu cầu xóa tài khoản và dữ liệu liên quan bằng cách liên hệ hỗ trợ.",
  },
  km: {
    title: "គោលការណ៍ភាពឯកជន",
    intro:
      "ទំព័រនេះពន្យល់ពីរបៀបដែលយើងដំណើរការ និងការពារទិន្នន័យផ្ទាល់ខ្លួន នៅពេលអ្នកប្រើប្រាស់វេទិកា SpinStrategy Premium។",
    data:
      "យើងដំណើរការតែទិន្នន័យចាំបាច់សម្រាប់បង្កើត និងថែរក្សាគណនី ផ្តល់ការចូលប្រើយុទ្ធសាស្ត្រដែលបានទិញ និងធានាសុវត្ថិភាពសម័យ (ដូចជា អ៊ីមែល និងកំណត់ហេតុបច្ចេកទេស)។ យើងមិនលក់ ឬចែករំលែកទិន្នន័យផ្ទាល់ខ្លួនរបស់អ្នកទៅភាគីទីបីសម្រាប់ទីផ្សារទេ។",
    cookies:
      "វេទិកាអាចប្រើ cookies បច្ចេកទេស និងបច្ចេកវិទ្យាស្រដៀងគ្នា ដើម្បីរក្សាការចូល ចងចាំភាសា និងបង្កើនសុវត្ថិភាព។",
    responsibility:
      "ដោយប្រើវេទិកា អ្នកយល់ព្រមចំពោះការដំណើរការទិន្នន័យដូចដែលបានពិពណ៌នា។ អ្នកអាចស្នើលុបគណនី និងទិន្នន័យពាក់ព័ន្ធដោយទាក់ទងជំនួយ។",
  },
  ms: {
    title: "Dasar Privasi",
    intro:
      "Halaman ini menerangkan cara kami memproses dan melindungi data peribadi apabila anda menggunakan platform SpinStrategy Premium.",
    data:
      "Kami hanya memproses data yang diperlukan untuk mencipta dan mengekalkan akaun, memberikan akses kepada strategi yang dibeli, dan melindungi sesi anda (seperti e-mel dan log teknikal). Kami tidak menjual atau berkongsi data peribadi anda dengan pihak ketiga untuk pemasaran.",
    cookies:
      "Platform mungkin menggunakan kuki teknikal dan teknologi serupa untuk mengekalkan log masuk, mengingati bahasa, dan meningkatkan keselamatan.",
    responsibility:
      "Dengan menggunakan platform, anda bersetuju dengan pemprosesan data yang diterangkan. Anda boleh meminta pemadaman akaun dan data berkaitan dengan menghubungi sokongan.",
  },
  tl: {
    title: "Patakaran sa Privacy",
    intro:
      "Ipinapaliwanag ng pahinang ito kung paano namin pinoproseso at pinoprotektahan ang personal na data kapag ginagamit mo ang platform na SpinStrategy Premium.",
    data:
      "Pinoproseso lamang namin ang data na kinakailangan upang lumikha at mapanatili ang account, magbigay ng access sa biniling estratehiya, at protektahan ang iyong mga session (tulad ng email at teknikal na log). Hindi namin ibinebenta o ibinabahagi ang iyong personal na data sa third party para sa marketing.",
    cookies:
      "Maaaring gumamit ang platform ng teknikal na cookies at katulad na teknolohiya upang panatilihin ang pag-sign in, tandaan ang wika, at pagbutihin ang seguridad.",
    responsibility:
      "Sa paggamit ng platform, sumasang-ayon ka sa pagproseso ng data na inilarawan. Maaari kang humiling ng pagbura ng account at kaugnay na data sa pamamagitan ng pakikipag-ugnayan sa support.",
  },
  ar: {
    title: "سياسة الخصوصية",
    intro:
      "تشرح هذه الصفحة كيف نعالج ونحمي البيانات الشخصية عند استخدامك منصة SpinStrategy Premium.",
    data:
      "نعالج فقط البيانات اللازمة لإنشاء حسابك وصيانته، وتوفير الوصول إلى الاستراتيجيات المشتراة، وتأمين جلساتك (مثل البريد الإلكتروني والسجلات التقنية). لا نبيع أو نشارك بياناتك الشخصية مع أطراف ثالثة لأغراض تسويقية.",
    cookies:
      "قد تستخدم المنصة ملفات تعريف ارتباط تقنية وتقنيات مشابهة للحفاظ على تسجيل الدخول، وتذكر اللغة، وتعزيز الأمان.",
    responsibility:
      "باستخدام المنصة، توافق على معالجة البيانات الموضحة. يمكنك طلب حذف حسابك والبيانات المرتبطة بالتواصل مع الدعم.",
  },
};

export default function PrivacyPage() {
  const { language } = useI18n();
  const t = PRIVACY_TEXT[language] ?? PRIVACY_TEXT.en;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      <LegalPageHeader icon={Shield} title={t.title} />
      <p className={legalPageBodyTextClass}>{t.intro}</p>
      <p className={legalPageBodyTextClass}>{t.data}</p>
      <p className={legalPageBodyTextClass}>{t.cookies}</p>
      <p className={legalPageBodyTextClass}>{t.responsibility}</p>
    </div>
  );
}

