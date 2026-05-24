import type { UnitTopup } from "@shared/schema";
import type { TranslationKeys } from "@/lib/i18n-types";

/** User-facing label for a row in transaction history on /payment. */
export function topupHistoryMethodLabel(tp: UnitTopup, t: TranslationKeys): string {
  if (tp.paymentMethod === "STRATEGY") {
    return t.topup.methodStrategyPurchase;
  }
  if (tp.unitsAmount < 0) {
    if (tp.paymentMethod === "ADMIN" && tp.createdByAdminId != null) {
      return t.topup.methodAdminDeduction;
    }
    return t.topup.methodStrategyPurchase;
  }
  if (tp.paymentMethod === "CRYPTO") return t.topup.methodCrypto;
  if (tp.paymentMethod === "ADMIN") return t.topup.methodAdmin;
  return t.topup.methodCard;
}
