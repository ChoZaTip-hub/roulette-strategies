const SIGNUP_TRACKED_KEY = "signup_conversion_tracked";

type GtagFn = (...args: unknown[]) => void;

function pushGtag(...args: unknown[]): void {
  if (typeof window === "undefined") return;
  const w = window as Window & { gtag?: GtagFn; dataLayer?: unknown[] };
  w.dataLayer = w.dataLayer ?? [];
  if (typeof w.gtag === "function") {
    w.gtag(...args);
  } else {
    w.dataLayer.push(args);
  }
}

/** GA4 sign_up + optional Google Ads conversion (VITE_GOOGLE_ADS_SIGNUP_SEND_TO). Deduped per session. */
export function trackSignupConversion(method = "email"): void {
  if (typeof window === "undefined") return;
  try {
    if (sessionStorage.getItem(SIGNUP_TRACKED_KEY) === "1") return;
    sessionStorage.setItem(SIGNUP_TRACKED_KEY, "1");
  } catch {
    /* ignore */
  }

  pushGtag("event", "sign_up", { method });
  pushGtag("event", "conversion_event_signup", { method });

  const sendTo = import.meta.env.VITE_GOOGLE_ADS_SIGNUP_SEND_TO?.trim();
  if (sendTo) {
    pushGtag("event", "conversion", { send_to: sendTo });
  }
}

export function buildWelcomeUrl(nextPath: string): string {
  const params = new URLSearchParams({ registered: "1" });
  if (nextPath && nextPath !== "/") {
    params.set("next", nextPath);
  }
  return `/welcome?${params.toString()}`;
}

export function navigateAfterAuthOutcome(
  navigate: (path: string) => void,
  postAuthPath: string,
  isNewRegistration: boolean,
  method?: string,
): void {
  if (isNewRegistration) {
    trackSignupConversion(method);
    navigate(buildWelcomeUrl(postAuthPath));
    return;
  }
  navigate(postAuthPath);
}

export type AuthOutcomePayload = { isNewRegistration?: boolean };

export async function completeAuthFromResponse(
  navigate: (path: string) => void,
  postAuthPath: string,
  response: Response,
  method: string,
): Promise<void> {
  let isNewRegistration = false;
  try {
    const data = (await response.json()) as AuthOutcomePayload;
    isNewRegistration = data.isNewRegistration === true;
  } catch {
    /* empty or non-json body */
  }
  navigateAfterAuthOutcome(navigate, postAuthPath, isNewRegistration, method);
}
