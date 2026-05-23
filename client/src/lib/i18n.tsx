import { createContext, useContext, useState, useCallback, useEffect } from "react";
import { translationsId } from "./translations-id";
import { translationsTr } from "./translations-tr";

export type Language = "en" | "ru" | "es" | "fr" | "de" | "pt" | "zh" | "id" | "tr";

export const LANGUAGES: { code: Language; name: string; nativeName: string }[] = [
  { code: "en", name: "English", nativeName: "English" },
  { code: "ru", name: "Russian", nativeName: "Русский" },
  { code: "es", name: "Spanish", nativeName: "Español" },
  { code: "fr", name: "French", nativeName: "Français" },
  { code: "de", name: "German", nativeName: "Deutsch" },
  { code: "pt", name: "Portuguese", nativeName: "Português" },
  { code: "zh", name: "Chinese", nativeName: "中文" },
  { code: "id", name: "Indonesian", nativeName: "Bahasa Indonesia" },
  { code: "tr", name: "Turkish", nativeName: "Türkçe" },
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

const en: TranslationKeys = {
  nav: {
    home: "Home",
    dashboard: "Dashboard",
    strategies: "Strategies",
    tariffs: "Pricing",
    tables: "Tables",
    play: "Use",
    topUp: "Top Up",
    settings: "Settings",
    finances: "Finances",
    users: "Users",
    referrals: "Referrals",
    reviews: "Reviews",
    admin: "Admin",
    account: "Account",
    logOut: "Log Out",
    premium: "Premium",
  },
  billing: {
    unitUsdParity:
      "1 unit = 1 USD. Checkout shows US dollars; the same amount is added to your balance as units.",
    unitIdrParity:
      "1 unit = 18200 IDR: Checkout amount is in IDR; the same number of units is credited to your balance.",
    unitRubParity:
      "1 unit = {multiplier} RUB: checkout amount is in rubles; the same number of units is credited to your balance.",
  },
  auth: {
    signIn: "Sign In",
    register: "Register",
    email: "Email",
    password: "Password",
    emailPlaceholder: "you@example.com",
    passwordPlaceholder: "Enter password",
    passwordRegisterPlaceholder: "Min 6 chars, letter + number",
    createAccount: "Create Account",
    loginFailed: "Login failed",
    registrationFailed: "Registration failed",
    signInToAccess: "Sign in to access premium strategies",
    acceptLegalPrefix: "I confirm that I accept the",
    privacyPolicy: "Privacy Policy",
    publicOffer: "Public Offer",
    disclaimerDoc: "Disclaimer",
    andWord: "and",
    disclaimer: "For informational and entertainment purposes only.",
    forgotPassword: "Forgot password?",
    sendResetCode: "Send code",
    testResetCode: "Test code",
    resetCodeLabel: "Code",
    nextStep: "Next",
    confirmPasswordLabel: "Confirm password",
    changePasswordSubmit: "Change password",
    resetCodeSentStubTitle: "Code sent (stub)",
    resetCodeSentStubDesc: "Enter the code from the message.",
    resetSendFailedTitle: "Failed to send code",
    passwordChangedTitle: "Password updated",
    passwordChangedReturnSignIn: "Password updated. Returning to sign in...",
    passwordResetConfirmFailed: "Password reset failed",
    passwordTooShort: "Password is too short",
    passwordsMismatch: "Passwords do not match",
    phone: "Phone",
    phonePlaceholder: "+1…",
    showPassword: "Show password",
    hidePassword: "Hide password",
    referralCodeOptional: "Referral code (optional)",
    referralCodePlaceholder: "10 characters, a–z and 0–9",
    welcomeBonusCodeOptional: "Bonus code (optional)",
    welcomeBonusCodePlaceholder: "9 characters, A–Z and 0–9",
    oauthDivider: "Or continue with",
    oauthLegalRequired: "Check the box above to accept the legal terms, then choose a sign-in method.",
    oauthAuthFailed: "Sign-in failed",
    googleSignIn: "Continue with Google",
    appleSignIn: "Continue with Apple",
    telegramDivider: "Or continue with",
    telegramLegalRequired: "Check the box above to accept the legal terms, then choose a sign-in method.",
    telegramAuthFailed: "Sign-in failed",
    telegramSignIn: "Sign in with Telegram",
    telegramLoginPopupHint: "A secure Telegram window will open to sign you in.",
  },
  home: {
    premiumPlatform: "Premium Roulette Analyzer",
    heroTitle1: "Real-time number recommendations.",
    heroTitle2: "Strategies for professionals.",
    heroDescription: "Access expert-curated strategies with intelligent number recommendations. Elevate your game with data-driven insights and professional bet management.",
    viewStrategies: "View Strategies",
    getStarted: "Get Started",
    signIn: "Sign In",
    numbersCovered: "Numbers Covered",
    progressionSteps: "Progression Steps",
    straightUpPayout: "Payout",
    howItWorks: "How It Works",
    threeStepsTitle1: "Three Steps to",
    threeStepsTitle2: "Smarter Play",
    howItWorksDescription: "Our platform delivers strategy-driven recommendations based on real roulette outcomes, helping you make informed decisions with confidence.",
    howItWorksIllustrationCaption:
      "Illustration: the green table where you enter winning numbers and see highlighted recommendations.",
    chooseStrategy: "Choose Strategy",
    chooseStrategyDesc: "Browse expert-curated strategies, each offering unique number recommendations tailored to every roulette outcome.",
    enterNumbers: "Enter Numbers",
    enterNumbersDesc: "Input the last winning number from your roulette table and receive intelligent bet recommendations instantly.",
    trackResults: "Track Results",
    trackResultsDesc: "Monitor your performance in real time with detailed analytics on your balance, win rate, and progression.",
    whyChooseUs: "Why Choose Us",
    builtForTitle1: "Built for",
    builtForTitle2: "Serious Players",
    builtForLead:
      "Roulette strategies used by over 1,000 people to play with a system—not just luck.",
    versionedStrategies: "Versioned Strategies",
    versionedStrategiesDesc: "Every strategy update creates a new version. Your purchased version remains unchanged and playable.",
    smartProgression: "Smart Progression",
    smartProgressionDesc: "27-step bet progression system with configurable win and stop limits to protect your balance.",
    cooldownProtection: "Cooldown Protection",
    cooldownProtectionDesc: "24-hour cooldown between sessions prevents impulsive play and encourages disciplined strategy use.",
    unitBasedEconomy: "Unit-Based Economy",
    unitBasedEconomyDesc:
      "Purchase and manage strategies using internal units (1 unit = 1 US dollar). Top up your wallet and invest in strategies that work.",
    readyToElevate: "Ready to Elevate Your Game?",
    ctaDescription: "Join the platform trusted by players who take their roulette strategy seriously. Start with expert recommendations today.",
    startPlaying: "Start Playing",
    createFreeAccount: "Create Free Account",
    footerDisclaimer: "For informational and entertainment purposes only. Play responsibly.",
  },
  dashboard: {
    title: "Dashboard",
    welcomeBack: "Welcome back",
    unitBalance: "Unit Balance",
    purchasedStrategies: "Purchased Strategies",
    activeSessions: "Active Sessions",
    topUp: "Top Up",
    browse: "Browse",
    play: "Use",
    goToPlay: "Go",
    recentPurchases: "Recent Purchases",
    gameSessions: "Game Sessions",
    viewAll: "View All",
    noPurchasesYet: "No purchases yet",
    noSessionsYet: "No sessions yet",
    units: "units",
  },
  strategies: {
    title: "Available Strategies",
    subtitle: "Select strategies to purchase with your units",
    price: "Price",
    recCount: "Rec. Count",
    recNumbersCount: "No. of rec. nos.",
    winLimit: "Win Limit",
    owned: "Purchased",
    availableIn: "Until next purchase",
    remainingTime: "Remaining time",
    inactive: "Inactive",
    buy: "Buy",
    forUnits: "for",
    noStrategiesAvailable: "No Strategies Available",
    checkBackLater: "Check back later for new strategies.",
    purchasedSuccessfully: "Strategies purchased successfully",
    purchaseFailed: "Purchase failed",
    infoDescription: "This strategy updates recommended numbers and bet step after each spin input. Follow the sequence and record each result for stable progression behavior.",
    descriptionHintAria: "Strategy description",
    goToPlay: "Use",
    playedStrategiesTitle: "Played-out strategies",
    historyClearedToast: "History cleared",
    clearPlayedHistoryLabel: "Clear played strategies history",
    strategyActive: "Active",
    maxWinsShort: "Max wins",
    chipsWonShort: "Chips won",
    availableUntilBuy: "Until next purchase",
    priceSortLabel: "Sort by price",
    priceSortLowToHigh: "Low to high",
    priceSortHighToLow: "High to low",
  },
  tariffsPage: {
    title: "Pricing",
    subtitle:
      "Current prices for strategies that are on sale right now. The list matches the Strategies shop and updates when the catalog changes.",
    unitUsdNote:
      "1 unit = 1 USD ($): At checkout amounts are shown in US dollars; your balance is credited with the same number of units.",
    buyCta: "Buy",
    payHint: "Sign up or log in, then top up your balance and buy strategies in your account.",
    buyLoggedInHint: "Opens the Strategies page — buy there using your balance.",
    empty: "No strategies are listed at the moment. Please check back later.",
    descriptionTrigger: "Description",
  },
  topup: {
    title: "Top Up Units",
    subtitle: "Add units to your balance to purchase strategies",
    currentBalance: "Current Balance",
    paymentMethod: "Payment method",
    methodCard: "Bank card",
    methodCrypto: "Crypto",
    methodAdmin: "Admin adjustment",
    amountToAdd: "Amount to add",
    minimumByPayment:
      "Minimum to pay: by card: {card} units. By cryptocurrency: {crypto}.",
    history: "Top-up History",
    noTopupsYet: "No top-ups yet",
    unitsAdded: "Units added to your balance",
    topupFailed: "Top-up failed",
    units: "units",
    cardBindingStub: "Card binding (stub)",
    cardBrandLabel: "Brand",
    cardLast4Label: "Last 4 digits",
  },
  paymentCheckout: {
    title: "Payment",
    subtitle: "Choose bank card or cryptocurrency",
    amountLabel: "Top-up amount",
    chooseMethod: "Payment method",
    payCard: "Bank card",
    payCrypto: "Cryptocurrency",
    continueCrypto: "Continue to crypto payment",
    confirmCard: "Top up balance",
    cryptoHint:
      "You will be redirected to DV.net to complete payment, then returned to this site.",
    configRequiredTitle: "Crypto payment is not available",
    configRequiredBody:
      "Configure either DVNET_PAY_STORE_PREFIX (payment form without API, from your DV.net dashboard) or DVNET_API_BASE + DVNET_API_KEY, and webhooks. Ask the administrator on the host (e.g. Render).",
    dvnetError: "Could not create crypto payment",
    back: "Back",
    invalidAmount: "Invalid amount. Minimum to open checkout: {min} units.",
    minForCard: "Minimum for card payment: {n} units.",
    minForFreeflowCard:
      "FreeFlow (₽): minimum {n} units ({rub} ₽). Payment provider requires at least {minRub} ₽ per transaction.",
    minForCrypto: "Minimum for crypto payment: {n} units.",
    continueHint: "Enter the amount and tap + to choose card or crypto on the next step.",
    cardUnavailable: "Card payment is temporarily unavailable.",
    cardDisabledNotice: "Bank card payment is not available at the moment.",
    continueCardStub: "Continue",
    cardStubTitle: "Card payment",
    cardStubDescription: "Currently in development.",
    cardStubOk: "OK",
    chooseCardProvider: "How to pay by card",
    freeflowPayTitle: "Complete your payment",
    freeflowPaySubtitle: "Transfer the exact amount using the details below",
    freeflowAmount: "Amount to pay",
    freeflowTransferHint:
      "Send the payment via your bank app (SBP or transfer). Units are credited automatically after confirmation.",
    freeflowCardNumber: "Card number",
    freeflowHolder: "Recipient name",
    freeflowBank: "Bank",
    freeflowPhone: "Phone (SBP)",
    freeflowAccount: "Account",
    freeflowComment: "Payment comment",
    freeflowExpires: "Pay before {time}",
    freeflowAfterPay:
      "After payment, return to the site. Balance updates when the payment provider confirms the transfer.",
    freeflowDone: "I have paid",
    freeflowCrossBorder: "Cross-border transfer country",
  },
  promoPopup: {
    title: "Welcome deposit bonus",
    badge: "Welcome deposit bonus",
    message: "{percent}% bonus units on deposit with your first top-up.",
    cta: "Claim",
    close: "Close",
    yourCode: "Your promo code",
    timerLabel: "Time left",
    infoMinTopup: "*Minimum top-up: {min} units",
    infoBonus: "*+{percent}% on deposit",
    infoLimited: "*Limited offer",
    infoAriaLabel: "Offer terms",
  },
  play: {
    title: "Use a strategy",
    subtitle: "Select a purchased strategy to start a session",
    step: "Step",
    betSize: "Bet Size",
    chipsPerNumber: "chips per number",
    stopSession: "Stop Session",
    balance: "Balance",
    chipsReceived: "Chips received",
    winLimit: "Win Limit",
    winLimitNone: "No limit",
    recommendedNumbers: "Recommended Numbers",
    betEach: "chip(s) each",
    total: "Total",
    chips: "chips",
    enterWinningNumber: "Enter Winning Number",
    highlightedRecommended: "Highlighted numbers are recommended bets",
    fifteenLadder: "Ladder",
    fifteenMultiplier: "Multiplier",
    fifteenMissToDouble: "Misses to double mult.",
    fifteenModeShort: "number mode",
    fifteenModeInfo:
      "You cover all 15 numbers on the table. Only three “main” numbers are shown here; use the anchor to choose which three get the strongest highlight.",
    fifteenAnchor: "Anchor (index of first main number)",
    fifteenAnchorPrev: "Decrease anchor index",
    fifteenAnchorNext: "Increase anchor index",
    highlightedFifteenMode:
      "Strong highlight: three main numbers. Softer highlight: the other 12 covered numbers.",
    roundHistory: "Round History",
    clearRoundHistory: "Clear round history",
    roundHistoryCleared: "Round history cleared",
    nums: "nums",
    win: "Win",
    miss: "Miss",
    startSession: "Start Session",
    resumeSession: "Continue session",
    cooldownActive: "Cooldown Active",
    noStrategiesAvailable: "No Strategies Available",
    purchaseFirst: "Purchase a strategy first to start using it.",
    cannotStartSession: "Cannot start session",
    sessionStopped: "Session stopped",
    youWon: "You Won!",
    sessionEnded: "Session Ended",
    congratsWinLimit: "Congratulations! Balance reached win limit.",
    maxWinsCompleteTitle: "Maximum wins reached",
    maxWinsCompleteDescription:
      "You have reached the maximum number of wins for this strategy. The session has ended and the strategy is marked as completed.",
    maxWinsCompleteCta: "To strategies",
    error: "Error",
    winsProgressLabel: "Wins",
    ofWord: "of",
    recommendedChipReserve: "Recommended chip reserve",
    landscapeHint:
      "Rotate your phone to landscape for a clearer view of the table and bet combinations.",
    undoLastStepTitle: "Go back to the previous round",
    undoLimitExceeded: "You have used all allowed take-backs for this session.",
    landscapePromptClose: "Close",
    rouletteFirst12: "1st 12",
    rouletteSecond12: "2nd 12",
    rouletteThird12: "3rd 12",
    rouletteLow: "1-18",
    rouletteEven: "EVEN",
    rouletteOdd: "ODD",
    rouletteHigh: "19-36",
    adminRemovePlayablePurchase: "Remove this test purchase (admin)",
    adminPlayablePurchaseRemoved: "Purchase removed from your list",
    removePlayablePurchaseAria: "Remove strategy from list",
    discardPurchaseTitle: "Remove strategy?",
    discardPurchaseMessage:
      "Do you confirm removing this strategy? After removal you will not be able to use or restore it.",
    discardPurchaseConfirm: "I confirm",
    discardPurchaseCancel: "Cancel",
    discardPurchaseSuccess: "Strategy removed from your list",
  },
  accountPage: {
    subtitle: "Manage account, password and payment",
    passwordSection: "Change password",
    currentPassword: "Current password",
    newPassword: "New password",
    confirmPassword: "Confirm password",
    save: "Save",
    emailSaved: "Email saved",
    paymentUpdated: "Payment method updated",
    emailSet: "set",
    emailNotSet: "not set",
    emailFieldLabel: "Email",
    saveEmail: "Save email",
    phoneFieldLabel: "Phone",
    paymentSection: "Payment method",
    preferredMethod: "Preferred method",
    methodCardShort: "Card",
    methodCryptoShort: "Crypto",
    cardBindingStub: "Card binding (stub)",
    cardBrandLabel: "Brand",
    cardLast4Label: "Last 4 digits",
    currentValue: "Current",
    fillAllFields: "Fill all fields",
    passwordsMismatch: "Passwords do not match",
    passwordUpdated: "Password updated",
    phoneSet: "linked",
    phoneNotSet: "not set",
    savePhone: "Save phone",
    phoneSaved: "Phone updated",
    contactVerifyTitle: "Confirm change",
    contactVerifyHint: "We sent a verification code. Enter it below.",
    verificationCodePlaceholder: "6-digit code",
    confirmWithCode: "Confirm",
    codeSentToast: "Code sent — enter it in the dialog",
    referralSection: "Referrals",
    referralCodeLabel: "Your code",
    referralCopy: "Copy",
    referralCopied: "Copied",
    referralQualifiedFirstTopup: "Referrals with first top-up (bonus tier)",
    referralInvited: "Registered with your code only",
    referralEarned: "Units earned from referrals",
    referralNextBonus: "Your % on the next referral’s first top-up",
    referralNextBonusFormula: "{tier}% (tier) + {bonus}% (promotion) = {total}%",
    referralTierNote:
      "Tier steps use only referrals after their first confirmed top-up: 2% by default; 3% from the 10th; 5% from the 25th; 10% from the 50th. Multi-level: when your invitees refer others, you can earn a small extra share (about 0.75% / 0.4% / 0.2%) of those downstream users’ first top-up, up the chain.",
    referralCopyLink: "Copy invite link",
    referralLinkCopied: "Invite link copied",
    referralShareClipboard: "Use my referral link to sign up at spin-strategy.io:\n{url}",
  },
  support: {
    contactSupport: "Contact support",
    comingSoon: "Support is coming soon",
    chatIntro:
      "Ask about the platform, units, strategies, or how sessions work. For payment issues or complex requests, use the form below — we reply at info@spin-strategy.io.",
    chatPlaceholder: "Type your question…",
    send: "Send",
    writing: "Thinking…",
    writeToSupport: "Write to support",
    contactFormHint: "We’ll email your message to our team. You can edit the text below.",
    yourName: "Name",
    yourEmail: "Email",
    yourMessage: "Message",
    phoneOptional: "Phone (optional)",
    submitToTeam: "Send message",
    messageSent: "Message sent. We’ll get back to you soon.",
    aiUnavailable:
      "The assistant is not configured on this server. Please use the form below — we’ll respond by email.",
    chatError: "Could not get a reply. Try again or use the form below.",
    suggestedContact: "If this doesn’t help, contact us using the form.",
  },
  adminFinances: {
    title: "Finances",
    subtitle: "Track top-ups and credits",
    search: "Search",
    searchPlaceholder: "Search by email or phone...",
    method: "Method",
    methodAll: "All",
    dateFrom: "From",
    dateTo: "To",
    topups: "Top-ups",
    empty: "No transactions yet",
    receivedSummary: "Received",
    totalSummary: "Total",
    mempoolTitle: "DV.net Mempool",
    mempoolStatus: "Status",
    mempoolStatusAll: "All statuses",
    mempoolStatusPending: "Pending confirmation",
    mempoolStatusConfirmed: "Confirmed",
    mempoolUserPrefix: "user",
    mempoolNoUser: "no user",
    mempoolNoEvents: "No mempool events for selected period",
    mempoolTopupPrefix: "topup",
    topupCreditLabel: "Credit status",
    topupCreditSuccess: "Successful",
    topupCreditPending: "Pending",
    topupCreditExpired: "Cancelled",
    pendingSummary: "Pending",
    expiredSummary: "Cancelled",
    totalSummaryForMonth: "Total for {month}",
    topupStatusConfirmed: "Confirmed",
    topupStatusPending: "Pending",
    topupStatusExpired: "Expired",
  },
  adminUsers: {
    delete: "Delete",
    block: "Block",
    unblock: "Unblock",
    addUnits: "Add Units",
    addUnitsTo: "Add units to",
    deductUnits: "Deduct units",
    deductUnitsFrom: "Deduct units from",
    deduct: "Deduct",
    unitsDeducted: "Units deducted",
    insufficientBalance: "Insufficient balance",
    currentBalance: "Current balance",
    amountLabel: "Amount",
    add: "Add",
    searchPlaceholder: "Search by email or phone...",
    balanceLabel: "Balance",
    joinedLabel: "Joined",
    noUsersTitle: "No Users Found",
    noUsersMatch: "No users match your search.",
    noUsersYet: "No registered users yet.",
    onlineNow: "Online now",
    onlineWindow: (seconds) => `last ${seconds}s`,
    telegramLoginById: (id) => `Telegram · ${id}`,
    blockDialogTitle: "Block user",
    blockDialogHint: "Select block duration:",
    durationLabel: "Duration",
    duration1d: "1 day",
    duration3d: "3 days",
    duration1w: "1 week",
    duration1m: "1 month",
    durationForever: "Forever",
    blockSubmit: "Block",
    deleteConfirmTitle: "Delete user?",
    deleteConfirmMessage: "Are you sure you want to delete this user? All user data will be permanently removed.",
    cancel: "Cancel",
    blockedUntil: "Blocked until",
    userDeleted: "User deleted",
    userBlocked: "User blocked",
    userUnblocked: "User unblocked",
    unitsAdded: "Units added",
    userStatistics: "Statistics",
    userStrategyManagement: "Manage strategies",
    purchaseHistoryTitle: "Strategy purchases",
    purchaseHistoryEmpty: "No purchases recorded.",
    purchaseHistoryDate: "Date",
    purchaseHistoryStrategy: "Strategy",
    purchaseHistoryVersion: "Version",
    purchaseHistoryPrice: "Price (units)",
    purchaseHistoryStatus: "Status",
    purchaseHistoryChipsWon: "Chips won",
    purchasePlayDetailsTitle: "Session play details",
    purchasePlayDetailsMore: "Details",
    purchasePlayDetailsEmpty: "No recorded rounds for this session.",
    purchasePlayDetailsRound: "Round",
    purchasePlayDetailsEnteredNumber: "Winning number entered",
    purchasePlayDetailsRecommended: "Recommended on table",
    purchasePlayDetailsBet: "Bet (per number)",
    purchasePlayDetailsWin: "Win",
    purchasePlayDetailsMiss: "Miss",
    purchasePlayDetailsSession: "Session",
    purchasePlayDetailsNoSession: "No game session is linked to this purchase (or data was removed).",
    purchasePlayDetailsChipsNet: "Net chips (finished run)",
    sessionStatusACTIVE: "Active",
    sessionStatusWON: "Won (limit / goal)",
    sessionStatusLOST: "Lost",
    sessionStatusSTOPPED: "Stopped",
    purchaseStatusPlayable: "In library",
    purchaseStatusUsed: "Used / finished",
    strategyManagementTitle: "Active strategies on the site",
    strategyManagementEmpty: "No active strategies.",
    grantStrategySuccess: "Strategy granted to user",
    revokeStrategySuccess: "Strategy removed from user",
    grantStrategyAria: "Grant strategy",
    revokeStrategyAria: "Remove strategy from user",
    userAlreadyHasStrategy: "User already has this strategy",
    strategyNotAvailable: "Strategy not found or inactive",
    error: "Error",
  },
  adminReferrals: {
    title: "Referrals",
    subtitle: "View invitees, tier + admin promotion %, and multi-level earnings",
    search: "Search",
    searchPlaceholder: "Search by email or phone...",
    selectUserHint: "Pick a user in the list to see details and edit the admin promotion percentage.",
    userList: "Users",
    detailTitle: "Details",
    noUsers: "No users match your search.",
    invitedRegistered: "Registered with their code",
    qualifiedFirstTopup: "With rewarded first top-up",
    unitsDirect: "Units from direct referrals",
    unitsIndirect: "Units from network (multi-level)",
    tierLabel: "Next tier %",
    adminBonusLabel: "% from admin",
    totalEffective: "effective on next direct payout",
    bonusHint: "Added to the ladder tier (e.g. +3 or −1).",
    saveBonus: "Apply",
    bonusSaved: "Referral settings saved",
    inviteesTitle: "Invitees",
    inviteesEmpty: "No invitees yet.",
    firstTopupDone: "First top-up rewarded",
    firstTopupPending: "First top-up not rewarded yet",
    referredBy: "Referred by",
    code: "Referral code",
    error: "Error",
  },
  adminSettings: {
    title: "Site Settings",
    ethPerUnit: "$ per Unit",
    ethPerUnitDesc: "Price of 1 unit in USD",
    minUnitsPurchaseCard: "Minimum units when paying by card",
    minUnitsPurchaseCrypto: "Minimum units when paying with crypto",
    availableStrategiesPercent: "Available Strategies %",
    availableStrategiesPercentDesc: "Percentage of strategies available daily",
    dailyResetTimeUtc: "Daily Reset Time (UTC)",
    freeStrategyWinLimit: "Free Strategy Win Limit",
    maxWinsPerStrategy: "Max Wins per Strategy",
    maxWinsPerStrategyDesc: "How many wins are allowed before strategy session auto-closes",
    treasuryEthAddress: "Treasury ETH Address",
    promoPopupEnabled: "Show promo pop-up",
    promoPopupDelaySeconds: "Pop-up delay (seconds)",
    promoPopupDelaySecondsDesc: "Seconds after opening the site before the promo banner appears (0–120).",
    firstTopupBonusPercent: "First top-up bonus (%)",
    firstTopupBonusPercentDesc: "Extra units credited once on the first card/crypto top-up (100 = double units).",
    save: "Save Settings",
    saved: "Settings saved",
    error: "Error",
  },
  adminStrategies: {
    title: "Manage Strategies",
    create: "Create Strategy",
    edit: "Edit Strategy",
    createTitle: "Create Strategy",
    editTitle: "Edit Strategy",
    strategyName: "Strategy Name",
    strategyNamePlaceholder: "e.g. Classic Strategy",
    description: "Description",
    descriptionPlaceholder: "e.g. Short strategy notes for users",
    priceUnits: "Price (units)",
    recommendedCount: "Recommended Count",
    recommendedCountTwoProgression:
      "51 steps: 10×1, 9×2, 9×4, 9×8, 9×16, 5×35 chips per number",
    recommendedCountThreeProgression: "33 steps, up to 32 chips per number",
    recommendedCountFiveProgression:
      "28 steps; 25–28: 35, 40, 45, 50 chips per number; a miss after step 28 ends the session (loss)",
    recommendedCountSixProgression: "17 steps, up to 32 chips per number",
    recommendedCountNineProgression: "12 steps, up to 32 chips per number",
    recommendedCountTwelveProgression: "10 steps, up to 50 chips per number",
    recommendedCountFifteenProgression: "15 numbers, ladder 1–10, stake ×15 per round",
    recommendedFifteenModeHint:
      "Special 15-number mode: short ladder 1–10 per number, total stake = per-number stake × 15, payout uses straight-up math; multiplier doubles after every 10 consecutive misses. Players can shift which three numbers are “main” via anchor (default index 3). No auto-loss from the classic long ladder final step.",
    winLimit: "Win Limit",
    maxWonChipsCheckbox: "Limit maximum won chips (session balance)",
    maxWonChipsHint:
      "Unchecked by default: no cap for this strategy. When checked, only this strategy version uses the limit you set.",
    maxWonChipsAmount: "Maximum chips (balance)",
    maxWins: "Max Wins",
    repurchaseCooldownHours: "Time until next purchase:",
    repurchaseCooldownHoursHint:
      "Hours before this strategy can be bought again after a purchase (0 = no wait).",
    rulesHelp: "Rules: For each number (0-36), enter recommended numbers (comma-separated)",
    rulePlaceholder: "e.g. 1, 5, 12, 23, 34",
    saveNewVersion: "Update Strategy (New Version)",
    createSubmit: "Create Strategy",
    updated: "Strategy updated",
    created: "Strategy created",
    deleted: "Strategy deleted",
    delete: "Delete",
    active: "Active",
    inactive: "Inactive",
    pause: "Pause",
    resume: "Resume",
    paused: "Paused",
    resumed: "Strategy resumed",
    noStrategiesTitle: "No Strategies",
    noStrategiesDesc: "Create your first roulette strategy.",
    error: "Error",
    addTable: "Add table",
    tableNameDefault: "Table",
    selectTable: "Select table",
    removeTable: "Remove table",
    tableName: "Table name",
    resetTimerDialogTitle: "Reset strategy timer",
    resetTimerAction: "Reset",
    resetTimerMenuLabel: "Reset timer",
    resetTimerNoUsers: "No users found for this search",
    resetTimerSuccess: "Timer reset",
    playStatsTitle: "Play statistics",
    playStatsHint: "Sessions started (each time someone opens a game), across all published versions of the strategy.",
    playStatsStrategy: "Strategy",
    playStatsSessions: "Sessions",
  },
  common: {
    loading: "Loading...",
    error: "Error",
    notFound: "Not Found",
    pageNotFound: "404 Page Not Found",
  },
};

const ru: TranslationKeys = {
  nav: {
    home: "Главная",
    dashboard: "Панель",
    strategies: "Стратегии",
    tariffs: "Тарифы",
    tables: "Таблицы",
    play: "Использовать",
    topUp: "Пополнить",
    settings: "Настройки",
    finances: "Финансы",
    users: "Пользователи",
    referrals: "Рефералы",
    reviews: "Отзывы",
    admin: "Админ",
    account: "Аккаунт",
    logOut: "Выйти",
    premium: "Премиум",
  },
  billing: {
    unitUsdParity:
      "1 юнит = 1 USD ($): При оплате сумма в долларах, на баланс зачисляется равное количество юнитов.",
    unitIdrParity:
      "1 юнит = 18200 IDR: При оплате сумма в IDR, на баланс зачисляется равное количество юнитов.",
    unitRubParity:
      "1 юнит = {multiplier} ₽: при оплате сумма в рублях, на баланс зачисляется равное количество юнитов.",
  },
  auth: {
    signIn: "Войти",
    register: "Регистрация",
    email: "Электронная почта",
    password: "Пароль",
    emailPlaceholder: "you@example.com",
    passwordPlaceholder: "Введите пароль",
    passwordRegisterPlaceholder: "Мин. 6 символов, буква + цифра",
    createAccount: "Создать аккаунт",
    loginFailed: "Ошибка входа",
    registrationFailed: "Ошибка регистрации",
    signInToAccess: "Войдите для доступа к премиум стратегиям",
    acceptLegalPrefix: "Я подтверждаю, что принимаю",
    privacyPolicy: "Политику конфиденциальности",
    publicOffer: "Публичную оферту",
    disclaimerDoc: "Отказ от ответственности",
    andWord: "и",
    disclaimer: "Только для информационных и развлекательных целей.",
    forgotPassword: "Забыли пароль?",
    sendResetCode: "Отправить код",
    testResetCode: "Тестовый код",
    resetCodeLabel: "Код",
    nextStep: "Далее",
    confirmPasswordLabel: "Подтверждение пароля",
    changePasswordSubmit: "Сменить пароль",
    resetCodeSentStubTitle: "Код отправлен (stub)",
    resetCodeSentStubDesc: "Введите код из сообщения.",
    resetSendFailedTitle: "Не удалось отправить код",
    passwordChangedTitle: "Пароль успешно изменён",
    passwordChangedReturnSignIn: "Пароль успешно изменён. Переходим к входу…",
    passwordResetConfirmFailed: "Сброс пароля не удался",
    passwordTooShort: "Пароль слишком короткий",
    passwordsMismatch: "Пароли не совпадают",
    phone: "Телефон",
    phonePlaceholder: "999 123-45-67",
    showPassword: "Показать пароль",
    hidePassword: "Скрыть пароль",
    referralCodeOptional: "Реферальный код (необязательно)",
    referralCodePlaceholder: "10 символов, a–z и 0–9",
    welcomeBonusCodeOptional: "Бонусный код (необязательно)",
    welcomeBonusCodePlaceholder: "9 символов, A–Z и 0–9",
    oauthDivider: "Или войти через",
    oauthLegalRequired:
      "Отметьте согласие с документами в форме выше, затем выберите способ входа.",
    oauthAuthFailed: "Не удалось войти",
    googleSignIn: "Войти через Google",
    appleSignIn: "Войти через Apple",
    telegramDivider: "Или войти через",
    telegramLegalRequired:
      "Отметьте согласие с документами в форме выше, затем выберите способ входа.",
    telegramAuthFailed: "Не удалось войти",
    telegramSignIn: "Войти через Telegram",
    telegramLoginPopupHint: "Откроется окно Telegram для входа.",
  },
  home: {
    premiumPlatform: "Премиум анализатор рулетки",
    heroTitle1: "Рекомендации номеров в реальном времени.",
    heroTitle2: "Стратегии для профессионалов.",
    heroDescription: "Получите доступ к экспертным стратегиям с интеллектуальными рекомендациями номеров. Улучшите свою игру с помощью аналитических данных и профессионального управления ставками.",
    viewStrategies: "Смотреть стратегии",
    getStarted: "Начать",
    signIn: "Войти",
    numbersCovered: "Номеров покрыто",
    progressionSteps: "Шагов прогрессии",
    straightUpPayout: "Выплата",
    howItWorks: "Как это работает",
    threeStepsTitle1: "Три шага к",
    threeStepsTitle2: "Умной игре",
    howItWorksDescription: "Наша платформа предоставляет рекомендации на основе реальных результатов рулетки, помогая принимать обоснованные решения с уверенностью.",
    howItWorksIllustrationCaption:
      "Иллюстрация: зелёный стол, где вы вводите выигрышные номера и видите подсвеченные рекомендации.",
    chooseStrategy: "Выберите стратегию",
    chooseStrategyDesc: "Просматривайте экспертные стратегии, каждая из которых предлагает уникальные рекомендации номеров для каждого исхода рулетки.",
    enterNumbers: "Введите номера",
    enterNumbersDesc: "Введите последний выигрышный номер и мгновенно получите интеллектуальные рекомендации по ставкам.",
    trackResults: "Отслеживайте результаты",
    trackResultsDesc: "Следите за своей эффективностью в реальном времени с подробной аналитикой баланса, процента побед и прогрессии.",
    whyChooseUs: "Почему мы",
    builtForTitle1: "Создано для",
    builtForTitle2: "Серьёзных игроков",
    builtForLead:
      "Стратегии для рулетки, которыми пользуются более 1000 человек, чтобы играть по системе, а не на удачу.",
    versionedStrategies: "Версионные стратегии",
    versionedStrategiesDesc: "Каждое обновление стратегии создаёт новую версию. Ваша купленная версия остаётся неизменной и доступной для игры.",
    smartProgression: "Умная прогрессия",
    smartProgressionDesc: "27-шаговая система прогрессии ставок с настраиваемыми лимитами выигрыша и остановки для защиты вашего баланса.",
    cooldownProtection: "Защита перерывом",
    cooldownProtectionDesc: "24-часовой перерыв между сессиями предотвращает импульсивную игру и поощряет дисциплинированное использование стратегии.",
    unitBasedEconomy: "Экономика на юнитах",
    unitBasedEconomyDesc:
      "1 юнит = 1 USD ($): При оплате сумма в долларах, на баланс зачисляется равное количество юнитов.",
    readyToElevate: "Готовы улучшить свою игру?",
    ctaDescription: "Присоединяйтесь к платформе, которой доверяют игроки, серьёзно относящиеся к стратегии рулетки. Начните с экспертных рекомендаций сегодня.",
    startPlaying: "Начать игру",
    createFreeAccount: "Создать бесплатный аккаунт",
    footerDisclaimer: "Только для информационных и развлекательных целей. Играйте ответственно.",
  },
  dashboard: {
    title: "Панель управления",
    welcomeBack: "С возвращением",
    unitBalance: "Баланс юнитов",
    purchasedStrategies: "Купленные стратегии",
    activeSessions: "Активные сессии",
    topUp: "Пополнить",
    browse: "Обзор",
    play: "Использовать",
    goToPlay: "Перейти",
    recentPurchases: "Последние покупки",
    gameSessions: "Игровые сессии",
    viewAll: "Показать все",
    noPurchasesYet: "Покупок пока нет",
    noSessionsYet: "Сессий пока нет",
    units: "юнитов",
  },
  strategies: {
    title: "Доступные стратегии",
    subtitle: "Выберите стратегии для покупки за юниты",
    price: "Цена",
    recCount: "Кол-во рек.",
    recNumbersCount: "Кол-во рек. номеров",
    winLimit: "Лимит выигрыша",
    owned: "Куплена",
    availableIn: "До покупки",
    remainingTime: "Осталось времени",
    inactive: "Неактивна",
    buy: "Купить",
    forUnits: "за",
    noStrategiesAvailable: "Стратегии недоступны",
    checkBackLater: "Загляните позже для новых стратегий.",
    purchasedSuccessfully: "Стратегии успешно куплены",
    purchaseFailed: "Ошибка покупки",
    infoDescription: "Стратегия показывает рекомендованные номера и шаг ставки после каждого ввода. Следуйте последовательности и фиксируйте каждый результат для корректной работы прогрессии.",
    descriptionHintAria: "Описание стратегии",
    goToPlay: "К стратегиям",
    playedStrategiesTitle: "Отыгранные стратегии",
    historyClearedToast: "История очищена",
    clearPlayedHistoryLabel: "Очистить историю отыгранных стратегий",
    strategyActive: "Активна",
    maxWinsShort: "Максимум побед",
    chipsWonShort: "Выиграно фишек",
    availableUntilBuy: "До покупки",
    priceSortLabel: "Сортировка по цене",
    priceSortLowToHigh: "По возрастанию",
    priceSortHighToLow: "По убыванию",
  },
  tariffsPage: {
    title: "Тарифы",
    subtitle:
      "Актуальные цены на действующие стратегии. Список совпадает с разделом «Стратегии» и обновляется при изменении каталога.",
    unitUsdNote:
      "1 юнит = 1 USD ($): При оплате сумма в долларах, на баланс зачисляется равное количество юнитов.",
    buyCta: "Купить",
    payHint: "Откроется регистрация: создайте аккаунт, пополните баланс и покупайте стратегии в личном кабинете.",
    buyLoggedInHint: "Откроется раздел «Стратегии» — покупка с баланса.",
    empty: "Сейчас нет доступных стратегий. Загляните позже.",
    descriptionTrigger: "Описание",
  },
  topup: {
    title: "Пополнение юнитов",
    subtitle: "Добавьте юниты на баланс для покупки стратегий",
    currentBalance: "Текущий баланс",
    paymentMethod: "Способ оплаты",
    methodCard: "Банковская карта",
    methodCrypto: "Криптовалюта",
    methodAdmin: "Начисление админом",
    amountToAdd: "Сумма для добавления",
    minimumByPayment:
      "Минимум к оплате: картой: {card} единиц. Криптовалютой: {crypto}.",
    history: "История пополнений",
    noTopupsYet: "Пополнений пока нет",
    unitsAdded: "Юниты добавлены на ваш баланс",
    topupFailed: "Ошибка пополнения",
    units: "юнитов",
    cardBindingStub: "Привязка карты (stub)",
    cardBrandLabel: "Бренд",
    cardLast4Label: "Последние 4 цифры",
  },
  paymentCheckout: {
    title: "Оплата",
    subtitle: "Банковская карта или криптовалюта",
    amountLabel: "Сумма пополнения",
    chooseMethod: "Способ оплаты",
    payCard: "Банковская карта",
    payCrypto: "Криптовалюта",
    continueCrypto: "Перейти к оплате криптой",
    confirmCard: "Пополнить баланс",
    cryptoHint:
      "Вы перейдете на DV.net для завершения оплаты, после чего вернетесь на этот сайт.",
    configRequiredTitle: "Крипто-оплата недоступна",
    configRequiredBody:
      "Задайте DVNET_PAY_STORE_PREFIX (ссылка «форма без API» из кабинета DV.net) или пару DVNET_API_BASE + DVNET_API_KEY, плюс вебхуки. Настройка на хостинге (например Render).",
    dvnetError: "Не удалось создать крипто-платёж",
    back: "Назад",
    invalidAmount: "Неверная сумма. Минимум для перехода к оплате: {min} ед.",
    minForCard: "Минимум при оплате картой: {n} ед.",
    minForFreeflowCard:
      "FreeFlow (₽): минимум {n} ед. ({rub} ₽). У платёжной системы лимит от {minRub} ₽ за один платёж.",
    minForCrypto: "Минимум при оплате криптой: {n} ед.",
    continueHint: "Введите сумму и нажмите + — на следующем шаге выберите карту или крипту.",
    cardUnavailable: "Оплата картой временно недоступна.",
    cardDisabledNotice: "Оплата банковской картой в данный момент не доступна.",
    continueCardStub: "Продолжить",
    cardStubTitle: "Оплата картой",
    cardStubDescription: "В данный момент в разработке.",
    cardStubOk: "Понятно",
    chooseCardProvider: "Способ оплаты картой",
    freeflowPayTitle: "Оплата",
    freeflowPaySubtitle: "Переведите указанную сумму по реквизитам ниже",
    freeflowAmount: "Сумма к оплате",
    freeflowTransferHint:
      "Оплатите через приложение банка (СБП или перевод). Юниты зачислятся автоматически после подтверждения платежа.",
    freeflowCardNumber: "Номер карты",
    freeflowHolder: "Получатель",
    freeflowBank: "Банк",
    freeflowPhone: "Телефон (СБП)",
    freeflowAccount: "Счёт",
    freeflowComment: "Комментарий к платежу",
    freeflowExpires: "Оплатите до {time}",
    freeflowAfterPay:
      "После перевода вернитесь на сайт. Баланс обновится, когда платёжная система подтвердит оплату.",
    freeflowDone: "Я оплатил",
    freeflowCrossBorder: "Страна трансграничного перевода",
  },
  promoPopup: {
    title: "Приветственный бонус на депозит",
    badge: "Приветственный бонус на депозит",
    message: "Бонус {percent}% юнитов на депозит при первом пополнении.",
    cta: "Получить",
    close: "Закрыть",
    yourCode: "Ваш промо-код",
    timerLabel: "Осталось",
    infoMinTopup: "*Минимальное пополнение: {min} юнитов",
    infoBonus: "*+{percent}% к депозиту",
    infoLimited: "*Предложение ограничено",
    infoAriaLabel: "Условия предложения",
  },
  play: {
    title: "Использовать стратегию",
    subtitle: "Выберите купленную стратегию для начала сессии",
    step: "Шаг",
    betSize: "Размер ставки",
    chipsPerNumber: "на номер",
    stopSession: "Остановить сессию",
    balance: "Баланс",
    chipsReceived: "Получено фишек",
    winLimit: "Лимит выигрыша",
    winLimitNone: "Без лимита",
    recommendedNumbers: "Рекомендуемые номера",
    betEach: "на каждый",
    total: "Итого",
    chips: "фишек",
    enterWinningNumber: "Введите выигрышный номер",
    highlightedRecommended: "Подсвеченные номера — рекомендуемые ставки",
    fifteenLadder: "Лестница",
    fifteenMultiplier: "Множитель",
    fifteenMissToDouble: "Промахов до удвоения",
    fifteenModeShort: "режим 15",
    fifteenModeInfo:
      "Закрываются все 15 номеров на столе. Здесь показаны только три «основных»; якорем можно выбрать, какие три получают самую сильную подсветку.",
    fifteenAnchor: "Якорь (индекс первого основного номера)",
    fifteenAnchorPrev: "Уменьшить индекс якоря",
    fifteenAnchorNext: "Увеличить индекс якоря",
    highlightedFifteenMode:
      "Сильная подсветка — три основных номера; мягче — остальные 12 из покрытия.",
    roundHistory: "История раундов",
    clearRoundHistory: "Сбросить историю раундов",
    roundHistoryCleared: "История раундов очищена",
    nums: "ном.",
    win: "Выигрыш",
    miss: "Мимо",
    startSession: "Начать сессию",
    resumeSession: "Продолжить сессию",
    cooldownActive: "Перерыв активен",
    noStrategiesAvailable: "Стратегии недоступны",
    purchaseFirst: "Сначала купите стратегию, чтобы начать её использовать.",
    cannotStartSession: "Невозможно начать сессию",
    sessionStopped: "Сессия остановлена",
    youWon: "Вы выиграли!",
    sessionEnded: "Сессия завершена",
    congratsWinLimit: "Поздравляем! Баланс достиг лимита выигрыша.",
    maxWinsCompleteTitle: "Достигнут лимит побед",
    maxWinsCompleteDescription:
      "Вы достигли максимального количества побед по этой стратегии. Сессия завершена, стратегия отмечена как сыгранная до конца.",
    maxWinsCompleteCta: "К стратегиям",
    error: "Ошибка",
    winsProgressLabel: "Побед",
    ofWord: "из",
    recommendedChipReserve: "Рекомендуемый резерв фишек",
    landscapeHint:
      "Поверните телефон в горизонтальное положение — так удобнее видеть стол и комбинации.",
    undoLastStepTitle: "Вернуться на предыдущий ход",
    undoLimitExceeded: "За эту сессию вы превысили количество возвратов.",
    landscapePromptClose: "Закрыть",
    rouletteFirst12: "1-я 12",
    rouletteSecond12: "2-я 12",
    rouletteThird12: "3-я 12",
    rouletteLow: "1-18",
    rouletteEven: "ЧЁТ",
    rouletteOdd: "НЕЧЁТ",
    rouletteHigh: "19-36",
    adminRemovePlayablePurchase: "Убрать тестовую покупку (админ)",
    adminPlayablePurchaseRemoved: "Покупка удалена из списка",
    removePlayablePurchaseAria: "Удалить стратегию из списка",
    discardPurchaseTitle: "Удаление стратегии",
    discardPurchaseMessage:
      "Вы подтверждаете удаление стратегии? После удаления вы не сможете её использовать и восстановить.",
    discardPurchaseConfirm: "Подтверждаю",
    discardPurchaseCancel: "Отменить",
    discardPurchaseSuccess: "Стратегия удалена из списка",
  },
  accountPage: {
    subtitle: "Управление аккаунтом, паролем и оплатой",
    passwordSection: "Смена пароля",
    currentPassword: "Текущий пароль",
    newPassword: "Новый пароль",
    confirmPassword: "Подтверждение пароля",
    save: "Сохранить",
    emailSaved: "Email сохранён",
    paymentUpdated: "Способ оплаты обновлён",
    emailSet: "есть",
    emailNotSet: "нет",
    emailFieldLabel: "Почта",
    saveEmail: "Сохранить email",
    phoneFieldLabel: "Телефон",
    paymentSection: "Способ оплаты",
    preferredMethod: "Предпочтительный метод",
    methodCardShort: "Карта",
    methodCryptoShort: "Крипто",
    cardBindingStub: "Привязка карты (stub)",
    cardBrandLabel: "Бренд",
    cardLast4Label: "Последние 4 цифры",
    currentValue: "Сейчас",
    fillAllFields: "Заполните все поля",
    passwordsMismatch: "Пароли не совпадают",
    passwordUpdated: "Пароль обновлён",
    phoneSet: "есть",
    phoneNotSet: "нет",
    savePhone: "Сохранить телефон",
    phoneSaved: "Телефон сохранён",
    contactVerifyTitle: "Подтвердите изменение",
    contactVerifyHint: "Отправлен код подтверждения. Введите его ниже.",
    verificationCodePlaceholder: "Код из 6 цифр",
    confirmWithCode: "Подтвердить",
    codeSentToast: "Код отправлен — введите его в окне",
    referralSection: "Рефералы",
    referralCodeLabel: "Ваш код",
    referralCopy: "Копировать",
    referralCopied: "Скопировано",
    referralQualifiedFirstTopup: "С первым пополнением (от этого числа считается % бонуса)",
    referralInvited: "Только зарегистрировались по коду",
    referralEarned: "Юнитов с рефералов",
    referralNextBonus: "Процент за следующее первое пополнение реферала",
    referralNextBonusFormula: "{tier}% (шкала) + {bonus}% (акция админ.) = {total}%",
    referralTierNote:
      "Пороги 2% / 3% / 5% / 10% считаются только по рефералам после их первого подтверждённого пополнения: 3% с 10-го такого, 5% с 25-го, 10% с 50-го. Многоуровневая программа: если ваши рефералы приводят новых пользователей, вам может начисляться небольшая доля (около 0,75% / 0,4% / 0,2%) от первого пополнения таких пользователей по цепочке.",
    referralCopyLink: "Копировать ссылку-приглашение",
    referralLinkCopied: "Ссылка скопирована",
    referralShareClipboard: "Используй мою ссылку для регистрации на spin-strategy.io:\n{url}",
  },
  support: {
    contactSupport: "Поддержка",
    comingSoon: "Поддержка скоро появится",
    chatIntro:
      "Спросите о платформе, единицах, стратегиях или сессиях. По проблемам с оплатой или сложным вопросам — форма ниже, ответ придёт на info@spin-strategy.io.",
    chatPlaceholder: "Введите вопрос…",
    send: "Отправить",
    writing: "Думаю…",
    writeToSupport: "Написать в поддержку",
    contactFormHint: "Отправим письмо команде. Текст ниже можно изменить.",
    yourName: "Имя",
    yourEmail: "Email",
    yourMessage: "Сообщение",
    phoneOptional: "Телефон (необязательно)",
    submitToTeam: "Отправить",
    messageSent: "Сообщение отправлено. Скоро ответим.",
    aiUnavailable:
      "Помощник на сервере не настроен. Напишите через форму ниже — ответим на почту.",
    chatError: "Не удалось получить ответ. Повторите попытку или используйте форму.",
    suggestedContact: "Если ответа нет — напишите через форму ниже.",
  },
  adminFinances: {
    title: "Финансы",
    subtitle: "Отслеживание пополнений и начислений",
    search: "Поиск",
    searchPlaceholder: "Поиск по email или телефону...",
    method: "Способ",
    methodAll: "Все",
    dateFrom: "С",
    dateTo: "По",
    topups: "Пополнения",
    empty: "Транзакций пока нет",
    receivedSummary: "Поступило",
    totalSummary: "Всего",
    mempoolTitle: "DV.net Mempool",
    mempoolStatus: "Статус",
    mempoolStatusAll: "Все статусы",
    mempoolStatusPending: "Ожидает подтверждения",
    mempoolStatusConfirmed: "Подтверждено",
    mempoolUserPrefix: "user",
    mempoolNoUser: "без пользователя",
    mempoolNoEvents: "Нет событий mempool за выбранный период",
    mempoolTopupPrefix: "пополнение",
    topupCreditLabel: "Зачисление",
    topupCreditSuccess: "Успешно",
    topupCreditPending: "В ожидании",
    topupCreditExpired: "Отменено",
    pendingSummary: "В ожидании",
    expiredSummary: "Отменено",
    totalSummaryForMonth: "Всего за {month}",
    topupStatusConfirmed: "Успешно",
    topupStatusPending: "В ожидании",
    topupStatusExpired: "Отменено",
  },
  adminUsers: {
    delete: "Удалить",
    block: "Заблокировать",
    unblock: "Разблокировать",
    addUnits: "Добавить единицы",
    addUnitsTo: "Добавить единицы для",
    deductUnits: "Списать единицы",
    deductUnitsFrom: "Списать единицы у",
    deduct: "Списать",
    unitsDeducted: "Единицы списаны",
    insufficientBalance: "Недостаточно средств",
    currentBalance: "Текущий баланс",
    amountLabel: "Сумма",
    add: "Добавить",
    searchPlaceholder: "Поиск по email или телефону",
    balanceLabel: "Баланс",
    joinedLabel: "Дата регистрации",
    noUsersTitle: "Пользователи не найдены",
    noUsersMatch: "Нет пользователей, подходящих под поиск.",
    noUsersYet: "Пока нет зарегистрированных пользователей.",
    onlineNow: "Онлайн сейчас",
    onlineWindow: (seconds) => `за последние ${seconds} сек`,
    telegramLoginById: (id) => `Telegram · ${id}`,
    blockDialogTitle: "Заблокировать пользователя",
    blockDialogHint: "выберите срок блокировки:",
    durationLabel: "Срок",
    duration1d: "На день",
    duration3d: "На 3 дня",
    duration1w: "На неделю",
    duration1m: "На месяц",
    durationForever: "Навсегда",
    blockSubmit: "Заблокировать",
    deleteConfirmTitle: "Удалить пользователя?",
    deleteConfirmMessage: "Вы уверены, что хотите удалить этого пользователя? Все данные будут удалены безвозвратно.",
    cancel: "Отмена",
    blockedUntil: "Заблокирован до",
    userDeleted: "Пользователь удалён",
    userBlocked: "Пользователь заблокирован",
    userUnblocked: "Пользователь разблокирован",
    unitsAdded: "Единицы добавлены",
    userStatistics: "Статистика",
    userStrategyManagement: "Управление стратегиями",
    purchaseHistoryTitle: "Покупки стратегий",
    purchaseHistoryEmpty: "Покупок пока нет.",
    purchaseHistoryDate: "Дата",
    purchaseHistoryStrategy: "Стратегия",
    purchaseHistoryVersion: "Версия",
    purchaseHistoryPrice: "Цена (ед.)",
    purchaseHistoryStatus: "Статус",
    purchaseHistoryChipsWon: "Выиграно фишек",
    purchasePlayDetailsTitle: "Детали игры",
    purchasePlayDetailsMore: "Подробнее",
    purchasePlayDetailsEmpty: "Нет записанных раундов для этой сессии.",
    purchasePlayDetailsRound: "Раунд",
    purchasePlayDetailsEnteredNumber: "Выпавший номер (ввод пользователя)",
    purchasePlayDetailsRecommended: "Рекомендовано на столе",
    purchasePlayDetailsBet: "Ставка (на номер)",
    purchasePlayDetailsWin: "Выигрыш",
    purchasePlayDetailsMiss: "Проигрыш",
    purchasePlayDetailsSession: "Сессия",
    purchasePlayDetailsNoSession: "К этой покупке не привязана сессия (или данные удалены).",
    purchasePlayDetailsChipsNet: "Итог по фишкам (завершённый прогон)",
    sessionStatusACTIVE: "Активна",
    sessionStatusWON: "Завершена (цель / лимит)",
    sessionStatusLOST: "Проигрыш",
    sessionStatusSTOPPED: "Остановлена",
    purchaseStatusPlayable: "Доступна",
    purchaseStatusUsed: "Использована / завершена",
    strategyManagementTitle: "Активные стратегии на сайте",
    strategyManagementEmpty: "Нет активных стратегий.",
    grantStrategySuccess: "Стратегия выдана пользователю",
    revokeStrategySuccess: "Стратегия убрана у пользователя",
    grantStrategyAria: "Выдать стратегию",
    revokeStrategyAria: "Убрать стратегию у пользователя",
    userAlreadyHasStrategy: "У пользователя уже есть эта стратегия",
    strategyNotAvailable: "Стратегия не найдена или неактивна",
    error: "Ошибка",
  },
  adminReferrals: {
    title: "Рефералы",
    subtitle: "Приглашённые, процент по шкале + акция администрации, многоуровневые начисления",
    search: "Поиск",
    searchPlaceholder: "Поиск по email или телефону...",
    selectUserHint: "Выберите пользователя в списке — ниже откроются детали и поле акционного процента.",
    userList: "Пользователи",
    detailTitle: "Детали",
    noUsers: "Никого не найдено по запросу.",
    invitedRegistered: "Зарегистрировались по его коду",
    qualifiedFirstTopup: "С начислением за первое пополнение",
    unitsDirect: "Юнитов с прямых рефералов",
    unitsIndirect: "Юнитов с сети (мультиуровень)",
    tierLabel: "Следующий % по шкале",
    adminBonusLabel: "% от админа",
    totalEffective: "итого на следующее прямое начисление",
    bonusHint: "Добавляется к проценту по шкале (например +3 или −1).",
    saveBonus: "Применить",
    bonusSaved: "Настройки реферала сохранены",
    inviteesTitle: "Приглашённые",
    inviteesEmpty: "Пока никого не пригласил.",
    firstTopupDone: "Первое пополнение учтено",
    firstTopupPending: "Первое пополнение ещё не дало бонус",
    referredBy: "Приглашён пользователем",
    code: "Реф. код",
    error: "Ошибка",
  },
  adminSettings: {
    title: "Настройки сайта",
    ethPerUnit: "$ за юнит",
    ethPerUnitDesc: "Цена 1 юнита в USD",
    minUnitsPurchaseCard: "Минимальная покупка единиц при оплате картой",
    minUnitsPurchaseCrypto: "Минимальная покупка единиц при оплате криптой",
    availableStrategiesPercent: "Доступных стратегий, %",
    availableStrategiesPercentDesc: "Процент стратегий, доступных ежедневно",
    dailyResetTimeUtc: "Время ежедневного сброса (UTC)",
    freeStrategyWinLimit: "Лимит выигрыша бесплатной стратегии",
    maxWinsPerStrategy: "Максимум выигрышей на стратегию",
    maxWinsPerStrategyDesc: "Сколько побед разрешено до автоматического завершения сессии по стратегии",
    treasuryEthAddress: "Казначейский адрес ETH",
    promoPopupEnabled: "Показывать промо pop-up",
    promoPopupDelaySeconds: "Задержка pop-up (секунды)",
    promoPopupDelaySecondsDesc: "Через сколько секунд после открытия сайта показать баннер (0–120).",
    firstTopupBonusPercent: "Бонус за первое пополнение (%)",
    firstTopupBonusPercentDesc: "Дополнительные юниты один раз при первом пополнении картой/криптой (100 = удвоение).",
    save: "Сохранить настройки",
    saved: "Настройки сохранены",
    error: "Ошибка",
  },
  adminStrategies: {
    title: "Управление стратегиями",
    create: "Создать стратегию",
    edit: "Редактировать стратегию",
    createTitle: "Создать стратегию",
    editTitle: "Редактировать стратегию",
    strategyName: "Название стратегии",
    strategyNamePlaceholder: "например: Классическая стратегия",
    description: "Описание",
    descriptionPlaceholder: "например: краткое описание стратегии для пользователя",
    priceUnits: "Цена (единицы)",
    recommendedCount: "Кол-во рекомендаций",
    recommendedCountTwoProgression:
      "51 ход: 10×1, 9×2, 9×4, 9×8, 9×16, 5×35 фишек на номер",
    recommendedCountThreeProgression: "33 хода, до 32 фишек на номер",
    recommendedCountFiveProgression:
      "28 ступеней; 25–28: 35, 40, 45, 50 фишек на номер; после промаха на 28-м — проигрыш (конец сессии)",
    recommendedCountSixProgression: "17 ходов, до 32 фишек на номер",
    recommendedCountNineProgression: "12 ходов, до 32 фишек на номер",
    recommendedCountTwelveProgression: "10 ходов, до 50 фишек на номер",
    recommendedCountFifteenProgression: "15 номеров, лестница 1–10, ставка ×15 за раунд",
    recommendedFifteenModeHint:
      "Особый режим на 15 номеров: короткая лестница 1–10 на номер, полная ставка = на номер × 15; множитель удваивается после каждых 10 промахов подряд. Три «главных» номера на карточке задаются якорем (по умолчанию индекс 3). Нет авто-проигрыша с финального шага длинной лестницы классики.",
    winLimit: "Лимит выигрыша",
    maxWonChipsCheckbox: "Ограничить максимум выигранных фишек (баланс сессии)",
    maxWonChipsHint:
      "По умолчанию галочка снята — без лимита для этой стратегии. Если включить, лимит действует только для создаваемой или редактируемой версии.",
    maxWonChipsAmount: "Максимум фишек (баланс)",
    maxWins: "Максимум побед",
    repurchaseCooldownHours: "Время до покупки:",
    repurchaseCooldownHoursHint:
      "Часов до следующей покупки после предыдущей (0 — без ожидания).",
    rulesHelp: "Правила: для каждого числа (0–36) укажите рекомендуемые числа (через запятую)",
    rulePlaceholder: "например: 1, 5, 12, 23, 34",
    saveNewVersion: "Обновить стратегию (новая версия)",
    createSubmit: "Создать стратегию",
    updated: "Стратегия обновлена",
    created: "Стратегия создана",
    deleted: "Стратегия удалена",
    delete: "Удалить",
    active: "Активна",
    inactive: "Неактивна",
    pause: "Приостановить",
    resume: "Возобновить",
    paused: "Приостановлена",
    resumed: "Стратегия возобновлена",
    noStrategiesTitle: "Нет стратегий",
    noStrategiesDesc: "Создайте вашу первую стратегию для рулетки.",
    error: "Ошибка",
    addTable: "Добавить таблицу",
    tableNameDefault: "Таблица",
    selectTable: "Выберите таблицу",
    removeTable: "Удалить таблицу",
    tableName: "Название таблицы",
    resetTimerDialogTitle: "Сброс таймера стратегии",
    resetTimerAction: "Сбросить",
    resetTimerMenuLabel: "Сброс таймера",
    resetTimerNoUsers: "Нет пользователей по заданному запросу",
    resetTimerSuccess: "Таймер сброшен",
    playStatsTitle: "Статистика игр",
    playStatsHint:
      "Запусков сессий (каждый раз, когда игрок открыл игру по стратегии), по всем версиям стратегии.",
    playStatsStrategy: "Стратегия",
    playStatsSessions: "Сессий",
  },
  common: {
    loading: "Загрузка...",
    error: "Ошибка",
    notFound: "Не найдено",
    pageNotFound: "404 Страница не найдена",
  },
};

const es: TranslationKeys = {
  nav: {
    home: "Inicio",
    dashboard: "Panel",
    strategies: "Estrategias",
    tariffs: "Tarifas",
    tables: "Tablas",
    play: "Usar",
    topUp: "Recargar",
    settings: "Configuración",
    finances: "Finanzas",
    users: "Usuarios",
    referrals: "Referidos",
    reviews: "Reseñas",
    admin: "Admin",
    account: "Cuenta",
    logOut: "Cerrar sesión",
    premium: "Premium",
  },
  billing: {
    unitUsdParity:
      "1 unidad = 1 USD. El cobro se muestra en dólares; el mismo importe se acredita como unidades en tu saldo.",
    unitRubParity:
      "1 unidad = {multiplier} RUB: el pago se muestra en rublos; se acreditan las mismas unidades al saldo.",
    unitIdrParity:
      "1 unidad = 18200 IDR: El pago se muestra en IDR; la misma cantidad se acredita como unidades en tu saldo.",
  },
  auth: {
    signIn: "Iniciar sesión",
    register: "Registrarse",
    email: "Correo electrónico",
    password: "Contraseña",
    emailPlaceholder: "tu@ejemplo.com",
    passwordPlaceholder: "Ingresa tu contraseña",
    passwordRegisterPlaceholder: "Mín. 6 caracteres, letra + número",
    createAccount: "Crear cuenta",
    loginFailed: "Error de inicio de sesión",
    registrationFailed: "Error de registro",
    signInToAccess: "Inicia sesión para acceder a estrategias premium",
    acceptLegalPrefix: "Confirmo que acepto la",
    privacyPolicy: "Política de privacidad",
    publicOffer: "Oferta pública",
    disclaimerDoc: "Descargo de responsabilidad",
    andWord: "y",
    disclaimer: "Solo con fines informativos y de entretenimiento.",
    forgotPassword: "¿Olvidaste tu contraseña?",
    sendResetCode: "Enviar código",
    testResetCode: "Código de prueba",
    resetCodeLabel: "Código",
    nextStep: "Siguiente",
    confirmPasswordLabel: "Confirmar contraseña",
    changePasswordSubmit: "Cambiar contraseña",
    resetCodeSentStubTitle: "Código enviado (stub)",
    resetCodeSentStubDesc: "Introduce el código del mensaje.",
    resetSendFailedTitle: "No se pudo enviar el código",
    passwordChangedTitle: "Contraseña actualizada",
    passwordChangedReturnSignIn: "Contraseña actualizada. Volviendo al inicio de sesión...",
    passwordResetConfirmFailed: "Error al restablecer la contraseña",
    passwordTooShort: "La contraseña es demasiado corta",
    passwordsMismatch: "Las contraseñas no coinciden",
    phone: "Teléfono",
    phonePlaceholder: "+34…",
    showPassword: "Mostrar contraseña",
    hidePassword: "Ocultar contraseña",
    referralCodeOptional: "Código de referido (opcional)",
    referralCodePlaceholder: "10 caracteres, a–z y 0–9",
    welcomeBonusCodeOptional: "Código de bono (opcional)",
    welcomeBonusCodePlaceholder: "9 caracteres, A–Z y 0–9",
    oauthDivider: "O continuar con",
    oauthLegalRequired:
      "Marca la casilla para aceptar los términos legales y luego elige un método de acceso.",
    oauthAuthFailed: "Error al iniciar sesión",
    googleSignIn: "Continuar con Google",
    appleSignIn: "Continuar con Apple",
    telegramDivider: "O continuar con",
    telegramLegalRequired:
      "Marca la casilla para aceptar los términos legales y luego elige un método de acceso.",
    telegramAuthFailed: "Error al iniciar sesión",
    telegramSignIn: "Entrar con Telegram",
    telegramLoginPopupHint: "Se abrirá una ventana segura de Telegram para iniciar sesión.",
  },
  home: {
    premiumPlatform: "Analizador premium de ruleta",
    heroTitle1: "Recomendaciones de números en tiempo real.",
    heroTitle2: "Estrategias para profesionales.",
    heroDescription: "Accede a estrategias expertas con recomendaciones inteligentes de números. Eleva tu juego con análisis basados en datos y gestión profesional de apuestas.",
    viewStrategies: "Ver estrategias",
    getStarted: "Comenzar",
    signIn: "Iniciar sesión",
    numbersCovered: "Números cubiertos",
    progressionSteps: "Pasos de progresión",
    straightUpPayout: "Pago",
    howItWorks: "Cómo funciona",
    threeStepsTitle1: "Tres pasos hacia un",
    threeStepsTitle2: "Juego más inteligente",
    howItWorksDescription: "Nuestra plataforma ofrece recomendaciones basadas en resultados reales de ruleta, ayudándote a tomar decisiones informadas con confianza.",
    howItWorksIllustrationCaption:
      "Ilustración: la mesa verde donde introduces los números ganadores y ves las recomendaciones resaltadas.",
    chooseStrategy: "Elige estrategia",
    chooseStrategyDesc: "Explora estrategias expertas, cada una con recomendaciones de números únicas adaptadas a cada resultado de ruleta.",
    enterNumbers: "Ingresa números",
    enterNumbersDesc: "Ingresa el último número ganador de tu mesa de ruleta y recibe recomendaciones de apuestas al instante.",
    trackResults: "Sigue resultados",
    trackResultsDesc: "Monitorea tu rendimiento en tiempo real con análisis detallados de tu balance, tasa de victorias y progresión.",
    whyChooseUs: "Por qué elegirnos",
    builtForTitle1: "Creado para",
    builtForTitle2: "Jugadores serios",
    builtForLead:
      "Estrategias de ruleta que más de 1000 personas usan para jugar con método, no a la suerte.",
    versionedStrategies: "Estrategias versionadas",
    versionedStrategiesDesc: "Cada actualización crea una nueva versión. Tu versión comprada permanece sin cambios y jugable.",
    smartProgression: "Progresión inteligente",
    smartProgressionDesc: "Sistema de progresión de 27 pasos con límites configurables de ganancia y parada para proteger tu balance.",
    cooldownProtection: "Protección de enfriamiento",
    cooldownProtectionDesc: "24 horas de enfriamiento entre sesiones previenen el juego impulsivo y fomentan el uso disciplinado de estrategias.",
    unitBasedEconomy: "Economía basada en unidades",
    unitBasedEconomyDesc:
      "Compra y gestiona estrategias usando unidades internas (1 unidad = 1 USD). Recarga tu billetera e invierte en estrategias que funcionan.",
    readyToElevate: "¿Listo para elevar tu juego?",
    ctaDescription: "Únete a la plataforma de confianza para jugadores que toman su estrategia de ruleta en serio. Comienza con recomendaciones expertas hoy.",
    startPlaying: "Empezar a jugar",
    createFreeAccount: "Crear cuenta gratis",
    footerDisclaimer: "Solo con fines informativos y de entretenimiento. Juega responsablemente.",
  },
  dashboard: {
    title: "Panel de control",
    welcomeBack: "Bienvenido de nuevo",
    unitBalance: "Balance de unidades",
    purchasedStrategies: "Estrategias compradas",
    activeSessions: "Sesiones activas",
    topUp: "Recargar",
    browse: "Explorar",
    play: "Usar",
    goToPlay: "Ir",
    recentPurchases: "Compras recientes",
    gameSessions: "Sesiones de juego",
    viewAll: "Ver todo",
    noPurchasesYet: "Sin compras aún",
    noSessionsYet: "Sin sesiones aún",
    units: "unidades",
  },
  strategies: {
    title: "Estrategias disponibles",
    subtitle: "Selecciona estrategias para comprar con tus unidades",
    price: "Precio",
    recCount: "Cant. rec.",
    recNumbersCount: "Cant. núms. rec.",
    winLimit: "Límite de ganancia",
    owned: "Comprada",
    availableIn: "Hasta la próxima compra",
    remainingTime: "Tiempo restante",
    inactive: "Inactiva",
    buy: "Comprar",
    forUnits: "por",
    noStrategiesAvailable: "No hay estrategias disponibles",
    checkBackLater: "Vuelve más tarde para nuevas estrategias.",
    purchasedSuccessfully: "Estrategias compradas exitosamente",
    purchaseFailed: "Error en la compra",
    infoDescription: "La estrategia actualiza números recomendados y paso de apuesta tras cada giro. Sigue la secuencia y registra cada resultado para una progresión estable.",
    descriptionHintAria: "Descripción de la estrategia",
    goToPlay: "Usar",
    playedStrategiesTitle: "Estrategias agotadas",
    historyClearedToast: "Historial borrado",
    clearPlayedHistoryLabel: "Borrar historial de estrategias jugadas",
    strategyActive: "Activa",
    maxWinsShort: "Máx. victorias",
    chipsWonShort: "Fichas ganadas",
    availableUntilBuy: "Hasta la próxima compra",
    priceSortLabel: "Ordenar por precio",
    priceSortLowToHigh: "De menor a mayor",
    priceSortHighToLow: "De mayor a menor",
  },
  tariffsPage: {
    title: "Tarifas",
    subtitle:
      "Precios actuales de las estrategias a la venta. La lista coincide con la tienda Estrategias y se actualiza cuando cambia el catálogo.",
    unitUsdNote:
      "1 unidad = 1 USD ($): Al pagar el importe se muestra en dólares estadounidenses; se acredita al saldo la misma cantidad en unidades.",
    buyCta: "Comprar",
    payHint: "Te lleva al registro: crea una cuenta, recarga saldo y compra en Estrategias.",
    buyLoggedInHint: "Se abrirá la página Estrategias para comprar con tu saldo.",
    empty: "No hay estrategias listadas por ahora. Vuelve más tarde.",
    descriptionTrigger: "Descripción",
  },
  topup: {
    title: "Recargar unidades",
    subtitle: "Añade unidades a tu balance para comprar estrategias",
    currentBalance: "Balance actual",
    paymentMethod: "Método de pago",
    methodCard: "Tarjeta bancaria",
    methodCrypto: "Cripto",
    methodAdmin: "Ajuste de admin",
    amountToAdd: "Cantidad a añadir",
    minimumByPayment:
      "Mínimo a pagar: con tarjeta: {card} unidades. Con criptomoneda: {crypto}.",
    history: "Historial de recargas",
    noTopupsYet: "Sin recargas aún",
    unitsAdded: "Unidades añadidas a tu balance",
    topupFailed: "Error en la recarga",
    units: "unidades",
    cardBindingStub: "Vinculación de tarjeta (stub)",
    cardBrandLabel: "Marca",
    cardLast4Label: "Últimos 4 dígitos",
  },
  paymentCheckout: {
    title: "Pago",
    subtitle: "Tarjeta bancaria o criptomoneda",
    amountLabel: "Importe de recarga",
    chooseMethod: "Método de pago",
    payCard: "Tarjeta bancaria",
    payCrypto: "Criptomoneda",
    continueCrypto: "Continuar al pago con cripto",
    confirmCard: "Recargar saldo",
    cryptoHint: "Serás redirigido a DV.net para completar el pago y luego volverás a este sitio.",
    configRequiredTitle: "Pago con cripto no disponible",
    configRequiredBody:
      "Configura DVNET_PAY_STORE_PREFIX (enlace «sin API» del panel DV.net) o DVNET_API_BASE + DVNET_API_KEY, y webhooks (p. ej. en Render).",
    dvnetError: "No se pudo crear el pago con cripto",
    back: "Volver",
    invalidAmount: "Importe no válido. Mínimo para abrir el pago: {min} unidades.",
    minForCard: "Mínimo con tarjeta: {n} unidades.",
    minForFreeflowCard:
      "FreeFlow (₽): mínimo {n} unidades ({rub} ₽). El proveedor exige al menos {minRub} ₽ por pago.",
    minForCrypto: "Mínimo con cripto: {n} unidades.",
    continueHint: "Introduce el importe y pulsa + para elegir tarjeta o cripto en el siguiente paso.",
    cardUnavailable: "El pago con tarjeta no está disponible temporalmente.",
    cardDisabledNotice: "En este momento el pago con tarjeta bancaria no está disponible.",
    continueCardStub: "Continuar",
    cardStubTitle: "Pago con tarjeta",
    cardStubDescription: "En desarrollo por el momento.",
    cardStubOk: "Entendido",
    chooseCardProvider: "Forma de pago con tarjeta",
    freeflowPayTitle: "Complete your payment",
    freeflowPaySubtitle: "Transfer the exact amount using the details below",
    freeflowAmount: "Amount to pay",
    freeflowTransferHint:
      "Send the payment via your bank app (SBP or transfer). Units are credited automatically after confirmation.",
    freeflowCardNumber: "Card number",
    freeflowHolder: "Recipient name",
    freeflowBank: "Bank",
    freeflowPhone: "Phone (SBP)",
    freeflowAccount: "Account",
    freeflowComment: "Payment comment",
    freeflowExpires: "Pay before {time}",
    freeflowAfterPay:
      "After payment, return to the site. Balance updates when the payment provider confirms the transfer.",
    freeflowDone: "I have paid",
    freeflowCrossBorder: "Cross-border transfer country",
  },
  promoPopup: {
    title: "Bono de bienvenida al depósito",
    badge: "Bono de bienvenida al depósito",
    message: "Bono del {percent}% en unidades al depósito en tu primera recarga.",
    cta: "Obtener",
    close: "Cerrar",
    yourCode: "Tu código promo",
    timerLabel: "Queda",
    infoMinTopup: "*Recarga mínima: {min} unidades",
    infoBonus: "*+{percent}% al depósito",
    infoLimited: "*Oferta limitada",
    infoAriaLabel: "Condiciones de la oferta",
  },
  play: {
    title: "Usar estrategia",
    subtitle: "Selecciona una estrategia comprada para iniciar una sesión",
    step: "Paso",
    betSize: "Tamaño de apuesta",
    chipsPerNumber: "fichas por número",
    stopSession: "Detener sesión",
    balance: "Balance",
    chipsReceived: "Fichas obtenidas",
    winLimit: "Límite de ganancia",
    winLimitNone: "Sin límite",
    recommendedNumbers: "Números recomendados",
    betEach: "ficha(s) cada uno",
    total: "Total",
    chips: "fichas",
    enterWinningNumber: "Ingresa el número ganador",
    highlightedRecommended: "Los números resaltados son apuestas recomendadas",
    fifteenLadder: "Escalera",
    fifteenMultiplier: "Multiplicador",
    fifteenMissToDouble: "Fallos para doblar mult.",
    fifteenModeShort: "modo 15",
    fifteenModeInfo:
      "Cubres los 15 números en la mesa. Aquí solo se muestran tres «principales»; el ancla elige cuáles llevan el resaltado más fuerte.",
    fifteenAnchor: "Ancla (índice del primer número principal)",
    fifteenAnchorPrev: "Disminuir índice del ancla",
    fifteenAnchorNext: "Aumentar índice del ancla",
    highlightedFifteenMode:
      "Resaltado fuerte: tres principales. Más suave: los otros 12 cubiertos.",
    roundHistory: "Historial de rondas",
    clearRoundHistory: "Borrar historial de rondas",
    roundHistoryCleared: "Historial de rondas borrado",
    nums: "núms",
    win: "Victoria",
    miss: "Fallo",
    startSession: "Iniciar sesión",
    resumeSession: "Continuar sesión",
    cooldownActive: "Enfriamiento activo",
    noStrategiesAvailable: "No hay estrategias disponibles",
    purchaseFirst: "Primero compra una estrategia para empezar a usarla.",
    cannotStartSession: "No se puede iniciar la sesión",
    sessionStopped: "Sesión detenida",
    youWon: "¡Ganaste!",
    sessionEnded: "Sesión terminada",
    congratsWinLimit: "¡Felicitaciones! El balance alcanzó el límite de ganancia.",
    maxWinsCompleteTitle: "Victorias máximas alcanzadas",
    maxWinsCompleteDescription:
      "Has alcanzado el número máximo de victorias para esta estrategia. La sesión ha terminado y la estrategia queda marcada como completada.",
    maxWinsCompleteCta: "A las estrategias",
    error: "Error",
    winsProgressLabel: "Victorias",
    ofWord: "de",
    recommendedChipReserve: "Reserva de fichas recomendada",
    landscapeHint:
      "Gira el teléfono a horizontal para ver mejor la mesa y las combinaciones.",
    undoLastStepTitle: "Volver al turno anterior",
    undoLimitExceeded: "Has superado el número de retrocesos permitidos en esta sesión.",
    landscapePromptClose: "Cerrar",
    rouletteFirst12: "1.ª docena",
    rouletteSecond12: "2.ª docena",
    rouletteThird12: "3.ª docena",
    rouletteLow: "1-18",
    rouletteEven: "PAR",
    rouletteOdd: "IMPAR",
    rouletteHigh: "19-36",
    adminRemovePlayablePurchase: "Quitar compra de prueba (admin)",
    adminPlayablePurchaseRemoved: "Compra eliminada de la lista",
    removePlayablePurchaseAria: "Quitar estrategia de la lista",
    discardPurchaseTitle: "¿Quitar la estrategia?",
    discardPurchaseMessage:
      "¿Confirmas que quieres eliminar esta estrategia? Después no podrás usarla ni recuperarla.",
    discardPurchaseConfirm: "Confirmo",
    discardPurchaseCancel: "Cancelar",
    discardPurchaseSuccess: "Estrategia eliminada de tu lista",
  },
  accountPage: {
    subtitle: "Gestiona cuenta, contraseña y pago",
    passwordSection: "Cambiar contraseña",
    currentPassword: "Contraseña actual",
    newPassword: "Nueva contraseña",
    confirmPassword: "Confirmar contraseña",
    save: "Guardar",
    emailSaved: "Correo guardado",
    paymentUpdated: "Método de pago actualizado",
    emailSet: "configurado",
    emailNotSet: "sin configurar",
    emailFieldLabel: "Correo",
    saveEmail: "Guardar correo",
    phoneFieldLabel: "Teléfono",
    paymentSection: "Método de pago",
    preferredMethod: "Método preferido",
    methodCardShort: "Tarjeta",
    methodCryptoShort: "Cripto",
    cardBindingStub: "Vinculación de tarjeta (stub)",
    cardBrandLabel: "Marca",
    cardLast4Label: "Últimos 4 dígitos",
    currentValue: "Actual",
    fillAllFields: "Rellena todos los campos",
    passwordsMismatch: "Las contraseñas no coinciden",
    passwordUpdated: "Contraseña actualizada",
    phoneSet: "vinculado",
    phoneNotSet: "sin vincular",
    savePhone: "Guardar teléfono",
    phoneSaved: "Teléfono actualizado",
    contactVerifyTitle: "Confirmar cambio",
    contactVerifyHint: "Te enviamos un código. Introdúcelo abajo.",
    verificationCodePlaceholder: "Código de 6 dígitos",
    confirmWithCode: "Confirmar",
    codeSentToast: "Código enviado — introdúcelo en el cuadro",
    referralSection: "Referidos",
    referralCodeLabel: "Tu código",
    referralCopy: "Copiar",
    referralCopied: "Copiado",
    referralQualifiedFirstTopup: "Con primera recarga (define el tramo de %)",
    referralInvited: "Solo registrados con tu código",
    referralEarned: "Unidades ganadas por referidos",
    referralNextBonus: "Tu % en la próxima primera recarga de un referido",
    referralNextBonusFormula: "{tier}% (escalón) + {bonus}% (promo admin) = {total}%",
    referralTierNote:
      "Los tramos 2% / 3% / 5% / 10% cuentan solo referidos tras su primera recarga confirmada: 3% desde el 10.º, 5% desde el 25.º, 10% desde el 50.º. Multinivel: si tus referidos traen a otros, puedes recibir una pequeña parte extra (≈0,75% / 0,4% / 0,2%) de la primera recarga de esos usuarios aguas arriba.",
    referralCopyLink: "Copiar enlace de invitación",
    referralLinkCopied: "Enlace copiado",
    referralShareClipboard: "Usa mi enlace para registrarte en spin-strategy.io:\n{url}",
  },
  support: {
    contactSupport: "Soporte",
    comingSoon: "El soporte estará disponible pronto",
    chatIntro:
      "Pregunta sobre la plataforma, unidades, estrategias o sesiones. Para pagos o casos complejos, usa el formulario — respondemos en info@spin-strategy.io.",
    chatPlaceholder: "Escribe tu pregunta…",
    send: "Enviar",
    writing: "Pensando…",
    writeToSupport: "Escribir a soporte",
    contactFormHint: "Enviaremos tu mensaje al equipo. Puedes editar el texto.",
    yourName: "Nombre",
    yourEmail: "Correo",
    yourMessage: "Mensaje",
    phoneOptional: "Teléfono (opcional)",
    submitToTeam: "Enviar mensaje",
    messageSent: "Mensaje enviado. Te responderemos pronto.",
    aiUnavailable:
      "El asistente no está configurado en el servidor. Usa el formulario — responderemos por correo.",
    chatError: "No se pudo obtener respuesta. Reintenta o usa el formulario.",
    suggestedContact: "Si no ayuda, contáctanos con el formulario.",
  },
  adminFinances: {
    title: "Finanzas",
    subtitle: "Seguimiento de recargas y créditos",
    search: "Buscar",
    searchPlaceholder: "Buscar por correo o teléfono...",
    method: "Método",
    methodAll: "Todos",
    dateFrom: "Desde",
    dateTo: "Hasta",
    topups: "Recargas",
    empty: "Aún no hay transacciones",
    receivedSummary: "Recibido",
    totalSummary: "Total",
    mempoolTitle: "DV.net Mempool",
    mempoolStatus: "Estado",
    mempoolStatusAll: "Todos los estados",
    mempoolStatusPending: "Pendiente de confirmación",
    mempoolStatusConfirmed: "Confirmado",
    mempoolUserPrefix: "usuario",
    mempoolNoUser: "sin usuario",
    mempoolNoEvents: "No hay eventos mempool para el período seleccionado",
    mempoolTopupPrefix: "recarga",
    topupCreditLabel: "Estado del abono",
    topupCreditSuccess: "Completado",
    topupCreditPending: "Pendiente",
    topupCreditExpired: "Cancelado",
    pendingSummary: "Pendiente",
    expiredSummary: "Cancelado",
    totalSummaryForMonth: "Total de {month}",
    topupStatusConfirmed: "Confirmado",
    topupStatusPending: "Pendiente",
    topupStatusExpired: "Expirado",
  },
  adminUsers: {
    delete: "Eliminar",
    block: "Bloquear",
    unblock: "Desbloquear",
    addUnits: "Añadir unidades",
    addUnitsTo: "Añadir unidades a",
    deductUnits: "Descontar unidades",
    deductUnitsFrom: "Descontar unidades a",
    deduct: "Descontar",
    unitsDeducted: "Unidades descontadas",
    insufficientBalance: "Saldo insuficiente",
    currentBalance: "Saldo actual",
    amountLabel: "Cantidad",
    add: "Añadir",
    searchPlaceholder: "Buscar por correo o teléfono...",
    balanceLabel: "Saldo",
    joinedLabel: "Registrado",
    noUsersTitle: "No se encontraron usuarios",
    noUsersMatch: "Ningún usuario coincide con tu búsqueda.",
    noUsersYet: "Aún no hay usuarios registrados.",
    onlineNow: "En línea ahora",
    onlineWindow: (seconds) => `últimos ${seconds}s`,
    telegramLoginById: (id) => `Telegram · ${id}`,
    blockDialogTitle: "Bloquear usuario",
    blockDialogHint: "seleccione la duración del bloqueo:",
    durationLabel: "Duración",
    duration1d: "1 día",
    duration3d: "3 días",
    duration1w: "1 semana",
    duration1m: "1 mes",
    durationForever: "Para siempre",
    blockSubmit: "Bloquear",
    deleteConfirmTitle: "¿Eliminar usuario?",
    deleteConfirmMessage: "¿Está seguro de que desea eliminar a este usuario? Todos los datos se eliminarán permanentemente.",
    cancel: "Cancelar",
    blockedUntil: "Bloqueado hasta",
    userDeleted: "Usuario eliminado",
    userBlocked: "Usuario bloqueado",
    userUnblocked: "Usuario desbloqueado",
    unitsAdded: "Unidades añadidas",
    userStatistics: "Estadísticas",
    userStrategyManagement: "Gestionar estrategias",
    purchaseHistoryTitle: "Compras de estrategias",
    purchaseHistoryEmpty: "No hay compras registradas.",
    purchaseHistoryDate: "Fecha",
    purchaseHistoryStrategy: "Estrategia",
    purchaseHistoryVersion: "Versión",
    purchaseHistoryPrice: "Precio (unidades)",
    purchaseHistoryStatus: "Estado",
    purchaseHistoryChipsWon: "Fichas ganadas",
    purchasePlayDetailsTitle: "Detalle de la partida",
    purchasePlayDetailsMore: "Más",
    purchasePlayDetailsEmpty: "No hay rondas registradas para esta sesión.",
    purchasePlayDetailsRound: "Ronda",
    purchasePlayDetailsEnteredNumber: "Número ganador (entrada del usuario)",
    purchasePlayDetailsRecommended: "Recomendado en la mesa",
    purchasePlayDetailsBet: "Apuesta (por número)",
    purchasePlayDetailsWin: "Acierto",
    purchasePlayDetailsMiss: "Fallo",
    purchasePlayDetailsSession: "Sesión",
    purchasePlayDetailsNoSession: "No hay sesión vinculada a esta compra o se eliminaron los datos.",
    purchasePlayDetailsChipsNet: "Fichas netas (partida terminada)",
    sessionStatusACTIVE: "Activa",
    sessionStatusWON: "Terminada (objetivo / límite)",
    sessionStatusLOST: "Pérdida",
    sessionStatusSTOPPED: "Detenida",
    purchaseStatusPlayable: "En biblioteca",
    purchaseStatusUsed: "Usada / terminada",
    strategyManagementTitle: "Estrategias activas en el sitio",
    strategyManagementEmpty: "No hay estrategias activas.",
    grantStrategySuccess: "Estrategia asignada al usuario",
    revokeStrategySuccess: "Estrategia quitada al usuario",
    grantStrategyAria: "Asignar estrategia",
    revokeStrategyAria: "Quitar estrategia al usuario",
    userAlreadyHasStrategy: "El usuario ya tiene esta estrategia",
    strategyNotAvailable: "Estrategia no encontrada o inactiva",
    error: "Error",
  },
  adminReferrals: {
    title: "Referidos",
    subtitle: "Invitados, % escalón + promoción admin, multinivel",
    search: "Buscar",
    searchPlaceholder: "Buscar por correo o teléfono...",
    selectUserHint: "Elige un usuario para ver detalles y editar el % de promoción.",
    userList: "Usuarios",
    detailTitle: "Detalle",
    noUsers: "Sin resultados.",
    invitedRegistered: "Registrados con su código",
    qualifiedFirstTopup: "Con primera recarga bonificada",
    unitsDirect: "Unidades (referidos directos)",
    unitsIndirect: "Unidades (red multinivel)",
    tierLabel: "Siguiente % escalón",
    adminBonusLabel: "% del admin",
    totalEffective: "efectivo en el próximo pago directo",
    bonusHint: "Se suma o resta al % del escalón (p. ej. +3 o −1).",
    saveBonus: "Aplicar",
    bonusSaved: "Guardado",
    inviteesTitle: "Invitados",
    inviteesEmpty: "Aún sin invitados.",
    firstTopupDone: "Primera recarga bonificada",
    firstTopupPending: "Primera recarga sin bono aún",
    referredBy: "Referido por",
    code: "Código",
    error: "Error",
  },
  adminSettings: {
    title: "Ajustes del sitio",
    ethPerUnit: "$ por unidad",
    ethPerUnitDesc: "Precio de 1 unidad en USD",
    minUnitsPurchaseCard: "Compra mínima de unidades con tarjeta",
    minUnitsPurchaseCrypto: "Compra mínima de unidades con cripto",
    availableStrategiesPercent: "Estrategias disponibles %",
    availableStrategiesPercentDesc: "Porcentaje de estrategias disponibles diariamente",
    dailyResetTimeUtc: "Hora de reinicio diario (UTC)",
    freeStrategyWinLimit: "Límite de ganancia de la estrategia gratis",
    maxWinsPerStrategy: "Máximo de victorias por estrategia",
    maxWinsPerStrategyDesc: "Cuántas victorias se permiten antes de cerrar automáticamente la sesión",
    treasuryEthAddress: "Dirección ETH del tesoro",
    promoPopupEnabled: "Mostrar pop-up promocional",
    promoPopupDelaySeconds: "Retraso del pop-up (segundos)",
    promoPopupDelaySecondsDesc: "Segundos tras abrir el sitio antes del banner (0–120).",
    firstTopupBonusPercent: "Bono primer recarga (%)",
    firstTopupBonusPercentDesc: "Unidades extra una vez en la primera recarga tarjeta/cripto (100 = duplicar).",
    save: "Guardar ajustes",
    saved: "Ajustes guardados",
    error: "Error",
  },
  adminStrategies: {
    title: "Gestionar estrategias",
    create: "Crear estrategia",
    edit: "Editar estrategia",
    createTitle: "Crear estrategia",
    editTitle: "Editar estrategia",
    strategyName: "Nombre de la estrategia",
    strategyNamePlaceholder: "p. ej., Estrategia clásica",
    description: "Descripción",
    descriptionPlaceholder: "p. ej., notas breves de la estrategia para usuarios",
    priceUnits: "Precio (unidades)",
    recommendedCount: "Cantidad recomendada",
    recommendedCountTwoProgression:
      "51 pasos: 10×1, 9×2, 9×4, 9×8, 9×16, 5×35 fichas por número",
    recommendedCountThreeProgression: "33 pasos, hasta 32 fichas por número",
    recommendedCountFiveProgression:
      "28 pasos; 25–28: 35, 40, 45, 50 fichas por número; al fallar tras el paso 28 termina la sesión (pérdida)",
    recommendedCountSixProgression: "17 pasos, hasta 32 fichas por número",
    recommendedCountNineProgression: "12 pasos, hasta 32 fichas por número",
    recommendedCountTwelveProgression: "10 pasos, hasta 50 fichas por número",
    recommendedCountFifteenProgression: "15 números, escalera 1–10, apuesta ×15 por ronda",
    recommendedFifteenModeHint:
      "Modo especial de 15 números: escalera corta 1–10 por número, apuesta total = por número × 15; el multiplicador se duplica cada 10 fallos seguidos. Los tres números «principales» en la tarjeta se eligen con el ancla (índice por defecto 3). Sin pérdida automática del último paso de la escalera larga clásica.",
    winLimit: "Límite de ganancia",
    maxWonChipsCheckbox: "Limitar el máximo de fichas ganadas (saldo de la sesión)",
    maxWonChipsHint:
      "Por defecto sin marcar: sin tope para esta estrategia. Si lo activas, solo afecta a la versión que estás creando o editando.",
    maxWonChipsAmount: "Máximo de fichas (saldo)",
    maxWins: "Máximo de victorias",
    repurchaseCooldownHours: "Tiempo hasta la próxima compra:",
    repurchaseCooldownHoursHint:
      "Horas antes de poder volver a comprar esta estrategia tras una compra (0 = sin espera).",
    rulesHelp: "Reglas: para cada número (0–36), introduce números recomendados (separados por comas)",
    rulePlaceholder: "p. ej., 1, 5, 12, 23, 34",
    saveNewVersion: "Actualizar estrategia (nueva versión)",
    createSubmit: "Crear estrategia",
    updated: "Estrategia actualizada",
    created: "Estrategia creada",
    deleted: "Estrategia eliminada",
    delete: "Eliminar",
    active: "Activa",
    inactive: "Inactiva",
    pause: "Pausar",
    resume: "Reanudar",
    paused: "Pausada",
    resumed: "Estrategia reanudada",
    noStrategiesTitle: "Sin estrategias",
    noStrategiesDesc: "Crea tu primera estrategia de ruleta.",
    error: "Error",
    addTable: "Añadir tabla",
    tableNameDefault: "Tabla",
    selectTable: "Seleccionar tabla",
    removeTable: "Eliminar tabla",
    tableName: "Nombre de la tabla",
    resetTimerDialogTitle: "Restablecer temporizador de estrategia",
    resetTimerAction: "Restablecer",
    resetTimerMenuLabel: "Restablecer temporizador",
    resetTimerNoUsers: "No hay usuarios para esta búsqueda",
    resetTimerSuccess: "Temporizador restablecido",
    playStatsTitle: "Estadísticas de juego",
    playStatsHint:
      "Sesiones iniciadas (cada vez que alguien abre la partida), sumando todas las versiones de la estrategia.",
    playStatsStrategy: "Estrategia",
    playStatsSessions: "Sesiones",
  },
  common: {
    loading: "Cargando...",
    error: "Error",
    notFound: "No encontrado",
    pageNotFound: "404 Página no encontrada",
  },
};

const fr: TranslationKeys = {
  nav: { home: "Accueil", dashboard: "Tableau de bord", strategies: "Stratégies", tariffs: "Tarifs", tables: "Tables", play: "Utiliser", topUp: "Recharger", settings: "Paramètres", finances: "Finances", users: "Utilisateurs", referrals: "Parrainage", reviews: "Avis", admin: "Admin", account: "Compte", logOut: "Déconnexion", premium: "Premium" },
  billing: {
    unitUsdParity:
      "1 unité = 1 USD. Le paiement s’affiche en dollars ; le même montant est crédité en unités sur votre solde.",
    unitIdrParity:
      "1 unité = 18 200 IDR : le paiement s’affiche en IDR ; le même nombre d’unités est crédité sur votre solde.",
    unitRubParity:
      "1 unité = {multiplier} RUB : le paiement s’affiche en roubles ; le même nombre d’unités est crédité.",
  },
  auth: { signIn: "Se connecter", register: "S'inscrire", email: "E-mail", password: "Mot de passe", emailPlaceholder: "vous@exemple.com", passwordPlaceholder: "Entrez le mot de passe", passwordRegisterPlaceholder: "Min. 6 caractères, lettre + chiffre", createAccount: "Créer un compte", loginFailed: "Échec de connexion", registrationFailed: "Échec de l'inscription", signInToAccess: "Connectez-vous pour accéder aux stratégies premium", acceptLegalPrefix: "Je confirme que j'accepte la", privacyPolicy: "Politique de confidentialité", publicOffer: "Offre publique", disclaimerDoc: "Clause de non-responsabilité", andWord: "et", disclaimer: "À des fins d'information et de divertissement uniquement.", forgotPassword: "Mot de passe oublié ?", sendResetCode: "Envoyer le code", testResetCode: "Code test", resetCodeLabel: "Code", nextStep: "Suivant", confirmPasswordLabel: "Confirmer le mot de passe", changePasswordSubmit: "Changer le mot de passe", resetCodeSentStubTitle: "Code envoyé (stub)", resetCodeSentStubDesc: "Saisissez le code reçu.", resetSendFailedTitle: "Échec d'envoi du code", passwordChangedTitle: "Mot de passe mis à jour", passwordChangedReturnSignIn: "Mot de passe mis à jour. Retour à la connexion…", passwordResetConfirmFailed: "Échec de la réinitialisation", passwordTooShort: "Mot de passe trop court", passwordsMismatch: "Les mots de passe ne correspondent pas", phone: "Téléphone", phonePlaceholder: "+33…", showPassword: "Afficher le mot de passe", hidePassword: "Masquer le mot de passe", referralCodeOptional: "Code de parrainage (facultatif)", referralCodePlaceholder: "10 caractères, a–z et 0–9", welcomeBonusCodeOptional: "Code bonus (facultatif)", welcomeBonusCodePlaceholder: "9 caractères, A–Z et 0–9", oauthDivider: "Or continue with", oauthLegalRequired: "Accept the legal terms above, then choose a sign-in method.", oauthAuthFailed: "Sign-in failed", googleSignIn: "Continue with Google", appleSignIn: "Continue with Apple", telegramDivider: "Ou continuer avec Telegram", telegramLegalRequired: "Cochez la case pour accepter les documents juridiques, puis utilisez le bouton Telegram.", telegramAuthFailed: "Échec de la connexion Telegram", telegramSignIn: "Se connecter avec Telegram", telegramLoginPopupHint: "Une fenêtre Telegram sécurisée s'ouvrira pour vous connecter." },
  home: { premiumPlatform: "Analyseur premium de roulette", heroTitle1: "Maîtrisez la", heroTitle2: "Roue de la Roulette", heroDescription: "Accédez à des stratégies expertes avec des recommandations de numéros intelligentes. Améliorez votre jeu avec des analyses basées sur les données et une gestion professionnelle des mises.", viewStrategies: "Voir les stratégies", getStarted: "Commencer", signIn: "Se connecter", numbersCovered: "Numéros couverts", progressionSteps: "Étapes de progression", straightUpPayout: "Paiement", howItWorks: "Comment ça marche", threeStepsTitle1: "Trois étapes vers un", threeStepsTitle2: "Jeu plus intelligent", howItWorksDescription: "Notre plateforme fournit des recommandations basées sur les résultats réels de la roulette, vous aidant à prendre des décisions éclairées en toute confiance.", howItWorksIllustrationCaption: "Illustration : la table verte où vous saisissez les numéros gagnants et voyez les recommandations surlignées.", chooseStrategy: "Choisir une stratégie", chooseStrategyDesc: "Parcourez des stratégies expertes, chacune offrant des recommandations de numéros uniques adaptées à chaque résultat de roulette.", enterNumbers: "Entrer les numéros", enterNumbersDesc: "Saisissez le dernier numéro gagnant et recevez instantanément des recommandations de mises intelligentes.", trackResults: "Suivre les résultats", trackResultsDesc: "Surveillez vos performances en temps réel avec des analyses détaillées de votre solde, taux de victoire et progression.", whyChooseUs: "Pourquoi nous choisir", builtForTitle1: "Conçu pour les", builtForTitle2: "Joueurs sérieux", builtForLead: "Des stratégies de roulette suivies par plus de 1000 personnes pour jouer avec une méthode, pas au hasard.", versionedStrategies: "Stratégies versionnées", versionedStrategiesDesc: "Chaque mise à jour crée une nouvelle version. Votre version achetée reste inchangée et jouable.", smartProgression: "Progression intelligente", smartProgressionDesc: "Système de progression en 28 étapes avec des limites de gain et d'arrêt configurables pour protéger votre solde.", cooldownProtection: "Protection de refroidissement", cooldownProtectionDesc: "24 heures de refroidissement entre les sessions préviennent le jeu impulsif et encouragent l'utilisation disciplinée des stratégies.", unitBasedEconomy: "Économie basée sur les unités", unitBasedEconomyDesc: "Achetez et gérez des stratégies en utilisant des unités internes (1 unité = 1 USD). Rechargez votre portefeuille et investissez dans des stratégies qui fonctionnent.", readyToElevate: "Prêt à améliorer votre jeu ?", ctaDescription: "Rejoignez la plateforme de confiance pour les joueurs qui prennent leur stratégie de roulette au sérieux. Commencez avec des recommandations expertes aujourd'hui.", startPlaying: "Commencer à jouer", createFreeAccount: "Créer un compte gratuit", footerDisclaimer: "À des fins d'information et de divertissement uniquement. Jouez de manière responsable." },
  dashboard: { title: "Tableau de bord", welcomeBack: "Bon retour", unitBalance: "Solde d'unités", purchasedStrategies: "Stratégies achetées", activeSessions: "Sessions actives", topUp: "Recharger", browse: "Parcourir", play: "Utiliser", goToPlay: "Aller", recentPurchases: "Achats récents", gameSessions: "Sessions de jeu", viewAll: "Tout voir", noPurchasesYet: "Aucun achat pour le moment", noSessionsYet: "Aucune session pour le moment", units: "unités" },
  strategies: { title: "Stratégies disponibles", subtitle: "Sélectionnez des stratégies à acheter avec vos unités", price: "Prix", recCount: "Nb. rec.", recNumbersCount: "Nb. de no. rec.", winLimit: "Limite de gain", owned: "Possédée", availableIn: "Jusqu’au prochain achat", remainingTime: "Temps restant", inactive: "Inactif", buy: "Acheter", forUnits: "pour", noStrategiesAvailable: "Aucune stratégie disponible", checkBackLater: "Revenez plus tard pour de nouvelles stratégies.", purchasedSuccessfully: "Stratégies achetées avec succès", purchaseFailed: "Échec de l'achat", infoDescription: "Cette stratégie met à jour les numéros recommandés et le pas de mise après chaque tour. Suivez la séquence et enregistrez chaque résultat pour une progression stable.", descriptionHintAria: "Description de la stratégie", goToPlay: "Utiliser", playedStrategiesTitle: "Stratégies terminées", historyClearedToast: "Historique effacé", clearPlayedHistoryLabel: "Effacer l'historique des stratégies terminées", strategyActive: "Active", maxWinsShort: "Gains max", chipsWonShort: "Jetons gagnés", availableUntilBuy: "Jusqu’au prochain achat", priceSortLabel: "Trier par prix", priceSortLowToHigh: "Prix croissant", priceSortHighToLow: "Prix décroissant" },
  tariffsPage: { title: "Tarifs", subtitle: "Prix des stratégies actuellement en vente. La liste correspond à la boutique Stratégies et se met à jour avec le catalogue.", unitUsdNote: "1 unité = 1 USD ($) : au paiement le montant est indiqué en dollars américains ; le même montant est crédité sur votre solde en unités.", buyCta: "Acheter", payHint: "Ouvre l’inscription : créez un compte, rechargez et achetez dans Stratégies.", buyLoggedInHint: "Ouvre la page Stratégies pour acheter avec votre solde.", empty: "Aucune stratégie pour le moment. Revenez plus tard.", descriptionTrigger: "Description" },
  topup: { title: "Recharger les unités", subtitle: "Ajoutez des unités à votre solde pour acheter des stratégies", currentBalance: "Solde actuel", paymentMethod: "Moyen de paiement", methodCard: "Carte bancaire", methodCrypto: "Crypto", methodAdmin: "Ajustement admin", amountToAdd: "Montant à ajouter", minimumByPayment: "Minimum à payer : par carte : {card} unités. En cryptomonnaie : {crypto}.", history: "Historique des recharges", noTopupsYet: "Aucune recharge pour le moment", unitsAdded: "Unités ajoutées à votre solde", topupFailed: "Échec de la recharge", units: "unités", cardBindingStub: "Liaison de carte (stub)", cardBrandLabel: "Marque", cardLast4Label: "4 derniers chiffres" },
  paymentCheckout: { title: "Paiement", subtitle: "Carte bancaire ou cryptomonnaie", amountLabel: "Montant de recharge", chooseMethod: "Moyen de paiement", payCard: "Carte bancaire", payCrypto: "Cryptomonnaie", continueCrypto: "Continuer vers le paiement crypto", confirmCard: "Recharger le solde", cryptoHint: "Vous serez redirigé vers DV.net pour finaliser le paiement, puis de retour sur ce site.", configRequiredTitle: "Paiement crypto indisponible", configRequiredBody: "Configurer DVNET_PAY_STORE_PREFIX (lien sans API dans le tableau DV.net) ou DVNET_API_BASE + DVNET_API_KEY, et les webhooks (ex. Render).", dvnetError: "Impossible de créer le paiement crypto", back: "Retour", invalidAmount: "Montant invalide. Minimum pour ouvrir le paiement : {min} unités.", minForCard: "Minimum par carte : {n} unités.", minForFreeflowCard: "FreeFlow (₽) : minimum {n} unités ({rub} ₽). Le prestataire exige au moins {minRub} ₽.", minForCrypto: "Minimum en crypto : {n} unités.", continueHint: "Saisissez le montant et appuyez sur + pour choisir carte ou crypto à l’étape suivante.", cardUnavailable: "Paiement par carte temporairement indisponible.", cardDisabledNotice: "Le paiement par carte bancaire n'est pas disponible pour le moment.", continueCardStub: "Continuer", cardStubTitle: "Paiement par carte", cardStubDescription: "En cours de développement.", cardStubOk: "OK", chooseCardProvider: "Moyen de paiement par carte", freeflowPayTitle: "Complete your payment", freeflowPaySubtitle: "Transfer the exact amount using the details below", freeflowAmount: "Amount to pay", freeflowTransferHint: "Send the payment via your bank app. Units are credited after confirmation.", freeflowCardNumber: "Card number", freeflowHolder: "Recipient", freeflowBank: "Bank", freeflowPhone: "Phone (SBP)", freeflowAccount: "Account", freeflowComment: "Comment", freeflowExpires: "Pay before {time}", freeflowAfterPay: "After payment, return to the site.", freeflowDone: "I have paid", freeflowCrossBorder: "Cross-border transfer country" },

  promoPopup: {
    title: "Bonus de bienvenue sur dépôt",
    badge: "Bonus de bienvenue sur dépôt",
    message: "Bonus de {percent}% d'unités sur dépôt lors du premier rechargement.",
    cta: "Obtenir",
    close: "Fermer",
    yourCode: "Votre code promo",
    timerLabel: "Temps restant",
    infoMinTopup: "*Rechargement minimum : {min} unités",
    infoBonus: "*+{percent}% sur le dépôt",
    infoLimited: "*Offre limitée",
    infoAriaLabel: "Conditions de l'offre",
  },  play: { title: "Utiliser une stratégie", subtitle: "Sélectionnez une stratégie achetée pour démarrer une session", step: "Étape", betSize: "Taille de mise", chipsPerNumber: "jetons par numéro", stopSession: "Arrêter la session", balance: "Solde", chipsReceived: "Jetons obtenus", winLimit: "Limite de gain", winLimitNone: "Sans limite", recommendedNumbers: "Numéros recommandés", betEach: "jeton(s) chacun", total: "Total", chips: "jetons", enterWinningNumber: "Entrez le numéro gagnant", highlightedRecommended: "Les numéros en surbrillance sont des mises recommandées", fifteenLadder: "Échelon", fifteenMultiplier: "Multiplicateur", fifteenMissToDouble: "Ratés avant x2 mult.", fifteenModeShort: "mode 15", fifteenModeInfo: "Les 15 numéros sont couverts sur le tapis. Ici seulement trois « principaux » ; l’ancre choisit le surlignage le plus fort.", fifteenAnchor: "Ancre (indice du premier principal)", fifteenAnchorPrev: "Indice d’ancre −", fifteenAnchorNext: "Indice d’ancre +", highlightedFifteenMode: "Fort : trois principaux. Plus léger : les 12 autres couverts.", roundHistory: "Historique des tours", clearRoundHistory: "Effacer l'historique des tours", roundHistoryCleared: "Historique des tours effacé", nums: "numéros", win: "Gagné", miss: "Raté", startSession: "Démarrer la session", resumeSession: "Continuer la session", cooldownActive: "Refroidissement actif", noStrategiesAvailable: "Aucune stratégie disponible", purchaseFirst: "Achetez d'abord une stratégie pour commencer à l'utiliser.", cannotStartSession: "Impossible de démarrer la session", sessionStopped: "Session arrêtée", youWon: "Vous avez gagné !", sessionEnded: "Session terminée", congratsWinLimit: "Félicitations ! Le solde a atteint la limite de gain.", maxWinsCompleteTitle: "Nombre maximal de victoires atteint", maxWinsCompleteDescription: "Vous avez atteint le nombre maximal de victoires pour cette stratégie. La session est terminée et la stratégie est marquée comme terminée.", maxWinsCompleteCta: "Vers les stratégies", winsProgressLabel: "Victoires", ofWord: "sur", recommendedChipReserve: "Réserve de jetons recommandée", landscapeHint: "Pour mieux voir le tapis et les combinaisons, passez le téléphone en mode paysage.", undoLastStepTitle: "Revenir au tour précédent", undoLimitExceeded: "Pour cette session, le nombre maximal de retours en arrière est atteint.", landscapePromptClose: "Fermer", rouletteFirst12: "1re douzaine", rouletteSecond12: "2e douzaine", rouletteThird12: "3e douzaine", rouletteLow: "1-18", rouletteEven: "PAIR", rouletteOdd: "IMP", rouletteHigh: "19-36", removePlayablePurchaseAria: "Retirer la stratégie de la liste", discardPurchaseTitle: "Supprimer la stratégie ?", discardPurchaseMessage: "Confirmez-vous la suppression de cette stratégie ? Après suppression, vous ne pourrez plus l'utiliser ni la restaurer.", discardPurchaseConfirm: "Je confirme", discardPurchaseCancel: "Annuler", discardPurchaseSuccess: "Stratégie retirée de votre liste", adminRemovePlayablePurchase: "Retirer cet achat test (admin)", adminPlayablePurchaseRemoved: "Achat retiré de la liste", error: "Erreur" },
  accountPage: { subtitle: "Gérez le compte, le mot de passe et le paiement", passwordSection: "Changer le mot de passe", currentPassword: "Mot de passe actuel", newPassword: "Nouveau mot de passe", confirmPassword: "Confirmer le mot de passe", save: "Enregistrer", emailSaved: "E-mail enregistré", paymentUpdated: "Moyen de paiement mis à jour", emailSet: "renseigné", emailNotSet: "non renseigné", emailFieldLabel: "E-mail", saveEmail: "Enregistrer l'e-mail", phoneFieldLabel: "Téléphone", paymentSection: "Moyen de paiement", preferredMethod: "Méthode préférée", methodCardShort: "Carte", methodCryptoShort: "Crypto", cardBindingStub: "Liaison de carte (stub)", cardBrandLabel: "Marque", cardLast4Label: "4 derniers chiffres", currentValue: "Actuel", fillAllFields: "Remplissez tous les champs", passwordsMismatch: "Les mots de passe ne correspondent pas", passwordUpdated: "Mot de passe mis à jour", phoneSet: "renseigné", phoneNotSet: "non renseigné", savePhone: "Enregistrer le téléphone", phoneSaved: "Téléphone mis à jour", contactVerifyTitle: "Confirmer le changement", contactVerifyHint: "Un code de vérification a été envoyé. Saisissez-le ci-dessous.", verificationCodePlaceholder: "Code à 6 chiffres", confirmWithCode: "Confirmer", codeSentToast: "Code envoyé — saisissez-le dans la fenêtre", referralSection: "Parrainage", referralCodeLabel: "Votre code", referralCopy: "Copier", referralCopied: "Copié", referralQualifiedFirstTopup: "Premier rechargement effectué (palier %)", referralInvited: "Inscrits avec votre code seulement", referralEarned: "Unités gagnées (parrainage)", referralNextBonus: "Taux sur le prochain premier rechargement d’un filleul", referralNextBonusFormula: "{tier} % (palier) + {bonus} % (promo admin) = {total} %", referralTierNote: "Les paliers 2 % / 3 % / 5 % / 10 % ne comptent que les filleuls après leur premier rechargement confirmé (3 % dès le 10e, 5 % dès le 25e, 10 % dès le 50e). Multiniveau : si vos filleuls parrainent d’autres personnes, vous pouvez toucher une petite part (≈0,75 % / 0,4 % / 0,2 %) sur la première recharge de ces utilisateurs en amont.", referralCopyLink: "Copier le lien d’invitation", referralLinkCopied: "Lien d’invitation copié", referralShareClipboard: "Utilise mon lien pour t’inscrire sur spin-strategy.io :\n{url}" },
  support: {
    contactSupport: "Support",
    comingSoon: "Le support arrive bientôt",
    chatIntro:
      "Posez vos questions sur la plateforme, les unités, les stratégies ou les sessions. Pour les paiements ou cas complexes, utilisez le formulaire — info@spin-strategy.io.",
    chatPlaceholder: "Votre question…",
    send: "Envoyer",
    writing: "Réflexion…",
    writeToSupport: "Écrire au support",
    contactFormHint: "Nous enverrons votre message à l’équipe. Vous pouvez modifier le texte.",
    yourName: "Nom",
    yourEmail: "E-mail",
    yourMessage: "Message",
    phoneOptional: "Téléphone (facultatif)",
    submitToTeam: "Envoyer le message",
    messageSent: "Message envoyé. Nous revenons vers vous bientôt.",
    aiUnavailable:
      "L’assistant n’est pas configuré sur ce serveur. Utilisez le formulaire — réponse par e-mail.",
    chatError: "Impossible d’obtenir une réponse. Réessayez ou utilisez le formulaire.",
    suggestedContact: "Sinon, contactez-nous via le formulaire.",
  },
  adminFinances: { title: "Finances", subtitle: "Suivi des recharges et crédits", search: "Recherche", searchPlaceholder: "Rechercher par e‑mail ou téléphone...", method: "Moyen", methodAll: "Tous", dateFrom: "Du", dateTo: "Au", topups: "Recharges", empty: "Aucune transaction pour le moment", receivedSummary: "Reçu", totalSummary: "Total", mempoolTitle: "DV.net Mempool", mempoolStatus: "Statut", mempoolStatusAll: "Tous les statuts", mempoolStatusPending: "En attente de confirmation", mempoolStatusConfirmed: "Confirmé", mempoolUserPrefix: "utilisateur", mempoolNoUser: "sans utilisateur", mempoolNoEvents: "Aucun événement mempool pour la période sélectionnée", mempoolTopupPrefix: "recharge", topupCreditLabel: "Crédit", topupCreditSuccess: "Réussi", topupCreditPending: "En attente", topupCreditExpired: "Annulé", pendingSummary: "En attente", expiredSummary: "Annulé", totalSummaryForMonth: "Total pour {month}", topupStatusConfirmed: "Confirmé", topupStatusPending: "En attente", topupStatusExpired: "Expiré" },
  adminUsers: { delete: "Supprimer", block: "Bloquer", unblock: "Débloquer", addUnits: "Ajouter des unités", addUnitsTo: "Ajouter des unités à", currentBalance: "Solde actuel", amountLabel: "Montant", add: "Ajouter", searchPlaceholder: "Rechercher par e‑mail ou téléphone...", balanceLabel: "Solde", joinedLabel: "Inscription", noUsersTitle: "Aucun utilisateur trouvé", noUsersMatch: "Aucun utilisateur ne correspond à votre recherche.", noUsersYet: "Aucun utilisateur enregistré pour le moment.", onlineNow: "En ligne", onlineWindow: (seconds) => `dernières ${seconds}s`, telegramLoginById: (id) => `Telegram · ${id}`, blockDialogTitle: "Bloquer l'utilisateur", blockDialogHint: "sélectionnez la durée du blocage :", durationLabel: "Durée", duration1d: "1 jour", duration3d: "3 jours", duration1w: "1 semaine", duration1m: "1 mois", durationForever: "Définitivement", blockSubmit: "Bloquer", deleteConfirmTitle: "Supprimer l'utilisateur ?", deleteConfirmMessage: "Êtes-vous sûr de vouloir supprimer cet utilisateur ? Toutes les données seront définitivement supprimées.", cancel: "Annuler", blockedUntil: "Bloqué jusqu'au", userDeleted: "Utilisateur supprimé", userBlocked: "Utilisateur bloqué", userUnblocked: "Utilisateur débloqué", deductUnits: "Retirer des unités", deductUnitsFrom: "Retirer des unités à", deduct: "Retirer", unitsDeducted: "Unités retirées", insufficientBalance: "Solde insuffisant", unitsAdded: "Unités ajoutées", userStatistics: "Statistiques", userStrategyManagement: "Gestion des stratégies", purchaseHistoryTitle: "Achats de stratégies", purchaseHistoryEmpty: "Aucun achat enregistré.", purchaseHistoryDate: "Date", purchaseHistoryStrategy: "Stratégie", purchaseHistoryVersion: "Version", purchaseHistoryPrice: "Prix (unités)", purchaseHistoryStatus: "Statut", purchaseHistoryChipsWon: "Jetons gagnés", purchaseStatusPlayable: "Disponible", purchaseStatusUsed: "Terminée / consommée", strategyManagementTitle: "Stratégies actives sur le site", strategyManagementEmpty: "Aucune stratégie active.", grantStrategySuccess: "Stratégie ajoutée à l’utilisateur", revokeStrategySuccess: "Stratégie retirée de l’utilisateur", grantStrategyAria: "Ajouter la stratégie", revokeStrategyAria: "Retirer la stratégie", userAlreadyHasStrategy: "L’utilisateur possède déjà cette stratégie", strategyNotAvailable: "Stratégie introuvable ou inactive", purchasePlayDetailsTitle: "Détail de la partie", purchasePlayDetailsMore: "Détails", purchasePlayDetailsEmpty: "Aucun tour enregistré pour cette session.", purchasePlayDetailsRound: "Tour", purchasePlayDetailsEnteredNumber: "Numéro gagnant saisi", purchasePlayDetailsRecommended: "Recommandé sur la table", purchasePlayDetailsBet: "Mise (par numéro)", purchasePlayDetailsWin: "Gagné", purchasePlayDetailsMiss: "Perdu", purchasePlayDetailsSession: "Session", purchasePlayDetailsNoSession: "Aucune session liée à cet achat (ou données supprimées).", purchasePlayDetailsChipsNet: "Jetons nets (partie terminée)", sessionStatusACTIVE: "Active", sessionStatusWON: "Terminée (limite)", sessionStatusLOST: "Perdue", sessionStatusSTOPPED: "Arrêtée", error: "Erreur" },
  adminReferrals: { title: "Parrainage", subtitle: "Filleuls, palier + promo admin, multiniveau", search: "Recherche", searchPlaceholder: "E‑mail ou téléphone...", selectUserHint: "Choisissez un utilisateur pour voir le détail et modifier le % promo.", userList: "Utilisateurs", detailTitle: "Détail", noUsers: "Aucun résultat.", invitedRegistered: "Inscrits avec son code", qualifiedFirstTopup: "Avec 1er rechargement récompensé", unitsDirect: "Unités (direct)", unitsIndirect: "Unités (réseau)", tierLabel: "Palier suivant %", adminBonusLabel: "% de l’admin", totalEffective: "effectif au prochain paiement direct", bonusHint: "Ajouté au palier (ex. +3 ou −1).", saveBonus: "Appliquer", bonusSaved: "Enregistré", inviteesTitle: "Invités", inviteesEmpty: "Pas encore d’invités.", firstTopupDone: "1er rechargement récompensé", firstTopupPending: "1er rechargement sans bonus", referredBy: "Parrainé par", code: "Code", error: "Erreur" },
  adminSettings: { title: "Paramètres du site", ethPerUnit: "$ par unité", ethPerUnitDesc: "Prix de 1 unité en USD", minUnitsPurchaseCard: "Achat minimum d’unités par carte", minUnitsPurchaseCrypto: "Achat minimum d’unités en crypto", availableStrategiesPercent: "Stratégies disponibles %", availableStrategiesPercentDesc: "Pourcentage de stratégies disponibles quotidiennement", dailyResetTimeUtc: "Heure de réinitialisation quotidienne (UTC)", freeStrategyWinLimit: "Limite de gain de la stratégie gratuite", maxWinsPerStrategy: "Nombre max de victoires par stratégie", maxWinsPerStrategyDesc: "Combien de victoires sont autorisées avant la fermeture automatique de la session", treasuryEthAddress: "Adresse ETH du trésor", promoPopupEnabled: "Show promo pop-up", promoPopupDelaySeconds: "Pop-up delay (seconds)", promoPopupDelaySecondsDesc: "Seconds after opening the site before the promo banner appears (0–120).", firstTopupBonusPercent: "First top-up bonus (%)", firstTopupBonusPercentDesc: "Extra units credited once on the first card/crypto top-up (100 = double units).",  save: "Enregistrer", saved: "Paramètres enregistrés", error: "Erreur" },
  adminStrategies: { title: "Gérer les stratégies", create: "Créer une stratégie", edit: "Modifier la stratégie", createTitle: "Créer une stratégie", editTitle: "Modifier la stratégie", strategyName: "Nom de la stratégie", strategyNamePlaceholder: "ex. Stratégie classique", description: "Description", descriptionPlaceholder: "ex. brève description de la stratégie pour les utilisateurs", priceUnits: "Prix (unités)", recommendedCount: "Nombre recommandé", recommendedCountTwoProgression: "51 étapes : 10×1, 9×2, 9×4, 9×8, 9×16, 5×35 jetons par numéro", recommendedCountThreeProgression: "33 étapes, jusqu’à 32 jetons par numéro", recommendedCountFiveProgression: "28 étapes : 25–28 → 35, 40, 45, 50 jetons/numéro ; raté après l’étape 28 = fin (perte)", recommendedCountSixProgression: "17 étapes, jusqu’à 32 jetons par numéro", recommendedCountNineProgression: "12 étapes, jusqu’à 32 jetons par numéro", recommendedCountTwelveProgression: "10 étapes, jusqu’à 50 jetons par numéro", recommendedCountFifteenProgression: "15 numéros, échelon 1–10, mise ×15 par tour", recommendedFifteenModeHint: "Mode 15 numéros : échelon court 1–10 par numéro, mise totale = mise par numéro × 15 ; le multiplicateur double tous les 10 ratés d’affilée. Les trois « principaux » sur la carte suivent l’ancre (défaut 3). Pas de perte auto sur le dernier pas de la longue échelle classique.", winLimit: "Limite de gain", maxWonChipsCheckbox: "Limiter le maximum de jetons gagnés (solde de session)", maxWonChipsHint: "Par défaut décoché : pas de plafond pour cette stratégie. Si coché, la limite s’applique uniquement à la version en cours de création ou d’édition.", maxWonChipsAmount: "Maximum de jetons (solde)", maxWins: "Victoires max", repurchaseCooldownHours: "Délai avant le prochain achat :", repurchaseCooldownHoursHint: "Heures avant de pouvoir racheter cette stratégie après un achat (0 = sans attente).", rulesHelp: "Règles : pour chaque numéro (0–36), saisissez les numéros recommandés (séparés par des virgules)", rulePlaceholder: "ex. 1, 5, 12, 23, 34", saveNewVersion: "Mettre à jour (nouvelle version)", createSubmit: "Créer une stratégie", updated: "Stratégie mise à jour", created: "Stratégie créée", deleted: "Stratégie supprimée", delete: "Supprimer", active: "Active", inactive: "Inactive", pause: "Suspendre", resume: "Reprendre", paused: "En pause", resumed: "Stratégie reprise", noStrategiesTitle: "Aucune stratégie", noStrategiesDesc: "Créez votre première stratégie de roulette.", error: "Erreur", addTable: "Ajouter une table", tableNameDefault: "Tableau", selectTable: "Choisir une table", removeTable: "Supprimer la table", tableName: "Nom de la table", resetTimerDialogTitle: "Réinitialiser le minuteur de la stratégie", resetTimerAction: "Réinitialiser", resetTimerMenuLabel: "Réinitialiser le minuteur", playStatsTitle: "Statistiques de jeu", playStatsHint: "Sessions démarrées (ouvertures de partie), toutes versions confondues.", playStatsStrategy: "Stratégie", playStatsSessions: "Sessions", resetTimerNoUsers: "Aucun utilisateur pour cette recherche", resetTimerSuccess: "Minuteur réinitialisé" },
  common: { loading: "Chargement...", error: "Erreur", notFound: "Non trouvé", pageNotFound: "404 Page non trouvée" },
};

const de: TranslationKeys = {
  nav: { home: "Startseite", dashboard: "Dashboard", strategies: "Strategien", tariffs: "Preise", tables: "Tabellen", play: "Nutzen", topUp: "Aufladen", settings: "Einstellungen", finances: "Finanzen", users: "Benutzer", referrals: "Empfehlungen", reviews: "Bewertungen", admin: "Admin", account: "Konto", logOut: "Abmelden", premium: "Premium" },
  billing: {
    unitUsdParity:
      "1 Einheit = 1 USD. An der Kasse siehst du US-Dollar; derselbe Betrag wird als Einheiten gutgeschrieben.",
    unitIdrParity:
      "1 Einheit = 18200 IDR: An der Kasse wird der Betrag in IDR angezeigt; dieselbe Anzahl Einheiten wird gutgeschrieben.",
    unitRubParity:
      "1 Einheit = {multiplier} RUB: Zahlung in Rubel; dieselbe Anzahl Einheiten wird gutgeschrieben.",
  },
  auth: { signIn: "Anmelden", register: "Registrieren", email: "E-Mail", password: "Passwort", emailPlaceholder: "du@beispiel.com", passwordPlaceholder: "Passwort eingeben", passwordRegisterPlaceholder: "Min. 6 Zeichen, Buchstabe + Zahl", createAccount: "Konto erstellen", loginFailed: "Anmeldung fehlgeschlagen", registrationFailed: "Registrierung fehlgeschlagen", signInToAccess: "Anmelden für Zugang zu Premium-Strategien", acceptLegalPrefix: "Ich bestätige, dass ich die", privacyPolicy: "Datenschutzerklärung", publicOffer: "Öffentliches Angebot", disclaimerDoc: "Haftungsausschluss", andWord: "und", disclaimer: "Nur zu Informations- und Unterhaltungszwecken.", forgotPassword: "Passwort vergessen?", sendResetCode: "Code senden", testResetCode: "Testcode", resetCodeLabel: "Code", nextStep: "Weiter", confirmPasswordLabel: "Passwort bestätigen", changePasswordSubmit: "Passwort ändern", resetCodeSentStubTitle: "Code gesendet (Stub)", resetCodeSentStubDesc: "Geben Sie den Code aus der Nachricht ein.", resetSendFailedTitle: "Code konnte nicht gesendet werden", passwordChangedTitle: "Passwort aktualisiert", passwordChangedReturnSignIn: "Passwort aktualisiert. Zurück zur Anmeldung…", passwordResetConfirmFailed: "Passwort zurücksetzen fehlgeschlagen", passwordTooShort: "Passwort zu kurz", passwordsMismatch: "Passwörter stimmen nicht überein", phone: "Telefon", phonePlaceholder: "+49…", showPassword: "Passwort anzeigen", hidePassword: "Passwort verbergen", referralCodeOptional: "Empfehlungscode (optional)", referralCodePlaceholder: "10 Zeichen, a–z und 0–9", welcomeBonusCodeOptional: "Bonuscode (optional)", welcomeBonusCodePlaceholder: "9 Zeichen, A–Z und 0–9", oauthDivider: "Or continue with", oauthLegalRequired: "Accept the legal terms above, then choose a sign-in method.", oauthAuthFailed: "Sign-in failed", googleSignIn: "Continue with Google", appleSignIn: "Continue with Apple", telegramDivider: "Oder mit Telegram fortfahren", telegramLegalRequired: "Aktivieren Sie das Kontrollkästchen, um die rechtlichen Bedingungen zu akzeptieren, und nutzen Sie dann Telegram.", telegramAuthFailed: "Telegram-Anmeldung fehlgeschlagen", telegramSignIn: "Mit Telegram anmelden", telegramLoginPopupHint: "Es öffnet sich ein sicheres Telegram-Fenster zur Anmeldung." },
  home: { premiumPlatform: "Premium-Roulette-Analyzer", heroTitle1: "Meistere das", heroTitle2: "Roulette-Rad", heroDescription: "Erhalte Zugang zu Experten-Strategien mit intelligenten Zahlenempfehlungen. Verbessere dein Spiel mit datengestützten Einblicken und professionellem Wettmanagement.", viewStrategies: "Strategien ansehen", getStarted: "Loslegen", signIn: "Anmelden", numbersCovered: "Abgedeckte Zahlen", progressionSteps: "Progressionsschritte", straightUpPayout: "Auszahlung", howItWorks: "Wie es funktioniert", threeStepsTitle1: "Drei Schritte zu", threeStepsTitle2: "Klügerem Spiel", howItWorksDescription: "Unsere Plattform liefert strategiebasierte Empfehlungen basierend auf echten Roulette-Ergebnissen und hilft dir, fundierte Entscheidungen zu treffen.", howItWorksIllustrationCaption: "Illustration: der grüne Tisch, auf dem Sie Gewinnzahlen eingeben und hervorgehobene Empfehlungen sehen.", chooseStrategy: "Strategie wählen", chooseStrategyDesc: "Durchsuche Experten-Strategien, die einzigartige Zahlenempfehlungen für jedes Roulette-Ergebnis bieten.", enterNumbers: "Zahlen eingeben", enterNumbersDesc: "Gib die letzte Gewinnzahl deines Roulette-Tisches ein und erhalte sofort intelligente Wettempfehlungen.", trackResults: "Ergebnisse verfolgen", trackResultsDesc: "Überwache deine Leistung in Echtzeit mit detaillierten Analysen zu deinem Kontostand, Gewinnrate und Progression.", whyChooseUs: "Warum uns wählen", builtForTitle1: "Gemacht für", builtForTitle2: "Ernsthafte Spieler", builtForLead: "Roulette-Strategien, die über 1000 Spieler nutzen, um systematisch statt nur nach Glück zu spielen.", versionedStrategies: "Versionierte Strategien", versionedStrategiesDesc: "Jede Aktualisierung erstellt eine neue Version. Deine gekaufte Version bleibt unverändert und spielbar.", smartProgression: "Intelligente Progression", smartProgressionDesc: "28-Stufen-Progressionssystem mit konfigurierbaren Gewinn- und Stopplimits zum Schutz deines Guthabens.", cooldownProtection: "Abkühlschutz", cooldownProtectionDesc: "24-Stunden-Abkühlung zwischen Sitzungen verhindert impulsives Spielen und fördert disziplinierte Strategienutzung.", unitBasedEconomy: "Einheitenbasierte Wirtschaft", unitBasedEconomyDesc: "Kaufe und verwalte Strategien mit internen Einheiten (1 Einheit = 1 US-Dollar). Lade deine Brieftasche auf und investiere in Strategien die funktionieren.", readyToElevate: "Bereit dein Spiel zu verbessern?", ctaDescription: "Tritt der Plattform bei, der Spieler vertrauen die ihre Roulette-Strategie ernst nehmen. Starte heute mit Expertenempfehlungen.", startPlaying: "Spielen starten", createFreeAccount: "Kostenloses Konto erstellen", footerDisclaimer: "Nur zu Informations- und Unterhaltungszwecken. Spiele verantwortungsvoll." },
  dashboard: { title: "Dashboard", welcomeBack: "Willkommen zurück", unitBalance: "Einheitenguthaben", purchasedStrategies: "Gekaufte Strategien", activeSessions: "Aktive Sitzungen", topUp: "Aufladen", browse: "Durchsuchen", play: "Nutzen", goToPlay: "Gehen", recentPurchases: "Letzte Käufe", gameSessions: "Spielsitzungen", viewAll: "Alle anzeigen", noPurchasesYet: "Noch keine Käufe", noSessionsYet: "Noch keine Sitzungen", units: "Einheiten" },
  strategies: { title: "Verfügbare Strategien", subtitle: "Wähle Strategien zum Kauf mit deinen Einheiten", price: "Preis", recCount: "Empf. Anzahl", recNumbersCount: "Anz. empf. Zahlen", winLimit: "Gewinnlimit", owned: "Gekauft", availableIn: "Bis zum nächsten Kauf", remainingTime: "Verbleibende Zeit", inactive: "Inaktiv", buy: "Kaufen", forUnits: "für", noStrategiesAvailable: "Keine Strategien verfügbar", checkBackLater: "Schau später für neue Strategien vorbei.", purchasedSuccessfully: "Strategien erfolgreich gekauft", purchaseFailed: "Kauf fehlgeschlagen", infoDescription: "Diese Strategie aktualisiert empfohlene Zahlen und Einsatzschritt nach jedem Spin. Folge der Reihenfolge und protokolliere jedes Ergebnis für eine stabile Progression.", descriptionHintAria: "Strategiebeschreibung", goToPlay: "Nutzen", playedStrategiesTitle: "Ausgespielte Strategien", historyClearedToast: "Verlauf geleert", clearPlayedHistoryLabel: "Verlauf ausgespielter Strategien leeren", strategyActive: "Aktiv", maxWinsShort: "Max. Gewinne", chipsWonShort: "Chips gewonnen", availableUntilBuy: "Bis zum nächsten Kauf", priceSortLabel: "Nach Preis sortieren", priceSortLowToHigh: "Aufsteigend", priceSortHighToLow: "Absteigend" },
  tariffsPage: { title: "Preise", subtitle: "Aktuelle Preise für Strategien im Verkauf. Entspricht dem Strategien-Shop und aktualisiert sich mit dem Katalog.", unitUsdNote: "1 Einheit = 1 USD ($): An der Kasse erscheint der Betrag in US-Dollar; dasselbe wird Ihrem Guthaben in Einheiten gutgeschrieben.", buyCta: "Kaufen", payHint: "Führt zur Registrierung: Konto anlegen, aufladen und unter Strategien kaufen.", buyLoggedInHint: "Öffnet die Seite Strategien — dort mit Guthaben kaufen.", empty: "Derzeit keine Strategien gelistet. Bitte später erneut prüfen.", descriptionTrigger: "Beschreibung" },
  topup: { title: "Einheiten aufladen", subtitle: "Füge Einheiten zu deinem Guthaben hinzu um Strategien zu kaufen", currentBalance: "Aktuelles Guthaben", paymentMethod: "Zahlungsmethode", methodCard: "Bankkarte", methodCrypto: "Krypto", methodAdmin: "Admin-Anpassung", amountToAdd: "Betrag zum Hinzufügen", minimumByPayment: "Mindestbetrag: per Karte: {card} Einheiten. Kryptowährung: {crypto}.", history: "Aufladehistorie", noTopupsYet: "Noch keine Aufladungen", unitsAdded: "Einheiten deinem Guthaben hinzugefügt", topupFailed: "Aufladung fehlgeschlagen", units: "Einheiten", cardBindingStub: "Kartenbindung (Stub)", cardBrandLabel: "Marke", cardLast4Label: "Letzte 4 Ziffern" },
  paymentCheckout: { title: "Zahlung", subtitle: "Bankkarte oder Kryptowährung", amountLabel: "Aufladebetrag", chooseMethod: "Zahlungsmethode", payCard: "Bankkarte", payCrypto: "Kryptowährung", continueCrypto: "Weiter zur Krypto-Zahlung", confirmCard: "Guthaben aufladen", cryptoHint: "Sie werden zu DV.net weitergeleitet und nach der Zahlung auf diese Website zurückgeführt.", configRequiredTitle: "Krypto-Zahlung nicht verfügbar", configRequiredBody: "DVNET_PAY_STORE_PREFIX (Zahlungslink ohne API im DV.net-Dashboard) oder DVNET_API_BASE + DVNET_API_KEY und Webhooks setzen (z. B. auf Render).", dvnetError: "Krypto-Zahlung konnte nicht erstellt werden", back: "Zurück", invalidAmount: "Ungültiger Betrag. Mindestens für diese Seite: {min} Einheiten.", minForCard: "Minimum mit Karte: {n} Einheiten.", minForFreeflowCard: "FreeFlow (₽): mindestens {n} Einheiten ({rub} ₽). Anbieter verlangt mind. {minRub} ₽.", minForCrypto: "Minimum mit Krypto: {n} Einheiten.", continueHint: "Betrag eingeben und + tippen – im nächsten Schritt Karte oder Krypto wählen.", cardUnavailable: "Kartenzahlung vorübergehend nicht verfügbar.", cardDisabledNotice: "Zahlung per Bankkarte ist derzeit nicht verfügbar.", continueCardStub: "Weiter", cardStubTitle: "Kartenzahlung", cardStubDescription: "Derzeit in Entwicklung.", cardStubOk: "OK", chooseCardProvider: "Zahlungsweg per Karte", freeflowPayTitle: "Complete your payment", freeflowPaySubtitle: "Transfer the exact amount using the details below", freeflowAmount: "Amount to pay", freeflowTransferHint: "Send the payment via your bank app. Units are credited after confirmation.", freeflowCardNumber: "Card number", freeflowHolder: "Recipient", freeflowBank: "Bank", freeflowPhone: "Phone (SBP)", freeflowAccount: "Account", freeflowComment: "Comment", freeflowExpires: "Pay before {time}", freeflowAfterPay: "After payment, return to the site.", freeflowDone: "I have paid", freeflowCrossBorder: "Cross-border transfer country" },

  promoPopup: {
    title: "Willkommens-Einzahlungsbonus",
    badge: "Willkommens-Einzahlungsbonus",
    message: "{percent}% Einheiten-Bonus auf die Einzahlung bei der ersten Aufladung.",
    cta: "Erhalten",
    close: "Schließen",
    yourCode: "Ihr Promo-Code",
    timerLabel: "Verbleibend",
    infoMinTopup: "*Mindestaufladung: {min} Einheiten",
    infoBonus: "*+{percent}% auf die Einzahlung",
    infoLimited: "*Begrenztes Angebot",
    infoAriaLabel: "Angebotsbedingungen",
  },  play: { title: "Strategie nutzen", subtitle: "Wähle eine gekaufte Strategie, um eine Sitzung zu starten", step: "Schritt", betSize: "Einsatzgröße", chipsPerNumber: "Chips pro Zahl", stopSession: "Sitzung beenden", balance: "Guthaben", chipsReceived: "Chips erhalten", winLimit: "Gewinnlimit", winLimitNone: "Kein Limit", recommendedNumbers: "Empfohlene Zahlen", betEach: "Chip(s) je", total: "Gesamt", chips: "Chips", enterWinningNumber: "Gewinnzahl eingeben", highlightedRecommended: "Hervorgehobene Zahlen sind empfohlene Wetten", fifteenLadder: "Leiter", fifteenMultiplier: "Multiplikator", fifteenMissToDouble: "Verfehlungen bis x2", fifteenModeShort: "15er-Modus", fifteenModeInfo: "Alle 15 Zahlen sind auf dem Tableau abgedeckt. Hier nur drei «Haupt»-Zahlen; der Anker bestimmt die stärkste Hervorhebung.", fifteenAnchor: "Anker (Index der ersten Hauptzahl)", fifteenAnchorPrev: "Ankerindex verringern", fifteenAnchorNext: "Ankerindex erhöhen", highlightedFifteenMode: "Stark: drei Hauptzahlen. Weicher: die anderen 12.", roundHistory: "Rundenhistorie", clearRoundHistory: "Rundenhistorie leeren", roundHistoryCleared: "Rundenhistorie geleert", nums: "Zahlen", win: "Gewonnen", miss: "Verfehlt", startSession: "Sitzung starten", resumeSession: "Sitzung fortsetzen", cooldownActive: "Abkühlung aktiv", noStrategiesAvailable: "Keine Strategien verfügbar", purchaseFirst: "Kaufe zuerst eine Strategie, um sie zu nutzen.", cannotStartSession: "Sitzung kann nicht gestartet werden", sessionStopped: "Sitzung beendet", youWon: "Du hast gewonnen!", sessionEnded: "Sitzung beendet", congratsWinLimit: "Glückwunsch! Guthaben hat Gewinnlimit erreicht.", maxWinsCompleteTitle: "Maximale Siege erreicht", maxWinsCompleteDescription: "Sie haben die maximale Anzahl an Siegen für diese Strategie erreicht. Die Sitzung wurde beendet und die Strategie ist abgeschlossen.", maxWinsCompleteCta: "Zu den Strategien", winsProgressLabel: "Gewinne", ofWord: "von", recommendedChipReserve: "Empfohlener Chip-Vorrat", landscapeHint: "Drehen Sie das Smartphone ins Querformat, um Tisch und Kombinationen besser zu sehen.", undoLastStepTitle: "Zum vorherigen Zug zurück", undoLimitExceeded: "Für diese Sitzung haben Sie die maximal erlaubten Rückgängig-Schritte überschritten.", landscapePromptClose: "Schließen", rouletteFirst12: "1. Dutzend", rouletteSecond12: "2. Dutzend", rouletteThird12: "3. Dutzend", rouletteLow: "1-18", rouletteEven: "GERADE", rouletteOdd: "UNGERADE", rouletteHigh: "19-36", removePlayablePurchaseAria: "Strategie aus der Liste entfernen", discardPurchaseTitle: "Strategie entfernen?", discardPurchaseMessage: "Möchten Sie diese Strategie wirklich entfernen? Danach können Sie sie nicht mehr nutzen oder wiederherstellen.", discardPurchaseConfirm: "Ich bestätige", discardPurchaseCancel: "Abbrechen", discardPurchaseSuccess: "Strategie aus Ihrer Liste entfernt", adminRemovePlayablePurchase: "Testkauf entfernen (Admin)", adminPlayablePurchaseRemoved: "Kauf aus der Liste entfernt", error: "Fehler" },
  accountPage: { subtitle: "Konto, Passwort und Zahlung verwalten", passwordSection: "Passwort ändern", currentPassword: "Aktuelles Passwort", newPassword: "Neues Passwort", confirmPassword: "Passwort bestätigen", save: "Speichern", emailSaved: "E-Mail gespeichert", paymentUpdated: "Zahlungsmethode aktualisiert", emailSet: "hinterlegt", emailNotSet: "nicht hinterlegt", emailFieldLabel: "E-Mail", saveEmail: "E-Mail speichern", phoneFieldLabel: "Telefon", paymentSection: "Zahlungsmethode", preferredMethod: "Bevorzugte Methode", methodCardShort: "Karte", methodCryptoShort: "Krypto", cardBindingStub: "Kartenbindung (Stub)", cardBrandLabel: "Marke", cardLast4Label: "Letzte 4 Ziffern", currentValue: "Aktuell", fillAllFields: "Alle Felder ausfüllen", passwordsMismatch: "Passwörter stimmen nicht überein", passwordUpdated: "Passwort aktualisiert", phoneSet: "hinterlegt", phoneNotSet: "nicht hinterlegt", savePhone: "Telefon speichern", phoneSaved: "Telefon aktualisiert", contactVerifyTitle: "Änderung bestätigen", contactVerifyHint: "Wir haben einen Bestätigungscode gesendet. Geben Sie ihn unten ein.", verificationCodePlaceholder: "6-stelliger Code", confirmWithCode: "Bestätigen", codeSentToast: "Code gesendet — bitte im Dialog eingeben", referralSection: "Empfehlungen", referralCodeLabel: "Ihr Code", referralCopy: "Kopieren", referralCopied: "Kopiert", referralQualifiedFirstTopup: "Mit erster Aufladung (Bonusbereich)", referralInvited: "Nur mit Ihrem Code registriert", referralEarned: "Einheiten durch Empfehlungen", referralNextBonus: "Ihr % bei der nächsten ersten Aufladung eines Geworbenen", referralNextBonusFormula: "{tier} % (Stufe) + {bonus} % (Admin-Aktion) = {total} %", referralTierNote: "Stufen 2 % / 3 % / 5 % / 10 % zählen nur Geworbene nach ihrer ersten bestätigten Aufladung (3 % ab dem 10., 5 % ab dem 25., 10 % ab dem 50.). Mehrstufig: Wenn Ihre Geworbenen weitere Nutzer werben, können Sie einen kleinen Zusatzanteil (≈0,75 % / 0,4 % / 0,2 %) von deren erster Aufladung erhalten.", referralCopyLink: "Einladungslink kopieren", referralLinkCopied: "Einladungslink kopiert", referralShareClipboard: "Nutze meinen Link zur Registrierung auf spin-strategy.io:\n{url}" },
  support: {
    contactSupport: "Support",
    comingSoon: "Support kommt bald",
    chatIntro:
      "Fragen zu Plattform, Einheiten, Strategien oder Sessions. Bei Zahlungen oder komplexen Fällen bitte Formular — info@spin-strategy.io.",
    chatPlaceholder: "Ihre Frage…",
    send: "Senden",
    writing: "Denke nach…",
    writeToSupport: "Support schreiben",
    contactFormHint: "Wir mailen Ihre Nachricht ans Team. Text unten anpassbar.",
    yourName: "Name",
    yourEmail: "E-Mail",
    yourMessage: "Nachricht",
    phoneOptional: "Telefon (optional)",
    submitToTeam: "Nachricht senden",
    messageSent: "Gesendet. Wir melden uns bald.",
    aiUnavailable: "Assistent auf dem Server nicht konfiguriert. Bitte Formular nutzen.",
    chatError: "Keine Antwort. Erneut versuchen oder Formular nutzen.",
    suggestedContact: "Sonst Kontakt über das Formular.",
  },
  adminFinances: { title: "Finanzen", subtitle: "Aufladungen und Gutschriften verfolgen", search: "Suche", searchPlaceholder: "Nach E‑Mail oder Telefon suchen...", method: "Methode", methodAll: "Alle", dateFrom: "Von", dateTo: "Bis", topups: "Aufladungen", empty: "Noch keine Transaktionen", receivedSummary: "Eingegangen", totalSummary: "Gesamt", mempoolTitle: "DV.net Mempool", mempoolStatus: "Status", mempoolStatusAll: "Alle Status", mempoolStatusPending: "Wartet auf Bestätigung", mempoolStatusConfirmed: "Bestätigt", mempoolUserPrefix: "benutzer", mempoolNoUser: "ohne benutzer", mempoolNoEvents: "Keine Mempool-Ereignisse im gewählten Zeitraum", mempoolTopupPrefix: "aufladung", topupCreditLabel: "Gutschrift", topupCreditSuccess: "Erfolgreich", topupCreditPending: "Ausstehend", topupCreditExpired: "Storniert", pendingSummary: "Ausstehend", expiredSummary: "Storniert", totalSummaryForMonth: "Gesamt für {month}", topupStatusConfirmed: "Bestätigt", topupStatusPending: "Ausstehend", topupStatusExpired: "Abgelaufen" },
  adminUsers: { delete: "Löschen", block: "Sperren", unblock: "Entsperren", addUnits: "Einheiten hinzufügen", addUnitsTo: "Einheiten hinzufügen für", currentBalance: "Aktuelles Guthaben", amountLabel: "Betrag", add: "Hinzufügen", searchPlaceholder: "Nach E‑Mail oder Telefon suchen...", balanceLabel: "Guthaben", joinedLabel: "Registriert", noUsersTitle: "Keine Benutzer gefunden", noUsersMatch: "Keine Benutzer entsprechen Ihrer Suche.", noUsersYet: "Noch keine registrierten Benutzer.", onlineNow: "Jetzt online", onlineWindow: (seconds) => `letzte ${seconds}s`, telegramLoginById: (id) => `Telegram · ${id}`, blockDialogTitle: "Benutzer sperren", blockDialogHint: "Sperrdauer wählen:", durationLabel: "Dauer", duration1d: "1 Tag", duration3d: "3 Tage", duration1w: "1 Woche", duration1m: "1 Monat", durationForever: "Dauerhaft", blockSubmit: "Sperren", deleteConfirmTitle: "Benutzer löschen?", deleteConfirmMessage: "Sind Sie sicher, dass Sie diesen Benutzer löschen möchten? Alle Daten werden dauerhaft entfernt.", cancel: "Abbrechen", blockedUntil: "Gesperrt bis", userDeleted: "Benutzer gelöscht", userBlocked: "Benutzer gesperrt", userUnblocked: "Benutzer entsperrt", deductUnits: "Einheiten abziehen", deductUnitsFrom: "Einheiten abziehen von", deduct: "Abziehen", unitsDeducted: "Einheiten abgezogen", insufficientBalance: "Unzureichendes Guthaben", unitsAdded: "Einheiten hinzugefügt", userStatistics: "Statistik", userStrategyManagement: "Strategien verwalten", purchaseHistoryTitle: "Strategiekäufe", purchaseHistoryEmpty: "Keine Käufe erfasst.", purchaseHistoryDate: "Datum", purchaseHistoryStrategy: "Strategie", purchaseHistoryVersion: "Version", purchaseHistoryPrice: "Preis (Einheiten)", purchaseHistoryStatus: "Status", purchaseHistoryChipsWon: "Gewonnene Chips", purchaseStatusPlayable: "In Bibliothek", purchaseStatusUsed: "Verbraucht / beendet", strategyManagementTitle: "Aktive Strategien auf der Website", strategyManagementEmpty: "Keine aktiven Strategien.", grantStrategySuccess: "Strategie dem Benutzer gutgeschrieben", revokeStrategySuccess: "Strategie beim Benutzer entfernt", grantStrategyAria: "Strategie gewähren", revokeStrategyAria: "Strategie entfernen", userAlreadyHasStrategy: "Benutzer hat diese Strategie bereits", strategyNotAvailable: "Strategie nicht gefunden oder inaktiv", purchasePlayDetailsTitle: "Spieldetails", purchasePlayDetailsMore: "Details", purchasePlayDetailsEmpty: "Keine Runden für diese Sitzung erfasst.", purchasePlayDetailsRound: "Runde", purchasePlayDetailsEnteredNumber: "Gewinnzahl (Eingabe)", purchasePlayDetailsRecommended: "Empfohlen am Tisch", purchasePlayDetailsBet: "Einsatz (pro Zahl)", purchasePlayDetailsWin: "Treffer", purchasePlayDetailsMiss: "Daneben", purchasePlayDetailsSession: "Sitzung", purchasePlayDetailsNoSession: "Keine Spielsitzung zu diesem Kauf (oder Daten entfernt).", purchasePlayDetailsChipsNet: "Chips netto (abgeschlossen)", sessionStatusACTIVE: "Aktiv", sessionStatusWON: "Beendet (Ziel / Limit)", sessionStatusLOST: "Verloren", sessionStatusSTOPPED: "Gestoppt", error: "Fehler" },
  adminReferrals: { title: "Empfehlungen", subtitle: "Eingeladene, Stufe + Admin-Aktion, mehrstufig", search: "Suche", searchPlaceholder: "E‑Mail oder Telefon...", selectUserHint: "Benutzer wählen für Details und Admin-%-Anpassung.", userList: "Benutzer", detailTitle: "Details", noUsers: "Keine Treffer.", invitedRegistered: "Mit seinem Code registriert", qualifiedFirstTopup: "Mit belohnter Erstaufladung", unitsDirect: "Einheiten (direkt)", unitsIndirect: "Einheiten (Netzwerk)", tierLabel: "Nächste Stufe %", adminBonusLabel: "% vom Admin", totalEffective: "wirksam bei nächster direkter Auszahlung", bonusHint: "Wird zur Stufe addiert (z. B. +3 oder −1).", saveBonus: "Anwenden", bonusSaved: "Gespeichert", inviteesTitle: "Eingeladene", inviteesEmpty: "Noch keine Eingeladenen.", firstTopupDone: "Erstaufladung vergütet", firstTopupPending: "Erstaufladung noch nicht vergütet", referredBy: "Geworben von", code: "Code", error: "Fehler" },
  adminSettings: { title: "Seiteneinstellungen", ethPerUnit: "$ pro Einheit", ethPerUnitDesc: "Preis von 1 Einheit in USD", minUnitsPurchaseCard: "Mindestkauf von Einheiten (Karte)", minUnitsPurchaseCrypto: "Mindestkauf von Einheiten (Krypto)", availableStrategiesPercent: "Verfügbare Strategien %", availableStrategiesPercentDesc: "Prozentsatz der täglich verfügbaren Strategien", dailyResetTimeUtc: "Tägliche Reset-Zeit (UTC)", freeStrategyWinLimit: "Gewinnlimit der Gratis-Strategie", maxWinsPerStrategy: "Maximale Gewinne pro Strategie", maxWinsPerStrategyDesc: "Wie viele Gewinne erlaubt sind, bevor die Sitzung automatisch beendet wird", treasuryEthAddress: "Treasury-ETH-Adresse", promoPopupEnabled: "Show promo pop-up", promoPopupDelaySeconds: "Pop-up delay (seconds)", promoPopupDelaySecondsDesc: "Seconds after opening the site before the promo banner appears (0–120).", firstTopupBonusPercent: "First top-up bonus (%)", firstTopupBonusPercentDesc: "Extra units credited once on the first card/crypto top-up (100 = double units).",  save: "Einstellungen speichern", saved: "Einstellungen gespeichert", error: "Fehler" },
  adminStrategies: { title: "Strategien verwalten", create: "Strategie erstellen", edit: "Strategie bearbeiten", createTitle: "Strategie erstellen", editTitle: "Strategie bearbeiten", strategyName: "Strategiename", strategyNamePlaceholder: "z. B. Klassische Strategie", description: "Beschreibung", descriptionPlaceholder: "z. B. kurze Strategienotizen für Benutzer", priceUnits: "Preis (Einheiten)", recommendedCount: "Empfohlene Anzahl", recommendedCountTwoProgression: "51 Stufen: 10×1, 9×2, 9×4, 9×8, 9×16, 5×35 Jetons pro Zahl", recommendedCountThreeProgression: "33 Stufen, bis 32 Jetons pro Zahl", recommendedCountFiveProgression: "28 Stufen; 25–28: 35, 40, 45, 50 Jetons pro Zahl; Fehlschuss nach 28 = verloren", recommendedCountSixProgression: "17 Stufen, bis 32 Jetons pro Zahl", recommendedCountNineProgression: "12 Stufen, bis 32 Jetons pro Zahl", recommendedCountTwelveProgression: "10 Stufen, bis 50 Jetons pro Zahl", recommendedCountFifteenProgression: "15 Zahlen, Leiter 1–10, Einsatz ×15 pro Runde", recommendedFifteenModeHint: "Spezialmodus 15 Zahlen: kurze Leiter 1–10 pro Zahl, Gesamteinsatz = Einsatz pro Zahl × 15; Multiplikator verdoppelt sich bei 10 Verfehlungen in Folge. Die drei «Haupt»-Zahlen folgen dem Anker (Standard 3). Kein Auto-Verlust auf dem letzten Schritt der langen klassischen Leiter.", winLimit: "Gewinnlimit", maxWonChipsCheckbox: "Maximal gewonnene Chips begrenzen (Sitzungsguthaben)", maxWonChipsHint: "Standardmäßig aus: kein Limit für diese Strategie. Wenn aktiviert, gilt die Zahl nur für die gerade erstellte oder bearbeitete Version.", maxWonChipsAmount: "Maximale Chips (Guthaben)", maxWins: "Maximale Gewinne", repurchaseCooldownHours: "Zeit bis zum nächsten Kauf:", repurchaseCooldownHoursHint: "Stunden bis zum erneuten Kauf dieser Strategie nach einem Kauf (0 = keine Wartezeit).", rulesHelp: "Regeln: Für jede Zahl (0–36) empfohlene Zahlen eingeben (kommagetrennt)", rulePlaceholder: "z. B. 1, 5, 12, 23, 34", saveNewVersion: "Strategie aktualisieren (neue Version)", createSubmit: "Strategie erstellen", updated: "Strategie aktualisiert", created: "Strategie erstellt", deleted: "Strategie gelöscht", delete: "Löschen", active: "Aktiv", inactive: "Inaktiv", pause: "Pausieren", resume: "Fortsetzen", paused: "Pausiert", resumed: "Strategie fortgesetzt", noStrategiesTitle: "Keine Strategien", noStrategiesDesc: "Erstellen Sie Ihre erste Roulette-Strategie.", error: "Fehler", addTable: "Tabelle hinzufügen", tableNameDefault: "Tabelle", selectTable: "Tabelle wählen", removeTable: "Tabelle entfernen", tableName: "Tabellenname", resetTimerDialogTitle: "Strategie-Timer zurücksetzen", resetTimerAction: "Zurücksetzen", resetTimerMenuLabel: "Timer zurücksetzen", playStatsTitle: "Spielstatistik", playStatsHint: "Gestartete Sitzungen (Spiel geöffnet), über alle Strategieversionen.", playStatsStrategy: "Strategie", playStatsSessions: "Sitzungen", resetTimerNoUsers: "Keine Benutzer für diese Suche", resetTimerSuccess: "Timer zurückgesetzt" },
  common: { loading: "Laden...", error: "Fehler", notFound: "Nicht gefunden", pageNotFound: "404 Seite nicht gefunden" },
};

const pt: TranslationKeys = {
  nav: { home: "Início", dashboard: "Painel", strategies: "Estratégias", tariffs: "Preços", tables: "Tabelas", play: "Usar", topUp: "Recarregar", settings: "Configurações", finances: "Finanças", users: "Usuários", referrals: "Indicações", reviews: "Avaliações", admin: "Admin", account: "Conta", logOut: "Sair", premium: "Premium" },
  billing: {
    unitUsdParity:
      "1 unidade = 1 USD. No pagamento o valor aparece em dólares; o mesmo valor é creditado em unidades no saldo.",
    unitIdrParity:
      "1 unidade = 18200 IDR: No pagamento o valor aparece em IDR; a mesma quantidade de unidades é creditada no saldo.",
    unitRubParity:
      "1 unidade = {multiplier} RUB: pagamento em rublos; a mesma quantidade de unidades é creditada.",
  },
  auth: { signIn: "Entrar", register: "Registrar", email: "E-mail", password: "Senha", emailPlaceholder: "voce@exemplo.com", passwordPlaceholder: "Digite sua senha", passwordRegisterPlaceholder: "Mín. 6 caracteres, letra + número", createAccount: "Criar conta", loginFailed: "Falha no login", registrationFailed: "Falha no registro", signInToAccess: "Entre para acessar estratégias premium", acceptLegalPrefix: "Confirmo que aceito a", privacyPolicy: "Política de Privacidade", publicOffer: "Oferta Pública", disclaimerDoc: "Aviso Legal", andWord: "e", disclaimer: "Apenas para fins informativos e de entretenimento.", forgotPassword: "Esqueceu a senha?", sendResetCode: "Enviar código", testResetCode: "Código de teste", resetCodeLabel: "Código", nextStep: "Próximo", confirmPasswordLabel: "Confirmar senha", changePasswordSubmit: "Alterar senha", resetCodeSentStubTitle: "Código enviado (stub)", resetCodeSentStubDesc: "Digite o código da mensagem.", resetSendFailedTitle: "Falha ao enviar código", passwordChangedTitle: "Senha atualizada", passwordChangedReturnSignIn: "Senha atualizada. Voltando ao login…", passwordResetConfirmFailed: "Falha ao redefinir senha", passwordTooShort: "Senha muito curta", passwordsMismatch: "As senhas não coincidem", phone: "Telefone", phonePlaceholder: "+55…", showPassword: "Mostrar senha", hidePassword: "Ocultar senha", referralCodeOptional: "Código de indicação (opcional)", referralCodePlaceholder: "10 caracteres, a–z e 0–9", welcomeBonusCodeOptional: "Código de bônus (opcional)", welcomeBonusCodePlaceholder: "9 caracteres, A–Z e 0–9", oauthDivider: "Or continue with", oauthLegalRequired: "Accept the legal terms above, then choose a sign-in method.", oauthAuthFailed: "Sign-in failed", googleSignIn: "Continue with Google", appleSignIn: "Continue with Apple", telegramDivider: "Ou continuar com o Telegram", telegramLegalRequired: "Marque a caixa para aceitar os termos legais e use o botão do Telegram.", telegramAuthFailed: "Falha ao entrar com o Telegram", telegramSignIn: "Entrar com Telegram", telegramLoginPopupHint: "Uma janela segura do Telegram será aberta para entrar." },
  home: { premiumPlatform: "Analisador premium de roleta", heroTitle1: "Domine a", heroTitle2: "Roda da Roleta", heroDescription: "Acesse estratégias especializadas com recomendações inteligentes de números. Eleve seu jogo com insights baseados em dados e gestão profissional de apostas.", viewStrategies: "Ver estratégias", getStarted: "Começar", signIn: "Entrar", numbersCovered: "Números cobertos", progressionSteps: "Passos de progressão", straightUpPayout: "Pagamento", howItWorks: "Como funciona", threeStepsTitle1: "Três passos para um", threeStepsTitle2: "Jogo mais inteligente", howItWorksDescription: "Nossa plataforma fornece recomendações baseadas em resultados reais de roleta, ajudando você a tomar decisões informadas com confiança.", howItWorksIllustrationCaption: "Ilustração: a mesa verde onde introduz os números vencedores e vê as recomendações destacadas.", chooseStrategy: "Escolher estratégia", chooseStrategyDesc: "Navegue por estratégias especializadas, cada uma oferecendo recomendações de números únicas adaptadas a cada resultado de roleta.", enterNumbers: "Inserir números", enterNumbersDesc: "Insira o último número vencedor da sua mesa de roleta e receba recomendações de apostas inteligentes instantaneamente.", trackResults: "Acompanhar resultados", trackResultsDesc: "Monitore seu desempenho em tempo real com análises detalhadas do seu saldo, taxa de vitória e progressão.", whyChooseUs: "Por que nos escolher", builtForTitle1: "Feito para", builtForTitle2: "Jogadores sérios", builtForLead: "Estratégias de roleta usadas por mais de 1000 pessoas para jogar com método, não por sorte.", versionedStrategies: "Estratégias versionadas", versionedStrategiesDesc: "Cada atualização cria uma nova versão. Sua versão comprada permanece inalterada e jogável.", smartProgression: "Progressão inteligente", smartProgressionDesc: "Sistema de progressão de 27 passos com limites configuráveis de ganho e parada para proteger seu saldo.", cooldownProtection: "Proteção de resfriamento", cooldownProtectionDesc: "24 horas de resfriamento entre sessões previnem jogo impulsivo e encorajam uso disciplinado de estratégias.", unitBasedEconomy: "Economia baseada em unidades", unitBasedEconomyDesc: "Compre e gerencie estratégias usando unidades internas (1 unidade = 1 USD). Recarregue sua carteira e invista em estratégias que funcionam.", readyToElevate: "Pronto para elevar seu jogo?", ctaDescription: "Junte-se à plataforma confiada por jogadores que levam sua estratégia de roleta a sério. Comece com recomendações especializadas hoje.", startPlaying: "Começar a jogar", createFreeAccount: "Criar conta gratuita", footerDisclaimer: "Apenas para fins informativos e de entretenimento. Jogue com responsabilidade." },
  dashboard: { title: "Painel de controle", welcomeBack: "Bem-vindo de volta", unitBalance: "Saldo de unidades", purchasedStrategies: "Estratégias compradas", activeSessions: "Sessões ativas", topUp: "Recarregar", browse: "Explorar", play: "Usar", goToPlay: "Ir", recentPurchases: "Compras recentes", gameSessions: "Sessões de jogo", viewAll: "Ver tudo", noPurchasesYet: "Nenhuma compra ainda", noSessionsYet: "Nenhuma sessão ainda", units: "unidades" },
  strategies: { title: "Estratégias disponíveis", subtitle: "Selecione estratégias para comprar com suas unidades", price: "Preço", recCount: "Qtd. rec.", recNumbersCount: "Qtd. núms. rec.", winLimit: "Limite de ganho", owned: "Comprada", availableIn: "Até a próxima compra", remainingTime: "Tempo restante", inactive: "Inativa", buy: "Comprar", forUnits: "por", noStrategiesAvailable: "Nenhuma estratégia disponível", checkBackLater: "Volte mais tarde para novas estratégias.", purchasedSuccessfully: "Estratégias compradas com sucesso", purchaseFailed: "Falha na compra", infoDescription: "Esta estratégia atualiza números recomendados e passo da aposta após cada rodada. Siga a sequência e registre cada resultado para manter a progressão estável.", descriptionHintAria: "Descrição da estratégia", goToPlay: "Usar", playedStrategiesTitle: "Estratégias esgotadas", historyClearedToast: "Histórico limpo", clearPlayedHistoryLabel: "Limpar histórico de estratégias jogadas", strategyActive: "Ativa", maxWinsShort: "Máx. vitórias", chipsWonShort: "Fichas ganhas", availableUntilBuy: "Até a próxima compra", priceSortLabel: "Ordenar por preço", priceSortLowToHigh: "Menor para maior", priceSortHighToLow: "Maior para menor" },
  tariffsPage: { title: "Preços", subtitle: "Preços atuais das estratégias à venda. A lista corresponde à loja Estratégias e atualiza com o catálogo.", unitUsdNote: "1 unidade = 1 USD ($): No pagamento o valor aparece em dólares americanos; o mesmo montante é creditado em unidades no saldo.", buyCta: "Comprar", payHint: "Abre o registo: crie conta, recarregue e compre em Estratégias.", buyLoggedInHint: "Abre a página Estratégias para comprar com o saldo.", empty: "Nenhuma estratégia listada por agora. Volte mais tarde.", descriptionTrigger: "Descrição" },
  topup: { title: "Recarregar unidades", subtitle: "Adicione unidades ao seu saldo para comprar estratégias", currentBalance: "Saldo atual", paymentMethod: "Método de pagamento", methodCard: "Cartão bancário", methodCrypto: "Cripto", methodAdmin: "Ajuste do admin", amountToAdd: "Quantidade a adicionar", minimumByPayment: "Mínimo para pagar: no cartão: {card} unidades. Em criptomoeda: {crypto}.", history: "Histórico de recargas", noTopupsYet: "Nenhuma recarga ainda", unitsAdded: "Unidades adicionadas ao seu saldo", topupFailed: "Falha na recarga", units: "unidades", cardBindingStub: "Vinculação de cartão (stub)", cardBrandLabel: "Marca", cardLast4Label: "Últimos 4 dígitos" },
  paymentCheckout: { title: "Pagamento", subtitle: "Cartão bancário ou criptomoeda", amountLabel: "Valor da recarga", chooseMethod: "Método de pagamento", payCard: "Cartão bancário", payCrypto: "Criptomoeda", continueCrypto: "Continuar para pagamento em cripto", confirmCard: "Recarregar saldo", cryptoHint: "Você será redirecionado para o DV.net para concluir o pagamento e retornará a este site.", configRequiredTitle: "Pagamento em cripto indisponível", configRequiredBody: "Defina DVNET_PAY_STORE_PREFIX (link sem API no painel DV.net) ou DVNET_API_BASE + DVNET_API_KEY e webhooks (ex.: Render).", dvnetError: "Não foi possível criar o pagamento em cripto", back: "Voltar", invalidAmount: "Valor inválido. Mínimo para abrir o pagamento: {min} unidades.", minForCard: "Mínimo no cartão: {n} unidades.", minForFreeflowCard: "FreeFlow (₽): mínimo {n} unidades ({rub} ₽). Provedor exige pelo menos {minRub} ₽.", minForCrypto: "Mínimo em cripto: {n} unidades.", continueHint: "Digite o valor e toque em + para escolher cartão ou cripto no próximo passo.", cardUnavailable: "Pagamento com cartão temporariamente indisponível.", cardDisabledNotice: "O pagamento com cartão bancário não está disponível no momento.", continueCardStub: "Continuar", cardStubTitle: "Pagamento com cartão", cardStubDescription: "Em desenvolvimento no momento.", cardStubOk: "OK", chooseCardProvider: "Forma de pagamento com cartão", freeflowPayTitle: "Complete your payment", freeflowPaySubtitle: "Transfer the exact amount using the details below", freeflowAmount: "Amount to pay", freeflowTransferHint: "Send the payment via your bank app. Units are credited after confirmation.", freeflowCardNumber: "Card number", freeflowHolder: "Recipient", freeflowBank: "Bank", freeflowPhone: "Phone (SBP)", freeflowAccount: "Account", freeflowComment: "Comment", freeflowExpires: "Pay before {time}", freeflowAfterPay: "After payment, return to the site.", freeflowDone: "I have paid", freeflowCrossBorder: "Cross-border transfer country" },

  promoPopup: {
    title: "Bónus de boas-vindas no depósito",
    badge: "Bónus de boas-vindas no depósito",
    message: "Bónus de {percent}% em unidades no depósito na primeira recarga.",
    cta: "Obter",
    close: "Fechar",
    yourCode: "O seu código promo",
    timerLabel: "Restante",
    infoMinTopup: "*Recarga mínima: {min} unidades",
    infoBonus: "*+{percent}% no depósito",
    infoLimited: "*Oferta limitada",
    infoAriaLabel: "Condições da oferta",
  },  play: { title: "Usar estratégia", subtitle: "Selecione uma estratégia comprada para iniciar uma sessão", step: "Passo", betSize: "Tamanho da aposta", chipsPerNumber: "fichas por número", stopSession: "Parar sessão", balance: "Saldo", chipsReceived: "Fichas recebidas", winLimit: "Limite de ganho", winLimitNone: "Sem limite", recommendedNumbers: "Números recomendados", betEach: "ficha(s) cada", total: "Total", chips: "fichas", enterWinningNumber: "Insira o número vencedor", highlightedRecommended: "Os números destacados são apostas recomendadas", fifteenLadder: "Escada", fifteenMultiplier: "Multiplicador", fifteenMissToDouble: "Falhas até dobrar", fifteenModeShort: "modo 15", fifteenModeInfo: "Os 15 números estão cobertos na mesa. Aqui só três «principais»; a âncora escolhe o destaque mais forte.", fifteenAnchor: "Âncora (índice do primeiro principal)", fifteenAnchorPrev: "Diminuir índice da âncora", fifteenAnchorNext: "Aumentar índice da âncora", highlightedFifteenMode: "Forte: três principais. Mais suave: os outros 12.", roundHistory: "Histórico de rodadas", clearRoundHistory: "Limpar histórico de rodadas", roundHistoryCleared: "Histórico de rodadas limpo", nums: "núms", win: "Vitória", miss: "Falhou", startSession: "Iniciar sessão", resumeSession: "Continuar sessão", cooldownActive: "Resfriamento ativo", noStrategiesAvailable: "Nenhuma estratégia disponível", purchaseFirst: "Compre uma estratégia primeiro para começar a usá-la.", cannotStartSession: "Não é possível iniciar a sessão", sessionStopped: "Sessão parada", youWon: "Você ganhou!", sessionEnded: "Sessão encerrada", congratsWinLimit: "Parabéns! O saldo atingiu o limite de ganho.", maxWinsCompleteTitle: "Vitórias máximas atingidas", maxWinsCompleteDescription: "Atingiu o número máximo de vitórias nesta estratégia. A sessão terminou e a estratégia fica marcada como concluída.", maxWinsCompleteCta: "Para as estratégias", winsProgressLabel: "Vitórias", ofWord: "de", recommendedChipReserve: "Reserva de fichas recomendada", landscapeHint: "Vire o telefone para o modo paisagem para ver melhor a mesa e as combinações.", undoLastStepTitle: "Voltar à jogada anterior", undoLimitExceeded: "Nesta sessão excedeu o número de voltas atrás permitidas.", landscapePromptClose: "Fechar", rouletteFirst12: "1.ª dúzia", rouletteSecond12: "2.ª dúzia", rouletteThird12: "3.ª dúzia", rouletteLow: "1-18", rouletteEven: "PAR", rouletteOdd: "ÍMPAR", rouletteHigh: "19-36", removePlayablePurchaseAria: "Remover estratégia da lista", discardPurchaseTitle: "Remover estratégia?", discardPurchaseMessage: "Confirma a remoção desta estratégia? Depois não poderá usá-la nem recuperá-la.", discardPurchaseConfirm: "Confirmo", discardPurchaseCancel: "Cancelar", discardPurchaseSuccess: "Estratégia removida da sua lista", adminRemovePlayablePurchase: "Remover compra de teste (admin)", adminPlayablePurchaseRemoved: "Compra removida da lista", error: "Erro" },
  accountPage: { subtitle: "Gerir conta, senha e pagamento", passwordSection: "Alterar senha", currentPassword: "Senha atual", newPassword: "Nova senha", confirmPassword: "Confirmar senha", save: "Guardar", emailSaved: "E-mail guardado", paymentUpdated: "Método de pagamento atualizado", emailSet: "definido", emailNotSet: "não definido", emailFieldLabel: "E-mail", saveEmail: "Guardar e-mail", phoneFieldLabel: "Telefone", paymentSection: "Método de pagamento", preferredMethod: "Método preferido", methodCardShort: "Cartão", methodCryptoShort: "Cripto", cardBindingStub: "Vinculação de cartão (stub)", cardBrandLabel: "Marca", cardLast4Label: "Últimos 4 dígitos", currentValue: "Atual", fillAllFields: "Preencha todos os campos", passwordsMismatch: "As senhas não coincidem", passwordUpdated: "Senha atualizada", phoneSet: "definido", phoneNotSet: "não definido", savePhone: "Guardar telefone", phoneSaved: "Telefone atualizado", contactVerifyTitle: "Confirmar alteração", contactVerifyHint: "Enviámos um código. Introduza-o abaixo.", verificationCodePlaceholder: "Código de 6 dígitos", confirmWithCode: "Confirmar", codeSentToast: "Código enviado — introduza na janela", referralSection: "Indicações", referralCodeLabel: "O seu código", referralCopy: "Copiar", referralCopied: "Copiado", referralQualifiedFirstTopup: "Com primeira recarga (nível do bónus)", referralInvited: "Apenas registados com o seu código", referralEarned: "Unidades ganhas com indicações", referralNextBonus: "A sua % na próxima primeira recarga de um indicado", referralNextBonusFormula: "{tier}% (nível) + {bonus}% (promo admin) = {total}%", referralTierNote: "Os patamares 2% / 3% / 5% / 10% contam só indicados após a primeira recarga confirmada: 3% a partir do 10.º, 5% a partir do 25.º, 10% a partir do 50.º. Multinível: quando os seus indicados trazem novos utilizadores, pode receber uma pequena parte extra (≈0,75% / 0,4% / 0,2%) da primeira recarga desses utilizadores em cadeia.", referralCopyLink: "Copiar link de convite", referralLinkCopied: "Link copiado", referralShareClipboard: "Usa o meu link para te registares em spin-strategy.io:\n{url}" },
  support: {
    contactSupport: "Suporte",
    comingSoon: "O suporte estará disponível em breve",
    chatIntro:
      "Pergunte sobre a plataforma, unidades, estratégias ou sessões. Para pagamentos ou casos complexos, use o formulário — info@spin-strategy.io.",
    chatPlaceholder: "A sua pergunta…",
    send: "Enviar",
    writing: "A pensar…",
    writeToSupport: "Escrever ao suporte",
    contactFormHint: "Enviaremos a mensagem à equipa. Pode editar o texto.",
    yourName: "Nome",
    yourEmail: "E-mail",
    yourMessage: "Mensagem",
    phoneOptional: "Telefone (opcional)",
    submitToTeam: "Enviar mensagem",
    messageSent: "Mensagem enviada. Responderemos em breve.",
    aiUnavailable: "Assistente não configurado no servidor. Use o formulário.",
    chatError: "Sem resposta. Tente de novo ou use o formulário.",
    suggestedContact: "Se não ajudar, contacte-nos pelo formulário.",
  },
  adminFinances: { title: "Finanças", subtitle: "Acompanhe recargas e créditos", search: "Buscar", searchPlaceholder: "Buscar por e‑mail ou telefone...", method: "Método", methodAll: "Todos", dateFrom: "De", dateTo: "Até", topups: "Recargas", empty: "Ainda não há transações", receivedSummary: "Recebido", totalSummary: "Total", mempoolTitle: "DV.net Mempool", mempoolStatus: "Estado", mempoolStatusAll: "Todos os status", mempoolStatusPending: "Aguardando confirmação", mempoolStatusConfirmed: "Confirmado", mempoolUserPrefix: "usuário", mempoolNoUser: "sem usuário", mempoolNoEvents: "Sem eventos mempool no período selecionado", mempoolTopupPrefix: "recarga", topupCreditLabel: "Crédito", topupCreditSuccess: "Concluído", topupCreditPending: "Pendente", topupCreditExpired: "Cancelado", pendingSummary: "Pendente", expiredSummary: "Cancelado", totalSummaryForMonth: "Total em {month}", topupStatusConfirmed: "Confirmado", topupStatusPending: "Pendente", topupStatusExpired: "Expirado" },
  adminUsers: { delete: "Excluir", block: "Bloquear", unblock: "Desbloquear", addUnits: "Adicionar unidades", addUnitsTo: "Adicionar unidades para", currentBalance: "Saldo atual", amountLabel: "Quantidade", add: "Adicionar", searchPlaceholder: "Pesquisar por e‑mail ou telefone...", balanceLabel: "Saldo", joinedLabel: "Cadastro", noUsersTitle: "Nenhum usuário encontrado", noUsersMatch: "Nenhum usuário corresponde à sua pesquisa.", noUsersYet: "Ainda não há usuários registrados.", onlineNow: "Online agora", onlineWindow: (seconds) => `últimos ${seconds}s`, telegramLoginById: (id) => `Telegram · ${id}`, blockDialogTitle: "Bloquear usuário", blockDialogHint: "selecione a duração do bloqueio:", durationLabel: "Duração", duration1d: "1 dia", duration3d: "3 dias", duration1w: "1 semana", duration1m: "1 mês", durationForever: "Para sempre", blockSubmit: "Bloquear", deleteConfirmTitle: "Excluir usuário?", deleteConfirmMessage: "Tem certeza que deseja excluir este usuário? Todos os dados serão removidos permanentemente.", cancel: "Cancelar", blockedUntil: "Bloqueado até", userDeleted: "Usuário excluído", userBlocked: "Usuário bloqueado", userUnblocked: "Usuário desbloqueado", deductUnits: "Debitar unidades", deductUnitsFrom: "Debitar unidades de", deduct: "Debitar", unitsDeducted: "Unidades debitadas", insufficientBalance: "Saldo insuficiente", unitsAdded: "Unidades adicionadas", userStatistics: "Estatísticas", userStrategyManagement: "Gerir estratégias", purchaseHistoryTitle: "Compras de estratégias", purchaseHistoryEmpty: "Nenhuma compra registada.", purchaseHistoryDate: "Data", purchaseHistoryStrategy: "Estratégia", purchaseHistoryVersion: "Versão", purchaseHistoryPrice: "Preço (unidades)", purchaseHistoryStatus: "Estado", purchaseHistoryChipsWon: "Fichas ganhas", purchaseStatusPlayable: "Na biblioteca", purchaseStatusUsed: "Usada / concluída", strategyManagementTitle: "Estratégias ativas no site", strategyManagementEmpty: "Sem estratégias ativas.", grantStrategySuccess: "Estratégia atribuída ao utilizador", revokeStrategySuccess: "Estratégia removida do utilizador", grantStrategyAria: "Atribuir estratégia", revokeStrategyAria: "Remover estratégia do utilizador", userAlreadyHasStrategy: "O utilizador já tem esta estratégia", strategyNotAvailable: "Estratégia não encontrada ou inativa", purchasePlayDetailsTitle: "Detalhe da sessão", purchasePlayDetailsMore: "Detalhes", purchasePlayDetailsEmpty: "Não há rondas registadas para esta sessão.", purchasePlayDetailsRound: "Ronda", purchasePlayDetailsEnteredNumber: "Número vencedor (entrada)", purchasePlayDetailsRecommended: "Recomendado na mesa", purchasePlayDetailsBet: "Aposta (por número)", purchasePlayDetailsWin: "Acerto", purchasePlayDetailsMiss: "Falha", purchasePlayDetailsSession: "Sessão", purchasePlayDetailsNoSession: "Nenhuma sessão ligada a esta compra (ou dados removidos).", purchasePlayDetailsChipsNet: "Fichas líquidas (sessão terminada)", sessionStatusACTIVE: "Ativa", sessionStatusWON: "Terminada (limite / meta)", sessionStatusLOST: "Perdida", sessionStatusSTOPPED: "Parada", error: "Erro" },
  adminReferrals: { title: "Indicações", subtitle: "Convidados, nível + promo admin, multinível", search: "Buscar", searchPlaceholder: "E‑mail ou telefone...", selectUserHint: "Escolha um utilizador para ver detalhes e editar o % de promoção.", userList: "Utilizadores", detailTitle: "Detalhe", noUsers: "Sem resultados.", invitedRegistered: "Registados com o código dele", qualifiedFirstTopup: "Com 1.ª recarga bonificada", unitsDirect: "Unidades (direto)", unitsIndirect: "Unidades (rede)", tierLabel: "Próximo nível %", adminBonusLabel: "% do admin", totalEffective: "efectivo no próximo pagamento directo", bonusHint: "Soma ou subtrai ao % do nível (ex. +3 ou −1).", saveBonus: "Aplicar", bonusSaved: "Guardado", inviteesTitle: "Convidados", inviteesEmpty: "Ainda sem convidados.", firstTopupDone: "1.ª recarga bonificada", firstTopupPending: "1.ª recarga sem bónus ainda", referredBy: "Indicado por", code: "Código", error: "Erro" },
  adminSettings: { title: "Configurações do site", ethPerUnit: "$ por unidade", ethPerUnitDesc: "Preço de 1 unidade em USD", minUnitsPurchaseCard: "Compra mínima (cartão)", minUnitsPurchaseCrypto: "Compra mínima (cripto)", availableStrategiesPercent: "Estratégias disponíveis %", availableStrategiesPercentDesc: "Percentual de estratégias disponíveis diariamente", dailyResetTimeUtc: "Hora de reset diário (UTC)", freeStrategyWinLimit: "Limite de ganho da estratégia grátis", maxWinsPerStrategy: "Máximo de vitórias por estratégia", maxWinsPerStrategyDesc: "Quantas vitórias são permitidas antes de encerrar automaticamente a sessão", treasuryEthAddress: "Endereço ETH do tesouro", promoPopupEnabled: "Show promo pop-up", promoPopupDelaySeconds: "Pop-up delay (seconds)", promoPopupDelaySecondsDesc: "Seconds after opening the site before the promo banner appears (0–120).", firstTopupBonusPercent: "First top-up bonus (%)", firstTopupBonusPercentDesc: "Extra units credited once on the first card/crypto top-up (100 = double units).",  save: "Salvar configurações", saved: "Configurações salvas", error: "Erro" },
  adminStrategies: { title: "Gerir estratégias", create: "Criar estratégia", edit: "Editar estratégia", createTitle: "Criar estratégia", editTitle: "Editar estratégia", strategyName: "Nome da estratégia", strategyNamePlaceholder: "ex.: Estratégia clássica", description: "Descrição", descriptionPlaceholder: "ex.: notas curtas da estratégia para usuários", priceUnits: "Preço (unidades)", recommendedCount: "Quantidade recomendada", recommendedCountTwoProgression: "51 passos: 10×1, 9×2, 9×4, 9×8, 9×16, 5×35 fichas por número", recommendedCountThreeProgression: "33 passos; até 32 fichas por número", recommendedCountFiveProgression: "28 passos; 25–28: 35, 40, 45, 50 fichas/número; após o passo 28, errar = perde a sessão", recommendedCountSixProgression: "17 passos; até 32 fichas por número", recommendedCountNineProgression: "12 passos; até 32 fichas por número", recommendedCountTwelveProgression: "10 passos; até 50 fichas por número", recommendedCountFifteenProgression: "15 números, escada 1–10, aposta ×15 por ronda", recommendedFifteenModeHint: "Modo especial 15 números: escada curta 1–10 por número, aposta total = por número × 15; o multiplicador duplica a cada 10 falhas seguidas. Os três «principais» no cartão seguem a âncora (padrão 3). Sem perda automática no último passo da escada longa clássica.", winLimit: "Limite de ganho", maxWonChipsCheckbox: "Limitar o máximo de fichas ganhas (saldo da sessão)", maxWonChipsHint: "Por omissão desmarcado: sem teto para esta estratégia. Se marcar, o limite aplica-se só à versão que está a criar ou a editar.", maxWonChipsAmount: "Máximo de fichas (saldo)", maxWins: "Máximo de vitórias", repurchaseCooldownHours: "Tempo até a próxima compra:", repurchaseCooldownHoursHint: "Horas até poder voltar a comprar esta estratégia após uma compra (0 = sem espera).", rulesHelp: "Regras: para cada número (0–36), insira números recomendados (separados por vírgula)", rulePlaceholder: "ex.: 1, 5, 12, 23, 34", saveNewVersion: "Atualizar estratégia (nova versão)", createSubmit: "Criar estratégia", updated: "Estratégia atualizada", created: "Estratégia criada", deleted: "Estratégia excluída", delete: "Excluir", active: "Ativa", inactive: "Inativa", pause: "Pausar", resume: "Retomar", paused: "Pausada", resumed: "Estratégia retomada", noStrategiesTitle: "Sem estratégias", noStrategiesDesc: "Crie a sua primeira estratégia de roleta.", error: "Erro", addTable: "Adicionar tabela", tableNameDefault: "Tabela", selectTable: "Selecionar tabela", removeTable: "Remover tabela", tableName: "Nome da tabela", resetTimerDialogTitle: "Repor temporizador da estratégia", resetTimerAction: "Repor", resetTimerMenuLabel: "Repor temporizador", playStatsTitle: "Estatísticas de jogo", playStatsHint: "Sessões iniciadas (cada abertura de jogo), todas as versões da estratégia.", playStatsStrategy: "Estratégia", playStatsSessions: "Sessões", resetTimerNoUsers: "Nenhum utilizador para esta pesquisa", resetTimerSuccess: "Temporizador reposto" },
  common: { loading: "Carregando...", error: "Erro", notFound: "Não encontrado", pageNotFound: "404 Página não encontrada" },
};

const zh: TranslationKeys = {
  nav: { home: "首页", dashboard: "控制面板", strategies: "策略", tariffs: "价格", tables: "表格", play: "使用", topUp: "充值", settings: "设置", finances: "财务", users: "用户", referrals: "推荐管理", reviews: "评价", admin: "管理员", account: "账户", logOut: "退出", premium: "高级" },
  billing: {
    unitUsdParity: "1 单位 = 1 美元（USD）。支付页以美元显示；余额按相同数额记入单位。",
    unitIdrParity: "1 单位 = 18200 IDR：支付页以 IDR 显示；余额按相同单位数量记入。",
    unitRubParity: "1 单位 = {multiplier} 卢布：支付页以卢布显示；余额按相同单位数量记入。",
  },
  auth: { signIn: "登录", register: "注册", email: "邮箱", password: "密码", emailPlaceholder: "you@example.com", passwordPlaceholder: "输入密码", passwordRegisterPlaceholder: "至少6个字符，包含字母和数字", createAccount: "创建账户", loginFailed: "登录失败", registrationFailed: "注册失败", signInToAccess: "登录以访问高级策略", acceptLegalPrefix: "我确认已接受", privacyPolicy: "隐私政策", publicOffer: "公开要约", disclaimerDoc: "免责声明", andWord: "和", disclaimer: "仅供信息和娱乐目的。", forgotPassword: "忘记密码？", sendResetCode: "发送验证码", testResetCode: "测试验证码", resetCodeLabel: "验证码", nextStep: "下一步", confirmPasswordLabel: "确认密码", changePasswordSubmit: "修改密码", resetCodeSentStubTitle: "验证码已发送（演示）", resetCodeSentStubDesc: "请输入消息中的验证码。", resetSendFailedTitle: "发送验证码失败", passwordChangedTitle: "密码已更新", passwordChangedReturnSignIn: "密码已更新，正在返回登录…", passwordResetConfirmFailed: "重置密码失败", passwordTooShort: "密码过短", passwordsMismatch: "两次密码不一致", phone: "手机", phonePlaceholder: "+86…", showPassword: "显示密码", hidePassword: "隐藏密码", referralCodeOptional: "推荐码（选填）", referralCodePlaceholder: "10 位，a–z 与 0–9", welcomeBonusCodeOptional: "奖金码（选填）", welcomeBonusCodePlaceholder: "9 位，A–Z 与 0–9", oauthDivider: "Or continue with", oauthLegalRequired: "Accept the legal terms above, then choose a sign-in method.", oauthAuthFailed: "Sign-in failed", googleSignIn: "Continue with Google", appleSignIn: "Continue with Apple", telegramDivider: "或使用 Telegram 继续", telegramLegalRequired: "请先勾选同意法律文件，再点击 Telegram 按钮。", telegramAuthFailed: "Telegram 登录失败", telegramSignIn: "使用 Telegram 登录", telegramLoginPopupHint: "将打开安全的 Telegram 窗口以完成登录。" },
  home: { premiumPlatform: "高级轮盘分析器", heroTitle1: "掌握", heroTitle2: "轮盘赌轮", heroDescription: "获取专家策略，享受智能号码推荐。通过数据驱动的洞察和专业投注管理提升您的游戏水平。", viewStrategies: "查看策略", getStarted: "开始使用", signIn: "登录", numbersCovered: "覆盖号码", progressionSteps: "递进步骤", straightUpPayout: "赔率", howItWorks: "如何运作", threeStepsTitle1: "三步实现", threeStepsTitle2: "更聪明的游戏", howItWorksDescription: "我们的平台基于真实轮盘结果提供策略驱动的推荐，帮助您自信地做出明智决策。", howItWorksIllustrationCaption: "示意图：在绿色牌桌上输入中奖号码并查看高亮推荐。", chooseStrategy: "选择策略", chooseStrategyDesc: "浏览专家策略，每种策略都为每个轮盘结果提供独特的号码推荐。", enterNumbers: "输入号码", enterNumbersDesc: "输入轮盘桌上最后一个中奖号码，立即获得智能投注建议。", trackResults: "跟踪结果", trackResultsDesc: "通过详细的余额、胜率和递进分析，实时监控您的表现。", whyChooseUs: "为什么选择我们", builtForTitle1: "专为", builtForTitle2: "认真玩家打造", builtForLead: "超过一千名玩家使用的轮盘策略，按系统下注而非仅凭运气。", versionedStrategies: "版本化策略", versionedStrategiesDesc: "每次策略更新都会创建新版本。您购买的版本保持不变且可继续使用。", smartProgression: "智能递进", smartProgressionDesc: "27步投注递进系统，具有可配置的盈利与停用限制，保护您的余额。", cooldownProtection: "冷却保护", cooldownProtectionDesc: "会话之间24小时冷却期，防止冲动游戏，鼓励有纪律的策略使用。", unitBasedEconomy: "基于单位的经济", unitBasedEconomyDesc: "使用内部单位购买和管理策略（1 单位 = 1 美元）。充值钱包，投资有效的策略。", readyToElevate: "准备提升您的游戏？", ctaDescription: "加入这个受到认真对待轮盘策略的玩家信赖的平台。从今天开始获取专家推荐。", startPlaying: "开始游戏", createFreeAccount: "创建免费账户", footerDisclaimer: "仅供信息和娱乐目的。请负责任地游戏。" },
  dashboard: { title: "控制面板", welcomeBack: "欢迎回来", unitBalance: "单位余额", purchasedStrategies: "已购策略", activeSessions: "活跃会话", topUp: "充值", browse: "浏览", play: "使用", goToPlay: "前往", recentPurchases: "最近购买", gameSessions: "游戏会话", viewAll: "查看全部", noPurchasesYet: "暂无购买", noSessionsYet: "暂无会话", units: "单位" },
  strategies: { title: "可用策略", subtitle: "选择要用单位购买的策略", price: "价格", recCount: "推荐数", recNumbersCount: "推荐号码数", winLimit: "盈利限制", owned: "已购", availableIn: "距下次可购", remainingTime: "剩余时间", inactive: "未激活", buy: "购买", forUnits: "花费", noStrategiesAvailable: "暂无可用策略", checkBackLater: "请稍后查看新策略。", purchasedSuccessfully: "策略购买成功", purchaseFailed: "购买失败", infoDescription: "该策略会在每次输入结果后更新推荐号码和下注步进。请按顺序执行并记录每轮结果，以保持稳定的进程逻辑。", descriptionHintAria: "策略说明", goToPlay: "使用", playedStrategiesTitle: "已打完的策略", historyClearedToast: "历史记录已清空", clearPlayedHistoryLabel: "清除已玩策略历史", strategyActive: "可购", maxWinsShort: "最多胜场", chipsWonShort: "赢得筹码", availableUntilBuy: "距下次可购", priceSortLabel: "按价格排序", priceSortLowToHigh: "从低到高", priceSortHighToLow: "从高到低" },
  tariffsPage: { title: "价格", subtitle: "当前在售策略的价格。与「策略」商店一致，随目录更新。", unitUsdNote: "1 单位 = 1 美元（USD）：支付时金额以美元显示；余额按相同数额记入单位。", buyCta: "购买", payHint: "前往注册：创建账户、充值后在策略页购买。", buyLoggedInHint: "将打开「策略」页面，可用余额购买。", empty: "暂无策略上架，请稍后再来。", descriptionTrigger: "说明" },
  topup: { title: "充值单位", subtitle: "添加单位到您的余额以购买策略", currentBalance: "当前余额", paymentMethod: "支付方式", methodCard: "银行卡", methodCrypto: "加密货币", methodAdmin: "管理员调整", amountToAdd: "添加数量", minimumByPayment: "最低支付：银行卡 {card} 单位；加密货币 {crypto}。", history: "充值历史", noTopupsYet: "暂无充值", unitsAdded: "单位已添加到您的余额", topupFailed: "充值失败", units: "单位", cardBindingStub: "绑定银行卡（演示）", cardBrandLabel: "卡品牌", cardLast4Label: "卡号后4位" },
  paymentCheckout: { title: "付款", subtitle: "银行卡或加密货币", amountLabel: "充值金额", chooseMethod: "支付方式", payCard: "银行卡", payCrypto: "加密货币", continueCrypto: "前往加密货币付款", confirmCard: "充值余额", cryptoHint: "你将跳转到 DV.net 完成支付，随后返回本站。", configRequiredTitle: "暂不支持加密货币付款", configRequiredBody: "请配置 DVNET_PAY_STORE_PREFIX（DV.net 后台「无 API」付款链接）或 DVNET_API_BASE + DVNET_API_KEY，以及 webhook（如 Render）。", dvnetError: "无法创建加密货币付款", back: "返回", invalidAmount: "金额无效。进入本页最低 {min} 单位。", minForCard: "银行卡最低：{n} 单位。", minForFreeflowCard: "FreeFlow（₽）：至少 {n} 单位（{rub} ₽），支付方要求每笔不少于 {minRub} ₽。", minForCrypto: "加密货币最低：{n} 单位。", continueHint: "输入金额并点 +，下一步选择银行卡或加密货币。", cardUnavailable: "银行卡支付暂时不可用。", cardDisabledNotice: "目前无法使用银行卡支付。", continueCardStub: "继续", cardStubTitle: "银行卡支付", cardStubDescription: "正在开发中。", cardStubOk: "确定", chooseCardProvider: "银行卡付款方式", freeflowPayTitle: "Complete your payment", freeflowPaySubtitle: "Transfer the exact amount using the details below", freeflowAmount: "Amount to pay", freeflowTransferHint: "Send the payment via your bank app. Units are credited after confirmation.", freeflowCardNumber: "Card number", freeflowHolder: "Recipient", freeflowBank: "Bank", freeflowPhone: "Phone (SBP)", freeflowAccount: "Account", freeflowComment: "Comment", freeflowExpires: "Pay before {time}", freeflowAfterPay: "After payment, return to the site.", freeflowDone: "I have paid", freeflowCrossBorder: "Cross-border transfer country" },

  promoPopup: {
    title: "欢迎存款奖励",
    badge: "欢迎存款奖励",
    message: "首次充值存款可获得 {percent}% 单位奖励。",
    cta: "领取",
    close: "关闭",
    yourCode: "您的优惠码",
    timerLabel: "剩余时间",
    infoMinTopup: "*最低充值：{min} 单位",
    infoBonus: "*存款 +{percent}%",
    infoLimited: "*限时优惠",
    infoAriaLabel: "优惠条款",
  },  play: { title: "使用策略", subtitle: "选择已购策略开始会话", step: "步骤", betSize: "投注大小", chipsPerNumber: "每号码筹码", stopSession: "停止会话", balance: "余额", chipsReceived: "已获得筹码", winLimit: "盈利限制", winLimitNone: "无上限", recommendedNumbers: "推荐号码", betEach: "筹码/每个", total: "总计", chips: "筹码", enterWinningNumber: "输入中奖号码", highlightedRecommended: "高亮号码为推荐投注", fifteenLadder: "阶梯", fifteenMultiplier: "倍数", fifteenMissToDouble: "连续未中次数/翻倍", fifteenModeShort: "15 码模式", fifteenModeInfo: "赌桌上覆盖全部 15 个号码。此处仅显示三个「主号」；锚点决定哪三个高亮最强。", fifteenAnchor: "锚点（第一个主号的索引）", fifteenAnchorPrev: "减小锚点索引", fifteenAnchorNext: "增大锚点索引", highlightedFifteenMode: "强高亮：三个主号；弱高亮：其余 12 个覆盖号。", roundHistory: "回合历史", clearRoundHistory: "清空回合历史", roundHistoryCleared: "回合历史已清空", nums: "号码", win: "赢", miss: "未中", startSession: "开始会话", resumeSession: "继续会话", cooldownActive: "冷却中", noStrategiesAvailable: "暂无可用策略", purchaseFirst: "请先购买策略后再使用。", cannotStartSession: "无法开始会话", sessionStopped: "会话已停止", youWon: "您赢了！", sessionEnded: "会话结束", congratsWinLimit: "恭喜！余额达到盈利限制。", maxWinsCompleteTitle: "已达最大胜场", maxWinsCompleteDescription: "您已达到该策略允许的最大胜场次数，会话已结束，策略将记为已完成。", maxWinsCompleteCta: "前往策略", winsProgressLabel: "胜场", ofWord: "/", recommendedChipReserve: "建议筹码储备", landscapeHint: "将手机横过来，可更清楚地查看赌桌与组合投注。", undoLastStepTitle: "返回上一步", undoLimitExceeded: "本局撤销次数已用完，无法继续撤销。", landscapePromptClose: "关闭", rouletteFirst12: "第一打", rouletteSecond12: "第二打", rouletteThird12: "第三打", rouletteLow: "1-18", rouletteEven: "双", rouletteOdd: "单", rouletteHigh: "19-36", removePlayablePurchaseAria: "从列表中移除策略", discardPurchaseTitle: "移除策略？", discardPurchaseMessage: "确认移除此策略吗？移除后将无法继续使用或恢复。", discardPurchaseConfirm: "确认", discardPurchaseCancel: "取消", discardPurchaseSuccess: "策略已从列表移除", adminRemovePlayablePurchase: "移除测试购买（管理员）", adminPlayablePurchaseRemoved: "已从列表移除", error: "错误" },
  accountPage: { subtitle: "管理账户、密码与支付方式", passwordSection: "修改密码", currentPassword: "当前密码", newPassword: "新密码", confirmPassword: "确认密码", save: "保存", emailSaved: "邮箱已保存", paymentUpdated: "支付方式已更新", emailSet: "已填写", emailNotSet: "未填写", emailFieldLabel: "邮箱", saveEmail: "保存邮箱", phoneFieldLabel: "手机", paymentSection: "支付方式", preferredMethod: "首选方式", methodCardShort: "银行卡", methodCryptoShort: "加密货币", cardBindingStub: "绑定银行卡（演示）", cardBrandLabel: "卡品牌", cardLast4Label: "卡号后4位", currentValue: "当前", fillAllFields: "请填写所有字段", passwordsMismatch: "两次密码不一致", passwordUpdated: "密码已更新", phoneSet: "已填写", phoneNotSet: "未填写", savePhone: "保存手机", phoneSaved: "手机已更新", contactVerifyTitle: "确认更改", contactVerifyHint: "已发送验证码，请在下方输入。", verificationCodePlaceholder: "6 位验证码", confirmWithCode: "确认", codeSentToast: "验证码已发送 — 请在对话框中输入", referralSection: "推荐", referralCodeLabel: "您的推荐码", referralCopy: "复制", referralCopied: "已复制", referralQualifiedFirstTopup: "已完成首次充值（计入奖励档位）", referralInvited: "仅用您的码注册", referralEarned: "推荐获得的单位", referralNextBonus: "下一笔被推荐人首次充值时您的比例", referralNextBonusFormula: "{tier}%（档位）+ {bonus}%（管理员活动）= {total}%", referralTierNote: "2% / 3% / 5% / 10% 各档仅统计「首次充值已确认」的被推荐人：第 10 人起 3%，第 25 人起 5%，第 50 人起 10%。多级：若您推荐的用户再推荐他人，您还可能从其下线用户首次充值中获得少量分成（约 0.75% / 0.4% / 0.2%），沿链条向上。", referralCopyLink: "复制邀请链接", referralLinkCopied: "链接已复制", referralShareClipboard: "使用我的链接在 spin-strategy.io 注册：\n{url}" },
  support: {
    contactSupport: "客服支持",
    comingSoon: "客服支持即将上线",
    chatIntro:
      "可询问平台、单位、策略或会话。支付或复杂问题请用下方表单，我们将回复至 info@spin-strategy.io。",
    chatPlaceholder: "输入您的问题…",
    send: "发送",
    writing: "思考中…",
    writeToSupport: "联系客服",
    contactFormHint: "我们将把消息发给团队，可编辑下方内容。",
    yourName: "姓名",
    yourEmail: "邮箱",
    yourMessage: "留言",
    phoneOptional: "手机（选填）",
    submitToTeam: "发送留言",
    messageSent: "已发送，我们会尽快回复。",
    aiUnavailable: "服务器未配置智能助手，请使用下方表单。",
    chatError: "无法获取回复，请重试或使用表单。",
    suggestedContact: "若未解决，请通过表单联系我们。",
  },
  adminFinances: { title: "财务", subtitle: "查看充值与入账", search: "搜索", searchPlaceholder: "按邮箱或手机号搜索...", method: "方式", methodAll: "全部", dateFrom: "从", dateTo: "到", topups: "充值记录", empty: "暂无交易", receivedSummary: "已入账", totalSummary: "总计", mempoolTitle: "DV.net Mempool", mempoolStatus: "状态", mempoolStatusAll: "全部状态", mempoolStatusPending: "待确认", mempoolStatusConfirmed: "已确认", mempoolUserPrefix: "用户", mempoolNoUser: "无用户", mempoolNoEvents: "所选时间段暂无 mempool 事件", mempoolTopupPrefix: "充值", topupCreditLabel: "入账状态", topupCreditSuccess: "成功", topupCreditPending: "待处理", topupCreditExpired: "已取消", pendingSummary: "待处理", expiredSummary: "已取消", totalSummaryForMonth: "总计（{month}）", topupStatusConfirmed: "已确认", topupStatusPending: "待处理", topupStatusExpired: "已过期" },
  adminUsers: { delete: "删除", block: "封禁", unblock: "解除封禁", addUnits: "添加单位", addUnitsTo: "为以下用户添加单位：", currentBalance: "当前余额", amountLabel: "数量", add: "添加", searchPlaceholder: "按邮箱或手机号搜索...", balanceLabel: "余额", joinedLabel: "注册日期", noUsersTitle: "未找到用户", noUsersMatch: "没有符合搜索条件的用户。", noUsersYet: "暂无已注册用户。", onlineNow: "当前在线", onlineWindow: (seconds) => `最近 ${seconds} 秒`, telegramLoginById: (id) => `Telegram · ${id}`, blockDialogTitle: "封禁用户", blockDialogHint: "选择封禁时长：", durationLabel: "时长", duration1d: "1天", duration3d: "3天", duration1w: "1周", duration1m: "1个月", durationForever: "永久", blockSubmit: "封禁", deleteConfirmTitle: "删除用户？", deleteConfirmMessage: "确定要删除此用户吗？所有数据将被永久删除。", cancel: "取消", blockedUntil: "封禁至", userDeleted: "用户已删除", userBlocked: "用户已封禁", userUnblocked: "用户已解除封禁", deductUnits: "扣除单位", deductUnitsFrom: "从用户扣除单位", deduct: "扣除", unitsDeducted: "已扣除单位", insufficientBalance: "余额不足", unitsAdded: "单位已添加", userStatistics: "统计", userStrategyManagement: "策略管理", purchaseHistoryTitle: "策略购买记录", purchaseHistoryEmpty: "暂无购买记录。", purchaseHistoryDate: "日期", purchaseHistoryStrategy: "策略", purchaseHistoryVersion: "版本", purchaseHistoryPrice: "价格（单位）", purchaseHistoryStatus: "状态", purchaseHistoryChipsWon: "赢得筹码", purchaseStatusPlayable: "可用", purchaseStatusUsed: "已用完/已结束", strategyManagementTitle: "网站当前上架中的策略", strategyManagementEmpty: "暂无激活策略。", grantStrategySuccess: "已为用户添加策略", revokeStrategySuccess: "已从用户移除策略", grantStrategyAria: "添加策略", revokeStrategyAria: "移除用户策略", userAlreadyHasStrategy: "用户已拥有该策略", strategyNotAvailable: "策略不存在或未激活", purchasePlayDetailsTitle: "对局详情", purchasePlayDetailsMore: "详情", purchasePlayDetailsEmpty: "该会话没有记录任何回合。", purchasePlayDetailsRound: "回合", purchasePlayDetailsEnteredNumber: "开出号码（用户输入）", purchasePlayDetailsRecommended: "桌上推荐号码", purchasePlayDetailsBet: "每号投注", purchasePlayDetailsWin: "赢", purchasePlayDetailsMiss: "输", purchasePlayDetailsSession: "会话", purchasePlayDetailsNoSession: "此购买未关联游戏会话（或数据已删除）。", purchasePlayDetailsChipsNet: "净筹码（已结束的一局）", sessionStatusACTIVE: "进行中", sessionStatusWON: "已结束（目标/限制）", sessionStatusLOST: "输", sessionStatusSTOPPED: "已停止", error: "错误" },
  adminReferrals: { title: "推荐", subtitle: "邀请、档位+管理员加成、多级", search: "搜索", searchPlaceholder: "按邮箱或手机号…", selectUserHint: "在列表中选择用户查看详情并编辑管理员加成百分比。", userList: "用户", detailTitle: "详情", noUsers: "无匹配结果。", invitedRegistered: "用其码注册", qualifiedFirstTopup: "已获首次充值奖励", unitsDirect: "单位（直推）", unitsIndirect: "单位（多级）", tierLabel: "下一档 %", adminBonusLabel: "%（管理员）", totalEffective: "下次直推发放时生效", bonusHint: "加减在档位百分比上（如 +3 或 -1）。", saveBonus: "应用", bonusSaved: "已保存", inviteesTitle: "被邀请人", inviteesEmpty: "暂无邀请。", firstTopupDone: "首次充值已奖励", firstTopupPending: "首次充值尚未触发奖励", referredBy: "推荐人", code: "推荐码", error: "错误" },
  adminSettings: { title: "网站设置", ethPerUnit: "每单位 $（USD）", ethPerUnitDesc: "1 个单位的 USD 价格", minUnitsPurchaseCard: "银行卡支付时最小购买单位数", minUnitsPurchaseCrypto: "加密货币支付时最小购买单位数", availableStrategiesPercent: "可用策略百分比", availableStrategiesPercentDesc: "每日可用策略占比", dailyResetTimeUtc: "每日重置时间（UTC）", freeStrategyWinLimit: "免费策略盈利上限", maxWinsPerStrategy: "每个策略最大胜场", maxWinsPerStrategyDesc: "达到该胜场后自动结束策略会话", treasuryEthAddress: "金库 ETH 地址", promoPopupEnabled: "Show promo pop-up", promoPopupDelaySeconds: "Pop-up delay (seconds)", promoPopupDelaySecondsDesc: "Seconds after opening the site before the promo banner appears (0–120).", firstTopupBonusPercent: "First top-up bonus (%)", firstTopupBonusPercentDesc: "Extra units credited once on the first card/crypto top-up (100 = double units).",  save: "保存设置", saved: "设置已保存", error: "错误" },
  adminStrategies: { title: "策略管理", create: "创建策略", edit: "编辑策略", createTitle: "创建策略", editTitle: "编辑策略", strategyName: "策略名称", strategyNamePlaceholder: "例如：经典策略", description: "描述", descriptionPlaceholder: "例如：给用户看的简短策略说明", priceUnits: "价格（单位）", recommendedCount: "推荐数量", recommendedCountTwoProgression: "51 档：10×1、9×2、9×4、9×8、9×16、5×35 筹码/号", recommendedCountThreeProgression: "33 档，每号最多 32 筹码", recommendedCountFiveProgression: "28 档；25–28 档每号 35/40/45/50 筹码；第 28 档后未中则负（结束）", recommendedCountSixProgression: "17 档，每号最多 32 筹码", recommendedCountNineProgression: "12 档，每号最多 32 筹码", recommendedCountTwelveProgression: "10 档，每号最多 50 筹码", recommendedCountFifteenProgression: "15 个号码，阶梯 1–10，每轮投注 ×15", recommendedFifteenModeHint: "15 码特别模式：每号短阶梯 1–10，总投注 = 每号投注 × 15；连续 10 次未中则倍数翻倍。卡片上三个「主号」由锚点决定（默认索引 3）。不会因经典长阶梯最后一步自动判负。", winLimit: "盈利上限", maxWonChipsCheckbox: "限制最大赢得筹码（会话余额）", maxWonChipsHint: "默认不勾选：该策略无上限。勾选后，仅对当前正在创建或编辑的版本生效。", maxWonChipsAmount: "最大筹码（余额）", maxWins: "最大胜场", repurchaseCooldownHours: "再次购买间隔：", repurchaseCooldownHoursHint: "上次购买后需等待的小时数（0 表示可立即再购）。", rulesHelp: "规则：为每个号码（0–36）输入推荐号码（用逗号分隔）", rulePlaceholder: "例如：1, 5, 12, 23, 34", saveNewVersion: "更新策略（新版本）", createSubmit: "创建策略", updated: "策略已更新", created: "策略已创建", deleted: "策略已删除", delete: "删除", active: "启用", inactive: "停用", pause: "暂停", resume: "恢复", paused: "已暂停", resumed: "策略已恢复", noStrategiesTitle: "暂无策略", noStrategiesDesc: "创建你的第一个轮盘策略。", error: "错误", addTable: "添加表格", tableNameDefault: "表格", selectTable: "选择表格", removeTable: "删除表格", tableName: "表格名称", resetTimerDialogTitle: "重置策略计时器", resetTimerAction: "重置", resetTimerMenuLabel: "重置计时器", playStatsTitle: "游戏统计", playStatsHint: "启动的会话次数（每次打开游戏），包含该策略所有版本。", playStatsStrategy: "策略", playStatsSessions: "会话", resetTimerNoUsers: "此搜索无匹配用户", resetTimerSuccess: "计时器已重置" },
  common: { loading: "加载中...", error: "错误", notFound: "未找到", pageNotFound: "404 页面未找到" },
};

const id: TranslationKeys = translationsId;
const tr: TranslationKeys = translationsTr;

const translations: Record<Language, TranslationKeys> = { en, ru, es, fr, de, pt, zh, id, tr };

type I18nContextType = {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: TranslationKeys;
};

const I18nContext = createContext<I18nContextType>({
  language: "en",
  setLanguage: () => {},
  t: en,
});

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem("language") as Language;
      return saved && translations[saved] ? saved : "en";
    } catch {
      return "en";
    }
  });

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem("language", lang);
    } catch {
      /* ignore when storage is blocked */
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const applyDetectedLanguage = async () => {
      try {
        const saved = localStorage.getItem("language") as Language | null;
        if (saved && translations[saved]) return;
      } catch {
        /* storage blocked; still try detection and apply in-memory */
      }

      try {
        const res = await fetch("/api/i18n/detect-language", { credentials: "include" });
        if (!res.ok) return;
        const data = (await res.json()) as { language?: unknown };
        const detected = typeof data.language === "string" ? (data.language as Language) : null;
        if (!detected || !translations[detected] || cancelled) return;
        setLanguageState(detected);
        try {
          localStorage.setItem("language", detected);
        } catch {
          /* ignore when storage is blocked */
        }
      } catch {
        /* keep current fallback language */
      }
    };

    void applyDetectedLanguage();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  return (
    <I18nContext.Provider value={{ language, setLanguage, t: translations[language] }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  return useContext(I18nContext);
}

/** Склонение «фишка» для русского: 1 фишка, 2 фишки, 5 фишек */
export function chipsWordRu(n: number): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return "фишка";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return "фишки";
  return "фишек";
}
