---
name: App auth model (optional Google login, no gating)
description: Auth model for the course app — optional passport Google OAuth from a user-supplied canonical file; the app itself stays fully open.
---

# Optional Google login; app is fully open, nothing is gated

Clerk was fully ripped out (July 2026). The user then installed their own canonical `server/auth.ts` (passport-google-oauth20 + express-session + connect-pg-simple) as OPTIONAL login: `api-server/src/auth.ts` is that file, near-verbatim by explicit mandate — do NOT rewrite, regenerate, or replace it with another auth system; only app-specific values (domains, callback path, trustedHosts) may change.

**Why:** Single-user, self-paced course; login exists only to record sign-ins and recognize the owner (admin visits analytics gated on a hardcoded owner email). No route in the app is login-gated — frontend and API stay fully public.

**How to apply:**
- Callback path must be `/api/auth/google/callback` — the reverse proxy only routes `/api/*` to api-server; the un-prefixed path never reaches it. Redirect URIs in the user's Google Cloud Console must match per domain.
- The canonical file intentionally violates repo conventions (console.log, no OpenAPI contract); leave it — mandate outranks style.
- "Admin mode" remains a client-side `localStorage` flag; `skipDetection`/grader-lab are still not server-authz'd — unchanged, by design.
- Do NOT add login-gating to any route without an explicit user request.
- Historical gotcha if route gating ever returns (wouter): protected-route HOC must type props `ComponentType<any>`, not `Record<string, unknown>`-constrained, or parameterized routes fail TS2322.
