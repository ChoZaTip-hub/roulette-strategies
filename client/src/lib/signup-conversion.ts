import { ensureGtagStub, pushGtag } from "./gtag";

const SIGNUP_TRACKED_KEY = "signup_conversion_tracked";

/** GA4 sign_up + Google Ads conversion_event_signup (+ optional AW send_to). Deduped per session. */
export function trackSignupConversion(method = "email"): void {
  if (typeof window === "undefined") return;
  try {
    if (sessionStorage.getItem(SIGNUP_TRACKED_KEY) === "1") return;
    sessionStorage.setItem(SIGNUP_TRACKED_KEY, "1");
  } catch {
    /* ignore */
  }

  ensureGtagStub();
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
): void {
  if (isNewRegistration) {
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
  void method;
  let isNewRegistration = false;
  try {
    const data = (await response.json()) as AuthOutcomePayload;
    isNewRegistration = data.isNewRegistration === true;
  } catch {
    /* empty or non-json body */
  }
  navigateAfterAuthOutcome(navigate, postAuthPath, isNewRegistration);
}
