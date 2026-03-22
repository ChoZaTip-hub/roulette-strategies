import { useI18n } from "@/lib/i18n";
import { ScrollText } from "lucide-react";

const RULES_I18N: Record<
  string,
  { title: string; intro: string; strategiesTitle: string; strategies: string; unitsTitle: string; units: string; sessionsTitle: string; sessions: string; age: string }
> = {
  en: {
    title: "Rules",
    intro: "Brief rules and principles of the RouletteStrat Premium platform.",
    strategiesTitle: "Strategies",
    strategies: "Strategies are analytical systems that suggest numbers to consider based on the last roulette result. You purchase access to a strategy with internal units; each strategy has a fixed price in units.",
    unitsTitle: "Units",
    units: "Units are the platform's internal currency. You top up your wallet with units and spend them to unlock strategies. Units are not real money and cannot be withdrawn.",
    sessionsTitle: "Sessions",
    sessions: "When you play, you start a session for one purchased strategy. You enter the last winning number from the table and receive recommended numbers. The session has win and stop limits; a 24-hour cooldown applies after each session.",
    age: "The platform is for adults only (18+). Use recommendations responsibly. This is not gambling advice or a call to play; it is for informational and educational purposes only.",
  },
  ru: {
    title: "Правила",
    intro: "Краткие правила и принципы работы платформы RouletteStrat Premium.",
    strategiesTitle: "Стратегии",
    strategies: "Стратегии — это аналитические системы, которые рекомендуют номера для учёта на основе последнего результата рулетки. Доступ к стратегии покупается за внутренние единицы; у каждой стратегии фиксированная цена в единицах.",
    unitsTitle: "Единицы",
    units: "Единицы — внутренняя валюта платформы. Вы пополняете кошелёк единицами и тратите их на покупку стратегий. Единицы не являются деньгами и не выводятся.",
    sessionsTitle: "Сессии",
    sessions: "При игре вы запускаете сессию по одной купленной стратегии. Вводите последнее выпавшее число со стола и получаете рекомендуемые номера. У сессии есть лимиты по выигрышу и остановке; после каждой сессии действует 24-часовой перерыв.",
    age: "Платформа только для взрослых (18+). Используйте рекомендации ответственно. Это не призыв к игре и не игровой совет, только в информационных и образовательных целях.",
  },
  es: {
    title: "Reglas",
    intro: "Reglas y principios breves de la plataforma RouletteStrat Premium.",
    strategiesTitle: "Estrategias",
    strategies: "Las estrategias son sistemas analíticos que sugieren números a tener en cuenta según el último resultado de la ruleta. Compras acceso a una estrategia con unidades internas; cada estrategia tiene un precio fijo en unidades.",
    unitsTitle: "Unidades",
    units: "Las unidades son la moneda interna de la plataforma. Recargas tu wallet con unidades y las gastas para desbloquear estrategias. Las unidades no son dinero real ni pueden retirarse.",
    sessionsTitle: "Sesiones",
    sessions: "Al jugar, inicias una sesión para una estrategia comprada. Introduces el último número ganador de la mesa y recibes los números recomendados. La sesión tiene límites de ganancia y de parada; hay un enfriamiento de 24 horas tras cada sesión.",
    age: "La plataforma es solo para mayores de 18 años. Usa las recomendaciones con responsabilidad. No es asesoramiento de juego ni invitación a jugar; solo con fines informativos y educativos.",
  },
  fr: {
    title: "Règles",
    intro: "Règles et principes succincts de la plateforme RouletteStrat Premium.",
    strategiesTitle: "Stratégies",
    strategies: "Les stratégies sont des systèmes analytiques qui suggèrent des numéros à considérer selon le dernier résultat de la roulette. Vous achetez l'accès à une stratégie avec des unités internes ; chaque stratégie a un prix fixe en unités.",
    unitsTitle: "Unités",
    units: "Les unités sont la monnaie interne de la plateforme. Vous rechargez votre portefeuille en unités et les dépensez pour débloquer des stratégies. Les unités ne sont pas de l'argent réel et ne peuvent pas être retirées.",
    sessionsTitle: "Sessions",
    sessions: "Quand vous jouez, vous démarrez une session pour une stratégie achetée. Vous entrez le dernier numéro gagnant du tableau et recevez les numéros recommandés. La session a des limites de gain et d'arrêt ; un délai de 24 heures s'applique après chaque session.",
    age: "La plateforme est réservée aux adultes (18+). Utilisez les recommandations de manière responsable. Ce n'est pas un conseil de jeu ni un appel à jouer ; à titre informatif et éducatif uniquement.",
  },
  de: {
    title: "Regeln",
    intro: "Kurze Regeln und Grundsätze der RouletteStrat Premium Plattform.",
    strategiesTitle: "Strategien",
    strategies: "Strategien sind analytische Systeme, die auf Basis des letzten Roulette-Ergebnisses Nummern zur Berücksichtigung vorschlagen. Sie kaufen den Zugang zu einer Strategie mit internen Einheiten; jede Strategie hat einen festen Preis in Einheiten.",
    unitsTitle: "Einheiten",
    units: "Einheiten sind die interne Währung der Plattform. Sie laden Ihre Wallet mit Einheiten auf und geben sie aus, um Strategien freizuschalten. Einheiten sind kein echtes Geld und können nicht ausgezahlt werden.",
    sessionsTitle: "Sitzungen",
    sessions: "Beim Spielen starten Sie eine Sitzung für eine gekaufte Strategie. Sie geben die letzte Gewinnzahl vom Tisch ein und erhalten empfohlene Nummern. Die Sitzung hat Gewinn- und Stopp-Limits; nach jeder Sitzung gilt eine 24-Stunden-Pause.",
    age: "Die Plattform ist nur für Erwachsene (18+). Nutzen Sie die Empfehlungen verantwortungsvoll. Dies ist keine Spielberatung oder Aufforderung zum Spielen; nur zu Informations- und Bildungszwecken.",
  },
  pt: {
    title: "Regras",
    intro: "Regras e princípios breves da plataforma RouletteStrat Premium.",
    strategiesTitle: "Estratégias",
    strategies: "As estratégias são sistemas analíticos que sugerem números a considerar com base no último resultado da roleta. Você compra acesso a uma estratégia com unidades internas; cada estratégia tem um preço fixo em unidades.",
    unitsTitle: "Unidades",
    units: "As unidades são a moeda interna da plataforma. Você recarrega a sua carteira com unidades e gasta-as para desbloquear estratégias. As unidades não são dinheiro real e não podem ser levantadas.",
    sessionsTitle: "Sessões",
    sessions: "Ao jogar, inicia uma sessão para uma estratégia comprada. Introduz o último número vencedor da mesa e recebe os números recomendados. A sessão tem limites de ganho e de parada; há um arrefecimento de 24 horas após cada sessão.",
    age: "A plataforma é apenas para maiores de 18 anos. Use as recomendações com responsabilidade. Não é aconselhamento de jogo nem convite a jogar; apenas para fins informativos e educativos.",
  },
  zh: {
    title: "规则",
    intro: "RouletteStrat Premium 平台简要规则与原则。",
    strategiesTitle: "策略",
    strategies: "策略为分析系统，根据最近一轮轮盘结果建议可考虑的号码。您使用内部单位购买策略访问权限；每种策略均有固定的单位价格。",
    unitsTitle: "单位",
    units: "单位是平台内部货币。您用单位充值钱包并消耗单位以解锁策略。单位并非真实货币，不可提现。",
    sessionsTitle: "会话",
    sessions: "游戏时，您为已购策略开启一场会话。输入桌上最近的开奖号码即可获得推荐号码。会话设有盈利与其他上限；每场会话结束后有 24 小时冷却期。",
    age: "本平台仅面向成年人（18+）。请理性使用推荐内容。此处不提供赌博建议或鼓励赌博，仅供信息与教育用途。",
  },
  id: {
    title: "Aturan",
    intro: "Aturan dan prinsip singkat platform RouletteStrat Premium.",
    strategiesTitle: "Strategi",
    strategies:
      "Strategi adalah sistem analitik yang menyarankan nomor berdasarkan hasil roulette terakhir. Anda membeli akses dengan unit internal; setiap strategi memiliki harga tetap dalam unit.",
    unitsTitle: "Unit",
    units:
      "Unit adalah mata uang internal platform. Anda mengisi dompet dengan unit dan membelanjakannya untuk membuka strategi. Unit bukan uang sungguhan dan tidak dapat ditarik.",
    sessionsTitle: "Sesi",
    sessions:
      "Saat bermain, Anda memulai sesi untuk satu strategi yang dibeli. Masukkan nomor pemenang terakhir dari meja dan terima nomor yang direkomendasikan. Sesi memiliki batas menang dan berhenti; jeda 24 jam berlaku setelah setiap sesi.",
    age: "Platform ini hanya untuk dewasa (18+). Gunakan rekomendasi secara bertanggung jawab. Ini bukan nasihat perjudian atau ajakan bermain; hanya untuk informasi dan edukasi.",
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
