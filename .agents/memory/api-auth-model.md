---
name: App auth model (required Google login, owner-only Administrative page)
description: Auth model for the course app — passport Google OAuth from a user-supplied canonical file; whole site now gated behind sign-in; owner-only login analytics.
---

# Required Google login; site is gated; owner gets Administrative analytics

Clerk was fully ripped out (July 2026). The user then installed their own canonical `server/auth.ts` (passport-google-oauth20 + express-session + connect-pg-simple): `api-server/src/auth.ts` is that file, near-verbatim by explicit mandate — do NOT rewrite, regenerate, or replace it with another auth system; only app-specific values (domains, callback path, trustedHosts, cookie settings, admin analytics) may change.

**Why:** The user first mandated "fully open, nothing gated," then reversed it (July 2026): now NO ONE sees the site without Google sign-in, and an owner-only "Administrative" page shows who logged in and login-count analytics. The gate is frontend-only (AuthGate wraps the router); most API routes still have no server authz — only `/api/admin/*` is server-gated on the hardcoded owner email.

**How to apply:**
- Callback path must be `/api/auth/google/callback` — the reverse proxy only routes `/api/*` to api-server. Redirect URIs in the user's Google Cloud Console must match per domain.
- Session cookie is `sameSite: 'none'` + secure (when https) so the session works inside the embedded workspace preview iframe; Google refuses to render sign-in inside iframes, so the sign-in button opens a new tab when embedded and the sign-in wall polls the session to let the user through.
- The site answers on TWO custom-domain spellings (with and without the "g": babyartificialintelligence / babyartificialintellience); the frontend redirects the no-"g" spelling to the canonical one because Google only has the full spelling's redirect URIs.
- The canonical file intentionally violates repo conventions (console.log, no OpenAPI contract); leave it — mandate outranks style.
- "Admin mode" remains a client-side `localStorage` flag; separate from the owner-only Administrative page (login analytics, gated server-side by owner email).
- Historical gotcha (wouter): protected-route HOC must type props `ComponentType<any>`, not `Record<string, unknown>`-constrained, or parameterized routes fail TS2322.
