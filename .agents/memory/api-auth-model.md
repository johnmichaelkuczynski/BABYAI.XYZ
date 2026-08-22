---
name: No-auth mandate
description: The course must remain completely public with no login or authentication mechanism.
---

# No login or authentication anywhere

The entire course and every AI-powered feature must stay open to everyone. Do not add login or sign-in controls, authentication endpoints, sessions, account-only pages, owner-login analytics, or usage quotas that eventually force authentication.

**Why:** After several earlier authentication approaches, the user explicitly and repeatedly required complete removal of all login behavior. This supersedes every previous auth decision.

**How to apply:** Treat public access as a product invariant. If a future feature appears to require identity, ask before introducing any authentication. Anonymous visitor measurement may remain anonymous, but it must never become an access gate.
