/**
 * Knowledge base for the support AI (English source). The model is instructed
 * to answer in the user's language using only this content.
 */
export const SUPPORT_KNOWLEDGE_MARKDOWN = `
# SpinStrategy — support knowledge base

## What the platform is
- SpinStrategy is an informational and educational tool for roulette **strategy tracking**: it shows recommended numbers and bet steps based on purchased strategies.
- The platform is **not** a casino, does not accept bets on outcomes, and does not process gambling stakes.

## Account & access
- Users register with email/password or phone (depending on deployment).
- Password reset is available on the login page.

## Units & payments
- Internal **units** are used to purchase strategies (not real money on the platform itself).
- Top-up ("Пополнить" / Top Up): users add units via available payment methods. Card data is handled by the payment provider, not stored by SpinStrategy.
- **Cryptocurrency** payments may open the **DV.net** checkout in a **new browser tab**; users can complete payment there and return to the site.
- If a payment fails or balance does not update, users should contact **info@spin-strategy.io** with details (time, amount, method).

## Strategies
- **Strategies** are purchased from the Strategies section using units.
- After purchase, strategies appear under **Play** ("Играть").
- There can be a **cooldown** before the same strategy can be purchased again (configured per strategy).
- **Played-out** finished sessions may appear in a separate list on the Strategies page; history can be cleared with the reset control (hides the list for you; admin records are kept).

## How to play (session)
- Open **Play**, choose a purchased strategy, **Start session**.
- The user plays roulette **externally** (their casino); they enter the **winning number** each round on the platform table.
- The app shows **recommended numbers** and chip suggestions for the next step.
- **Round history** can be cleared during an active session (does not affect purchases).
- Sessions end when win limits are reached, loss limits, max wins, or the user stops the session.

## Legal & privacy
- Full terms: **Public Offer & Terms** page on the site.
- Privacy: **Privacy Policy** page.
- Contact for data/account questions: **info@spin-strategy.io**.

## What the AI must NOT do
- Do not promise winnings, refunds, or legal outcomes.
- Do not invent features, prices, or policies not listed here.
- For refunds, chargebacks, payment disputes, legal threats, or anything not covered above: set escalate and tell the user to use "Write to support" / the contact form.
`.trim();
