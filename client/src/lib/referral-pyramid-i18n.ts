/** Visual “pyramid” copy for Account → Referrals (kept separate from i18n.tsx size). */

export type ReferralPyramidStrings = {
  title: string;
  subtitle: string;
  levelDirectTitle: string;
  levelDirectLadder: string;
  levelDirectDesc: string;
  levelDirectAdmin: string;
  level2Title: string;
  level2Percent: string;
  level2Desc: string;
  level3Title: string;
  level3Percent: string;
  level3Desc: string;
  level4Title: string;
  level4Percent: string;
  level4Desc: string;
  footer: string;
};

const EN: ReferralPyramidStrings = {
  title: "How referral rewards work",
  subtitle: "Rewards are calculated from an invitee’s first confirmed unit top-up.",
  levelDirectTitle: "Direct referrals (your link)",
  levelDirectLadder: "2% → 3% → 5% → 10%",
  levelDirectDesc:
    "Tier depends on how many of your invitees already had a rewarded first top-up: 1–9 → 2%, from the 10th → 3%, from the 25th → 5%, from the 50th → 10%.",
  levelDirectAdmin:
    "The team may add a promotion on top (± percentage points). Your total rate is capped between 0% and 100%.",
  level2Title: "Network — level 2",
  level2Percent: "0.75%",
  level2Desc:
    "When someone you invited brings a new user, you can earn a share from that new user’s first top-up.",
  level3Title: "Level 3",
  level3Percent: "0.4%",
  level3Desc: "The next step up the invite chain.",
  level4Title: "Level 4",
  level4Percent: "0.2%",
  level4Desc: "The highest upline step we pay on first top-ups.",
  footer: "Multi-level rewards apply up to four steps above the direct referrer.",
};

const RU: ReferralPyramidStrings = {
  title: "Как начисляются реферальные вознаграждения",
  subtitle: "Расчёт ведётся от первого подтверждённого пополнения юнитами приглашённого пользователя.",
  levelDirectTitle: "Прямая линия (ваша ссылка)",
  levelDirectLadder: "2% → 3% → 5% → 10%",
  levelDirectDesc:
    "Шкала зависит от того, сколько ваших приглашённых уже дали начисление за первое пополнение: 1–9 → 2%, с 10-го → 3%, с 25-го → 5%, с 50-го → 10%.",
  levelDirectAdmin:
    "К проценту может добавляться акция администрации (± процентные пункты). Итог ограничен диапазоном 0–100%.",
  level2Title: "Сеть — уровень 2",
  level2Percent: "0,75%",
  level2Desc:
    "Если ваш реферал приводит нового пользователя — возможна доля с первого пополнения этого пользователя.",
  level3Title: "Уровень 3",
  level3Percent: "0,4%",
  level3Desc: "Следующий шаг вверх по цепочке приглашений.",
  level4Title: "Уровень 4",
  level4Percent: "0,2%",
  level4Desc: "Верхний из оплачиваемых на первом пополнении шагов.",
  footer: "Многоуровневая часть действует до четырёх шагов выше прямого реферера.",
};

const ES: ReferralPyramidStrings = {
  title: "Cómo funcionan las recompensas por referidos",
  subtitle: "Se calculan a partir de la primera recarga de unidades confirmada del invitado.",
  levelDirectTitle: "Referidos directos (tu enlace)",
  levelDirectLadder: "2% → 3% → 5% → 10%",
  levelDirectDesc:
    "El tramo depende de cuántos invitados ya tuvieron una primera recarga bonificada: 1–9 → 2%, desde el 10.º → 3%, desde el 25.º → 5%, desde el 50.º → 10%.",
  levelDirectAdmin:
    "El equipo puede añadir una promoción (± puntos porcentuales). El total queda entre 0% y 100%.",
  level2Title: "Red — nivel 2",
  level2Percent: "0,75%",
  level2Desc:
    "Si tu referido trae a un usuario nuevo, puedes recibir una parte de la primera recarga de esa persona.",
  level3Title: "Nivel 3",
  level3Percent: "0,4%",
  level3Desc: "Un paso más arriba en la cadena de invitaciones.",
  level4Title: "Nivel 4",
  level4Percent: "0,2%",
  level4Desc: "El paso más alto que bonificamos en la primera recarga.",
  footer: "Las recompensas multinivel llegan hasta cuatro pasos por encima del referidor directo.",
};

const FR: ReferralPyramidStrings = {
  title: "Fonctionnement des récompenses de parrainage",
  subtitle: "Calculées à partir du premier rechargement confirmé en unités du filleul.",
  levelDirectTitle: "Filleuls directs (votre lien)",
  levelDirectLadder: "2 % → 3 % → 5 % → 10 %",
  levelDirectDesc:
    "Le palier dépend du nombre de filleuls ayant déjà un premier rechargement récompensé : 1–9 → 2 %, à partir du 10e → 3 %, du 25e → 5 %, du 50e → 10 %.",
  levelDirectAdmin:
    "L’équipe peut ajouter une promotion (± points de pourcentage). Le total est plafonné entre 0 % et 100 %.",
  level2Title: "Réseau — niveau 2",
  level2Percent: "0,75 %",
  level2Desc:
    "Lorsqu’un de vos filleuls amène un nouvel utilisateur, vous pouvez toucher une part sur sa première recharge.",
  level3Title: "Niveau 3",
  level3Percent: "0,4 %",
  level3Desc: "L’échelon suivant dans la chaîne d’invitations.",
  level4Title: "Niveau 4",
  level4Percent: "0,2 %",
  level4Desc: "Le plus haut palier payé sur la première recharge.",
  footer: "La partie multiniveau s’applique jusqu’à quatre marches au-dessus du parrain direct.",
};

const DE: ReferralPyramidStrings = {
  title: "So funktionieren Empfehlungsprämien",
  subtitle: "Berechnet aus der ersten bestätigten Einheiten-Aufladung des Geworbenen.",
  levelDirectTitle: "Direkte Empfehlungen (dein Link)",
  levelDirectLadder: "2 % → 3 % → 5 % → 10 %",
  levelDirectDesc:
    "Die Stufe hängt davon ab, wie viele Geworbene bereits eine vergütete Erstaufladung hatten: 1–9 → 2 %, ab dem 10. → 3 %, ab dem 25. → 5 %, ab dem 50. → 10 %.",
  levelDirectAdmin:
    "Das Team kann eine Aktion addieren (± Prozentpunkte). Gesamtsatz zwischen 0 % und 100 %.",
  level2Title: "Netzwerk — Stufe 2",
  level2Percent: "0,75 %",
  level2Desc:
    "Wenn dein Geworbener jemand Neues bringt, kannst du einen Anteil von dessen erster Aufladung erhalten.",
  level3Title: "Stufe 3",
  level3Percent: "0,4 %",
  level3Desc: "Der nächste Schritt nach oben in der Einladungskette.",
  level4Title: "Stufe 4",
  level4Percent: "0,2 %",
  level4Desc: "Die höchste von uns vergütete Stufe bei der Erstaufladung.",
  footer: "Mehrstufige Anteile gelten bis zu vier Schritte über dem direkten Werber.",
};

const PT: ReferralPyramidStrings = {
  title: "Como funcionam as recompensas de indicação",
  subtitle: "Calculadas a partir da primeira recarga de unidades confirmada do convidado.",
  levelDirectTitle: "Indicações diretas (o seu link)",
  levelDirectLadder: "2% → 3% → 5% → 10%",
  levelDirectDesc:
    "O patamar depende de quantos convidados já tiveram uma primeira recarga bonificada: 1–9 → 2%, a partir do 10.º → 3%, do 25.º → 5%, do 50.º → 10%.",
  levelDirectAdmin:
    "A equipa pode acrescentar uma promoção (± pontos percentuais). O total fica entre 0% e 100%.",
  level2Title: "Rede — nível 2",
  level2Percent: "0,75%",
  level2Desc:
    "Quando o seu indicado traz um novo utilizador, pode receber uma parte da primeira recarga dessa pessoa.",
  level3Title: "Nível 3",
  level3Percent: "0,4%",
  level3Desc: "O passo seguinte na cadeia de convites.",
  level4Title: "Nível 4",
  level4Percent: "0,2%",
  level4Desc: "O passo mais alto que pagamos na primeira recarga.",
  footer: "As recompensas multinível aplicam-se até quatro passos acima do indicador direto.",
};

const ZH: ReferralPyramidStrings = {
  title: "推荐奖励如何计算",
  subtitle: "以被邀请用户首次确认充值的单位为基准。",
  levelDirectTitle: "直推（您的邀请链接）",
  levelDirectLadder: "2% → 3% → 5% → 10%",
  levelDirectDesc:
    "档位取决于已有「首次充值奖励」的邀请人数：1–9 人为 2%，第 10 人起 3%，第 25 人起 5%，第 50 人起 10%。",
  levelDirectAdmin: "团队可叠加活动加减百分点，合计比例限制在 0%–100%。",
  level2Title: "团队 — 第 2 层",
  level2Percent: "0.75%",
  level2Desc: "您的直推再邀请新用户时，您可从其首次充值中获得一小部分。",
  level3Title: "第 3 层",
  level3Percent: "0.4%",
  level3Desc: "邀请链上再向上一环。",
  level4Title: "第 4 层",
  level4Percent: "0.2%",
  level4Desc: "我们在首次充值上支付的最高一环。",
  footer: "多级奖励最多向上追溯直推以上的四个层级。",
};

const TR: ReferralPyramidStrings = {
  title: "Referans ödülleri nasıl hesaplanır",
  subtitle: "Davet ettiğiniz kullanıcının ilk onaylı birim yüklemesine göre.",
  levelDirectTitle: "Doğrudan referanslar (bağlantınız)",
  levelDirectLadder: "%2 → %3 → %5 → %10",
  levelDirectDesc:
    "Kademe, ödüllü ilk yüklemesi olan davetli sayısına göre: 1–9 → %2, 10.’dan → %3, 25.’den → %5, 50.’den → %10.",
  levelDirectAdmin:
    "Ekip üzerine promosyon ekleyebilir (± puan). Toplam %0–%100 arasında sınırlıdır.",
  level2Title: "Ağ — 2. seviye",
  level2Percent: "%0,75",
  level2Desc:
    "Referansınız yeni kullanıcı getirdiğinde, o kişinin ilk yüklemesinden pay alabilirsiniz.",
  level3Title: "3. seviye",
  level3Percent: "%0,4",
  level3Desc: "Zincirde bir üst adım.",
  level4Title: "4. seviye",
  level4Percent: "%0,2",
  level4Desc: "İlk yüklemede ödediğimiz en üst basamak.",
  footer: "Çok seviyeli ödüller, doğrudan referansın üstünde en fazla dört basamak için geçerlidir.",
};

const ID: ReferralPyramidStrings = {
  title: "Cara kerja reward referral",
  subtitle: "Dihitung dari top-up unit pertama yang dikonfirmasi dari pengguna yang Anda undang.",
  levelDirectTitle: "Referral langsung (tautan Anda)",
  levelDirectLadder: "2% → 3% → 5% → 10%",
  levelDirectDesc:
    "Tingkat tergantung berapa undangan yang sudah punya top-up pertama berhadiah: 1–9 → 2%, mulai ke-10 → 3%, ke-25 → 5%, ke-50 → 10%.",
  levelDirectAdmin:
    "Tim dapat menambah promo (± poin persen). Total dibatasi antara 0% dan 100%.",
  level2Title: "Jaringan — level 2",
  level2Percent: "0,75%",
  level2Desc:
    "Jika referral Anda membawa pengguna baru, Anda bisa mendapat bagian dari top-up pertama orang itu.",
  level3Title: "Level 3",
  level3Percent: "0,4%",
  level3Desc: "Langkah berikutnya ke atas rantai undangan.",
  level4Title: "Level 4",
  level4Percent: "0,2%",
  level4Desc: "Langkah tertinggi yang kami bayarkan pada top-up pertama.",
  footer: "Reward multi-level berlaku hingga empat langkah di atas referrer langsung.",
};

const TH: ReferralPyramidStrings = {
  title: "รางวัลแนะนำเพื่อนทำงานอย่างไร",
  subtitle: "คำนวณจากการเติมหน่วยครั้งแรกที่ยืนยันแล้วของผู้ที่คุณเชิญ",
  levelDirectTitle: "แนะนำโดยตรง (ลิงก์ของคุณ)",
  levelDirectLadder: "2% → 3% → 5% → 10%",
  levelDirectDesc:
    "ระดับขึ้นอยู่กับจำนวนผู้ที่เชิญแล้วได้รางวัลจากการเติมครั้งแรก: 1–9 คน → 2%, ตั้งแต่คนที่ 10 → 3%, ตั้งแต่คนที่ 25 → 5%, ตั้งแต่คนที่ 50 → 10%",
  levelDirectAdmin:
    "ทีมอาจเพิ่มโปรโมชัน (± จุดเปอร์เซ็นต์) อัตรารวมจำกัดอยู่ระหว่าง 0% ถึง 100%",
  level2Title: "เครือข่าย — ระดับ 2",
  level2Percent: "0.75%",
  level2Desc:
    "เมื่อผู้ที่คุณเชิญพาผู้ใช้ใหม่มา คุณอาจได้รับส่วนแบ่งจากการเติมครั้งแรกของผู้นั้น",
  level3Title: "ระดับ 3",
  level3Percent: "0.4%",
  level3Desc: "ขั้นถัดไปขึ้นไปในลำดับการเชิญ",
  level4Title: "ระดับ 4",
  level4Percent: "0.2%",
  level4Desc: "ขั้นสูงสุดที่เราจ่ายเมื่อเติมครั้งแรก",
  footer: "รางวัลหลายระดับใช้ได้สูงสุดสี่ขั้นเหนือผู้แนะนำโดยตรง",
};

const VI: ReferralPyramidStrings = {
  title: "Phần thưởng giới thiệu hoạt động thế nào",
  subtitle: "Tính từ lần nạp đơn vị đầu tiên được xác nhận của người bạn mời.",
  levelDirectTitle: "Giới thiệu trực tiếp (liên kết của bạn)",
  levelDirectLadder: "2% → 3% → 5% → 10%",
  levelDirectDesc:
    "Bậc phụ thuộc số người được mời đã có lần nạp đầu được thưởng: 1–9 → 2%, từ người thứ 10 → 3%, từ người thứ 25 → 5%, từ người thứ 50 → 10%.",
  levelDirectAdmin:
    "Đội ngũ có thể cộng thêm khuyến mãi (± điểm phần trăm). Tổng tỷ lệ giới hạn từ 0% đến 100%.",
  level2Title: "Mạng lưới — cấp 2",
  level2Percent: "0,75%",
  level2Desc:
    "Khi người bạn giới thiệu mang thêm người dùng mới, bạn có thể nhận phần từ lần nạp đầu của người đó.",
  level3Title: "Cấp 3",
  level3Percent: "0,4%",
  level3Desc: "Bước tiếp theo lên trên chuỗi lời mời.",
  level4Title: "Cấp 4",
  level4Percent: "0,2%",
  level4Desc: "Bậc cao nhất chúng tôi trả trên lần nạp đầu.",
  footer: "Phần thưởng đa cấp áp dụng tối đa bốn bậc trên người giới thiệu trực tiếp.",
};

const KM: ReferralPyramidStrings = {
  title: "របៀបដែលរង្វាន់ណែនាំដំណើរការ",
  subtitle: "គណនាពីការបញ្ចូលទឹកប្រាក់ដំបូងដែលបានបញ្ជាក់របស់អ្នកដែលអ្នកអញ្ជើញ។",
  levelDirectTitle: "ការណែនាំផ្ទាល់ (តំណរបស់អ្នក)",
  levelDirectLadder: "2% → 3% → 5% → 10%",
  levelDirectDesc:
    "កម្រិតអាស្ត្រមួយលើចំនួនអ្នកដែលអ្នកអញ្ជើញដែលមានការបញ្ចូលដំបូងដែលបានរង្វាន់រួច: 1–9 → 2%, ចាប់ពីអ្នកទី 10 → 3%, ចាប់ពីអ្នកទី 25 → 5%, ចាប់ពីអ្នកទី 50 → 10%.",
  levelDirectAdmin:
    "ក្រុមអាចបន្ថែមការផ្សព្វផ្សាយ (± ពិន្ទុភាគរយ)។ អត្រាសរុបកំណត់រវាង 0% និង 100%.",
  level2Title: "បណ្តាញ — កម្រិត 2",
  level2Percent: "0.75%",
  level2Desc:
    "នៅពេលអ្នកដែលអ្នកណែនាំនាំមកអ្នកប្រើថ្មី អ្នកអាចទទួលបានចំណែកពីការបញ្ចូលដំបូងរបស់គេ។",
  level3Title: "កម្រិត 3",
  level3Percent: "0.4%",
  level3Desc: "ជំហានបន្ទាប់ឡើងលើខ្សែស្រឡាញ់ការអញ្ជើញ។",
  level4Title: "កម្រិត 4",
  level4Percent: "0.2%",
  level4Desc: "កម្រិតខ្ពស់បំផុតដែលយើងបង់នៅការបញ្ចូលដំបូង។",
  footer: "រង្វាន់ច្រើនកម្រិតអនុវត្តរហូតដល់បួនជំហានលើអ្នកណែនាំផ្ទាល់។",
};

const MS: ReferralPyramidStrings = {
  title: "Cara ganjaran rujukan berfungsi",
  subtitle: "Dikira daripada top-up unit pertama yang disahkan oleh jemputan anda.",
  levelDirectTitle: "Rujukan langsung (pautan anda)",
  levelDirectLadder: "2% → 3% → 5% → 10%",
  levelDirectDesc:
    "Peringkat bergantung pada berapa jemputan anda yang sudah ada top-up pertama yang diberi ganjaran: 1–9 → 2%, dari ke-10 → 3%, dari ke-25 → 5%, dari ke-50 → 10%.",
  levelDirectAdmin:
    "Pasukan boleh menambah promosi (± mata peratus). Kadar jumlah dihadkan antara 0% dan 100%.",
  level2Title: "Rangkaian — tahap 2",
  level2Percent: "0.75%",
  level2Desc:
    "Apabila rujukan anda membawa pengguna baharu, anda boleh mendapat bahagian daripada top-up pertama orang itu.",
  level3Title: "Tahap 3",
  level3Percent: "0.4%",
  level3Desc: "Langkah seterusnya ke atas rantaian jemputan.",
  level4Title: "Tahap 4",
  level4Percent: "0.2%",
  level4Desc: "Tahap tertinggi yang kami bayar pada top-up pertama.",
  footer: "Ganjaran berbilang peringkat terpakai sehingga empat langkah di atas perujuk langsung.",
};

const TL: ReferralPyramidStrings = {
  title: "Paano gumagana ang mga reward sa referral",
  subtitle: "Kinakalkula mula sa unang kumpirmadong top-up ng unit ng inimbitahan mo.",
  levelDirectTitle: "Direktang referral (iyong link)",
  levelDirectLadder: "2% → 3% → 5% → 10%",
  levelDirectDesc:
    "Ang antas ay depende sa kung ilan sa mga inimbitahan mo ang may rewarded na unang top-up: 1–9 → 2%, mula sa ika-10 → 3%, mula sa ika-25 → 5%, mula sa ika-50 → 10%.",
  levelDirectAdmin:
    "Maaaring magdagdag ang koponan ng promo (± puntos ng porsyento). Ang kabuuang rate ay limitado sa pagitan ng 0% at 100%.",
  level2Title: "Network — antas 2",
  level2Percent: "0.75%",
  level2Desc:
    "Kapag ang referral mo ay nagdala ng bagong user, maaari kang makatanggap ng bahagi mula sa unang top-up ng taong iyon.",
  level3Title: "Antas 3",
  level3Percent: "0.4%",
  level3Desc: "Susunod na hakbang pataas sa chain ng imbitasyon.",
  level4Title: "Antas 4",
  level4Percent: "0.2%",
  level4Desc: "Pinakamataas na antas na binabayaran namin sa unang top-up.",
  footer: "Ang multi-level na bahagi ay umaabot hanggang apat na hakbang sa itaas ng direktang referrer.",
};

const AR: ReferralPyramidStrings = {
  title: "كيف تعمل مكافآت الإحالة",
  subtitle: "تُحسب من أول شحن وحدات مؤكد للمدعو.",
  levelDirectTitle: "إحالات مباشرة (رابطك)",
  levelDirectLadder: "2% → 3% → 5% → 10%",
  levelDirectDesc:
    "يعتمد المستوى على عدد المدعوين الذين حصلوا بالفعل على مكافأة أول شحن: 1–9 → 2%، من العاشر → 3%، من الخامس والعشرين → 5%، من الخمسين → 10%.",
  levelDirectAdmin:
    "قد تضيف الفريق عرضًا ترويجيًا (± نقاط مئوية). المعدل الإجمالي محدود بين 0% و100%.",
  level2Title: "الشبكة — المستوى 2",
  level2Percent: "0.75%",
  level2Desc:
    "عندما يجلب شخص أحلتَه مستخدمًا جديدًا، يمكنك الحصول على حصة من أول شحن له.",
  level3Title: "المستوى 3",
  level3Percent: "0.4%",
  level3Desc: "الخطوة التالية صعودًا في سلسلة الدعوات.",
  level4Title: "المستوى 4",
  level4Percent: "0.2%",
  level4Desc: "أعلى مستوى ندفع عليه عند أول شحن.",
  footer: "تُطبَّق المكافآت متعددة المستويات حتى أربع خطوات فوق المُحيل المباشر.",
};

const MAP: Record<string, ReferralPyramidStrings> = {
  en: EN,
  ru: RU,
  es: ES,
  fr: FR,
  de: DE,
  pt: PT,
  zh: ZH,
  tr: TR,
  id: ID,
  th: TH,
  vi: VI,
  km: KM,
  ms: MS,
  tl: TL,
  ar: AR,
};

export function getReferralPyramidStrings(language: string): ReferralPyramidStrings {
  return MAP[language] ?? EN;
}
