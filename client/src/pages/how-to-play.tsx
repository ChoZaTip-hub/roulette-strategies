import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { PlayCircle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

/** Intrinsic size of screenshots in /public (avoids upscaling past source; helps layout). Files are JPEG data, 1024px wide. */
const IMG_SESSION_W = 1024;
const IMG_SESSION_H = 555;
const IMG_TABLE_W = 1024;
const IMG_TABLE_H = 569;

const screenshotImgClass =
  "w-full h-auto max-w-[1024px] block [image-rendering:high-quality]";

type HowToSection = {
  title: string;
  body: string;
  bullets?: string[];
};

type HowToPlayLang = {
  title: string;
  intro: string;
  sections: HowToSection[];
  sessionImageAlt: string;
  sessionImageCaption: string;
  tableImageAlt: string;
  tableImageCaption: string;
};

const HOW_TO_PLAY: Record<string, HowToPlayLang> = {
  ru: {
    title: "Как пользоваться платформой",
    intro:
      "Ниже описан пошаговый процесс: от регистрации до ввода выигрышных номеров и завершения игровой сессии по стратегии.",
    sections: [
      {
        title: "1. Регистрация и подготовка аккаунта",
        body: "Сначала создайте учётную запись и подготовьте единицы для покупки стратегий.",
        bullets: [
          "Перейдите на страницу входа и регистрации и создайте аккаунт, указав e‑mail и пароль.",
          "После входа откройте раздел «Пополнить» — там отображается текущий баланс в единицах.",
          "Пополните баланс удобным способом (в целях безопасности данные карты обрабатываются платёжным провайдером, а не платформой).",
          "Перейдите в раздел «Стратегии» и купите подходящую стратегию за внутренние единицы.",
        ],
      },
      {
        title: "2. Запуск игровой сессии",
        body: "После покупки стратегии вы можете запустить сессию в разделе «Играть».",
        bullets: [
          "Откройте раздел «Играть» и выберите одну из купленных стратегий в списке.",
          "В карточке стратегии вы увидите лимит выигрыша и цену стратегии.",
          "Нажмите кнопку «Начать сессию». Откроется рабочий экран игры с рулеточным столом.",
          "В верхней части экрана отображается выбранная стратегия, текущий баланс по сессии и лимиты.",
        ],
      },
      {
        title: "3. Как вводить номера и читать рекомендации",
        body:
          "Платформа не крутит рулетку сама — вы играете на сторонней платформе с рулеткой, а сюда вводите фактические выигрышные и выпадающие номера, чтобы получать рекомендации.",
        bullets: [
          "После каждого спина на платформе, где вы играете, смотрите выпавший номер и находите его на зелёном столе в разделе «Играть».",
          "Нажмите на соответствующий квадрат — номер будет зафиксирован как «выигрышный» для текущего шага.",
          "В блоке «Рекомендуемые номера» появятся номера, которые стратегия предлагает поставить на следующий спин. Эти же клетки подсвечиваются золотым на столе.",
          "Под заголовком указаны: размер ставки в фишках на каждый номер и общее количество фишек на раунд.",
          "Следующий спин на вашей платформе вы делаете уже по этим рекомендациям (по своему усмотрению), а затем снова вводите фактический выигрышный номер.",
        ],
      },
      {
        title: "4. История раундов и завершение сессии",
        body:
          "Платформа помогает отслеживать результативность стратегии в рамках одной сессии и не выходить за заданные лимиты.",
        bullets: [
          "Внизу экрана отображается «История раундов»: для каждого шага видны введённый номер, размер ставки, пометка «Выигрыш» или «Мимо» и изменение баланса.",
          "Если баланс достигает лимита выигрыша или другого лимита, сессия автоматически завершается и включается 24‑часовой охлаждающий период.",
          "Вы можете остановить сессию вручную кнопкой «Остановить сессию», если хотите приостановить игру и продолжить её позже, по вашему усмотрению. Лимита по времени, по купленной стратегии, нет.",
          "Помните, что все рекомендации являются только подсказками. Итоговое решение о ставках вы принимаете самостоятельно.",
        ],
      },
    ],
    sessionImageAlt: "Экран выбора стратегии перед стартом сессии",
    sessionImageCaption: "Иллюстрация: выбор стратегии перед стартом сессии.",
    tableImageAlt: "Зелёный рулеточный стол с подсвеченными рекомендуемыми номерами",
    tableImageCaption:
      "Иллюстрация: зелёный стол, где вы вводите выигрышные номера и видите подсвеченные рекомендации.",
  },
  en: {
    title: "How to Use the Platform",
    intro:
      "Below is a step‑by‑step guide, from registration to entering winning numbers and finishing a strategy session.",
    sections: [
      {
        title: "1. Sign up and prepare your account",
        body: "First, create an account and prepare units to purchase strategies.",
        bullets: [
          "Go to the sign‑in / registration page and create an account with your email and password.",
          "After logging in, open the “Top Up” section — it shows your current unit balance.",
          "Add units using your preferred payment method (for security, card data is processed by the payment provider, not by the platform).",
          "Go to the “Strategies” section and purchase the strategy you like using internal units.",
        ],
      },
      {
        title: "2. Start a playing session",
        body: "Once you have purchased a strategy, you can start a session from the “Play” section.",
        bullets: [
          "Open the “Play” section and choose one of your purchased strategies from the list.",
          "On each strategy card you will see win limit and price in units.",
          "Click “Start session”. The main playing screen with the roulette table will open.",
          "At the top of the screen you will see the selected strategy, current session balance and your limits.",
        ],
      },
      {
        title: "3. Enter winning numbers and read recommendations",
        body:
          "The platform does not spin the wheel itself — you play on a separate platform that offers roulette, and here you enter the actual winning numbers and the numbers that come up, to receive recommendations.",
        bullets: [
          "After each spin on the platform where you play, look at the winning number and find it on the green table in the “Play” section.",
          "Click the corresponding square — the number will be recorded as the winning result for this step.",
          "In the “Recommended numbers” block you will see the numbers suggested for the next spin. The same cells are highlighted in gold on the table.",
          "Below the title you will see the bet size in chips per number and the total number of chips for the round.",
          "For your next spin on your platform, follow these recommendations when placing bets (at your discretion), then enter the actual winning number again.",
        ],
      },
      {
        title: "4. Round history and ending the session",
        body:
          "The platform helps you track how a strategy performs within a session and avoid going beyond your limits.",
        bullets: [
          "At the bottom of the screen you will see “Round history”: for each step it shows the input number, bet size, “Win” or “Miss” label, and balance change.",
          "If your balance reaches the win limit or another configured limit, the session ends automatically and a 24‑hour cooldown is activated.",
          "You can also stop the session manually using the “Stop session” button if you want to pause play and continue later, at your discretion. There is no time limit for the purchased strategy.",
          "Remember that all recommendations are only suggestions. The final decision about bets is always yours.",
        ],
      },
    ],
    sessionImageAlt: "Available strategies — choosing a strategy before starting a session",
    sessionImageCaption: "Illustration: choosing a strategy before starting a session.",
    tableImageAlt: "Green roulette table with highlighted recommended numbers",
    tableImageCaption:
      "Illustration: the green table where you enter winning numbers and see highlighted recommendations.",
  },
  es: {
    title: "Cómo usar la plataforma",
    intro:
      "A continuación encontrarás una guía paso a paso: desde el registro hasta la introducción de los números ganadores y el cierre de una sesión de estrategia.",
    sections: [
      {
        title: "1. Registro y preparación de la cuenta",
        body: "Primero crea una cuenta y prepara unidades para comprar estrategias.",
        bullets: [
          "Ve a la página de inicio de sesión / registro y crea una cuenta con tu correo y contraseña.",
          "Después de iniciar sesión, abre la sección “Recarregar” o “Top Up”, donde verás tu saldo actual en unidades.",
          "Añade unidades con el método de pago disponible (por seguridad, los datos de la tarjeta los gestiona el proveedor de pagos, no la plataforma).",
          "Accede a la sección “Estrategias” y compra la estrategia que prefieras utilizando las unidades internas.",
        ],
      },
      {
        title: "2. Inicio de una sesión de juego",
        body:
          "Una vez comprada la estrategia, puedes iniciar una sesión desde la sección “Jugar” (Play).",
        bullets: [
          "Abre la sección “Jugar” y elige una de tus estrategias compradas.",
          "En la tarjeta de la estrategia verás el límite de ganancia y el precio en unidades.",
          "Haz clic en “Iniciar sesión” o “Start session”. Se abrirá la pantalla principal de juego con la mesa de ruleta.",
          "En la parte superior de la pantalla verás la estrategia seleccionada, el balance de la sesión y los límites.",
        ],
      },
      {
        title: "3. Introducir números ganadores y leer recomendaciones",
        body:
          "La plataforma no hace girar la ruleta: juegas en otra plataforma con ruleta e introduces aquí los números ganadores reales y los que salen en cada tirada para recibir recomendaciones.",
        bullets: [
          "Después de cada giro en la plataforma donde juegas, mira el número ganador y encuéntralo en la mesa verde de la sección “Jugar”.",
          "Haz clic en el cuadro correspondiente: el número se registrará como resultado ganador de ese paso.",
          "En el bloque “Números recomendados” verás los números sugeridos para la siguiente tirada. Esas mismas casillas se resaltan en dorado en la mesa.",
          "Debajo del título se indica el tamaño de apuesta en fichas por número y el total de fichas para la ronda.",
          "En tu próximo giro en tu plataforma, apuesta ya según estas recomendaciones (si lo decides) y luego vuelve a introducir el número ganador real.",
        ],
      },
      {
        title: "4. Historial de rondas y final de la sesión",
        body:
          "La plataforma te ayuda a seguir el rendimiento de la estrategia dentro de una sesión y a no sobrepasar tus límites.",
        bullets: [
          "En la parte inferior de la pantalla verás el “Historial de rondas”: para cada paso se muestra el número introducido, el tamaño de la apuesta, la etiqueta de “Victoria” o “Fallo” y el cambio de balance.",
          "Si el balance alcanza el límite de ganancia o de otro límite, la sesión termina automáticamente y se activa un periodo de enfriamiento de 24 horas.",
          "También puedes detener la sesión manualmente con el botón “Parar sesión / Stop session” si deseas pausar el juego y continuar más tarde, a tu criterio. No hay límite de tiempo para la estrategia comprada.",
          "Recuerda que todas las recomendaciones son solo sugerencias. La decisión final sobre las apuestas siempre es tuya.",
        ],
      },
    ],
    sessionImageAlt: "Estrategias disponibles: elección antes de iniciar la sesión",
    sessionImageCaption: "Ilustración: elección de la estrategia antes de iniciar la sesión.",
    tableImageAlt: "Mesa de ruleta verde con números recomendados resaltados",
    tableImageCaption:
      "Ilustración: la mesa verde donde introduces los números ganadores y ves las recomendaciones resaltadas.",
  },
  fr: {
    title: "Comment utiliser la plateforme",
    intro:
      "Voici un guide étape par étape, de l’inscription à la saisie des numéros gagnants et à la fin d’une session de stratégie.",
    sections: [
      {
        title: "1. Créer un compte et préparer votre profil",
        body: "Commencez par créer un compte et préparer les unités nécessaires pour acheter des stratégies.",
        bullets: [
          "Rendez‑vous sur la page de connexion / inscription et créez un compte avec votre e‑mail et un mot de passe.",
          "Après connexion, ouvrez la section « Recharger » (Top Up) pour voir votre solde actuel en unités.",
          "Ajoutez des unités via le moyen de paiement disponible (pour votre sécurité, les données de carte sont traitées par le prestataire de paiement, et non par la plateforme).",
          "Accédez à la section « Stratégies » et achetez la stratégie souhaitée à l’aide des unités internes.",
        ],
      },
      {
        title: "2. Lancer une session de jeu",
        body:
          "Une fois la stratégie achetée, vous pouvez démarrer une session depuis la section « Jouer » (Play).",
        bullets: [
          "Ouvrez la section « Jouer » et choisissez l’une de vos stratégies achetées.",
          "Sur la carte de la stratégie, vous verrez la limite de gain et le prix en unités.",
          "Cliquez sur « Démarrer la session ». L’écran principal de jeu avec la table de roulette s’ouvre.",
          "En haut de l’écran, vous voyez la stratégie sélectionnée, le solde de la session et vos limites.",
        ],
      },
      {
        title: "3. Saisir les numéros gagnants et lire les recommandations",
        body:
          "La plateforme ne fait pas tourner la roue elle‑même : vous jouez sur une autre plateforme qui propose la roulette, et vous saisissez ici les numéros gagnants réels ainsi que les numéros sortis pour recevoir des recommandations.",
        bullets: [
          "Après chaque tour sur la plateforme où vous jouez, regardez le numéro gagnant et retrouvez‑le sur la table verte dans la section « Jouer ». ",
          "Cliquez sur la case correspondante : le numéro est enregistré comme résultat gagnant pour cette étape.",
          "Dans le bloc « Numéros recommandés », vous voyez les numéros à considérer pour le prochain tour. Ces mêmes cases sont mises en surbrillance dorée sur la table.",
          "Sous le titre, le système indique la taille de mise en jetons par numéro et le nombre total de jetons pour la manche.",
          "Pour le prochain tour sur votre plateforme, misez déjà selon ces recommandations (à votre convenance), puis saisissez à nouveau le numéro gagnant réel.",
        ],
      },
      {
        title: "4. Historique des tours et fin de session",
        body:
          "La plateforme vous aide à suivre les performances d’une stratégie au sein d’une session et à respecter vos limites.",
        bullets: [
          "En bas de l’écran, l’« Historique des tours » affiche, pour chaque étape, le numéro saisi, la taille de la mise, l’indicateur « Gagné » ou « Raté » et la variation du solde.",
          "Si votre solde atteint la limite de gain ou un autre limite, la session se termine automatiquement et un délai de refroidissement de 24 heures est appliqué.",
          "Vous pouvez aussi interrompre la session manuellement avec le bouton « Arrêter la session » si vous souhaitez mettre le jeu en pause et le reprendre plus tard, à votre convenance. Il n’y a pas de limite de temps liée à la stratégie achetée.",
          "Gardez à l’esprit que toutes les recommandations sont uniquement des suggestions. La décision finale de miser vous appartient.",
        ],
      },
    ],
    sessionImageAlt: "Écran des stratégies disponibles avant de lancer la session",
    sessionImageCaption: "Illustration : choix de la stratégie avant de lancer la session.",
    tableImageAlt: "Table de roulette verte avec numéros recommandés surlignés",
    tableImageCaption:
      "Illustration : la table verte où vous saisissez les numéros gagnants et voyez les recommandations surlignées.",
  },
  de: {
    title: "Wie man die Plattform nutzt",
    intro:
      "Im Folgenden finden Sie eine Schritt‑für‑Schritt‑Anleitung: von der Registrierung bis zur Eingabe der Gewinnzahlen und dem Beenden einer Sitzung.",
    sections: [
      {
        title: "1. Konto erstellen und vorbereiten",
        body: "Erstellen Sie zunächst ein Konto und bereiten Sie Einheiten für den Strategiekauf vor.",
        bullets: [
          "Öffnen Sie die Anmelde‑ / Registrierungsseite und erstellen Sie ein Konto mit Ihrer E‑Mail‑Adresse und einem Passwort.",
          "Nach der Anmeldung öffnen Sie den Bereich „Aufladen“ (Top Up), um Ihr aktuelles Einheiten‑Guthaben zu sehen.",
          "Laden Sie Einheiten mit der verfügbaren Zahlungsmethode auf (aus Sicherheitsgründen werden Kartendaten vom Zahlungsanbieter und nicht von der Plattform verarbeitet).",
          "Gehen Sie zum Bereich „Strategien“ und kaufen Sie die gewünschte Strategie mit internen Einheiten.",
        ],
      },
      {
        title: "2. Eine Sitzung starten",
        body:
          "Sobald Sie eine Strategie gekauft haben, können Sie im Bereich „Spielen“ (Play) eine Sitzung starten.",
        bullets: [
          "Öffnen Sie den Bereich „Spielen“ und wählen Sie eine Ihrer gekauften Strategien aus.",
          "Auf der Strategiekarte sehen Sie das Gewinnlimit sowie den Preis in Einheiten.",
          "Klicken Sie auf „Sitzung starten“. Der Hauptbildschirm mit dem Roulette‑Tisch wird geöffnet.",
          "Am oberen Bildschirmrand sehen Sie die ausgewählte Strategie, das Sitzungs‑Guthaben und Ihre Limits.",
        ],
      },
      {
        title: "3. Gewinnzahlen eingeben und Empfehlungen lesen",
        body:
          "Die Plattform dreht das Rad nicht selbst – Sie spielen auf einer separaten Plattform mit Roulette und geben hier die tatsächlichen Gewinnzahlen sowie die gefallenen Zahlen ein, um Empfehlungen zu erhalten.",
        bullets: [
          "Nach jedem Spin auf der Plattform, auf der Sie spielen, prüfen Sie die Gewinnzahl und suchen Sie sie auf dem grünen Tisch im Bereich „Spielen“. ",
          "Klicken Sie auf das entsprechende Feld – die Zahl wird als Gewinnzahl für diesen Schritt gespeichert.",
          "Im Block „Empfohlene Zahlen“ sehen Sie die Vorschläge für den nächsten Spin. Die entsprechenden Felder werden auf dem Tisch goldfarben hervorgehoben.",
          "Unter dem Titel sehen Sie die Einsatzgröße in Chips pro Zahl und die Gesamtzahl der Chips für die Runde.",
          "Den nächsten Spin auf Ihrer Plattform absolvieren Sie bereits nach diesen Empfehlungen (nach eigenem Ermessen), danach geben Sie erneut die tatsächliche Gewinnzahl ein.",
        ],
      },
      {
        title: "4. Rundeverlauf und Sitzungsende",
        body:
          "Die Plattform hilft Ihnen, die Performance einer Strategie innerhalb einer Sitzung zu verfolgen und Ihre Limits einzuhalten.",
        bullets: [
          "Am unteren Bildschirmrand zeigt die „Rundenhistorie“ für jeden Schritt die eingegebene Zahl, die Einsatzgröße, den Status „Gewonnen“ oder „Verfehlt“ und die Änderung des Guthabens.",
          "Erreicht Ihr Guthaben das Gewinnlimit oder ein anderes Limit, wird die Sitzung automatisch beendet und eine Abkühlphase von 24 Stunden aktiviert.",
          "Sie können die Sitzung auch manuell mit der Schaltfläche „Sitzung beenden“ anhalten, wenn Sie das Spiel unterbrechen und später fortfahren möchten — nach eigenem Ermessen. Für die gekaufte Strategie gibt es keine Zeitbegrenzung.",
          "Denken Sie daran, dass alle Empfehlungen nur Vorschläge sind. Die endgültige Entscheidung über Einsätze treffen immer Sie.",
        ],
      },
    ],
    sessionImageAlt: "Bildschirm „Verfügbare Strategien“ vor Sitzungsbeginn",
    sessionImageCaption: "Illustration: Auswahl der Strategie vor Sitzungsbeginn.",
    tableImageAlt: "Grüner Roulette-Tisch mit hervorgehobenen empfohlenen Zahlen",
    tableImageCaption:
      "Illustration: der grüne Tisch, auf dem Sie Gewinnzahlen eingeben und hervorgehobene Empfehlungen sehen.",
  },
  pt: {
    title: "Como usar a plataforma",
    intro:
      "Abaixo está um guia passo a passo: do registo até inserir os números vencedores e terminar uma sessão de estratégia.",
    sections: [
      {
        title: "1. Criar conta e preparar o saldo",
        body: "Primeiro crie uma conta e prepare unidades para comprar estratégias.",
        bullets: [
          "Aceda à página de início de sessão / registo e crie uma conta com o seu e‑mail e palavra‑passe.",
          "Depois de entrar, abra a secção “Recarregar” (Top Up), onde verá o saldo atual em unidades.",
          "Adicione unidades com o método de pagamento disponível (por segurança, os dados do cartão são tratados pelo fornecedor de pagamentos, não pela plataforma).",
          "Vá à secção “Estratégias” e compre a estratégia pretendida utilizando as unidades internas.",
        ],
      },
      {
        title: "2. Iniciar uma sessão de jogo",
        body:
          "Depois de comprar a estratégia, pode iniciar uma sessão a partir da secção “Jogar” (Play).",
        bullets: [
          "Abra a secção “Jogar” e escolha uma das suas estratégias compradas.",
          "Na carta da estratégia verá o limite de ganho, o limite de perda e o preço em unidades.",
          "Clique em “Iniciar sessão”. O ecrã principal de jogo com a mesa de roleta será aberto.",
          "Na parte superior do ecrã verá a estratégia selecionada, o saldo da sessão e os seus limites.",
        ],
      },
      {
        title: "3. Introduzir números vencedores e seguir as recomendações",
        body:
          "A plataforma não gira a roleta por si — joga noutra plataforma com roleta e introduz aqui os números vencedores reais e os que saem em cada rodada para receber recomendações.",
        bullets: [
          "Após cada rodada na plataforma onde joga, veja o número vencedor e encontre‑o na mesa verde na secção “Jogar”.",
          "Clique no quadrado correspondente — o número será registado como resultado vencedor para esse passo.",
          "No bloco “Números recomendados” verá os números sugeridos para a próxima rodada. As mesmas casas são destacadas a dourado na mesa.",
          "Por baixo do título, o sistema indica o tamanho da aposta em fichas por número e o total de fichas por ronda.",
          "Na próxima rodada na sua plataforma, aposte já de acordo com estas recomendações (se assim decidir) e depois volte a introduzir o número vencedor real.",
        ],
      },
      {
        title: "4. Histórico de rodadas e fim da sessão",
        body:
          "A plataforma ajuda‑o a acompanhar o desempenho da estratégia dentro de uma sessão e a respeitar os seus limites.",
        bullets: [
          "Na parte inferior do ecrã verá o “Histórico de rodadas”: para cada passo são mostrados o número introduzido, o tamanho da aposta, a indicação de “Vitória” ou “Erro” e a alteração do saldo.",
          "Se o saldo atingir o limite de ganho ou de perda, a sessão termina automaticamente e é ativado um período de arrefecimento de 24 horas.",
          "Também pode parar a sessão manualmente com o botão “Parar sessão” se quiser suspender o jogo e continuar mais tarde, à sua discrição. Não existe limite de tempo associado à estratégia comprada.",
          "Lembre‑se de que todas as recomendações são apenas sugestões. A decisão final sobre as apostas é sempre sua.",
        ],
      },
    ],
    sessionImageAlt: "Ecrã de estratégias disponíveis antes de iniciar a sessão",
    sessionImageCaption: "Ilustração: escolha da estratégia antes de iniciar a sessão.",
    tableImageAlt: "Mesa de roleta verde com números recomendados destacados",
    tableImageCaption:
      "Ilustração: a mesa verde onde introduz os números vencedores e vê as recomendações destacadas.",
  },
  zh: {
    title: "如何使用该平台",
    intro:
      "下面是一步一步的说明：从注册账户，到输入中奖号码，再到结束一场策略会话。",
    sections: [
      {
        title: "1. 注册并准备账户",
        body: "首先创建账户，并准备好用于购买策略的单位。",
        bullets: [
          "进入登录 / 注册页面，使用邮箱和密码创建账户。",
          "登录后打开“充值”（Top Up）页面，查看当前单位余额。",
          "通过可用的支付方式充值单位（出于安全考虑，银行卡数据由支付服务商处理，而不是本平台）。",
          "进入“策略”页面，使用单位购买你需要的策略。",
        ],
      },
      {
        title: "2. 开始一场会话",
        body:
          "购买策略后，可以在“游戏”（Play）页面为该策略开始一场会话。",
        bullets: [
          "打开“游戏”页面，从列表中选择一项已购买的策略。",
          "在策略卡片上可以看到本次会话的盈利上限以及价格（单位）。",
          "点击“开始会话”，系统会打开包含轮盘桌面的主界面。",
          "界面顶部会显示所选策略、本次会话的余额以及对应的盈亏限制。",
        ],
      },
      {
        title: "3. 输入中奖号码并查看推荐号码",
        body:
          "平台本身不会转动轮盘——你在提供轮盘的第三方平台上进行游戏，然后在这里输入真实的中奖号码以及每轮开出的号码，以获得推荐。",
        bullets: [
          "在你进行游戏的平台上每轮结束后，查看中奖/开出号码，并在“游戏”页面的绿色牌桌上找到对应格子。",
          "点击该格子，此号码会被记录为当前步骤的中奖结果。",
          "在“推荐号码”模块中会出现下一轮建议投注的号码，牌桌上对应的格子也会以金色高亮显示。",
          "在标题下方会显示：每个号码的筹码数量，以及本轮总筹码数量。",
          "在你使用的平台上进行下一轮时，请按这些推荐下注（自行决定），然后再输入实际的中奖号码。",
        ],
      },
      {
        title: "4. 回合历史与结束会话",
        body:
          "平台帮助你在一场会话中跟踪策略表现，并避免超出预设的风险范围。",
        bullets: [
          "在界面底部的“回合历史”中，可以看到每一步的输入号码、下注大小、“赢”或“未中”的标记以及余额变化。",
          "当余额达到预设的盈利上限或其它上限时，会话会自动结束，并开启 24 小时冷却期。",
          "你也可以点击「停止会话」手动暂停会话，以便稍后继续（由你自行决定）。对所购策略没有时长限制。",
          "请记住，所有推荐号码仅为建议。是否参与游戏及如何下注完全由你自行决定。",
        ],
      },
    ],
    sessionImageAlt: "可用策略界面——开始会话前选择策略",
    sessionImageCaption: "示意图：开始会话前选择策略。",
    tableImageAlt: "绿色轮盘桌与高亮推荐号码",
    tableImageCaption: "示意图：在绿色牌桌上输入中奖号码并查看高亮推荐。",
  },
  id: {
    title: "Cara menggunakan platform",
    intro:
      "Berikut panduan langkah demi langkah: dari pendaftaran hingga memasukkan nomor pemenang dan menyelesaikan sesi strategi.",
    sections: [
      {
        title: "1. Daftar dan siapkan akun",
        body: "Pertama, buat akun dan siapkan unit untuk membeli strategi.",
        bullets: [
          "Buka halaman masuk / daftar dan buat akun dengan email dan kata sandi Anda.",
          "Setelah masuk, buka bagian “Isi saldo” — di situ terlihat saldo unit Anda saat ini.",
          "Tambahkan unit dengan metode pembayaran yang tersedia (untuk keamanan, data kartu diproses oleh penyedia pembayaran, bukan platform).",
          "Buka bagian “Strategi” dan beli strategi yang Anda inginkan dengan unit internal.",
        ],
      },
      {
        title: "2. Mulai sesi bermain",
        body: "Setelah membeli strategi, Anda dapat memulai sesi dari bagian “Main”.",
        bullets: [
          "Buka bagian “Main” dan pilih salah satu strategi yang sudah Anda beli dari daftar.",
          "Di kartu strategi Anda akan melihat batas menang dan harga dalam unit.",
          "Klik “Mulai sesi”. Layar bermain utama dengan meja roulette akan terbuka.",
          "Di bagian atas layar terlihat strategi yang dipilih, saldo sesi saat ini, dan batas Anda.",
        ],
      },
      {
        title: "3. Masukkan nomor pemenang dan baca rekomendasi",
        body:
          "Platform tidak memutar roda sendiri — Anda bermain di platform lain yang menyediakan roulette dan memasukkan di sini nomor pemenang nyata serta nomor yang keluar untuk mendapat rekomendasi.",
        bullets: [
          "Setelah setiap putaran di platform tempat Anda bermain, lihat nomor pemenang dan temukan di meja hijau di bagian “Main”.",
          "Klik kotak yang sesuai — nomor itu dicatat sebagai hasil menang untuk langkah ini.",
          "Di blok “Nomor yang direkomendasikan” Anda melihat nomor yang disarankan untuk putaran berikutnya. Kotak yang sama disorot emas di meja.",
          "Di bawah judul tertera ukuran taruhan dalam chip per nomor dan total chip untuk putaran.",
          "Putaran berikutnya di platform Anda lakukan mengikuti rekomendasi ini (sesuai kebijaksanaan Anda), lalu lagi masukkan nomor pemenang nyata.",
        ],
      },
      {
        title: "4. Riwayat putaran dan mengakhiri sesi",
        body:
          "Platform membantu melacak kinerja strategi dalam satu sesi dan menghindari melampaui batas.",
        bullets: [
          "Di bagian bawah layar ada “Riwayat putaran”: untuk setiap langkah terlihat nomor yang dimasukkan, ukuran taruhan, label “Menang” atau “Meleset”, dan perubahan saldo.",
          "Jika saldo mencapai batas menang atau batas lain yang diatur, sesi berakhir otomatis dan jeda 24 jam diaktifkan.",
          "Anda juga dapat menghentikan sesi secara manual dengan tombol “Hentikan sesi” jika ingin menjeda permainan dan melanjutkannya nanti, sesuai kebijaksanaan Anda. Tidak ada batas waktu untuk strategi yang dibeli.",
          "Ingat bahwa semua rekomendasi hanya saran. Keputusan akhir tentang taruhan selalu ada di tangan Anda.",
        ],
      },
    ],
    sessionImageAlt: "Layar strategi tersedia sebelum memulai sesi",
    sessionImageCaption: "Ilustrasi: memilih strategi sebelum memulai sesi.",
    tableImageAlt: "Meja roulette hijau dengan nomor yang direkomendasikan disorot",
    tableImageCaption:
      "Ilustrasi: meja hijau tempat Anda memasukkan nomor pemenang dan melihat rekomendasi yang disorot.",
  },
  tr: {
    title: "Platformu nasıl kullanırsınız",
    intro:
      "Kayıttan kazanan numarayı girmeye ve strateji oturumunu tamamlamaya kadar adım adım rehber.",
    sections: [
      {
        title: "1. Kayıt ve hesap hazırlığı",
        body: "Önce hesap oluşturun ve strateji satın almak için birim yükleyin.",
        bullets: [
          "Giriş / kayıt sayfasından e-posta ve şifreyle hesap oluşturun.",
          "Giriş yaptıktan sonra «Bakiye yükle» bölümüne gidin — güncel birim bakiyenizi görürsünüz.",
          "Sunulan ödeme yöntemiyle birim ekleyin (güvenlik için kart verileri ödeme sağlayıcı tarafından işlenir, platform tarafından değil).",
          "«Stratejiler» bölümünden dahili birimlerle istediğiniz stratejiyi satın alın.",
        ],
      },
      {
        title: "2. Oyun oturumunu başlatma",
        body: "Strateji satın aldıktan sonra «Oyna» bölümünden oturum başlatabilirsiniz.",
        bullets: [
          "«Oyna»ya gidin ve listeden satın aldığınız stratejilerden birini seçin.",
          "Strateji kartında kazanç limitini ve birim fiyatını görürsünüz.",
          "«Oturumu başlat»a tıklayın. Rulet masasıyla ana oyun ekranı açılır.",
          "Üstte seçilen strateji, oturum bakiyesi ve limitleriniz görünür.",
        ],
      },
      {
        title: "3. Kazanan numarayı girin ve önerileri okuyun",
        body:
          "Platform çarkı kendisi çevirmez — ruleti sunan ayrı bir platformda oynarsınız; buraya gerçek kazanan numarayı ve her turda düşen numarayı girerek öneri alırsınız.",
        bullets: [
          "Oynadığınız platformda her turdan sonra kazanan numarayı görün ve «Oyna»daki yeşil masada bulun.",
          "İlgili kutuya tıklayın — numara bu adımın kazanan sonucu olarak kaydedilir.",
          "«Önerilen numaralar» bölümünde bir sonraki tur için önerileri görürsünüz; aynı kutular masada altın renkle vurgulanır.",
          "Başlığın altında numara başına fiş ve tur toplamı gösterilir.",
          "Bir sonraki turu kendi platformunuzda bu önerilere göre oynarsınız (isteğe bağlı), ardından yine gerçek kazanan numarayı girersiniz.",
        ],
      },
      {
        title: "4. Tur geçmişi ve oturumu sonlandırma",
        body:
          "Platform tek bir oturumda strateji performansını izlemenize ve limitleri aşmamanıza yardımcı olur.",
        bullets: [
          "Ekranın altında «Tur geçmişi» vardır: her adımda girilen numara, bahis boyutu, «Kazanç» veya «Iskalama» ve bakiye değişimi görünür.",
          "Bakiye kazanç limitine veya ayarlanan diğer limite ulaşırsa oturum otomatik biter ve 24 saatlik bekleme başlar.",
          "Oyunu duraklatıp daha sonra sürdürmek isterseniz «Oturumu durdur» ile oturumu elle durdurabilirsiniz; tamamen size bağlıdır. Satın aldığınız strateji için süre sınırı yoktur.",
          "Tüm öneriler yalnızca tavsiyedir; bahis kararı her zaman size aittir.",
        ],
      },
    ],
    sessionImageAlt: "Oturum öncesi mevcut stratejiler ekranı",
    sessionImageCaption: "Görsel: Oturumu başlatmadan önce strateji seçimi.",
    tableImageAlt: "Önerilen numaraların vurgulandığı yeşil rulet masası",
    tableImageCaption:
      "Görsel: Kazanan numarayı girdiğiniz ve vurgulanan önerileri gördüğünüz yeşil masa.",
  },
  th: {
    title: "วิธีใช้งานแพลตฟอร์ม",
    intro:
      "ด้านล่างเป็นคู่มือทีละขั้นตอน ตั้งแต่การสมัครสมาชิก การกรอกหมายเลขที่ชนะ ไปจนถึงการจบเซสชันกลยุทธ์",
    sections: [
      {
        title: "1. สมัครสมาชิกและเตรียมบัญชี",
        body: "ขั้นแรก สร้างบัญชีและเตรียมหน่วยสำหรับซื้อกลยุทธ์",
        bullets: [
          "ไปที่หน้าเข้าสู่ระบบ / สมัครสมาชิก และสร้างบัญชีด้วยอีเมลและรหัสผ่าน",
          "หลังเข้าสู่ระบบ เปิดส่วน «เติมเงิน» — จะแสดงยอดหน่วยปัจจุบันของคุณ",
          "เติมหน่วยด้วยวิธีชำระเงินที่มี (เพื่อความปลอดภัย ข้อมูลบัตรจะถูกประมวลผลโดยผู้ให้บริการชำระเงิน ไม่ใช่แพลตฟอร์ม)",
          "ไปที่ส่วน «กลยุทธ์» และซื้อกลยุทธ์ที่ต้องการด้วยหน่วยภายใน",
        ],
      },
      {
        title: "2. เริ่มเซสชันการเล่น",
        body: "หลังซื้อกลยุทธ์แล้ว คุณสามารถเริ่มเซสชันได้จากส่วน «เล่น»",
        bullets: [
          "เปิดส่วน «เล่น» และเลือกกลยุทธ์ที่ซื้อไว้จากรายการ",
          "บนการ์ดกลยุทธ์จะเห็นขีดจำกัดการชนะและราคาเป็นหน่วย",
          "คลิก «เริ่มเซสชัน» หน้าจอเล่นหลักพร้อมโต๊ะรูเล็ตจะเปิดขึ้น",
          "ด้านบนของหน้าจอจะแสดงกลยุทธ์ที่เลือก ยอดคงเหลือของเซสชัน และขีดจำกัดของคุณ",
        ],
      },
      {
        title: "3. กรอกหมายเลขที่ชนะและอ่านคำแนะนำ",
        body:
          "แพลตฟอร์มไม่ได้หมุนวงล้อเอง — คุณเล่นบนแพลตฟอร์มอื่นที่มีรูเล็ต และกรอกหมายเลขที่ชนะจริงกับหมายเลขที่ออกในแต่ละรอบที่นี่เพื่อรับคำแนะนำ",
        bullets: [
          "หลังแต่ละรอบบนแพลตฟอร์มที่คุณเล่น ดูหมายเลขที่ชนะและหาในโต๊ะสีเขียวในส่วน «เล่น»",
          "คลิกช่องที่ตรงกัน — หมายเลขจะถูกบันทึกเป็นผลชนะของขั้นตอนนี้",
          "ในบล็อก «หมายเลขที่แนะนำ» จะเห็นหมายเลขที่แนะนำสำหรับรอบถัดไป ช่องเดียวกันจะถูกไฮไลต์สีทองบนโต๊ะ",
          "ใต้หัวข้อจะแสดงขนาดเดิมพันเป็นชิปต่อหมายเลข และจำนวนชิปรวมต่อรอบ",
          "รอบถัดไปบนแพลตฟอร์มของคุณ ให้เดิมพันตามคำแนะนำเหล่านี้ (ตามดุลยพินิจของคุณ) แล้วกรอกหมายเลขที่ชนะจริงอีกครั้ง",
        ],
      },
      {
        title: "4. ประวัติรอบและการจบเซสชัน",
        body:
          "แพลตฟอร์มช่วยติดตามผลกลยุทธ์ภายในเซสชันเดียวและไม่ให้เกินขีดจำกัดที่ตั้งไว้",
        bullets: [
          "ด้านล่างหน้าจอมี «ประวัติรอบ»: แต่ละขั้นตอนแสดงหมายเลขที่กรอก ขนาดเดิมพัน ป้าย «ชนะ» หรือ «พลาด» และการเปลี่ยนแปลงยอดคงเหลือ",
          "หากยอดคงเหลือถึงขีดจำกัดการชนะหรือขีดจำกัดอื่น เซสชันจะจบอัตโนมัติและเปิดช่วงพัก 24 ชั่วโมง",
          "คุณสามารถหยุดเซสชันด้วยตนเองด้วยปุ่ม «หยุดเซสชัน» หากต้องการพักและเล่นต่อภายหลัง ตามดุลยพินิจของคุณ ไม่มีขีดจำกัดเวลาสำหรับกลยุทธ์ที่ซื้อ",
          "โปรดจำว่าคำแนะนำทั้งหมดเป็นเพียงข้อเสนอแนะ การตัดสินใจเดิมพันเป็นของคุณเสมอ",
        ],
      },
    ],
    sessionImageAlt: "หน้าจอกลยุทธ์ที่มีก่อนเริ่มเซสชัน",
    sessionImageCaption: "ภาพประกอบ: การเลือกกลยุทธ์ก่อนเริ่มเซสชัน",
    tableImageAlt: "โต๊ะรูเล็ตสีเขียวพร้อมหมายเลขที่แนะนำไฮไลต์",
    tableImageCaption:
      "ภาพประกอบ: โต๊ะสีเขียวที่คุณกรอกหมายเลขที่ชนะและดูคำแนะนำที่ไฮไลต์",
  },
  vi: {
    title: "Cách sử dụng nền tảng",
    intro:
      "Dưới đây là hướng dẫn từng bước: từ đăng ký, nhập số trúng, đến kết thúc phiên chiến lược.",
    sections: [
      {
        title: "1. Đăng ký và chuẩn bị tài khoản",
        body: "Trước tiên, tạo tài khoản và chuẩn bị đơn vị để mua chiến lược.",
        bullets: [
          "Vào trang đăng nhập / đăng ký và tạo tài khoản bằng email và mật khẩu.",
          "Sau khi đăng nhập, mở mục «Nạp tiền» — tại đây hiển thị số dư đơn vị hiện tại.",
          "Nạp đơn vị bằng phương thức thanh toán có sẵn (vì lý do bảo mật, dữ liệu thẻ được xử lý bởi nhà cung cấp thanh toán, không phải nền tảng).",
          "Vào mục «Chiến lược» và mua chiến lược bạn muốn bằng đơn vị nội bộ.",
        ],
      },
      {
        title: "2. Bắt đầu phiên chơi",
        body: "Sau khi mua chiến lược, bạn có thể bắt đầu phiên từ mục «Chơi».",
        bullets: [
          "Mở mục «Chơi» và chọn một trong các chiến lược đã mua từ danh sách.",
          "Trên thẻ chiến lược bạn sẽ thấy giới hạn thắng và giá bằng đơn vị.",
          "Nhấn «Bắt đầu phiên». Màn hình chơi chính với bàn roulette sẽ mở ra.",
          "Phía trên màn hình hiển thị chiến lược đã chọn, số dư phiên hiện tại và các giới hạn của bạn.",
        ],
      },
      {
        title: "3. Nhập số trúng và đọc khuyến nghị",
        body:
          "Nền tảng không tự quay bánh xe — bạn chơi trên nền tảng khác có roulette và nhập tại đây số trúng thực tế cùng số ra mỗi vòng để nhận khuyến nghị.",
        bullets: [
          "Sau mỗi vòng trên nền tảng bạn chơi, xem số trúng và tìm trên bàn xanh trong mục «Chơi».",
          "Nhấn ô tương ứng — số đó được ghi là kết quả trúng của bước này.",
          "Trong khối «Số được khuyến nghị» bạn thấy số gợi ý cho vòng tiếp theo. Các ô tương ứng được tô vàng trên bàn.",
          "Dưới tiêu đề hiển thị mức cược bằng chip cho mỗi số và tổng chip cho vòng.",
          "Vòng tiếp theo trên nền tảng của bạn, đặt cược theo các khuyến nghị này (tùy quyết định của bạn), rồi lại nhập số trúng thực tế.",
        ],
      },
      {
        title: "4. Lịch sử vòng và kết thúc phiên",
        body:
          "Nền tảng giúp theo dõi hiệu suất chiến lược trong một phiên và tránh vượt giới hạn đã đặt.",
        bullets: [
          "Phía dưới màn hình có «Lịch sử vòng»: mỗi bước hiển thị số đã nhập, mức cược, nhãn «Thắng» hoặc «Trượt» và thay đổi số dư.",
          "Nếu số dư đạt giới hạn thắng hoặc giới hạn khác, phiên tự động kết thúc và kích hoạt thời gian chờ 24 giờ.",
          "Bạn cũng có thể dừng phiên thủ công bằng nút «Dừng phiên» nếu muốn tạm dừng và chơi tiếp sau, tùy quyết định của bạn. Không có giới hạn thời gian cho chiến lược đã mua.",
          "Hãy nhớ mọi khuyến nghị chỉ là gợi ý. Quyết định cuối cùng về cược luôn thuộc về bạn.",
        ],
      },
    ],
    sessionImageAlt: "Màn hình chiến lược có sẵn trước khi bắt đầu phiên",
    sessionImageCaption: "Minh họa: chọn chiến lược trước khi bắt đầu phiên.",
    tableImageAlt: "Bàn roulette xanh với số khuyến nghị được tô sáng",
    tableImageCaption:
      "Minh họa: bàn xanh nơi bạn nhập số trúng và xem khuyến nghị được tô sáng.",
  },
  km: {
    title: "របៀបប្រើប្រាស់វេទិកា",
    intro:
      "ខាងក្រោមនេះគឺជាមគ្គុទ្ទេសកម្មជំហានម្តងមួយ៖ ពីការចុះឈ្មោះ បញ្ចូលលេខឈ្នះ រហូតដល់បញ្ចប់វគ្គយុទ្ធសាស្ត្រ។",
    sections: [
      {
        title: "1. ចុះឈ្មោះ និងរៀបចំគណនី",
        body: "ដំបូង បង្កើតគណនី និងរៀបចំឯកតាដើម្បីទិញយុទ្ធសាស្ត្រ។",
        bullets: [
          "ចូលទៅទំព័រចូល / ចុះឈ្មោះ ហើយបង្កើតគណនីដោយប្រើអ៊ីមែល និងពាក្យសម្ងាត់។",
          "បន្ទាប់ពីចូល បើកផ្នែក «បញ្ចូលប្រាក់» — នៅទីនេះបង្ហាញសមតុល្យឯកតាបច្ចុប្បន្ន។",
          "បញ្ចូលឯកតាដោយប្រើវិធីទូទាត់ដែលមាន (សម្រាប់សុវត្ថិភាព ទិន្នន័យកាតដំណើរការដោយអ្នកផ្តល់សេវាទូទាត់ មិនមែនវេទិកា)។",
          "ចូលទៅផ្នែក «យុទ្ធសាស្ត្រ» ហើយទិញយុទ្ធសាស្ត្រដែលអ្នកចង់បានដោយប្រើឯកតា។",
        ],
      },
      {
        title: "2. ចាប់ផ្តើមវគ្គលេង",
        body: "បន្ទាប់ពីទិញយុទ្ធសាស្ត្រ អ្នកអាចចាប់ផ្តើមវគ្គពីផ្នែក «ប្រើ»។",
        bullets: [
          "បើកផ្នែក «ប្រើ» ហើយជ្រើសយុទ្ធសាស្ត្រដែលបានទិញពីបញ្ជី។",
          "នៅលើកាតយុទ្ធសាស្ត្រ អ្នកនឹងឃើញកំណត់ឈ្នះ និងតម្លៃជាឯកតា។",
          "ចុច «ចាប់ផ្តើមវគ្គ»។ អេក្រង់លេងចម្បងជាមួយតុ roulette នឹងបើកឡើង។",
          "នៅផ្នែកខាងលើអេក្រង់ បង្ហាញយុទ្ធសាស្ត្រដែលបានជ្រើស សមតុល្យវគ្គបច្ចុប្បន្ន និងកំណត់របស់អ្នក។",
        ],
      },
      {
        title: "3. បញ្ចូលលេខឈ្នះ និងអានការណែនាំ",
        body:
          "វេទិកាមិនបង្វិលកង់ដោយខ្លួនឯង — អ្នកលេងនៅលើវេទិកាផ្សេងដែលមាន roulette ហើយបញ្ចូលលេខឈ្នះពិត និងលេខដែលចេញក្នុងវគ្គនីមួយៗនៅទីនេះ ដើម្បីទទួលការណែនាំ។",
        bullets: [
          "បន្ទាប់ពីវគ្គនីមួយៗនៅលើវេទិកាដែលអ្នកលេង មើលលេខឈ្នះ ហើយស្វែងរកនៅលើតុបៃតងក្នុងផ្នែក «ប្រើ»។",
          "ចុចប្រអប់ដែលត្រូវគ្នា — លេខនោះត្រូវបានកត់ត្រាជាលទ្ធផលឈ្នះសម្រាប់ជំហាននេះ។",
          "ក្នុងប្លុក «លេខណែនាំ» អ្នកនឹងឃើញលេខដែលបានណែនាំសម្រាប់វគ្គបន្ទាប់។ ប្រអប់ដូចគ្នាត្រូវបានបន្លិចពណ៌មាសនៅលើតុ។",
          "ក្រោមចំណងជើង បង្ហាញទំហំការភ្នាល់ជា chips ក្នុងមួយលេខ និងចំនួន chips សរុបសម្រាប់វគ្គ។",
          "សម្រាប់វគ្គបន្ទាប់នៅលើវេទិការបស់អ្នក ធ្វើតាមការណែនាំទាំងនេះពេលដាក់ការភ្នាល់ (តាមរយៈការសម្រេចចិត្តរបស់អ្នក) រួចបញ្ចូលលេខឈ្នះពិតម្តងទៀត។",
        ],
      },
      {
        title: "4. ប្រវត្តិវគ្គ និងបញ្ចប់វគ្គ",
        body:
          "វេទិកាជួយតាមដានដំណើរការយុទ្ធសាស្ត្រក្នុងវគ្គមួយ និងជៀសវាងលើសកំណត់ដែលបានកំណត់។",
        bullets: [
          "នៅផ្នែកខាងក្រោមអេក្រង់ អ្នកនឹងឃើញ «ប្រវត្តិវគ្គ»៖ សម្រាប់ជំហាននីមួយៗ បង្ហាញលេខដែលបញ្ចូល ទំហំការភ្នាល់ ស្លាក «ឈ្នះ» ឬ «ចាញ់» និងការផ្លាស់ប្តូរសមតុល្យ។",
          "ប្រសិនបើសមតុល្យឈានដល់កំណត់ឈ្នះ ឬកំណត់ផ្សេងទៀត វគ្គនឹងបញ្ចប់ដោយស្វ័យប្រវត្តិ ហើយរយៈពេលរង់ចាំ ២៤ ម៉ោងនឹងចាប់ផ្តើម។",
          "អ្នកក៏អាចបញ្ឈប់វគ្គដោយដៃដោយប្រើប៊ូតុង «បញ្ឈប់វគ្គ» ប្រសិនបើចង់ផ្អាក ហើយបន្តក្រោយមក តាមការសម្រេចចិត្តរបស់អ្នក។ មិនមានកំណត់ពេលវេលាសម្រាប់យុទ្ធសាស្ត្រដែលបានទិញទេ។",
          "សូមចងចាំថាការណែនាំទាំងអស់គ្រាន់តែជាការណែនាំប៉ុណ្ណោះ។ ការសម្រេចចិត្តចុងក្រោយអំពីការភ្នាល់គឺជារបស់អ្នកជានិច្ច។",
        ],
      },
    ],
    sessionImageAlt: "អេក្រង់យុទ្ធសាស្ត្រដែលមាន មុនចាប់ផ្តើមវគ្គ",
    sessionImageCaption: "រូបភាពបង្ហាញ៖ ការជ្រើសយុទ្ធសាស្ត្រមុនចាប់ផ្តើមវគ្គ។",
    tableImageAlt: "តុ roulette បៃតងជាមួយលេខណែនាំដែលបន្លិច",
    tableImageCaption:
      "រូបភាពបង្ហាញ៖ តុបៃតងដែលអ្នកបញ្ចូលលេខឈ្នះ និងមើលការណែនាំដែលបន្លិច។",
  },
  ms: {
    title: "Cara menggunakan platform",
    intro:
      "Di bawah ialah panduan langkah demi langkah: dari pendaftaran, memasukkan nombor kemenangan, hingga menamatkan sesi strategi.",
    sections: [
      {
        title: "1. Daftar dan sediakan akaun",
        body: "Pertama, cipta akaun dan sediakan unit untuk membeli strategi.",
        bullets: [
          "Pergi ke halaman log masuk / pendaftaran dan cipta akaun dengan e-mel dan kata laluan.",
          "Selepas log masuk, buka bahagian «Tambah Nilai» — ia memaparkan baki unit semasa anda.",
          "Tambah unit menggunakan kaedah pembayaran pilihan anda (untuk keselamatan, data kad diproses oleh penyedia pembayaran, bukan platform).",
          "Pergi ke bahagian «Strategi» dan beli strategi pilihan anda menggunakan unit.",
        ],
      },
      {
        title: "2. Mulakan sesi bermain",
        body: "Selepas membeli strategi, anda boleh memulakan sesi dari bahagian «Guna».",
        bullets: [
          "Buka bahagian «Guna» dan pilih salah satu strategi yang dibeli dari senarai.",
          "Pada kad strategi anda akan melihat had kemenangan dan harga dalam unit.",
          "Klik «Mulakan Sesi». Skrin bermain utama dengan meja roulette akan dibuka.",
          "Di bahagian atas skrin dipaparkan strategi yang dipilih, baki sesi semasa dan had anda.",
        ],
      },
      {
        title: "3. Masukkan nombor kemenangan dan baca cadangan",
        body:
          "Platform tidak memutar roda sendiri — anda bermain di platform berasingan yang menawarkan roulette, dan di sini anda memasukkan nombor kemenangan sebenar dan nombor yang keluar setiap pusingan untuk menerima cadangan.",
        bullets: [
          "Selepas setiap pusingan di platform tempat anda bermain, lihat nombor kemenangan dan cari di meja hijau dalam bahagian «Guna».",
          "Klik petak yang sepadan — nombor itu akan direkodkan sebagai hasil kemenangan untuk langkah ini.",
          "Dalam blok «Nombor Cadangan» anda akan melihat nombor yang dicadangkan untuk pusingan seterusnya. Petak yang sama disorot emas pada meja.",
          "Di bawah tajuk dipaparkan saiz pertaruhan dalam cip setiap nombor dan jumlah cip untuk pusingan.",
          "Untuk pusingan seterusnya di platform anda, ikut cadangan ini semasa meletakkan pertaruhan (mengikut budi bicara anda), kemudian masukkan semula nombor kemenangan sebenar.",
        ],
      },
      {
        title: "4. Sejarah pusingan dan menamatkan sesi",
        body:
          "Platform membantu anda menjejaki prestasi strategi dalam satu sesi dan mengelakkan melebihi had yang ditetapkan.",
        bullets: [
          "Di bahagian bawah skrin anda akan melihat «Sejarah Pusingan»: setiap langkah memaparkan nombor yang dimasukkan, saiz pertaruhan, label «Menang» atau «Miss», dan perubahan baki.",
          "Jika baki mencapai had kemenangan atau had lain yang dikonfigurasi, sesi tamat secara automatik dan tempoh rehat 24 jam diaktifkan.",
          "Anda juga boleh menghentikan sesi secara manual dengan butang «Hentikan Sesi» jika ingin berhenti seketika dan meneruskan kemudian, mengikut budi bicara anda. Tiada had masa untuk strategi yang dibeli.",
          "Ingat bahawa semua cadangan hanyalah cadangan. Keputusan akhir tentang pertaruhan sentiasa milik anda.",
        ],
      },
    ],
    sessionImageAlt: "Skrin strategi tersedia sebelum memulakan sesi",
    sessionImageCaption: "Ilustrasi: memilih strategi sebelum memulakan sesi.",
    tableImageAlt: "Meja roulette hijau dengan nombor cadangan disorot",
    tableImageCaption:
      "Ilustrasi: meja hijau tempat anda memasukkan nombor kemenangan dan melihat cadangan disorot.",
  },
  tl: {
    title: "Paano gamitin ang platform",
    intro:
      "Narito ang gabay na hakbang-hakbang: mula sa pagrehistro, pagpasok ng mga panalong numero, hanggang sa pagtatapos ng session ng strategy.",
    sections: [
      {
        title: "1. Mag-sign up at ihanda ang account",
        body: "Una, gumawa ng account at maghanda ng units para bumili ng mga strategy.",
        bullets: [
          "Pumunta sa sign-in / registration page at gumawa ng account gamit ang email at password.",
          "Pagkatapos mag-log in, buksan ang seksyong «Top Up» — ipinapakita nito ang kasalukuyang unit balance mo.",
          "Magdagdag ng units gamit ang preferred payment method mo (para sa seguridad, ang card data ay pinoproseso ng payment provider, hindi ng platform).",
          "Pumunta sa seksyong «Strategies» at bilhin ang gustong strategy gamit ang units.",
        ],
      },
      {
        title: "2. Magsimula ng playing session",
        body: "Kapag nabili mo na ang strategy, maaari kang magsimula ng session mula sa seksyong «Use».",
        bullets: [
          "Buksan ang seksyong «Use» at pumili ng isa sa mga biniling strategy mula sa listahan.",
          "Sa bawat strategy card makikita mo ang win limit at presyo sa units.",
          "I-click ang «Start Session». Bubukas ang main playing screen na may roulette table.",
          "Sa itaas ng screen makikita mo ang napiling strategy, kasalukuyang session balance, at mga limit mo.",
        ],
      },
      {
        title: "3. Ilagay ang panalong numero at basahin ang mga rekomendasyon",
        body:
          "Hindi mismo umiikot ang platform ng gulong — naglalaro ka sa hiwalay na platform na may roulette, at dito ilalagay mo ang aktwal na panalong numero at mga lumabas na numero bawat round para makatanggap ng rekomendasyon.",
        bullets: [
          "Pagkatapos ng bawat spin sa platform kung saan ka naglalaro, tingnan ang panalong numero at hanapin ito sa berdeng table sa seksyong «Use».",
          "I-click ang katumbas na square — mare-record ang numero bilang panalong resulta para sa hakbang na ito.",
          "Sa block na «Recommended Numbers» makikita mo ang mga numerong iminungkahi para sa susunod na spin. Ang parehong cells ay naka-highlight na gold sa table.",
          "Sa ilalim ng title makikita mo ang bet size sa chips bawat numero at kabuuang chips para sa round.",
          "Para sa susunod na spin sa platform mo, sundin ang mga rekomendasyong ito kapag naglalagay ng taya (ayon sa pagpapasya mo), pagkatapos ilagay muli ang aktwal na panalong numero.",
        ],
      },
      {
        title: "4. Round history at pagtatapos ng session",
        body:
          "Tinutulungan ka ng platform na subaybayan ang performance ng strategy sa loob ng isang session at maiwasang lumampas sa mga limit mo.",
        bullets: [
          "Sa ibaba ng screen makikita mo ang «Round History»: bawat hakbang ay nagpapakita ng input na numero, bet size, label na «Win» o «Miss», at pagbabago ng balance.",
          "Kung umabot ang balance sa win limit o ibang naka-configure na limit, awtomatikong matatapos ang session at mag-a-activate ang 24-oras na cooldown.",
          "Maaari mo ring ihinto nang manual ang session gamit ang button na «Stop Session» kung gusto mong mag-pause at magpatuloy mamaya, ayon sa pagpapasya mo. Walang time limit para sa biniling strategy.",
          "Tandaan na lahat ng rekomendasyon ay mungkahi lamang. Ang huling desisyon tungkol sa taya ay palaging sa iyo.",
        ],
      },
    ],
    sessionImageAlt: "Available strategies — pagpili ng strategy bago magsimula ng session",
    sessionImageCaption: "Ilustrasyon: pagpili ng strategy bago magsimula ng session.",
    tableImageAlt: "Berdeng roulette table na may naka-highlight na recommended numbers",
    tableImageCaption:
      "Ilustrasyon: berdeng table kung saan ilalagay mo ang panalong numero at makikita ang naka-highlight na rekomendasyon.",
  },
  ar: {
    title: "كيفية استخدام المنصة",
    intro:
      "فيما يلي دليل خطوة بخطوة: من التسجيل إلى إدخال الأرقام الفائزة وإنهاء جلسة الاستراتيجية.",
    sections: [
      {
        title: "1. التسجيل وإعداد الحساب",
        body: "أولاً، أنشئ حساباً وجهّز الوحدات لشراء الاستراتيجيات.",
        bullets: [
          "انتقل إلى صفحة تسجيل الدخول / التسجيل وأنشئ حساباً باستخدام البريد الإلكتروني وكلمة المرور.",
          "بعد تسجيل الدخول، افتح قسم «شحن الرصيد» — يعرض رصيد الوحدات الحالي.",
          "أضف وحدات باستخدام طريقة الدفع المفضلة لديك (لأسباب أمنية، تُعالَج بيانات البطاقة بواسطة مزوّد الدفع، وليس المنصة).",
          "انتقل إلى قسم «الاستراتيجيات» واشترِ الاستراتيجية التي تريدها باستخدام الوحدات.",
        ],
      },
      {
        title: "2. بدء جلسة اللعب",
        body: "بعد شراء استراتيجية، يمكنك بدء جلسة من قسم «استخدام».",
        bullets: [
          "افتح قسم «استخدام» واختر إحدى الاستراتيجيات المشتراة من القائمة.",
          "في بطاقة الاستراتيجية سترى حد الفوز والسعر بالوحدات.",
          "اضغط «بدء الجلسة». ستُفتح شاشة اللعب الرئيسية مع طاولة الروليت.",
          "في أعلى الشاشة يظهر الاستراتيجية المختارة ورصيد الجلسة الحالي وحدودك.",
        ],
      },
      {
        title: "3. إدخال الأرقام الفائزة وقراءة التوصيات",
        body:
          "المنصة لا تدير العجلة بنفسها — تلعب على منصة منفصلة تقدّم الروليت، وهنا تُدخل الأرقام الفائزة الفعلية والأرقام التي تظهر في كل جولة لتلقي التوصيات.",
        bullets: [
          "بعد كل دوران على المنصة التي تلعب عليها، انظر إلى الرقم الفائز وابحث عنه على الطاولة الخضراء في قسم «استخدام».",
          "اضغط على المربع المطابق — يُسجَّل الرقم كنتيجة فوز لهذه الخطوة.",
          "في كتلة «الأرقام الموصى بها» سترى الأرقام المقترحة للدورة التالية. تُميَّز نفس الخلايا بالذهبي على الطاولة.",
          "أسفل العنوان يظهر حجم الرهان بالرقائق لكل رقم وإجمالي الرقائق للجولة.",
          "في الدورة التالية على منصتك، اتبع هذه التوصيات عند وضع الرهانات (حسب تقديرك)، ثم أدخل الرقم الفائز الفعلي مرة أخرى.",
        ],
      },
      {
        title: "4. سجل الجولات وإنهاء الجلسة",
        body:
          "تساعدك المنصة على تتبّع أداء الاستراتيجية ضمن جلسة واحدة وتجنّب تجاوز الحدود المحددة.",
        bullets: [
          "في أسفل الشاشة سترى «سجل الجولات»: لكل خطوة يظهر الرقم المُدخل وحجم الرهان ووسم «فوز» أو «إخفاق» وتغيّر الرصيد.",
          "إذا وصل الرصيد إلى حد الفوز أو حد آخر مُعدّ، تنتهي الجلسة تلقائياً ويُفعَّل فترة انتظار 24 ساعة.",
          "يمكنك أيضاً إيقاف الجلسة يدوياً بزر «إيقاف الجلسة» إذا أردت التوقّف والمتابعة لاحقاً، حسب تقديرك. لا يوجد حد زمني للاستراتيجية المشتراة.",
          "تذكّر أن جميع التوصيات مجرد اقتراحات. القرار النهائي بشأن الرهانات يعود إليك دائماً.",
        ],
      },
    ],
    sessionImageAlt: "شاشة الاستراتيجيات المتاحة قبل بدء الجلسة",
    sessionImageCaption: "توضيح: اختيار استراتيجية قبل بدء الجلسة.",
    tableImageAlt: "طاولة روليت خضراء مع تمييز الأرقام الموصى بها",
    tableImageCaption:
      "توضيح: الطاولة الخضراء حيث تُدخل الأرقام الفائزة وترى التوصيات المميّزة.",
  },
};

function HowToSectionBlock({ section }: { section: HowToSection }) {
  return (
    <section className="space-y-2">
      <h2 className="font-display text-base font-semibold text-amber-500/90 uppercase tracking-wider mb-2">
        {section.title}
      </h2>
      <p className="text-base font-description text-muted-foreground leading-relaxed">
        {section.body}
      </p>
      {section.bullets && section.bullets.length > 0 && (
        <ul className="list-disc list-inside text-base font-description text-muted-foreground leading-relaxed space-y-1.5 pl-1">
          {section.bullets.map((item, idx) => (
            <li key={idx}>{item}</li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function HowToPlayPage() {
  const { language } = useI18n();
  const t = HOW_TO_PLAY[language] ?? HOW_TO_PLAY.en;
  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(null);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-md bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0">
          <PlayCircle className="h-5 w-5 text-amber-500" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight">
          {t.title}
        </h1>
      </div>
      <p className="font-description text-base text-muted-foreground leading-relaxed -mt-2 mb-2">
        {t.intro}
      </p>

      <div className="grid gap-4 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] items-start">
        <div className="space-y-4">
          <HowToSectionBlock section={t.sections[0]} />
          <HowToSectionBlock section={t.sections[1]} />
        </div>
        <div className="space-y-3">
          <button
            type="button"
            className="block w-full rounded-xl border border-border/40 shadow-xs overflow-hidden focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background cursor-zoom-in"
            onClick={() => setLightbox({ src: "/how-to-play-strategies.png", alt: t.sessionImageAlt })}
            aria-label={t.sessionImageAlt}
          >
            <img
              src="/how-to-play-strategies.png"
              alt=""
              width={IMG_SESSION_W}
              height={IMG_SESSION_H}
              decoding="async"
              className={screenshotImgClass}
            />
          </button>
          <p className="text-xs text-muted-foreground text-center font-description">
            {t.sessionImageCaption}
          </p>
        </div>
      </div>

      {/* Mobile: section 3 → green table → section 4. sm+: two columns with image spanning both text rows. */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] sm:items-start">
        <div className="min-w-0 sm:col-start-1 sm:row-start-1">
          <HowToSectionBlock section={t.sections[2]} />
        </div>
        <div className="space-y-3 sm:col-start-2 sm:row-start-1 sm:row-span-2">
          <button
            type="button"
            className="block w-full rounded-xl border border-border/40 shadow-xs overflow-hidden focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background cursor-zoom-in"
            onClick={() => setLightbox({ src: "/how-to-play-green-table.png", alt: t.tableImageAlt })}
            aria-label={t.tableImageAlt}
          >
            <img
              src="/how-to-play-green-table.png"
              alt=""
              width={IMG_TABLE_W}
              height={IMG_TABLE_H}
              decoding="async"
              className={screenshotImgClass}
            />
          </button>
          <p className="text-xs text-muted-foreground text-center font-description">
            {t.tableImageCaption}
          </p>
        </div>
        <div className="min-w-0 sm:col-start-1 sm:row-start-2">
          <HowToSectionBlock section={t.sections[3]} />
        </div>
      </div>

      <Dialog open={!!lightbox} onOpenChange={(open) => !open && setLightbox(null)}>
        <DialogContent className="max-w-[min(96vw,56rem)] max-h-[90vh] overflow-y-auto p-3 sm:p-6">
          <DialogHeader className="sr-only">
            <DialogTitle>{lightbox?.alt ?? ""}</DialogTitle>
          </DialogHeader>
          {lightbox ? (
            <img
              src={lightbox.src}
              alt={lightbox.alt}
              className="w-full max-w-full h-auto rounded-md border border-border/30 [image-rendering:high-quality]"
            />
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}

