export type Language =
  | "en"
  | "ru"
  | "es"
  | "fr"
  | "de"
  | "pt"
  | "zh"
  | "id"
  | "tr"
  | "th"
  | "vi"
  | "km"
  | "ms"
  | "tl"
  | "ar";

export const LANGUAGES: { code: Language; name: string; nativeName: string }[] = [
  { code: "ar", name: "Arabic", nativeName: "العربية" },
  { code: "zh", name: "Chinese", nativeName: "中文" },
  { code: "en", name: "English", nativeName: "English" },
  { code: "tl", name: "Filipino", nativeName: "Filipino" },
  { code: "fr", name: "French", nativeName: "Français" },
  { code: "de", name: "German", nativeName: "Deutsch" },
  { code: "id", name: "Indonesian", nativeName: "Bahasa Indonesia" },
  { code: "km", name: "Khmer", nativeName: "ភាសាខ្មែរ" },
  { code: "ms", name: "Malay", nativeName: "Bahasa Melayu" },
  { code: "pt", name: "Portuguese", nativeName: "Português" },
  { code: "ru", name: "Russian", nativeName: "Русский" },
  { code: "es", name: "Spanish", nativeName: "Español" },
  { code: "th", name: "Thai", nativeName: "ไทย" },
  { code: "tr", name: "Turkish", nativeName: "Türkçe" },
  { code: "vi", name: "Vietnamese", nativeName: "Tiếng Việt" },
];

export type TranslationKeys = {
  nav: {
    home: string;
    dashboard: string;
    strategies: string;
    tariffs: string;
    tables: string;
    play: string;
    topUp: string;
    settings: string;
    finances: string;
    users: string;
    referrals: string;
    /** Admin: site user reviews moderation */
    reviews: string;
    admin: string;
    account: string;
    logOut: string;
    premium: string;
  };
  billing: {
    /** 1 unit = 1 USD — clarifies checkout ($) vs in-app "units" */
    unitUsdParity: string;
    /** 1 unit = 18200 IDR — card checkout in Indonesian rupiah */
    unitIdrParity: string;
    /** 1 unit = N RUB — FreeFlow card checkout */
    unitRubParity: string;
  };
  auth: {
    signIn: string;
    register: string;
    email: string;
    password: string;
    emailPlaceholder: string;
    passwordPlaceholder: string;
    passwordRegisterPlaceholder: string;
    createAccount: string;
    loginFailed: string;
    registrationFailed: string;
    signInToAccess: string;
    acceptLegalPrefix: string;
    privacyPolicy: string;
    publicOffer: string;
    disclaimerDoc: string;
    andWord: string;
    disclaimer: string;
    forgotPassword: string;
    sendResetCode: string;
    testResetCode: string;
    resetCodeLabel: string;
    nextStep: string;
    confirmPasswordLabel: string;
    changePasswordSubmit: string;
    resetCodeSentStubTitle: string;
    resetCodeSentStubDesc: string;
    resetSendFailedTitle: string;
    passwordChangedTitle: string;
    passwordChangedReturnSignIn: string;
    passwordResetConfirmFailed: string;
    passwordTooShort: string;
    passwordsMismatch: string;
    phone: string;
    phonePlaceholder: string;
    showPassword: string;
    hidePassword: string;
    referralCodeOptional: string;
    referralCodePlaceholder: string;
    welcomeBonusCodeOptional: string;
    welcomeBonusCodePlaceholder: string;
    /** Line above social login buttons */
    oauthDivider: string;
    /** Hint when legal checkbox is unchecked (Telegram / Google / Apple) */
    oauthLegalRequired: string;
    /** Toast title on failed social auth */
    oauthAuthFailed: string;
    googleSignIn: string;
    appleSignIn: string;
    /** Line above Telegram Login Widget */
    telegramDivider: string;
    /** @deprecated use oauthLegalRequired */
    telegramLegalRequired: string;
    /** @deprecated use oauthAuthFailed */
    telegramAuthFailed: string;
    /** Primary Telegram sign-in button label */
    telegramSignIn: string;
    /** Shown when legal is accepted: OIDC opens a Telegram popup */
    telegramLoginPopupHint: string;
    /** Mini app / bot: sign-in happens on the website */
    telegramAuthOnSiteTitle: string;
    telegramAuthOnSiteBody: string;
    telegramAuthOnSiteButton: string;
  };
  welcome: {
    title: string;
    subtitle: string;
    continue: string;
  };
  home: {
    premiumPlatform: string;
    heroTitle1: string;
    heroTitle2: string;
    heroDescription: string;
    viewStrategies: string;
    getStarted: string;
    signIn: string;
    numbersCovered: string;
    progressionSteps: string;
    straightUpPayout: string;
    howItWorks: string;
    threeStepsTitle1: string;
    threeStepsTitle2: string;
    howItWorksDescription: string;
    /** Green table screenshot caption under "How it works" on home */
    howItWorksIllustrationCaption: string;
    watchDemoVideo: string;
    watchDemoVideoHint: string;
    demoVideoDialogTitle: string;
    demoVideoDialogDescription: string;
    demoVideoUnsupported: string;
    chooseStrategy: string;
    chooseStrategyDesc: string;
    enterNumbers: string;
    enterNumbersDesc: string;
    trackResults: string;
    trackResultsDesc: string;
    whyChooseUs: string;
    builtForTitle1: string;
    builtForTitle2: string;
    /** Lead paragraph under "Built for serious players" on home */
    builtForLead: string;
    versionedStrategies: string;
    versionedStrategiesDesc: string;
    smartProgression: string;
    smartProgressionDesc: string;
    cooldownProtection: string;
    cooldownProtectionDesc: string;
    unitBasedEconomy: string;
    unitBasedEconomyDesc: string;
    readyToElevate: string;
    ctaDescription: string;
    startPlaying: string;
    createFreeAccount: string;
    footerDisclaimer: string;
  };
  dashboard: {
    title: string;
    welcomeBack: string;
    unitBalance: string;
    purchasedStrategies: string;
    activeSessions: string;
    topUp: string;
    browse: string;
    play: string;
    /** Short CTA on dashboard active-sessions card (link to /play) */
    goToPlay: string;
    recentPurchases: string;
    gameSessions: string;
    viewAll: string;
    noPurchasesYet: string;
    noSessionsYet: string;
    units: string;
  };
  strategies: {
    title: string;
    subtitle: string;
    price: string;
    recCount: string;
    /** Label for count of recommended numbers (locale-correct abbreviations, e.g. рек. = рекомендованных) */
    recNumbersCount: string;
    winLimit: string;
    owned: string;
    availableIn: string;
    remainingTime: string;
    inactive: string;
    buy: string;
    forUnits: string;
    noStrategiesAvailable: string;
    checkBackLater: string;
    purchasedSuccessfully: string;
    purchaseFailed: string;
    infoDescription: string;
    /** aria-label / region label for strategy description hint (?) button */
    descriptionHintAria: string;
    /** CTA to /play (purchased strategies) */
    goToPlay: string;
    playedStrategiesTitle: string;
    /** Toast after clearing played-out strategies list */
    historyClearedToast: string;
    /** aria-label / title for clear-history control */
    clearPlayedHistoryLabel: string;
    strategyActive: string;
    maxWinsShort: string;
    chipsWonShort: string;
    availableUntilBuy: string;
    /** Strategies list: price sort control */
    priceSortLabel: string;
    priceSortLowToHigh: string;
    priceSortHighToLow: string;
  };
  tariffsPage: {
    title: string;
    subtitle: string;
    /** 1 unit = 1 USD parity line below subtitle */
    unitUsdNote: string;
    buyCta: string;
    payHint: string;
    /** Shown under Buy when user is logged in (guests see payHint). */
    buyLoggedInHint: string;
    empty: string;
    /** Clickable label before the (?) hint on tariff cards */
    descriptionTrigger: string;
  };
  topup: {
    title: string;
    subtitle: string;
    currentBalance: string;
    paymentMethod: string;
    methodCard: string;
    methodCrypto: string;
    methodAdmin: string;
    methodAdminDeduction: string;
    methodStrategyPurchase: string;
    amountToAdd: string;
    /** Placeholders: {card}, {crypto} */
    minimumByPayment: string;
    history: string;
    noTopupsYet: string;
    unitsAdded: string;
    topupFailed: string;
    units: string;
    cardBindingStub: string;
    cardBrandLabel: string;
    cardLast4Label: string;
  };
  paymentCheckout: {
    title: string;
    subtitle: string;
    amountLabel: string;
    chooseMethod: string;
    payCard: string;
    payCrypto: string;
    continueCrypto: string;
    confirmCard: string;
    cryptoHint: string;
    configRequiredTitle: string;
    configRequiredBody: string;
    dvnetError: string;
    back: string;
    /** Placeholder {min} — minimum units to open this page */
    invalidAmount: string;
    /** Placeholder {n} */
    minForCard: string;
    /** Placeholders {n} units, {rub} ₽, {minRub} provider minimum */
    minForFreeflowCard: string;
    /** Placeholder {n} */
    minForCrypto: string;
    continueHint: string;
    cardUnavailable: string;
    /** Shown when card is selected: payment disabled, no redirect */
    cardDisabledNotice: string;
    continueCardStub: string;
    cardStubTitle: string;
    cardStubDescription: string;
    cardStubOk: string;
    /** Sub-choice when bank card is selected */
    chooseCardProvider: string;
    /** DOKU card checkout option (RU: instrumental case in locale file) */
    bankCreditCard: string;
    /** Currencies shown next to DOKU card option */
    bankCreditCardCurrencies: string;
    freeflowPayTitle: string;
    freeflowPaySubtitle: string;
    freeflowAmount: string;
    freeflowTransferHint: string;
    freeflowCardNumber: string;
    freeflowHolder: string;
    freeflowBank: string;
    freeflowPhone: string;
    freeflowAccount: string;
    freeflowComment: string;
    freeflowExpires: string;
    freeflowAfterPay: string;
    freeflowDone: string;
    freeflowCrossBorder: string;
  };
  promoPopup: {
    title: string;
    badge: string;
    /** Placeholder {percent} */
    message: string;
    cta: string;
    close: string;
    yourCode: string;
    timerLabel: string;
    /** Placeholder {min} */
    infoMinTopup: string;
    /** Placeholder {percent} */
    infoBonus: string;
    infoLimited: string;
    infoAriaLabel: string;
  };
  play: {
    title: string;
    subtitle: string;
    step: string;
    betSize: string;
    chipsPerNumber: string;
    stopSession: string;
    balance: string;
    /** Session chips gained (label on play screen) */
    chipsReceived: string;
    winLimit: string;
    /** Shown when strategy has no chip win cap (win_limit 0) */
    winLimitNone: string;
    recommendedNumbers: string;
    betEach: string;
    total: string;
    chips: string;
    enterWinningNumber: string;
    highlightedRecommended: string;
    /** 15-number special mode: ladder line */
    fifteenLadder: string;
    fifteenMultiplier: string;
    fifteenMissToDouble: string;
    fifteenModeShort: string;
    fifteenModeInfo: string;
    fifteenAnchor: string;
    fifteenAnchorPrev: string;
    fifteenAnchorNext: string;
    highlightedFifteenMode: string;
    roundHistory: string;
    clearRoundHistory: string;
    roundHistoryCleared: string;
    nums: string;
    win: string;
    miss: string;
    startSession: string;
    resumeSession: string;
    cooldownActive: string;
    noStrategiesAvailable: string;
    purchaseFirst: string;
    cannotStartSession: string;
    sessionStopped: string;
    youWon: string;
    sessionEnded: string;
    congratsWinLimit: string;
    /** Modal when session ends with max wins (status WON), not manual stop */
    maxWinsCompleteTitle: string;
    maxWinsCompleteDescription: string;
    maxWinsCompleteCta: string;
    error: string;
    winsProgressLabel: string;
    ofWord: string;
    recommendedChipReserve: string;
    /** Shown on small screens in portrait: suggest rotating for table layout */
    landscapeHint: string;
    /** Undo last mistaken number input (limit enforced server-side; not shown until exceeded). */
    undoLastStepTitle: string;
    undoLimitExceeded: string;
    /** Fullscreen intro: dismiss and play in portrait */
    landscapePromptClose: string;
    rouletteFirst12: string;
    rouletteSecond12: string;
    rouletteThird12: string;
    rouletteLow: string;
    rouletteEven: string;
    rouletteOdd: string;
    rouletteHigh: string;
    /** Admin-only: remove playable purchase from /play without finishing session */
    adminRemovePlayablePurchase: string;
    adminPlayablePurchaseRemoved: string;
    removePlayablePurchaseAria: string;
    discardPurchaseTitle: string;
    discardPurchaseMessage: string;
    discardPurchaseConfirm: string;
    discardPurchaseCancel: string;
    discardPurchaseSuccess: string;
  };
  accountPage: {
    subtitle: string;
    passwordSection: string;
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
    save: string;
    emailSaved: string;
    paymentUpdated: string;
    emailSet: string;
    emailNotSet: string;
    emailFieldLabel: string;
    saveEmail: string;
    phoneFieldLabel: string;
    paymentSection: string;
    preferredMethod: string;
    methodCardShort: string;
    methodCryptoShort: string;
    cardBindingStub: string;
    cardBrandLabel: string;
    cardLast4Label: string;
    currentValue: string;
    fillAllFields: string;
    passwordsMismatch: string;
    passwordUpdated: string;
    phoneSet: string;
    phoneNotSet: string;
    savePhone: string;
    phoneSaved: string;
    contactVerifyTitle: string;
    contactVerifyHint: string;
    verificationCodePlaceholder: string;
    confirmWithCode: string;
    codeSentToast: string;
    referralSection: string;
    referralCodeLabel: string;
    referralCopy: string;
    referralCopied: string;
    referralInvited: string;
    referralQualifiedFirstTopup: string;
    referralEarned: string;
    referralNextBonus: string;
    /** Placeholders: {tier}, {bonus}, {total} — pre-formatted numbers */
    referralNextBonusFormula: string;
    referralTierNote: string;
    referralCopyLink: string;
    referralLinkCopied: string;
    /** Paste-friendly invite; include literal “{url}” for the registration link. */
    referralShareClipboard: string;
  };
  support: {
    contactSupport: string;
    comingSoon: string;
    chatIntro: string;
    chatPlaceholder: string;
    send: string;
    writing: string;
    writeToSupport: string;
    contactFormHint: string;
    yourName: string;
    yourEmail: string;
    yourMessage: string;
    phoneOptional: string;
    submitToTeam: string;
    messageSent: string;
    aiUnavailable: string;
    chatError: string;
    suggestedContact: string;
  };
  adminFinances: {
    title: string;
    subtitle: string;
    search: string;
    searchPlaceholder: string;
    method: string;
    methodAll: string;
    dateFrom: string;
    dateTo: string;
    topups: string;
    empty: string;
    receivedSummary?: string;
    totalSummary?: string;
    mempoolTitle?: string;
    /** Label above mempool status filter (same pattern as `method`). */
    mempoolStatus?: string;
    mempoolStatusAll?: string;
    mempoolStatusPending?: string;
    mempoolStatusConfirmed?: string;
    mempoolUserPrefix?: string;
    mempoolNoUser?: string;
    mempoolNoEvents?: string;
    mempoolTopupPrefix?: string;
    /** Top-up list filter: credit / settlement status */
    topupCreditLabel?: string;
    topupCreditSuccess?: string;
    topupCreditPending?: string;
    topupCreditExpired?: string;
    /** Summary badge when filter is pending / expired */
    pendingSummary?: string;
    expiredSummary?: string;
    /** "{month}" is replaced with a long month + year in the active locale */
    totalSummaryForMonth?: string;
    topupStatusConfirmed?: string;
    topupStatusPending?: string;
    topupStatusExpired?: string;
  };
  adminUsers: {
    delete: string;
    block: string;
    unblock: string;
    addUnits: string;
    addUnitsTo: string;
    deductUnits: string;
    deductUnitsFrom: string;
    deduct: string;
    unitsDeducted: string;
    insufficientBalance: string;
    currentBalance: string;
    amountLabel: string;
    add: string;
    searchPlaceholder: string;
    balanceLabel: string;
    joinedLabel: string;
    noUsersTitle: string;
    noUsersMatch: string;
    noUsersYet: string;
    onlineNow: string;
    onlineWindow: (seconds: number) => string;
    /** When user has no email/phone but has Telegram id (no @username on file). */
    telegramLoginById: (telegramUserId: string) => string;
    blockDialogTitle: string;
    blockDialogHint: string;
    durationLabel: string;
    duration1d: string;
    duration3d: string;
    duration1w: string;
    duration1m: string;
    durationForever: string;
    blockSubmit: string;
    deleteConfirmTitle: string;
    deleteConfirmMessage: string;
    cancel: string;
    blockedUntil: string;
    userDeleted: string;
    userBlocked: string;
    userUnblocked: string;
    unitsAdded: string;
    userStatistics: string;
    userStrategyManagement: string;
    purchaseHistoryTitle: string;
    purchaseHistoryEmpty: string;
    purchaseHistoryDate: string;
    purchaseHistoryStrategy: string;
    purchaseHistoryVersion: string;
    purchaseHistoryPrice: string;
    purchaseHistoryStatus: string;
    purchaseHistoryChipsWon: string;
    purchasePlayDetailsTitle: string;
    purchasePlayDetailsMore: string;
    purchasePlayDetailsEmpty: string;
    purchasePlayDetailsRound: string;
    purchasePlayDetailsEnteredNumber: string;
    purchasePlayDetailsRecommended: string;
    purchasePlayDetailsBet: string;
    purchasePlayDetailsWin: string;
    purchasePlayDetailsMiss: string;
    purchasePlayDetailsSession: string;
    purchasePlayDetailsNoSession: string;
    purchasePlayDetailsChipsNet: string;
    sessionStatusACTIVE: string;
    sessionStatusWON: string;
    sessionStatusLOST: string;
    sessionStatusSTOPPED: string;
    purchaseStatusPlayable: string;
    purchaseStatusUsed: string;
    strategyManagementTitle: string;
    strategyManagementEmpty: string;
    grantStrategySuccess: string;
    revokeStrategySuccess: string;
    grantStrategyAria: string;
    revokeStrategyAria: string;
    userAlreadyHasStrategy: string;
    strategyNotAvailable: string;
    error: string;
  };
  adminReferrals: {
    title: string;
    subtitle: string;
    search: string;
    searchPlaceholder: string;
    selectUserHint: string;
    userList: string;
    detailTitle: string;
    noUsers: string;
    invitedRegistered: string;
    qualifiedFirstTopup: string;
    unitsDirect: string;
    unitsIndirect: string;
    tierLabel: string;
    adminBonusLabel: string;
    totalEffective: string;
    bonusHint: string;
    saveBonus: string;
    bonusSaved: string;
    inviteesTitle: string;
    inviteesEmpty: string;
    firstTopupDone: string;
    firstTopupPending: string;
    referredBy: string;
    code: string;
    error: string;
  };
  adminSettings: {
    title: string;
    ethPerUnit: string;
    ethPerUnitDesc: string;
    minUnitsPurchaseCard: string;
    minUnitsPurchaseCrypto: string;
    availableStrategiesPercent: string;
    availableStrategiesPercentDesc: string;
    dailyResetTimeUtc: string;
    freeStrategyWinLimit: string;
    maxWinsPerStrategy: string;
    maxWinsPerStrategyDesc: string;
    treasuryEthAddress: string;
    promoPopupEnabled: string;
    promoPopupDelaySeconds: string;
    promoPopupDelaySecondsDesc: string;
    firstTopupBonusPercent: string;
    firstTopupBonusPercentDesc: string;
    save: string;
    saved: string;
    error: string;
  };
  adminStrategies: {
    title: string;
    create: string;
    edit: string;
    createTitle: string;
    editTitle: string;
    strategyName: string;
    strategyNamePlaceholder: string;
    description: string;
    descriptionPlaceholder: string;
    priceUnits: string;
    recommendedCount: string;
    /** Bet ladder hint next to preset in admin select */
    recommendedCountTwoProgression: string;
    recommendedCountThreeProgression: string;
    recommendedCountFiveProgression: string;
    recommendedCountSixProgression: string;
    recommendedCountNineProgression: string;
    recommendedCountTwelveProgression: string;
    recommendedCountFifteenProgression: string;
    /** Shown under recommended count when 15 is selected */
    recommendedFifteenModeHint: string;
    winLimit: string;
    maxWonChipsCheckbox: string;
    maxWonChipsHint: string;
    maxWonChipsAmount: string;
    maxWins: string;
    repurchaseCooldownHours: string;
    repurchaseCooldownHoursHint: string;
    rulesHelp: string;
    rulePlaceholder: string;
    saveNewVersion: string;
    createSubmit: string;
    updated: string;
    created: string;
    deleted: string;
    delete: string;
    active: string;
    inactive: string;
    pause: string;
    resume: string;
    paused: string;
    resumed: string;
    noStrategiesTitle: string;
    noStrategiesDesc: string;
    error: string;
    addTable: string;
    tableNameDefault: string;
    selectTable: string;
    removeTable: string;
    tableName: string;
    resetTimerDialogTitle: string;
    resetTimerAction: string;
    resetTimerMenuLabel: string;
    resetTimerNoUsers: string;
    resetTimerSuccess: string;
    playStatsTitle: string;
    playStatsHint: string;
    playStatsStrategy: string;
    playStatsSessions: string;
  };
  common: {
    loading: string;
    error: string;
    notFound: string;
    pageNotFound: string;
  };
};

/** Склонение «фишка» для русского: 1 фишка, 2 фишки, 5 фишек */
export function chipsWordRu(n: number): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return "фишка";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return "фишки";
  return "фишек";
}
