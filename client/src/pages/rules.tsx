import { useI18n } from "@/lib/i18n";
import { ScrollText } from "lucide-react";

const RULES_I18N: Record<
  string,
  {
    title: string;
    intro: string;
    strategiesTitle: string;
    strategies: string;
    unitsTitle: string;
    units: string;
    sessionsTitle: string;
    sessions: string;
    misconductTitle: string;
    misconduct: string;
    reregisterTech: string;
    age: string;
  }
> = {
  en: {
    title: "Rules",
    intro: "Brief rules and principles of the SpinStrategy Premium platform.",
    strategiesTitle: "Strategies",
    strategies: "Strategies are analytical systems that suggest numbers to consider based on the last roulette result. You purchase access to a strategy with internal units; each strategy has a fixed price in units.",
    unitsTitle: "Units",
    units: "Units are the platform's internal currency. You top up your wallet with units and spend them to unlock strategies. Units are not real money and cannot be withdrawn.",
    sessionsTitle: "Sessions",
    sessions: "When you play, you start a session for one purchased strategy. You enter the last winning number from the table and receive recommended numbers. The session has win and stop limits; a 24-hour cooldown applies after each session.",
    misconductTitle: "Warning — fraud and abuse",
    misconduct:
      "For fraud, abuse, attempts to circumvent the rules, or other bad-faith behaviour, we may block and permanently delete your profile without refund of money paid and without compensation for internal balance or purchased access.",
    reregisterTech:
      "After an account is removed for such reasons (or deleted in accordance with our policies), the same email address or phone number cannot be used to register again — the platform enforces this in the registration system.",
    age: "The platform is for adults only (18+). Use recommendations responsibly. This is not gambling advice or a call to play; it is for informational and educational purposes only.",
  },
  ru: {
    title: "Правила",
    intro: "Краткие правила и принципы работы платформы SpinStrategy Premium.",
    strategiesTitle: "Стратегии",
    strategies: "Стратегии — это аналитические системы, которые рекомендуют номера для учёта на основе последнего результата рулетки. Доступ к стратегии покупается за внутренние единицы; у каждой стратегии фиксированная цена в единицах.",
    unitsTitle: "Единицы",
    units: "Единицы — внутренняя валюта платформы. Вы пополняете кошелёк единицами и тратите их на покупку стратегий. Единицы не являются деньгами и не выводятся.",
    sessionsTitle: "Сессии",
    sessions: "При игре вы запускаете сессию по одной купленной стратегии. Вводите последнее выпавшее число со стола и получаете рекомендуемые номера. У сессии есть лимиты по выигрышу и остановке; после каждой сессии действует 24-часовой перерыв.",
    misconductTitle: "Предупреждение — мошенничество и злоупотребления",
    misconduct:
      "За мошенничество, злоупотребления, попытки обойти правила или иную недобросовестную активность мы вправе заблокировать и безвозвратно удалить профиль без возврата уплаченных денежных средств и без компенсации по внутреннему балансу или купленному доступу.",
    reregisterTech:
      "После удаления аккаунта по таким основаниям (или в соответствии с нашими правилами) повторная регистрация с тем же адресом электронной почты или номером телефона невозможна.",
    age: "Платформа только для взрослых (18+). Используйте рекомендации ответственно. Это не призыв к игре и не игровой совет, только в информационных и образовательных целях.",
  },
  es: {
    title: "Reglas",
    intro: "Reglas y principios breves de la plataforma SpinStrategy Premium.",
    strategiesTitle: "Estrategias",
    strategies: "Las estrategias son sistemas analíticos que sugieren números a tener en cuenta según el último resultado de la ruleta. Compras acceso a una estrategia con unidades internas; cada estrategia tiene un precio fijo en unidades.",
    unitsTitle: "Unidades",
    units: "Las unidades son la moneda interna de la plataforma. Recargas tu wallet con unidades y las gastas para desbloquear estrategias. Las unidades no son dinero real ni pueden retirarse.",
    sessionsTitle: "Sesiones",
    sessions: "Al jugar, inicias una sesión para una estrategia comprada. Introduces el último número ganador de la mesa y recibes los números recomendados. La sesión tiene límites de ganancia y de parada; hay un enfriamiento de 24 horas tras cada sesión.",
    misconductTitle: "Advertencia — fraude y abuso",
    misconduct:
      "Por fraude, abuso, intentos de eludir las reglas u otro comportamiento de mala fe, podemos bloquear y eliminar permanentemente tu perfil sin reembolso del dinero pagado ni compensación por saldo interno o acceso comprado.",
    reregisterTech:
      "Tras eliminar una cuenta por esos motivos (o según nuestras políticas), no se puede volver a registrar el mismo correo o teléfono: la plataforma lo impide técnicamente en el registro.",
    age: "La plataforma es solo para mayores de 18 años. Usa las recomendaciones con responsabilidad. No es asesoramiento de juego ni invitación a jugar; solo con fines informativos y educativos.",
  },
  fr: {
    title: "Règles",
    intro: "Règles et principes succincts de la plateforme SpinStrategy Premium.",
    strategiesTitle: "Stratégies",
    strategies: "Les stratégies sont des systèmes analytiques qui suggèrent des numéros à considérer selon le dernier résultat de la roulette. Vous achetez l'accès à une stratégie avec des unités internes ; chaque stratégie a un prix fixe en unités.",
    unitsTitle: "Unités",
    units: "Les unités sont la monnaie interne de la plateforme. Vous rechargez votre portefeuille en unités et les dépensez pour débloquer des stratégies. Les unités ne sont pas de l'argent réel et ne peuvent pas être retirées.",
    sessionsTitle: "Sessions",
    sessions: "Quand vous jouez, vous démarrez une session pour une stratégie achetée. Vous entrez le dernier numéro gagnant du tableau et recevez les numéros recommandés. La session a des limites de gain et d'arrêt ; un délai de 24 heures s'applique après chaque session.",
    misconductTitle: "Avertissement — fraude et abus",
    misconduct:
      "En cas de fraude, d’abus, de tentative de contourner les règles ou d’autres comportements de mauvaise foi, nous pouvons bloquer et supprimer définitivement votre profil sans remboursement des sommes payées ni compensation pour le solde interne ou l’accès acheté.",
    reregisterTech:
      "Après suppression du compte pour ces motifs (ou conformément à nos règles), la même adresse e-mail ou le même numéro de téléphone ne peut plus servir à une nouvelle inscription — cela est appliqué techniquement côté serveur.",
    age: "La plateforme est réservée aux adultes (18+). Utilisez les recommandations de manière responsable. Ce n'est pas un conseil de jeu ni un appel à jouer ; à titre informatif et éducatif uniquement.",
  },
  de: {
    title: "Regeln",
    intro: "Kurze Regeln und Grundsätze der SpinStrategy Premium Plattform.",
    strategiesTitle: "Strategien",
    strategies: "Strategien sind analytische Systeme, die auf Basis des letzten Roulette-Ergebnisses Nummern zur Berücksichtigung vorschlagen. Sie kaufen den Zugang zu einer Strategie mit internen Einheiten; jede Strategie hat einen festen Preis in Einheiten.",
    unitsTitle: "Einheiten",
    units: "Einheiten sind die interne Währung der Plattform. Sie laden Ihre Wallet mit Einheiten auf und geben sie aus, um Strategien freizuschalten. Einheiten sind kein echtes Geld und können nicht ausgezahlt werden.",
    sessionsTitle: "Sitzungen",
    sessions: "Beim Spielen starten Sie eine Sitzung für eine gekaufte Strategie. Sie geben die letzte Gewinnzahl vom Tisch ein und erhalten empfohlene Nummern. Die Sitzung hat Gewinn- und Stopp-Limits; nach jeder Sitzung gilt eine 24-Stunden-Pause.",
    misconductTitle: "Hinweis — Betrug und Missbrauch",
    misconduct:
      "Bei Betrug, Missbrauch, Regelumgehung oder anderem bösgläubigem Verhalten können wir Ihr Profil sperren und dauerhaft löschen ohne Rückerstattung gezahlter Beträge und ohne Ausgleich für internes Guthaben oder gekauften Zugang.",
    reregisterTech:
      "Nach Löschung des Kontos aus solchen Gründen (oder gemäß unseren Richtlinien) ist eine erneute Registrierung mit derselben E-Mail oder Telefonnummer nicht möglich — die Plattform setzt dies technisch bei der Registrierung durch.",
    age: "Die Plattform ist nur für Erwachsene (18+). Nutzen Sie die Empfehlungen verantwortungsvoll. Dies ist keine Spielberatung oder Aufforderung zum Spielen; nur zu Informations- und Bildungszwecken.",
  },
  pt: {
    title: "Regras",
    intro: "Regras e princípios breves da plataforma SpinStrategy Premium.",
    strategiesTitle: "Estratégias",
    strategies: "As estratégias são sistemas analíticos que sugerem números a considerar com base no último resultado da roleta. Você compra acesso a uma estratégia com unidades internas; cada estratégia tem um preço fixo em unidades.",
    unitsTitle: "Unidades",
    units: "As unidades são a moeda interna da plataforma. Você recarrega a sua carteira com unidades e gasta-as para desbloquear estratégias. As unidades não são dinheiro real e não podem ser levantadas.",
    sessionsTitle: "Sessões",
    sessions: "Ao jogar, inicia uma sessão para uma estratégia comprada. Introduz o último número vencedor da mesa e recebe os números recomendados. A sessão tem limites de ganho e de parada; há um arrefecimento de 24 horas após cada sessão.",
    misconductTitle: "Aviso — fraude e abuso",
    misconduct:
      "Por fraude, abuso, tentativas de contornar as regras ou outro comportamento de má fé, podemos bloquear e eliminar permanentemente o seu perfil sem reembolso do dinheiro pago e sem compensação de saldo interno ou acesso adquirido.",
    reregisterTech:
      "Após a eliminação da conta por esses motivos (ou conforme as nossas políticas), o mesmo e-mail ou número de telefone não pode ser usado para novo registo — a plataforma aplica esta restrição tecnicamente no registo.",
    age: "A plataforma é apenas para maiores de 18 anos. Use as recomendações com responsabilidade. Não é aconselhamento de jogo nem convite a jogar; apenas para fins informativos e educativos.",
  },
  zh: {
    title: "规则",
    intro: "SpinStrategy Premium 平台简要规则与原则。",
    strategiesTitle: "策略",
    strategies: "策略为分析系统，根据最近一轮轮盘结果建议可考虑的号码。您使用内部单位购买策略访问权限；每种策略均有固定的单位价格。",
    unitsTitle: "单位",
    units: "单位是平台内部货币。您用单位充值钱包并消耗单位以解锁策略。单位并非真实货币，不可提现。",
    sessionsTitle: "会话",
    sessions: "游戏时，您为已购策略开启一场会话。输入桌上最近的开奖号码即可获得推荐号码。会话设有盈利与其他上限；每场会话结束后有 24 小时冷却期。",
    misconductTitle: "警示 — 欺诈与滥用",
    misconduct:
      "若存在欺诈、滥用、规避规则或其他恶意行为，我们可封禁并永久删除您的账户，且不退还已支付款项，也不补偿内部余额或已购访问权限。",
    reregisterTech:
      "因上述原因或依政策删除账户后，无法使用同一电子邮箱或手机号再次注册；该限制已在服务端注册流程中强制执行。",
    age: "本平台仅面向成年人（18+）。请理性使用推荐内容。此处不提供赌博建议或鼓励赌博，仅供信息与教育用途。",
  },
  id: {
    title: "Aturan",
    intro: "Aturan dan prinsip singkat platform SpinStrategy Premium.",
    strategiesTitle: "Strategi",
    strategies:
      "Strategi adalah sistem analitik yang menyarankan nomor berdasarkan hasil roulette terakhir. Anda membeli akses dengan unit internal; setiap strategi memiliki harga tetap dalam unit.",
    unitsTitle: "Unit",
    units:
      "Unit adalah mata uang internal platform. Anda mengisi dompet dengan unit dan membelanjakannya untuk membuka strategi. Unit bukan uang sungguhan dan tidak dapat ditarik.",
    sessionsTitle: "Sesi",
    sessions:
      "Saat bermain, Anda memulai sesi untuk satu strategi yang dibeli. Masukkan nomor pemenang terakhir dari meja dan terima nomor yang direkomendasikan. Sesi memiliki batas menang dan berhenti; jeda 24 jam berlaku setelah setiap sesi.",
    misconductTitle: "Peringatan — penipuan dan penyalahgunaan",
    misconduct:
      "Untuk penipuan, penyalahgunaan, upaya mengelak aturan, atau perilaku tidak jujur lainnya, kami dapat memblokir dan menghapus profil Anda secara permanen tanpa pengembalian dana yang dibayar dan tanpa kompensasi saldo internal atau akses yang dibeli.",
    reregisterTech:
      "Setelah akun dihapus karena alasan tersebut (atau sesuai kebijakan kami), email atau nomor telepon yang sama tidak dapat digunakan untuk mendaftar lagi — platform menerapkan pembatasan ini secara teknis pada sistem registrasi.",
    age: "Platform ini hanya untuk dewasa (18+). Gunakan rekomendasi secara bertanggung jawab. Ini bukan nasihat perjudian atau ajakan bermain; hanya untuk informasi dan edukasi.",
  },
  tr: {
    title: "Kurallar",
    intro: "SpinStrategy Premium platformunun özet kuralları ve ilkeleri.",
    strategiesTitle: "Stratejiler",
    strategies:
      "Stratejiler, son rulet sonucuna göre dikkate alınacak numaraları öneren analitik sistemlerdir. Dahili birimlerle stratejiye erişim satın alırsınız; her stratejinin birim cinsinden sabit bir fiyatı vardır.",
    unitsTitle: "Birimler",
    units:
      "Birimler platformun dahili para birimidir. Cüzdanınızı birimle yükler ve stratejilerin kilidini açmak için harcarsınız. Birimler gerçek para değildir ve çekilemez.",
    sessionsTitle: "Oturumlar",
    sessions:
      "Oynarken satın aldığınız bir strateji için bir oturum başlatırsınız. Masadaki son kazanan numarayı girer ve önerilen numaraları alırsınız. Oturumun kazanç ve durma limitleri vardır; her oturumdan sonra 24 saat bekleme uygulanır.",
    misconductTitle: "Uyarı — dolandırıcılık ve kötüye kullanım",
    misconduct:
      "Dolandırıcılık, kötüye kullanım, kuralları aşmaya çalışma veya diğer kötü niyetli davranışlar için ödenen paranın iadesi veya dahili bakiye veya satın alınan erişim için tazminat olmaksızın profilinizi kalıcı olarak engelleyip silebiliriz.",
    reregisterTech:
      "Hesap bu nedenlerle (veya politikalarımıza uygun olarak) silindikten sonra aynı e-posta veya telefon numarasıyla yeniden kayıt mümkün değildir — platform bunu kayıt sisteminde teknik olarak uygular.",
    age: "Platform yalnızca yetişkinler içindir (18+). Önerileri sorumlu kullanın. Bu kumar tavsiyesi veya oynamaya çağrı değildir; yalnızca bilgilendirme ve eğitim amaçlıdır.",
  },
  th: {
    title: "กฎ",
    intro: "กฎและหลักการสรุปของแพลตฟอร์ม SpinStrategy Premium",
    strategiesTitle: "กลยุทธ์",
    strategies:
      "กลยุทธ์คือระบบวิเคราะห์ที่แนะนำหมายเลขตามผลรูเล็ตล่าสุด คุณซื้อการเข้าถึงด้วยหน่วยภายใน แต่ละกลยุทธ์มีราคาคงที่เป็นหน่วย",
    unitsTitle: "หน่วย",
    units:
      "หน่วยคือสกุลเงินภายในของแพลตฟอร์ม คุณเติมกระเป๋าเงินด้วยหน่วยและใช้ปลดล็อกกลยุทธ์ หน่วยไม่ใช่เงินจริงและถอนไม่ได้",
    sessionsTitle: "เซสชัน",
    sessions:
      "เมื่อเล่น คุณเริ่มเซสชันสำหรับกลยุทธ์ที่ซื้อ ใส่หมายเลขที่ชนะล่าสุดจากโต๊ะและรับหมายเลขที่แนะนำ เซสชันมีขีดจำกัดการชนะและการหยุด มีการพัก 24 ชม. หลังแต่ละเซสชัน",
    misconductTitle: "คำเตือน — การฉ้อโกงและการละเมิด",
    misconduct:
      "ในกรณีฉ้อโกง การละเมิด การหลีกเลี่ยงกฎ หรือพฤติกรรมไม่สุจริตอื่น เราอาจบล็อกและลบโปรไฟล์ถาวรโดยไม่คืนเงินที่จ่ายและไม่ชดเชยยอดภายในหรือการเข้าถึงที่ซื้อ",
    reregisterTech:
      "หลังลบบัญชีด้วยเหตุผลดังกล่าว (หรือตามนโยบายของเรา) ไม่สามารถลงทะเบียนซ้ำด้วยอีเมลหรือเบอร์โทรเดิม — แพลตฟอร์มจำกัดทางเทคนิคในระบบลงทะเบียน",
    age: "แพลตฟอร์มสำหรับผู้ใหญ่เท่านั้น (18+) ใช้คำแนะนำอย่างมีความรับผิดชอบ นี่ไม่ใช่คำแนะนำการพนันหรือการชวนเล่น มีไว้เพื่อข้อมูลและการศึกษาเท่านั้น",
  },
  vi: {
    title: "Quy tắc",
    intro: "Quy tắc và nguyên tắc tóm tắt của nền tảng SpinStrategy Premium.",
    strategiesTitle: "Chiến lược",
    strategies:
      "Chiến lược là hệ thống phân tích gợi ý số dựa trên kết quả roulette gần nhất. Bạn mua quyền truy cập bằng đơn vị nội bộ; mỗi chiến lược có giá cố định tính bằng đơn vị.",
    unitsTitle: "Đơn vị",
    units:
      "Đơn vị là tiền tệ nội bộ của nền tảng. Bạn nạp ví bằng đơn vị và dùng để mở khóa chiến lược. Đơn vị không phải tiền thật và không rút được.",
    sessionsTitle: "Phiên",
    sessions:
      "Khi chơi, bạn bắt đầu phiên cho một chiến lược đã mua. Nhập số trúng cuối cùng trên bàn và nhận số được gợi ý. Phiên có giới hạn thắng và dừng; nghỉ 24 giờ sau mỗi phiên.",
    misconductTitle: "Cảnh báo — gian lận và lạm dụng",
    misconduct:
      "Với gian lận, lạm dụng, cố trốn quy tắc hoặc hành vi không trung thực khác, chúng tôi có thể chặn và xóa hồ sơ vĩnh viễn mà không hoàn tiền đã trả và không bồi thường số dư nội bộ hay quyền truy cập đã mua.",
    reregisterTech:
      "Sau khi tài khoản bị xóa vì các lý do đó (hoặc theo chính sách), không thể đăng ký lại bằng cùng email hoặc số điện thoại — nền tảng áp dụng hạn chế kỹ thuật trên hệ thống đăng ký.",
    age: "Nền tảng chỉ dành cho người lớn (18+). Dùng gợi ý có trách nhiệm. Đây không phải lời khuyên cờ bạc hay lời kêu gọi chơi; chỉ nhằm thông tin và giáo dục.",
  },
  km: {
    title: "ច្បាប់",
    intro: "ច្បាប់ និងគោលការណ៍សង្ខេបរបស់វេទិកា SpinStrategy Premium។",
    strategiesTitle: "យុទ្ធសាស្ត្រ",
    strategies:
      "យុទ្ធសាស្ត្រគឺជាប្រព័ន្ធវិភាគដែលណែនាំលេខផ្អែកលើលទ្ធផល roulette ចុងក្រោយ។ អ្នកទិញការចូលប្រើដោយឯកតា និងយុទ្ធសាស្ត្រនីមួយៗមានតម្លៃថេរជាឯកតា។",
    unitsTitle: "ឯកតា",
    units:
      "ឯកតាគឺជារូបិយប័ណ្ណផ្ទៃក្នុងរបស់វេទិកា។ អ្នកបញ្ចូលកាបូបដោយឯកតា និងប្រើដើម្បីបើកយុទ្ធសាស្ត្រ។ ឯកតាមិនមែនជាប្រាក់ពិត និងមិនអាចដកបានទេ។",
    sessionsTitle: "សម័យ",
    sessions:
      "នៅពេលលេង អ្នកចាប់ផ្តើមសម័យសម្រាប់យុទ្ធសាស្ត្រដែលបានទិញមួយ។ បញ្ចូលលេខឈ្នះចុងក្រោយ និងទទួលលេខណែនាំ។ សម័យមានដែនកំណត់ឈ្នះ និងឈប់; សម្រាក 24 ម៉ោងបន្ទាប់ពីសម័យ។",
    misconductTitle: "ការព្រមាន — ការបោកបញ្ឆោត និងការរំលោភ",
    misconduct:
      "សម្រាប់ការបោកបញ្ឆោត ការរំលោភ ការព្យាយបំផ្លាញច្បាប់ ឬឥរិយាបថមិនស្មោះត្រង់ផ្សេងទៀត យើងអាចបិទ និងលុបគណនីជាអចិរម្តីដោយគ្មានសងប្រាក់ និងគ្មានសំណងសមតុល្យ ឬការចូលប្រើដែលបានទិញ។",
    reregisterTech:
      "បន្ទាប់ពីលុបគណនីដោយសיבាប់ទាំងនេះ (ឬតាមគោលការណ៍) មិនអាចចុះឈ្មោះឡើងវិញដោយអ៊ីមែល ឬលេខទូរស័ព្ទដូចគ្នា — វេទិកាអនុវត្តការកំណត់នេះបច្ចេកទេស។",
    age: "វេទិកាសម្រាប់មនុស្សពេញវయះ (18+) តែប៉ុណ្ណោះ។ ប្រើការណែនាំដោយមានទំហឹង។ នេះមិនមែនជាការណែនាំលេងភ្នាល់ ឬការអំពាវនាវលេង; សម្រាប់ព័ត៌មាន និងការអប់រំប៉ុណ្ណោះ។",
  },
  ms: {
    title: "Peraturan",
    intro: "Peraturan dan prinsip ringkas platform SpinStrategy Premium.",
    strategiesTitle: "Strategi",
    strategies:
      "Strategi ialah sistem analitik yang mencadangkan nombor berdasarkan keputusan roulette terakhir. Anda membeli akses dengan unit dalaman; setiap strategi mempunyai harga tetap dalam unit.",
    unitsTitle: "Unit",
    units:
      "Unit ialah mata wang dalaman platform. Anda tambah dompet dengan unit dan gunakannya untuk membuka strategi. Unit bukan wang sebenar dan tidak boleh dikeluarkan.",
    sessionsTitle: "Sesi",
    sessions:
      "Semasa bermain, anda memulakan sesi untuk satu strategi yang dibeli. Masukkan nombor menang terakhir dan terima nombor yang dicadangkan. Sesi mempunyai had menang dan berhenti; rehat 24 jam selepas setiap sesi.",
    misconductTitle: "Amaran — penipuan dan penyalahgunaan",
    misconduct:
      "Untuk penipuan, penyalahgunaan, cubaan mengelak peraturan, atau tingkah laku tidak jujur lain, kami boleh sekatan dan padam profil secara kekal tanpa bayaran balik wang yang dibayar dan tanpa pampasan baki dalaman atau akses yang dibeli.",
    reregisterTech:
      "Selepas akaun dipadam atas sebab tersebut (atau mengikut dasar), e-mel atau nombor telefon yang sama tidak boleh digunakan untuk daftar semula — platform menegakkannya secara teknikal.",
    age: "Platform hanya untuk dewasa (18+). Gunakan cadangan secara bertanggungjawab. Ini bukan nasihat perjudian atau seruan bermain; untuk maklumat dan pendidikan sahaja.",
  },
  tl: {
    title: "Mga Panuntunan",
    intro: "Maikling panuntunan at prinsipyo ng platform na SpinStrategy Premium.",
    strategiesTitle: "Mga Estratehiya",
    strategies:
      "Ang mga estratehiya ay mga analytical system na nagmumungkahi ng numero batay sa huling resulta ng roulette. Binibili mo ang access gamit ang internal na unit; bawat estratehiya ay may fixed na presyo sa unit.",
    unitsTitle: "Mga Unit",
    units:
      "Ang mga unit ay internal na pera ng platform. Nag-top up ka sa wallet gamit ang unit at ginagamit ang mga ito para i-unlock ang estratehiya. Hindi totoong pera ang unit at hindi maaaring i-withdraw.",
    sessionsTitle: "Mga Session",
    sessions:
      "Kapag naglalaro, magsisimula ka ng session para sa isang biniling estratehiya. Ilagay ang huling panalong numero at tumanggap ng mga inirerekomendang numero. May win at stop limit ang session; 24-oras na cooldown pagkatapos ng bawat session.",
    misconductTitle: "Babala — panloloko at pang-aabuso",
    misconduct:
      "Para sa panloloko, pang-aabuso, pagtatangkang iwasan ang mga panuntunan, o iba pang hindi tapat na pag-uugali, maaari naming i-block at permanenteng burahin ang profile nang walang refund ng binayad at walang kompensasyon sa internal balance o biniling access.",
    reregisterTech:
      "Pagkatapos burahin ang account dahil sa mga dahilang iyon (o ayon sa patakaran), hindi na maaaring gamitin ang parehong email o numero ng telepono para mag-register muli — ipinapatupad ito ng platform sa sistema ng pagpaparehistro.",
    age: "Ang platform ay para sa mga nasa hustong gulang lamang (18+). Gamitin ang mga rekomendasyon nang responsable. Hindi ito payo sa pagsusugal o panawagang maglaro; para sa impormasyon at edukasyon lamang.",
  },
  ar: {
    title: "القواعد",
    intro: "قواعد ومبادئ موجزة لمنصة SpinStrategy Premium.",
    strategiesTitle: "الاستراتيجيات",
    strategies:
      "الاستراتيجيات أنظمة تحليلية تقترح أرقامًا بناءً على آخر نتيجة للروليت. تشتري الوصول باستخدام وحدات داخلية؛ لكل استراتيجية سعر ثابت بالوحدات.",
    unitsTitle: "الوحدات",
    units:
      "الوحدات هي العملة الداخلية للمنصة. تشحن محفظتك بالوحدات وتستخدمها لفتح الاستراتيجيات. الوحدات ليست نقودًا حقيقية ولا يمكن سحبها.",
    sessionsTitle: "الجلسات",
    sessions:
      "عند اللعب، تبدأ جلسة لاستراتيجية واحدة مشتراة. تُدخل آخر رقم فائز وتتلقى الأرقام الموصى بها. للجلسة حدود ربح وإيقاف؛ فترة تهدئة 24 ساعة بعد كل جلسة.",
    misconductTitle: "تحذير — الاحتيال وإساءة الاستخدام",
    misconduct:
      "في حالات الاحتيال أو إساءة الاستخدام أو محاولة التحايل على القواعد أو سلوك غير حسن النية، قد نحظر ونحذف الملف نهائيًا دون استرداد المبالغ المدفوعة أو تعويض الرصيد الداخلي أو الوصول المشترى.",
    reregisterTech:
      "بعد حذف الحساب لهذه الأسباب (أو وفق سياساتنا)، لا يمكن استخدام نفس البريد الإلكتروني أو رقم الهاتف للتسجيل مجددًا — تطبق المنصة هذا تقنيًا في نظام التسجيل.",
    age: "المنصة للبالغين فقط (18+). استخدم التوصيات بمسؤولية. هذا ليس نصيحة قمار أو دعوة للعب؛ لأغراض إعلامية وتعليمية فقط.",
  },
};

export default function RulesPage() {
  const { language } = useI18n();
  const t = RULES_I18N[language] ?? RULES_I18N.en;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-md bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
          <ScrollText className="h-5 w-5 text-amber-500" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight">
          {t.title}
        </h1>
      </div>
      <p className="font-description text-base text-muted-foreground leading-relaxed">
        {t.intro}
      </p>
      <section>
        <h2 className="font-display text-base font-semibold text-amber-500/90 uppercase tracking-wider mb-2">
          {t.strategiesTitle}
        </h2>
        <p className="font-description text-base text-muted-foreground leading-relaxed">
          {t.strategies}
        </p>
      </section>
      <section>
        <h2 className="font-display text-base font-semibold text-amber-500/90 uppercase tracking-wider mb-2">
          {t.unitsTitle}
        </h2>
        <p className="font-description text-base text-muted-foreground leading-relaxed">
          {t.units}
        </p>
      </section>
      <section>
        <h2 className="font-display text-base font-semibold text-amber-500/90 uppercase tracking-wider mb-2">
          {t.sessionsTitle}
        </h2>
        <p className="font-description text-base text-muted-foreground leading-relaxed">
          {t.sessions}
        </p>
      </section>
      <section className="rounded-lg border border-destructive/25 bg-destructive/5 px-4 py-4 space-y-3">
        <h2 className="font-display text-base font-semibold text-destructive/90 uppercase tracking-wider">
          {t.misconductTitle}
        </h2>
        <p className="font-description text-base text-muted-foreground leading-relaxed">{t.misconduct}</p>
        <p className="font-description text-sm text-muted-foreground leading-relaxed border-t border-border/40 pt-3">
          {t.reregisterTech}
        </p>
      </section>
      <section>
        <h2 className="font-display text-base font-semibold text-amber-500/90 uppercase tracking-wider mb-2">
          18+
        </h2>
        <p className="font-description text-base text-muted-foreground leading-relaxed">
          {t.age}
        </p>
      </section>
    </div>
  );
}
