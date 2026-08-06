import { AlertTriangle } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { LegalPageHeader, legalPageBodyTextClass } from "@/components/legal-page-header";

type DisclaimerLang = {
  title: string;
  lastUpdated: string;
  importantNotice: string;
  importantNoticeIntro: string;
  notGameTitle: string;
  notGameBody: string;
  notCoercionTitle: string;
  notCoercionBody: string;
  onlyRecommendationTitle: string;
  onlyRecommendationBody: string;
  risksTitle: string;
  risksIntro: string;
  risksBullets: string[];
  ageTitle: string;
  ageBody: string;
  lawTitle: string;
  lawBody: string;
  responsibleTitle: string;
  responsibleIntro: string;
  responsibleBullets: string[];
  confirm: string;
};

const DISCLAIMER: Record<string, DisclaimerLang> = {
  ru: {
    title: "Отказ от ответственности",
    lastUpdated: "Последнее обновление: 15 марта 2025",
    importantNotice: "⚠️ ВАЖНОЕ УВЕДОМЛЕНИЕ",
    importantNoticeIntro:
      "Roulette Strat — это исключительно информационный сервис, предоставляющий рекомендации по ставкам в рулетке. Данный сервис НЕ является азартной игрой, игорным оператором или организатором игорной деятельности.",
    notGameTitle: "🎰 Это НЕ игра",
    notGameBody:
      "Roulette Strat не проводит азартные игры и не принимает ставки. Сервис предоставляет исключительно информационные материалы — стратегии и рекомендации, которые пользователь может использовать по своему усмотрению при игре на сторонних платформах.",
    notCoercionTitle: "⚠️ Это НЕ принуждение к действию",
    notCoercionBody:
      "Все рекомендации, предоставляемые Сервисом, носят исключительно информационный характер. Сервис не принуждает, не побуждает и не склоняет пользователей к участию в азартных играх. Решение об использовании рекомендаций принимается пользователем самостоятельно и добровольно.",
    onlyRecommendationTitle: "📊 Это ТОЛЬКО рекомендация",
    onlyRecommendationBody:
      "Стратегии и номера, предлагаемые Сервисом, являются рекомендациями, основанными на математических моделях. Сервис НЕ гарантирует выигрыш и не несёт ответственности за результаты использования предоставленных рекомендаций.",
    risksTitle: "💰 Риски азартных игр",
    risksIntro:
      "Азартные игры связаны с финансовыми рисками. Пользователь должен осознавать, что:",
    risksBullets: [
      "Любая игра в рулетку может привести к финансовым потерям",
      "Прошлые результаты не гарантируют будущих выигрышей",
      "Не существует стратегии, гарантирующей 100% выигрыш",
      "Играть следует только на те средства, потерю которых вы можете себе позволить",
    ],
    ageTitle: "🔞 Возрастные ограничения",
    ageBody:
      "Сервис предназначен исключительно для лиц, достигших совершеннолетия (18+ или иной возраст согласно законодательству вашей страны). Используя Сервис, вы подтверждаете, что достигли установленного законом возраста.",
    lawTitle: "⚖️ Соблюдение законодательства",
    lawBody:
      "Пользователь несёт полную ответственность за соблюдение законодательства своей страны в отношении азартных игр. В некоторых юрисдикциях онлайн-гемблинг может быть запрещён или ограничен.",
    responsibleTitle: "🆘 Ответственная игра",
    responsibleIntro:
      "Если вы чувствуете, что азартные игры становятся проблемой, обратитесь за помощью к специалистам. Признаки игровой зависимости:",
    responsibleBullets: [
      "Невозможность контролировать время и деньги, потраченные на игру",
      "Игра в ущерб работе, семье или здоровью",
      "Попытки отыграться после проигрышей",
      "Ложь близким о масштабах игры",
    ],
    confirm:
      "Используя сервис Roulette Strat, вы подтверждаете, что прочитали, поняли и согласны с данным отказом от ответственности.",
  },
  en: {
    title: "Disclaimer",
    lastUpdated: "Last updated: March 15, 2025",
    importantNotice: "⚠️ IMPORTANT NOTICE",
    importantNoticeIntro:
      "Roulette Strat is an information-only service providing roulette betting recommendations. This service is NOT a game of chance, a gambling operator, or an organizer of gambling activities.",
    notGameTitle: "🎰 This is NOT a game",
    notGameBody:
      "Roulette Strat does not conduct gambling or accept bets. The service provides information only — strategies and recommendations that users may use at their discretion when playing on third-party platforms.",
    notCoercionTitle: "⚠️ This is NOT coercion",
    notCoercionBody:
      "All recommendations provided by the Service are for information only. The Service does not compel, encourage, or induce users to participate in gambling. The decision to use the recommendations is made by the user independently and voluntarily.",
    onlyRecommendationTitle: "📊 This is ONLY a recommendation",
    onlyRecommendationBody:
      "The strategies and numbers offered by the Service are recommendations based on mathematical models. The Service does NOT guarantee winnings and is not responsible for the results of using the recommendations provided.",
    risksTitle: "💰 Gambling risks",
    risksIntro:
      "Gambling involves financial risks. You should be aware that:",
    risksBullets: [
      "Any game of roulette can lead to financial losses",
      "Past results do not guarantee future winnings",
      "No strategy guarantees a 100% win",
      "You should only play with money you can afford to lose",
    ],
    ageTitle: "🔞 Age restrictions",
    ageBody:
      "The Service is intended only for persons who have reached the age of majority (18+ or such other age as required by the laws of your country). By using the Service, you confirm that you have reached the legal age.",
    lawTitle: "⚖️ Compliance with the law",
    lawBody:
      "You are solely responsible for complying with the laws of your country regarding gambling. In some jurisdictions, online gambling may be prohibited or restricted.",
    responsibleTitle: "🆘 Responsible gaming",
    responsibleIntro:
      "If you feel that gambling is becoming a problem, seek help from professionals. Signs of gambling addiction include:",
    responsibleBullets: [
      "Inability to control time and money spent on gambling",
      "Gambling to the detriment of work, family, or health",
      "Trying to win back losses",
      "Lying to loved ones about the extent of gambling",
    ],
    confirm:
      "By using the Roulette Strat service, you confirm that you have read, understood, and agree to this disclaimer.",
  },
  es: {
    title: "Aviso legal",
    lastUpdated: "Última actualización: 15 de marzo de 2025",
    importantNotice: "⚠️ AVISO IMPORTANTE",
    importantNoticeIntro:
      "Roulette Strat es un servicio exclusivamente informativo que ofrece recomendaciones de apuestas en la ruleta. Este servicio NO es un juego de azar, un operador de juegos de azar ni un organizador de actividades de juego.",
    notGameTitle: "🎰 Esto NO es un juego",
    notGameBody:
      "Roulette Strat no realiza juegos de azar ni acepta apuestas. El servicio proporciona únicamente material informativo: estrategias y recomendaciones que el usuario puede utilizar a su criterio en plataformas de terceros.",
    notCoercionTitle: "⚠️ Esto NO es una coacción",
    notCoercionBody:
      "Todas las recomendaciones proporcionadas por el Servicio tienen carácter exclusivamente informativo. El Servicio no obliga, no incita ni induce a los usuarios a participar en juegos de azar. La decisión de utilizar las recomendaciones la toma el usuario de forma independiente y voluntaria.",
    onlyRecommendationTitle: "📊 Esto es SOLO una recomendación",
    onlyRecommendationBody:
      "Las estrategias y números ofrecidos por el Servicio son recomendaciones basadas en modelos matemáticos. El Servicio NO garantiza ganancias ni asume responsabilidad por los resultados del uso de las recomendaciones.",
    risksTitle: "💰 Riesgos del juego",
    risksIntro:
      "El juego conlleva riesgos financieros. Debe ser consciente de que:",
    risksBullets: [
      "Cualquier partida de ruleta puede provocar pérdidas económicas",
      "Los resultados pasados no garantizan ganancias futuras",
      "No existe ninguna estrategia que garantice un 100% de acierto",
      "Solo debe jugar con dinero que pueda permitirse perder",
    ],
    ageTitle: "🔞 Restricciones de edad",
    ageBody:
      "El Servicio está destinado exclusivamente a personas que hayan alcanzado la mayoría de edad (18+ o la edad que exija la legislación de su país). Al utilizar el Servicio, confirma que ha alcanzado la edad legal.",
    lawTitle: "⚖️ Cumplimiento de la legislación",
    lawBody:
      "El usuario es el único responsable del cumplimiento de la legislación de su país en materia de juego. En algunas jurisdicciones el juego en línea puede estar prohibido o restringido.",
    responsibleTitle: "🆘 Juego responsable",
    responsibleIntro:
      "Si considera que el juego se está convirtiendo en un problema, busque ayuda profesional. Signos de adicción al juego:",
    responsibleBullets: [
      "Incapacidad para controlar el tiempo y el dinero dedicados al juego",
      "Jugar en perjuicio del trabajo, la familia o la salud",
      "Intentar recuperar las pérdidas",
      "Mentir a los allegados sobre la magnitud del juego",
    ],
    confirm:
      "Al utilizar el servicio Roulette Strat, confirma que ha leído, comprendido y acepta este aviso legal.",
  },
  fr: {
    title: "Avertissement",
    lastUpdated: "Dernière mise à jour : 15 mars 2025",
    importantNotice: "⚠️ AVIS IMPORTANT",
    importantNoticeIntro:
      "Roulette Strat est un service purement informatif fournissant des recommandations de mises à la roulette. Ce service N'EST PAS un jeu d'argent, un exploitant de jeux d'argent ni un organisateur d'activités de jeux.",
    notGameTitle: "🎰 Ce n'est PAS un jeu",
    notGameBody:
      "Roulette Strat ne organise pas de jeux d'argent et n'accepte pas de mises. Le service fournit uniquement du contenu informatif — stratégies et recommandations que l'utilisateur peut utiliser à sa discrétion sur des plateformes tierces.",
    notCoercionTitle: "⚠️ Ce n'est PAS une incitation",
    notCoercionBody:
      "Toutes les recommandations fournies par le Service sont à titre informatif uniquement. Le Service ne contraint, n'encourage ni n'incite les utilisateurs à participer à des jeux d'argent. La décision d'utiliser les recommandations est prise par l'utilisateur de manière indépendante et volontaire.",
    onlyRecommendationTitle: "📊 Ce n'est QU'une recommandation",
    onlyRecommendationBody:
      "Les stratégies et numéros proposés par le Service sont des recommandations basées sur des modèles mathématiques. Le Service NE garantit PAS de gains et n'est pas responsable des résultats de l'utilisation des recommandations.",
    risksTitle: "💰 Risques des jeux d'argent",
    risksIntro:
      "Les jeux d'argent comportent des risques financiers. Vous devez être conscient que :",
    risksBullets: [
      "Toute partie de roulette peut entraîner des pertes financières",
      "Les résultats passés ne garantissent pas les gains futurs",
      "Aucune stratégie ne garantit un gain à 100 %",
      "Ne jouez qu'avec l'argent que vous pouvez vous permettre de perdre",
    ],
    ageTitle: "🔞 Restrictions d'âge",
    ageBody:
      "Le Service est destiné uniquement aux personnes majeures (18 ans ou plus, ou l'âge requis par la législation de votre pays). En utilisant le Service, vous confirmez avoir atteint l'âge légal.",
    lawTitle: "⚖️ Respect de la législation",
    lawBody:
      "L'utilisateur est seul responsable du respect de la législation de son pays en matière de jeux d'argent. Dans certaines juridictions, les jeux en ligne peuvent être interdits ou restreints.",
    responsibleTitle: "🆘 Jeu responsable",
    responsibleIntro:
      "Si vous estimez que les jeux d'argent deviennent un problème, adressez-vous à des professionnels. Signes de dépendance au jeu :",
    responsibleBullets: [
      "Incapacité à contrôler le temps et l'argent consacrés au jeu",
      "Jouer au détriment du travail, de la famille ou de la santé",
      "Tenter de rattraper ses pertes",
      "Mentir à ses proches sur l'ampleur du jeu",
    ],
    confirm:
      "En utilisant le service Roulette Strat, vous confirmez avoir lu, compris et accepté le présent avertissement.",
  },
  de: {
    title: "Haftungsausschluss",
    lastUpdated: "Zuletzt aktualisiert: 15. März 2025",
    importantNotice: "⚠️ WICHTIGER HINWEIS",
    importantNoticeIntro:
      "Roulette Strat ist ein reiner Informationsdienst, der Empfehlungen für Roulette-Wetten bereitstellt. Dieser Dienst ist KEIN Glücksspiel, kein Glücksspielanbieter und kein Veranstalter von Glücksspielangeboten.",
    notGameTitle: "🎰 Dies ist KEIN Spiel",
    notGameBody:
      "Roulette Strat führt keine Glücksspiele durch und nimmt keine Wetten an. Der Dienst stellt ausschließlich Informationsmaterial bereit — Strategien und Empfehlungen, die der Nutzer nach eigenem Ermessen auf Drittanbieter-Plattformen nutzen kann.",
    notCoercionTitle: "⚠️ Dies ist KEINE Aufforderung",
    notCoercionBody:
      "Alle vom Dienst bereitgestellten Empfehlungen dienen ausschließlich zu Informationszwecken. Der Dienst nötigt, veranlasst oder verleitet Nutzer nicht zur Teilnahme an Glücksspielen. Die Entscheidung zur Nutzung der Empfehlungen trifft der Nutzer eigenständig und freiwillig.",
    onlyRecommendationTitle: "📊 Dies ist NUR eine Empfehlung",
    onlyRecommendationBody:
      "Die vom Dienst angebotenen Strategien und Zahlen sind Empfehlungen auf Basis mathematischer Modelle. Der Dienst GARANTIERT KEINE Gewinne und übernimmt keine Verantwortung für die Ergebnisse der Nutzung der Empfehlungen.",
    risksTitle: "💰 Risiken von Glücksspielen",
    risksIntro:
      "Glücksspiele sind mit finanziellen Risiken verbunden. Sie sollten sich bewusst sein, dass:",
    risksBullets: [
      "Jedes Roulettespiel zu finanziellen Verlusten führen kann",
      "Vergangene Ergebnisse garantieren keine künftigen Gewinne",
      "Es keine Strategie gibt, die einen 100%igen Gewinn garantiert",
      "Sie nur mit Geld spielen sollten, dessen Verlust Sie sich leisten können",
    ],
    ageTitle: "🔞 Altersbeschränkungen",
    ageBody:
      "Der Dienst richtet sich ausschließlich an Personen, die die Volljährigkeit erreicht haben (18+ oder das in Ihrem Land geltende Alter). Mit der Nutzung des Dienstes bestätigen Sie, dass Sie das gesetzliche Alter erreicht haben.",
    lawTitle: "⚖️ Einhaltung der Gesetze",
    lawBody:
      "Der Nutzer ist allein verantwortlich für die Einhaltung der Gesetze seines Landes in Bezug auf Glücksspiele. In einigen Rechtsordnungen kann Online-Glücksspiel verboten oder eingeschränkt sein.",
    responsibleTitle: "🆘 Verantwortungsvolles Spielen",
    responsibleIntro:
      "Wenn Sie das Gefühl haben, dass Glücksspiele zum Problem werden, wenden Sie sich an Fachleute. Anzeichen für Spielsucht:",
    responsibleBullets: [
      "Unfähigkeit, Zeit und Geld für das Spielen zu kontrollieren",
      "Spielen auf Kosten von Arbeit, Familie oder Gesundheit",
      "Versuch, Verluste zurückzugewinnen",
      "Lügen gegenüber Angehörigen über das Ausmaß des Spielens",
    ],
    confirm:
      "Mit der Nutzung des Dienstes Roulette Strat bestätigen Sie, dass Sie diesen Haftungsausschluss gelesen, verstanden und akzeptiert haben.",
  },
  pt: {
    title: "Aviso legal",
    lastUpdated: "Última atualização: 15 de março de 2025",
    importantNotice: "⚠️ AVISO IMPORTANTE",
    importantNoticeIntro:
      "Roulette Strat é um serviço exclusivamente informativo que fornece recomendações de apostas na roleta. Este serviço NÃO é um jogo de azar, um operador de jogos nem um organizador de atividades de jogo.",
    notGameTitle: "🎰 Isto NÃO é um jogo",
    notGameBody:
      "O Roulette Strat não realiza jogos de azar nem aceita apostas. O serviço fornece apenas material informativo — estratégias e recomendações que o utilizador pode usar a seu critério em plataformas de terceiros.",
    notCoercionTitle: "⚠️ Isto NÃO é uma coação",
    notCoercionBody:
      "Todas as recomendações fornecidas pelo Serviço têm carácter exclusivamente informativo. O Serviço não coage, não incentiva nem induz os utilizadores a participar em jogos de azar. A decisão de utilizar as recomendações é tomada pelo utilizador de forma independente e voluntária.",
    onlyRecommendationTitle: "📊 Isto é APENAS uma recomendação",
    onlyRecommendationBody:
      "As estratégias e números oferecidos pelo Serviço são recomendações baseadas em modelos matemáticos. O Serviço NÃO garante ganhos nem assume responsabilidade pelos resultados da utilização das recomendações.",
    risksTitle: "💰 Riscos dos jogos de azar",
    risksIntro:
      "Os jogos de azar envolvem riscos financeiros. Deve estar ciente de que:",
    risksBullets: [
      "Qualquer jogo de roleta pode levar a perdas financeiras",
      "Resultados passados não garantem ganhos futuros",
      "Não existe nenhuma estratégia que garanta 100% de ganhos",
      "Só deve jogar com dinheiro que possa perder",
    ],
    ageTitle: "🔞 Restrições etárias",
    ageBody:
      "O Serviço destina-se exclusivamente a pessoas que tenham atingido a maioridade (18+ ou a idade exigida pela legislação do seu país). Ao utilizar o Serviço, confirma que atingiu a idade legal.",
    lawTitle: "⚖️ Cumprimento da legislação",
    lawBody:
      "O utilizador é o único responsável pelo cumprimento da legislação do seu país em matéria de jogos de azar. Em algumas jurisdições, o jogo online pode estar proibido ou restringido.",
    responsibleTitle: "🆘 Jogo responsável",
    responsibleIntro:
      "Se sentir que os jogos de azar estão a tornar-se um problema, procure ajuda especializada. Sinais de dependência do jogo:",
    responsibleBullets: [
      "Incapacidade de controlar o tempo e o dinheiro gastos no jogo",
      "Jogar em detrimento do trabalho, da família ou da saúde",
      "Tentar recuperar perdas",
      "Mentir aos familiares sobre a dimensão do jogo",
    ],
    confirm:
      "Ao utilizar o serviço Roulette Strat, confirma que leu, compreendeu e aceita o presente aviso legal.",
  },
  zh: {
    title: "免责声明",
    lastUpdated: "最后更新：2025年3月15日",
    importantNotice: "⚠️ 重要提示",
    importantNoticeIntro:
      "Roulette Strat 仅为信息服务平台，提供轮盘投注建议。本服务并非博彩游戏，亦非博彩运营商或博彩活动组织者。",
    notGameTitle: "🎰 这不是游戏",
    notGameBody:
      "Roulette Strat 不进行博彩活动，也不接受投注。本服务仅提供信息内容——策略与建议，用户可自行决定是否在第三方平台中使用。",
    notCoercionTitle: "⚠️ 这不是强制行为",
    notCoercionBody:
      "本服务提供的所有建议仅供信息参考。本服务不强迫、不怂恿、不用户参与博彩。是否采用相关建议由用户独立、自愿决定。",
    onlyRecommendationTitle: "📊 仅为建议",
    onlyRecommendationBody:
      "本服务提供的策略与号码均为基于数学模型的建议。本服务不保证赢利，也不对使用上述建议所产生的结果承担责任。",
    risksTitle: "💰 博彩风险",
    risksIntro:
      "博彩涉及财务风险。您应知悉：",
    risksBullets: [
      "任何轮盘游戏均可能导致财务损失",
      "过往结果不保证未来赢利",
      "不存在保证100%赢利的策略",
      "仅应以可承受损失的资金进行游戏",
    ],
    ageTitle: "🔞 年龄限制",
    ageBody:
      "本服务仅面向已达到法定成年年龄的人士（18岁或您所在国家/地区法律规定的年龄）。使用本服务即表示您确认已满法定年龄。",
    lawTitle: "⚖️ 遵守法律",
    lawBody:
      "用户须自行负责遵守其所在国家/地区有关博彩的法律。在部分司法管辖区，网络博彩可能被禁止或受到限制。",
    responsibleTitle: "🆘 负责任游戏",
    responsibleIntro:
      "若您感到博彩正在成为问题，请寻求专业帮助。博彩成瘾的迹象包括：",
    responsibleBullets: [
      "无法控制花在博彩上的时间和金钱",
      "因博彩影响工作、家庭或健康",
      "试图追回损失",
      "向亲友隐瞒博彩程度",
    ],
    confirm:
      "使用 Roulette Strat 服务即表示您已阅读、理解并同意本免责声明。",
  },
  id: {
    title: "Penafian",
    lastUpdated: "Terakhir diperbarui: 15 Maret 2025",
    importantNotice: "⚠️ PENTING",
    importantNoticeIntro:
      "Roulette Strat adalah layanan informasi yang memberikan rekomendasi taruhan roulette. Layanan ini BUKAN permainan judi, operator perjudian, atau penyelenggara kegiatan perjudian.",
    notGameTitle: "🎰 Ini BUKAN permainan",
    notGameBody:
      "Roulette Strat tidak menyelenggarakan perjudian atau menerima taruhan. Layanan hanya menyediakan informasi — strategi dan rekomendasi yang dapat digunakan pengguna sesuai kebijaksanaan mereka di platform pihak ketiga.",
    notCoercionTitle: "⚠️ Ini BUKAN paksaan",
    notCoercionBody:
      "Semua rekomendasi dari Layanan hanya bersifat informasi. Layanan tidak memaksa, menganjurkan, atau membujuk pengguna untuk berjudi. Keputusan menggunakan rekomendasi dibuat pengguna secara mandiri dan sukarela.",
    onlyRecommendationTitle: "📊 Ini HANYA rekomendasi",
    onlyRecommendationBody:
      "Strategi dan nomor yang ditawarkan adalah rekomendasi berbasis model matematika. Layanan TIDAK menjamin kemenangan dan tidak bertanggung jawab atas hasil penggunaan rekomendasi.",
    risksTitle: "💰 Risiko perjudian",
    risksIntro: "Perjudian melibatkan risiko finansial. Anda perlu menyadari bahwa:",
    risksBullets: [
      "Permainan roulette apa pun dapat menyebabkan kerugian finansial",
      "Hasil masa lalu tidak menjamin kemenangan di masa depan",
      "Tidak ada strategi yang menjamin menang 100%",
      "Bermain hanya dengan uang yang sanggup Anda rugikan",
    ],
    ageTitle: "🔞 Batas usia",
    ageBody:
      "Layanan ditujukan hanya bagi yang sudah dewasa (18+ atau sesuai umur yang ditentukan hukum negara Anda). Dengan menggunakan Layanan, Anda mengonfirmasi telah mencapai usia legal.",
    lawTitle: "⚖️ Kepatuhan hukum",
    lawBody:
      "Anda sepenuhnya bertanggung jawab mematuhi hukum negara Anda tentang perjudian. Di beberapa yurisdiksi, perjudian online dapat dilarang atau dibatasi.",
    responsibleTitle: "🆘 Bermain bertanggung jawab",
    responsibleIntro:
      "Jika perjudian terasa menjadi masalah, cari bantuan profesional. Tanda kecanduan judi meliputi:",
    responsibleBullets: [
      "Tidak mampu mengontrol waktu dan uang yang dihabiskan untuk berjudi",
      "Berjudi merugikan pekerjaan, keluarga, atau kesehatan",
      "Mencoba mengejar kerugian",
      "Berbohong kepada orang terdekat tentang seberapa besar Anda berjudi",
    ],
    confirm:
      "Dengan menggunakan layanan Roulette Strat, Anda mengonfirmasi telah membaca, memahami, dan menyetujui penafian ini.",
  },
  tr: {
    title: "Sorumluluk reddi",
    lastUpdated: "Son güncelleme: 15 Mart 2025",
    importantNotice: "⚠️ ÖNEMLİ",
    importantNoticeIntro:
      "Roulette Strat, rulet bahis önerileri sunan bir bilgi hizmetidir. Bu hizmet bir kumar oyunu, kumar operatörü veya kumar faaliyeti düzenleyicisi değildir.",
    notGameTitle: "🎰 Bu bir oyun değildir",
    notGameBody:
      "Roulette Strat kumar düzenlemez veya bahis kabul etmez. Hizmet yalnızca bilgi — strateji ve öneriler — sunar; kullanıcılar bunları üçüncü taraf platformlarında kendi takdirlerine göre kullanabilir.",
    notCoercionTitle: "⚠️ Zorlama yoktur",
    notCoercionBody:
      "Hizmetten gelen tüm öneriler yalnızca bilgilendiricidir. Hizmet kullanıcıları kumar oynamaya zorlamaz, teşvik etmez veya ikna etmez. Önerileri kullanma kararı bağımsız ve gönüllüdür.",
    onlyRecommendationTitle: "📊 Yalnızca öneri",
    onlyRecommendationBody:
      "Sunulan stratejiler ve numaralar matematik modellerine dayalı önerilerdir. Hizmet kazanç garantisi vermez ve önerilerin kullanımından doğan sonuçlardan sorumlu değildir.",
    risksTitle: "💰 Kumar riskleri",
    risksIntro: "Kumar finansal risk içerir. Şunların bilincinde olmalısınız:",
    risksBullets: [
      "Her rulet oyunu mali kayba yol açabilir",
      "Geçmiş sonuçlar gelecekteki kazancı garanti etmez",
      "%100 kazanç garantisi veren strateji yoktur",
      "Yalnızca kaybetmeyi göze alabileceğiniz parayla oynayın",
    ],
    ageTitle: "🔞 Yaş sınırı",
    ageBody:
      "Hizmet yalnızca reşit kişilere yöneliktir (18+ veya ülkenizde yasal olarak daha yüksek yaş). Hizmeti kullanarak yasal yaşta olduğunuzu onaylarsınız.",
    lawTitle: "⚖️ Yasalara uyum",
    lawBody:
      "Kumarla ilgili ülkenizdeki yasalara uymaktan yalnızca siz sorumlusunuz. Bazı yargı bölgelerinde çevrimiçi kumar yasak veya kısıtlı olabilir.",
    responsibleTitle: "🆘 Sorumlu oyun",
    responsibleIntro:
      "Kumar sorun haline geliyorsa profesyonel yardım alın. Kumar bağımlılığı belirtileri şunlar olabilir:",
    responsibleBullets: [
      "Kumar için harcanan zaman ve parayı kontrol edememek",
      "Kumarın iş, aile veya sağlığa zarar vermesi",
      "Kayıpları telafi etmeye çalışmak",
      "Yakınlarınıza ne kadar kumar oynadığınız konusunda yalan söylemek",
    ],
    confirm:
      "Roulette Strat hizmetini kullanarak bu sorumluluk reddini okuduğunuzu, anladığınızı ve kabul ettiğinizi onaylarsınız.",
  },
  th: {
    title: "ข้อจำกัดความรับผิดชอบ",
    lastUpdated: "อัปเดตล่าสุด: 15 มีนาคม 2025",
    importantNotice: "⚠️ ประกาศสำคัญ",
    importantNoticeIntro:
      "Roulette Strat เป็นบริการให้ข้อมูลเท่านั้น ที่ให้คำแนะนำการเดิมพันรูเล็ต บริการนี้ไม่ใช่เกมพนัน ผู้ให้บริการการพนัน หรือผู้จัดกิจกรรมการพนัน",
    notGameTitle: "🎰 นี่ไม่ใช่เกม",
    notGameBody:
      "Roulette Strat ไม่ได้จัดการพนันหรือรับเดิมพัน บริการให้ข้อมูลเท่านั้น — กลยุทธ์และคำแนะนำที่ผู้ใช้สามารถนำไปใช้ตามดุลยพินิจของตนเองบนแพลตฟอร์มของบุคคลที่สาม",
    notCoercionTitle: "⚠️ นี่ไม่ใช่การบังคับ",
    notCoercionBody:
      "คำแนะนำทั้งหมดจากบริการมีไว้เพื่อให้ข้อมูลเท่านั้น บริการไม่บังคับ ไม่ส่งเสริม หรือชักชวนผู้ใช้ให้เข้าร่วมการพนัน การตัดสินใจใช้คำแนะนำเป็นของผู้ใช้โดยอิสระและสมัครใจ",
    onlyRecommendationTitle: "📊 นี่เป็นเพียงคำแนะนำ",
    onlyRecommendationBody:
      "กลยุทธ์และหมายเลขที่บริการเสนอเป็นคำแนะนำที่อิงจากแบบจำลองทางคณิตศาสตร์ บริการไม่รับประกันผลกำไรและไม่รับผิดชอบต่อผลลัพธ์จากการใช้คำแนะนำที่ให้ไว้",
    risksTitle: "💰 ความเสี่ยงจากการพนัน",
    risksIntro: "การพนันมีความเสี่ยงทางการเงิน คุณควรทราบว่า:",
    risksBullets: [
      "เกมรูเล็ตใดๆ อาจนำไปสู่การสูญเสียทางการเงิน",
      "ผลลัพธ์ในอดีตไม่รับประกันผลกำไรในอนาคต",
      "ไม่มีกลยุทธ์ใดที่รับประกันการชนะ 100%",
      "ควรเล่นด้วยเงินที่คุณสามารถยอมรับการสูญเสียได้เท่านั้น",
    ],
    ageTitle: "🔞 ข้อจำกัดด้านอายุ",
    ageBody:
      "บริการนี้มีไว้สำหรับผู้ที่บรรลุนิติภาวะแล้วเท่านั้น (18+ หรืออายุตามที่กฎหมายของประเทศคุณกำหนด) การใช้บริการถือว่าคุณยืนยันว่าคุณมีอายุตามที่กฎหมายกำหนด",
    lawTitle: "⚖️ การปฏิบัติตามกฎหมาย",
    lawBody:
      "คุณมีหน้าที่รับผิดชอบแต่เพียงผู้เดียวในการปฏิบัติตามกฎหมายของประเทศคุณเกี่ยวกับการพนัน ในบางเขตอำนาจศาล การพนันออนไลน์อาจถูกห้ามหรือจำกัด",
    responsibleTitle: "🆘 การเล่นอย่างมีความรับผิดชอบ",
    responsibleIntro:
      "หากคุณรู้สึกว่าการพนันกำลังกลายเป็นปัญหา โปรดขอความช่วยเหลือจากผู้เชี่ยวชาญ อาการของการติดการพนัน ได้แก่:",
    responsibleBullets: [
      "ไม่สามารถควบคุมเวลาและเงินที่ใช้ในการพนันได้",
      "เล่นพนันจนกระทบต่อการทำงาน ครอบครัว หรือสุขภาพ",
      "พยายามเอาคืนจากการขาดทุน",
      "โกหกคนใกล้ชิดเกี่ยวกับขอบเขตของการพนัน",
    ],
    confirm:
      "การใช้บริการ Roulette Strat ถือว่าคุณได้อ่าน เข้าใจ และยอมรับข้อจำกัดความรับผิดชอบนี้แล้ว",
  },
  vi: {
    title: "Tuyên bố miễn trừ trách nhiệm",
    lastUpdated: "Cập nhật lần cuối: 15 tháng 3 năm 2025",
    importantNotice: "⚠️ THÔNG BÁO QUAN TRỌNG",
    importantNoticeIntro:
      "Roulette Strat là dịch vụ chỉ cung cấp thông tin về khuyến nghị đặt cược roulette. Dịch vụ này KHÔNG phải trò chơi may rủi, nhà vận hành cờ bạc hay tổ chức hoạt động cờ bạc.",
    notGameTitle: "🎰 Đây KHÔNG phải trò chơi",
    notGameBody:
      "Roulette Strat không tổ chức cờ bạc hay nhận cược. Dịch vụ chỉ cung cấp thông tin — chiến lược và khuyến nghị mà người dùng có thể sử dụng theo quyết định của mình trên các nền tảng bên thứ ba.",
    notCoercionTitle: "⚠️ Đây KHÔNG phải sự ép buộc",
    notCoercionBody:
      "Mọi khuyến nghị từ Dịch vụ chỉ mang tính tham khảo. Dịch vụ không ép buộc, khuyến khích hay dụ dỗ người dùng tham gia cờ bạc. Quyết định sử dụng khuyến nghị do người dùng tự đưa ra một cách độc lập và tự nguyện.",
    onlyRecommendationTitle: "📊 Đây CHỈ là khuyến nghị",
    onlyRecommendationBody:
      "Các chiến lược và con số do Dịch vụ đưa ra là khuyến nghị dựa trên mô hình toán học. Dịch vụ KHÔNG đảm bảo thắng và không chịu trách nhiệm về kết quả khi sử dụng các khuyến nghị được cung cấp.",
    risksTitle: "💰 Rủi ro cờ bạc",
    risksIntro: "Cờ bạc liên quan đến rủi ro tài chính. Bạn cần biết rằng:",
    risksBullets: [
      "Bất kỳ ván roulette nào cũng có thể dẫn đến thua lỗ tài chính",
      "Kết quả trong quá khứ không đảm bảo thắng trong tương lai",
      "Không có chiến lược nào đảm bảo thắng 100%",
      "Chỉ nên chơi bằng số tiền bạn có thể chấp nhận mất",
    ],
    ageTitle: "🔞 Giới hạn độ tuổi",
    ageBody:
      "Dịch vụ chỉ dành cho người đã đủ tuổi thành niên (18+ hoặc độ tuổi theo luật pháp quốc gia của bạn). Khi sử dụng Dịch vụ, bạn xác nhận đã đủ tuổi theo quy định pháp luật.",
    lawTitle: "⚖️ Tuân thủ pháp luật",
    lawBody:
      "Bạn hoàn toàn chịu trách nhiệm tuân thủ luật pháp quốc gia về cờ bạc. Ở một số khu vực pháp lý, cờ bạc trực tuyến có thể bị cấm hoặc hạn chế.",
    responsibleTitle: "🆘 Chơi có trách nhiệm",
    responsibleIntro:
      "Nếu bạn cảm thấy cờ bạc đang trở thành vấn đề, hãy tìm sự giúp đỡ từ chuyên gia. Dấu hiệu nghiện cờ bạc bao gồm:",
    responsibleBullets: [
      "Không kiểm soát được thời gian và tiền dành cho cờ bạc",
      "Chơi cờ bạc ảnh hưởng xấu đến công việc, gia đình hoặc sức khỏe",
      "Cố gắng gỡ gạc sau khi thua",
      "Nói dối người thân về mức độ chơi cờ bạc",
    ],
    confirm:
      "Khi sử dụng dịch vụ Roulette Strat, bạn xác nhận đã đọc, hiểu và đồng ý với tuyên bố miễn trừ trách nhiệm này.",
  },
  km: {
  title: "ការបដិសេធទទួលខុសត្រូវ",
  lastUpdated: "អាប់ដេតចុងក្រោយ: 15 មីនា 2025",
  importantNotice: "⚠️ ការជូនដំណឹងសំខាន់",
  importantNoticeIntro:
   "Roulette Strat គឺជាសេវាផ្តល់ព័ត៌មានអំពីការណែនាំភ្នាល់ roulette តែប៉ុណ្ណោះ។ សេវានេះមិនមែនជាល្បែងមហិស្សវណ្ណ អ្នកប្រតិបត្តិល្បែង ឬអ្នករៀបចំសកម្មភាពល្បែងទេ។",
  notGameTitle: "🎰 នេះមិនមែនជាហ្គេម",
  notGameBody:
   "Roulette Strat មិនរៀបចំល្បែង ឬទទួលភ្នាល់ទេ។ សេវាផ្តល់តែព័ត៌មាន — យុទ្ធសាស្ត្រ និងការណែនាំដែលអ្នកប្រើអាចប្រើតាមចិត្តនៅលើវេទិកាភាគីទីបី។",
  notCoercionTitle: "⚠️ នេះមិនមែនការបង្ខំ",
  notCoercionBody:
   "ការណែនាំទាំងអស់ពីសេវាមានតែដើម្បីព័ត៌មាន។ សេវាមិនបង្ខំ លើកទឹកចិត្ត ឬរំរើយអ្នកប្រើចូលរួមល្បែងទេ។ ការស្រេចចិត្តប្រើការណែនាំធ្វើដោយអ្នកប្រើដោយឯករាជ្យ និងស្ម័គ្រចិត្ត។",
  onlyRecommendationTitle: "📊 នេះគ្រាន់តែជាការណែនាំ",
  onlyRecommendationBody:
   "យុទ្ធសាស្ត្រ និងលេខដែលសេវាផ្តល់គឺជាការណែនាំផ្អែកលើម៉ូដែលគណិតវិទ្យា។ សេវាមិនធានាឈ្នះ និងមិនទទួលខុសត្រូវចំពោះលទ្ធផលនៃការប្រើការណែនាំទេ។",
    risksTitle: "💰 សក្ហិបល្បែង",
    risksIntro: "ល្បែងមានសក្ហិបហិរញ្ញវត្ថុ។ អ្នកគួរដឹងថា:",
  risksBullets: [
   "ហ្គេម roulette ណាមួយក៏អាចនាំឲ្យខាតបង់ប្រាក់",
   "លទ្ធផលមុនមិនធានាឈ្នះអនាគត",
   "គ្មានយុទ្ធសាស្ត្រណាដែលធានាឈ្នះ 100%",
   "លេងតែដោយប្រាក់ដែលអ្នកអាចទទួលខាតបាន",
  ],
  ageTitle: "🔞 កំណត់អាយុ",
  ageBody:
   "សេវាសម្រាប់មនុស្សពេញវयះ (18+ ឬអាយុតាមច្បាប់ប្រទេសអ្នក)។ ដោយប្រើសេវា អ្នកបញ្ជាក់ថាអ្នកគ្រប់អាយុតាមច្បាប់។",
  lawTitle: "⚖️ ការអនុវត្តច្បាប់",
  lawBody:
   "អ្នកទទួលខុសត្រូវពេញលេញចំពោះការអនុវត្តច្បាប់ប្រទេសអ្នកអំពីល្បែង។ នៅខ្លះ ល្បែងអនឡាញអាចត្រូវបានហាមឬកំណត់។",
  responsibleTitle: "🆘 លេងដោយមានទំហឹង",
  responsibleIntro:
   "បើល្បែងក្លាយជាបញ្ហា សូមស្វែងរកជំនួយពីអ្នកជំនាញ។ សញ្ញានៃការញៀទល្បែងរួមមាន:",
  responsibleBullets: [
   "មិនអាចគ្រប់គ្រងពេលវេលា និងប្រាក់ដែលប្រើលេង",
   "លេងរហូតធ្វើឲ្យខូចការងារ គ្រួសារ ឬសុខភាព",
   "ព្យាយាមសងប្រាក់ដែលបាត់",
   "កុហ្វកុហ្វអ្នកជិតខាងអំពីការលេង",
  ],
  confirm:
   "ដោយប្រើសេវា Roulette Strat អ្នកបញ្ជាក់ថាបានអាន យល់ និងយល់ព្រមចំពោះការបដិសេធទទួលខុសត្រូវនេះ។",
  },
  ms: {
    title: "Penafian",
    lastUpdated: "Kemas kini terakhir: 15 Mac 2025",
    importantNotice: "⚠️ NOTIS PENTING",
    importantNoticeIntro:
      "Roulette Strat ialah perkhidmatan maklumat sahaja yang memberikan cadangan pertaruhan roulette. Perkhidmatan ini BUKAN permainan nasib, pengendali perjudian, atau penganjur aktiviti perjudian.",
    notGameTitle: "🎰 Ini BUKAN permainan",
    notGameBody:
      "Roulette Strat tidak menganjurkan perjudian atau menerima pertaruhan. Perkhidmatan hanya menyediakan maklumat — strategi dan cadangan yang pengguna boleh gunakan mengikut budi bicara mereka di platform pihak ketiga.",
    notCoercionTitle: "⚠️ Ini BUKAN paksaan",
    notCoercionBody:
      "Semua cadangan dari Perkhidmatan adalah untuk maklumat sahaja. Perkhidmatan tidak memaksa, menggalakkan, atau memujuk pengguna untuk terlibat dalam perjudian. Keputusan menggunakan cadangan dibuat oleh pengguna secara bebas dan sukarela.",
    onlyRecommendationTitle: "📊 Ini HANYA cadangan",
    onlyRecommendationBody:
      "Strategi dan nombor yang disediakan Perkhidmatan adalah cadangan berdasarkan model matematik. Perkhidmatan TIDAK menjamin kemenangan dan tidak bertanggungjawab atas hasil penggunaan cadangan yang diberikan.",
    risksTitle: "💰 Risiko perjudian",
    risksIntro: "Perjudian melibatkan risiko kewangan. Anda perlu tahu bahawa:",
    risksBullets: [
      "Mana-mana permainan roulette boleh membawa kerugian kewangan",
      "Keputusan lalu tidak menjamin kemenangan masa depan",
      "Tiada strategi yang menjamin kemenangan 100%",
      "Main hanya dengan wang yang anda sanggup hilang",
    ],
    ageTitle: "🔞 Had umur",
    ageBody:
      "Perkhidmatan ini untuk orang dewasa sahaja (18+ atau umur mengikut undang-undang negara anda). Dengan menggunakan Perkhidmatan, anda mengesahkan umur undang-undang.",
    lawTitle: "⚖️ Pematuhan undang-undang",
    lawBody:
      "Anda bertanggungjawab sepenuhnya mematuhi undang-undang negara anda tentang perjudian. Di sesetengah bidang kuasa, perjudian dalam talian mungkin dilarang atau dihadkan.",
    responsibleTitle: "🆘 Permainan bertanggungjawab",
    responsibleIntro:
      "Jika perjudian menjadi masalah, dapatkan bantuan profesional. Tanda-tanda ketagihan perjudian termasuk:",
    responsibleBullets: [
      "Tidak dapat kawal masa dan wang untuk perjudian",
      "Perjudian menjejaskan kerja, keluarga, atau kesihatan",
      "Cuba mengejar kerugian",
      "Bohong kepada orang rapat tentang skala perjudian",
    ],
    confirm:
      "Dengan menggunakan perkhidmatan Roulette Strat, anda mengesahkan telah membaca, memahami, dan bersetuju dengan penafian ini.",
  },
  tl: {
    title: "Disclaimer",
    lastUpdated: "Huling na-update: Marso 15, 2025",
    importantNotice: "⚠️ MAHALAGANG PAUNAWA",
    importantNoticeIntro:
      "Ang Roulette Strat ay serbisyo ng impormasyon lamang na nagbibigay ng rekomendasyon sa pagtaya sa roulette. Ang serbisyong ito ay HINDI laro ng pagkakataon, operator ng pagsusugal, o tag-organisa ng aktibidad na pagsusugal.",
    notGameTitle: "🎰 Hindi ito laro",
    notGameBody:
      "Hindi nagsasagawa ng pagsusugal o tumatanggap ng taya ang Roulette Strat. Nagbibigay lamang ng impormasyon ang serbisyo — mga estratehiya at rekomendasyon na maaaring gamitin ng user ayon sa kanilang pagpapasya sa third-party na platform.",
    notCoercionTitle: "⚠️ Hindi ito pamimilit",
    notCoercionBody:
      "Lahat ng rekomendasyon mula sa Serbisyo ay para sa impormasyon lamang. Hindi pinipilit, hinihikayat, o inuudyok ng Serbisyo ang mga user na sumali sa pagsusugal. Ang desisyon na gamitin ang rekomendasyon ay ginagawa ng user nang malaya at kusang-loob.",
    onlyRecommendationTitle: "📊 Rekomendasyon LAMANG ito",
    onlyRecommendationBody:
      "Ang mga estratehiya at numero na ibinibigay ng Serbisyo ay rekomendasyon batay sa mga modelong matematikal. HINDI ginagarantiyahan ng Serbisyo ang panalo at hindi mananagot sa resulta ng paggamit ng ibinigay na rekomendasyon.",
    risksTitle: "💰 Mga panganib ng pagsusugal",
    risksIntro: "May kaugnayan ang pagsusugal sa panganib sa pananalapi. Dapat mong malaman na:",
    risksBullets: [
      "Anumang laro ng roulette ay maaaring magdulot ng pagkalugi sa pananalapi",
      "Ang mga nakaraang resulta ay hindi ginagarantiyahan ang panalo sa hinaharap",
      "Walang estratehiyang nagagarantiyang 100% panalo",
      "Maglaro lamang ng perang kaya mong mawala",
    ],
    ageTitle: "🔞 Limitasyon sa edad",
    ageBody:
      "Ang serbisyo ay para sa mga nasa legal na edad lamang (18+ o edad ayon sa batas ng iyong bansa). Sa paggamit ng Serbisyo, kinukumpirma mong nasa legal na edad ka.",
    lawTitle: "⚖️ Pagsunod sa batas",
    lawBody:
      "Ikaw ang may buong responsibilidad na sumunod sa batas ng iyong bansa tungkol sa pagsusugal. Sa ilang hurisdiksyon, maaaring ipagbawal o limitahan ang online na pagsusugal.",
    responsibleTitle: "🆘 Responsableng paglalaro",
    responsibleIntro:
      "Kung naging problema ang pagsusugal, humingi ng tulong mula sa propesyonal. Kasama sa mga senyales ng adiksyon sa pagsusugal ang:",
    responsibleBullets: [
      "Hindi makontrol ang oras at perang ginagamit sa pagsusugal",
      "Naaapektuhan ang trabaho, pamilya, o kalusugan dahil sa pagsusugal",
      "Sinusubukang bawiin ang pagkalugi",
      "Nagsisinungaling sa mga malapit tungkol sa lawak ng pagsusugal",
    ],
    confirm:
      "Sa paggamit ng serbisyo ng Roulette Strat, kinukumpirma mong nabasa, naintindihan, at sumasang-ayon ka sa disclaimer na ito.",
  },
  ar: {
    title: "إخلاء المسؤولية",
    lastUpdated: "آخر تحديث: 15 مارس 2025",
    importantNotice: "⚠️ إشعار مهم",
    importantNoticeIntro:
      "Roulette Strat خدمة معلومات فقط تقدم توصيات للمراهنة على الروليت. هذه الخدمة ليست لعبة حظ أو مشغّل قمار أو منظمًا لأنشطة القمار.",
    notGameTitle: "🎰 هذه ليست لعبة",
    notGameBody:
      "لا تنظم Roulette Strat القمار ولا تقبل الرهانات. توفر الخدمة معلومات فقط — استراتيجيات وتوصيات يمكن للمستخدمين استخدامها حسب تقديرهم على منصات طرف ثالث.",
    notCoercionTitle: "⚠️ هذا ليس إكراهًا",
    notCoercionBody:
      "جميع التوصيات من الخدمة لأغراض إعلامية فقط. لا تُجبر الخدمة المستخدمين ولا تشجعهم ولا ت ترغيبهم على المشاركة في القمار. قرار استخدام التوصيات يتخذه المستخدم بشكل مستقل وطوعي.",
    onlyRecommendationTitle: "📊 هذه توصيات فقط",
    onlyRecommendationBody:
      "الاستراتيجيات والأرقام التي تقدمها الخدمة هي توصيات مبنية على نماذج رياضية. لا تضمن الخدمة الفوز ولا تتحمل مسؤولية نتائج استخدام التوصيات المقدمة.",
    risksTitle: "💰 مخاطر القمار",
    risksIntro: "يرتبط القمار بمخاطر مالية. يجب أن تعلم أن:",
    risksBullets: [
      "أي لعبة روليت قد تؤدي إلى خسائر مالية",
      "النتائج السابقة لا تضمن الفوز في المستقبل",
      "لا توجد استراتيجية تضمن الفوز 100%",
      "العب فقط بالمال الذي يمكنك تحمل خسارته",
    ],
    ageTitle: "🔞 قيود العمر",
    ageBody:
      "الخدمة مخصصة للبالغين فقط (18+ أو العمر وفق قانون بلدك). باستخدام الخدمة، تؤكد أنك بلغت السن القانوني.",
    lawTitle: "⚖️ الامتثال للقانون",
    lawBody:
      "أنت مسؤول بالكامل عن الامتثال لقوانين بلدك المتعلقة بالقمار. في بعض الولايات القضائية، قد يُحظر أو يُقيّد القمار عبر الإنترنت.",
    responsibleTitle: "🆘 اللعب المسؤول",
    responsibleIntro:
      "إذا أصبح القمار مشكلة، اطلب المساعدة من متخصص. تشمل علامات إدمان القمار:",
    responsibleBullets: [
      "عدم القدرة على التحكم في الوقت والمال المخصصين للقمار",
      "تأثير القمار سلبًا على العمل أو الأسرة أو الصحة",
      "محاولة استرداد الخسائر",
      "الكذب على المقربين حول مدى اللعب",
    ],
    confirm:
      "باستخدام خدمة Roulette Strat، تؤكد أنك قرأت وفهمت ووافقت على إخلاء المسؤولية هذا.",
  },
};

function DisclaimerSection({
  title,
  body,
  bullets,
}: {
  title: string;
  body: string;
  bullets?: string[];
}) {
  return (
    <section className="space-y-1.5">
      <h2 className="text-base sm:text-lg font-display font-semibold tracking-tight text-foreground">
        {title}
      </h2>
      <p className={legalPageBodyTextClass}>{body}</p>
      {bullets && bullets.length > 0 && (
        <ul
          className={`list-disc list-inside space-y-1 pl-1 ${legalPageBodyTextClass}`}
        >
          {bullets.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function DisclaimerPage() {
  const { language } = useI18n();
  const t = DISCLAIMER[language] ?? DISCLAIMER.en;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      <LegalPageHeader icon={AlertTriangle} title={t.title}>
        <p className="mt-1 text-xs sm:text-sm text-muted-foreground font-description">{t.lastUpdated}</p>
      </LegalPageHeader>

      <div className="space-y-1.5">
        <h2 className="text-lg font-display font-semibold tracking-tight text-amber-600 dark:text-amber-500">
          {t.importantNotice}
        </h2>
        <p className={legalPageBodyTextClass}>{t.importantNoticeIntro}</p>
      </div>

      <DisclaimerSection title={t.notGameTitle} body={t.notGameBody} />
      <DisclaimerSection title={t.notCoercionTitle} body={t.notCoercionBody} />
      <DisclaimerSection
        title={t.onlyRecommendationTitle}
        body={t.onlyRecommendationBody}
      />
      <DisclaimerSection
        title={t.risksTitle}
        body={t.risksIntro}
        bullets={t.risksBullets}
      />
      <DisclaimerSection title={t.ageTitle} body={t.ageBody} />
      <DisclaimerSection title={t.lawTitle} body={t.lawBody} />
      <DisclaimerSection
        title={t.responsibleTitle}
        body={t.responsibleIntro}
        bullets={t.responsibleBullets}
      />

      <p className={`${legalPageBodyTextClass} border-t border-border/50 pt-2`}>{t.confirm}</p>
    </div>
  );
}
