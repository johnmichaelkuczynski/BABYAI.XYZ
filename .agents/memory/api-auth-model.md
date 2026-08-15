---
name: App auth model (open site; free-sample metering of AI output in prod)
description: Auth model for the course app — passport Google OAuth from a user-supplied canonical file; no login wall; server-side AI-output metering forces sign-in in prod; owner-only analytics.
---

# No login wall; AI output metered for anonymous users (prod only)

Clerk was fully ripped out (July 2026). The user then installed their own canonical `server/auth.ts` (passport-google-oauth20 + express-session + connect-pg-simple): `api-server/src/auth.ts` is that file, near-verbatim by explicit mandate — do NOT rewrite, regenerate, or replace it with another auth system; only app-specific values (domains, callback path, trustedHosts, cookie settings, admin analytics) may change.

**Why:** Mandates evolved: "fully open" → "whole site gated" → "prod-only wall on feedback routes" → (Aug 2026) current rule: NO wall anywhere ("user must sample the goods"). Instead, a server middleware meters AI output per anonymous session (~1400 chars ≈ two paragraphs, POST-only AI endpoints, counted via wrapped res.json); when exceeded it returns 401 `{code:"login_required"}` and the frontend pops a dismissible Google sign-in overlay (React Query cache onError + raw-fetch call sites emit a window event). Signed-in users are never metered; development has no metering at all.

**How to apply:**
- Passive GETs (lecture reading, tutor suggestion prefetch) must stay unmetered, or merely opening a lecture trips the sign-in prompt.
- Callback path must be `/api/auth/google/callback` — the reverse proxy only routes `/api/*` to api-server. Redirect URIs in the user's Google Cloud Console must match per domain.
- Session cookie is `sameSite: 'none'` + secure (when https) so the session works inside the embedded workspace preview iframe; Google refuses to render sign-in inside iframes, so sign-in opens a new tab when embedded and the overlay polls the session to dismiss itself.
- The site answers on TWO custom-domain spellings (with and without the "g": babyartificialintelligence / babyartificialintellience); the frontend redirects the no-"g" spelling to the canonical one because Google only has the full spelling's redirect URIs.
- The canonical file intentionally violates repo conventions (console.log, no OpenAPI contract); leave it — mandate outranks style.
- Owner-only "Administrative" page: login history/analytics plus anonymous unique-visitor counts (localStorage uuid → POST /api/visit → site_visitors table); only `/api/admin/*` is server-gated on the hardcoded owner email.
- "Admin mode" remains a client-side `localStorage` flag; separate from the Administrative page.
- Historical gotcha (wouter): protected-route HOC must type props `ComponentType<any>`, not `Record<string, unknown>`-constrained, or parameterized routes fail TS2322.
- Bundling gotcha: pdfkit must stay in the api-server esbuild `external` list (fontkit/brotli break bundling and it reads .afm fonts from its package dir).
