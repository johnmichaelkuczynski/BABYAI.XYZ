---
name: App auth model (no login)
description: The course app has NO login system at all — important before adding "protected" or "admin" endpoints or re-adding auth.
---

# App is single-user with NO login and no per-route server authz

All authentication was deliberately ripped out on user mandate (July 2026). There is no Clerk, no sign-in/sign-up, no session anywhere — frontend routes are all public (`/` is a public landing with a "Start the course" link to `/dashboard`), and the API has never gated routes on a user.

**Why:** Single-user, self-paced course. The owner is simultaneously the student and the "administrator"; the user explicitly ordered all login removed ("I have a plan"). There is no second party to protect against, so detection/grading are self-imposed tooling, not a trust boundary.

**How to apply:**
- "Admin mode" is intentionally a client-side `localStorage` flag (`lib/adminMode.ts`); `skipDetection` on submit and grader-lab endpoints are not server-authz'd by design — consistent with every other endpoint.
- Do NOT assume any endpoint is protected server-side, and do NOT re-introduce auth scaffolding without an explicit user request. If a trust boundary is ever genuinely needed (multi-user, cost abuse), that is a deliberate whole-API architectural change, not a one-endpoint patch.
- Historical gotcha if auth ever returns (Clerk + wouter): a protected-route HOC must type props as `ComponentType<any>`, not `Record<string, unknown>`-constrained, or parameterized routes fail TS2322.
