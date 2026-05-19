# Google & Apple Sign-In — setup checklist

Code is deployed when these env vars are set. Buttons appear on `/auth` only for configured providers.

---

## Step 1 — Google (do this first)

### Google Cloud Console

1. Open [Google Cloud Console](https://console.cloud.google.com/) → your project → **APIs & Services** → **Credentials**.
2. **Create credentials** → **OAuth client ID** → Application type: **Web application**.
3. **Authorized JavaScript origins** (add all you use):
   - `https://spin-strategy.io`
   - `http://localhost:5000` (or your local dev URL/port)
4. Save and copy the **Client ID** (ends with `.apps.googleusercontent.com`).

### Render (or server `.env`)

```bash
GOOGLE_CLIENT_ID=123456789-xxxx.apps.googleusercontent.com
```

Redeploy the service. On `/auth` you should see **Continue with Google** under the social login section.

### Test

1. Open `https://spin-strategy.io/auth`
2. Accept legal checkbox (login tab) or register legal (register tab)
3. Click Google → pick account → you should land on `/` logged in

---

## Step 2 — Apple (after Google works)

Requires [Apple Developer Program](https://developer.apple.com/programs/) ($99/year).

### Apple Developer

1. **Identifiers** → **Services IDs** → create or edit your web Services ID (e.g. `com.yourcompany.spinstrategy.web`).
2. Enable **Sign in with Apple** → **Configure**:
   - **Domains:** `spin-strategy.io`
   - **Return URLs:** `https://spin-strategy.io/auth`
3. Copy the **Services ID** (this is your `APPLE_CLIENT_ID`).

### Render

```bash
APPLE_CLIENT_ID=com.yourcompany.spinstrategy.web
```

Redeploy. **Continue with Apple** appears on supported browsers (Safari, iOS, macOS; may not work on all Android browsers).

### Test

Same as Google on `/auth` with the Apple button.

---

## API endpoints (reference)

| Method | Path | Body |
|--------|------|------|
| GET | `/api/auth/google-config` | — returns `{ configured, clientId }` |
| POST | `/api/auth/google` | `{ idToken, acceptedLegal?, referralCode? }` |
| GET | `/api/auth/apple-config` | — returns `{ configured, clientId }` |
| POST | `/api/auth/apple` | `{ identityToken, acceptedLegal?, referralCode?, user? }` |

Sessions use the same cookie as email/Telegram login (`COOKIE_SECURE=true` on production).

---

## Database

Migration `016_oauth_google_apple.sql` adds `users.google_sub` and `users.apple_sub`. Applied on server boot and via `npm run db:migrate`.
