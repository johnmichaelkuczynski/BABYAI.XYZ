import type { RequestHandler } from "express";

// ---------------------------------------------------------------------------
// Free-sample metering for AI generation.
//
// Anonymous visitors may browse the whole site freely and generate a small
// amount of AI output ("sample the goods" — roughly two paragraphs). Once
// their session has generated more than FREE_CHAR_LIMIT characters of AI
// output, further AI-generation requests return 401 { code: "login_required" }
// and the frontend shows a Google sign-in prompt. Signed-in users are never
// metered. In development (non-production) the gate is disabled entirely.
// ---------------------------------------------------------------------------

declare module "express-session" {
  interface SessionData {
    aiChars?: number;
  }
}

// ~Two paragraphs of generated text.
const FREE_CHAR_LIMIT = 1400;

// Only user-triggered generation (POSTs) is metered. Passive GETs (lecture
// reading, suggestion prefetch) stay free so browsing never trips the gate.
const METERED_PREFIXES = [
  "/tutor/",
  "/practice/",
  "/practice-assignments",
  "/assignments/",
  "/reasoning/",
  "/analytics/report",
  "/diagnostics/", // expand-lectures, synthetic-run, quality-control
  "/detection/",
  "/admin/grader-lab",
  "/course/lectures", // rewrite endpoint
];

// Charged up-front per metered request (before the response size is known),
// so concurrent requests and single huge requests can't slip past the limit.
const REQUEST_RESERVATION = 400;

function isMetered(method: string, path: string): boolean {
  if (method !== "POST") return false;
  return METERED_PREFIXES.some((p) => path.startsWith(p));
}

export const aiUsageGate: RequestHandler = (req, res, next) => {
  // Development: no metering, no wall.
  // Set ENABLE_AI_GATE=true in .env to exercise the gate locally without deploying.
  if (process.env.NODE_ENV !== "production" && !process.env.ENABLE_AI_GATE) return next();
  // Signed-in users are never metered.
  if (req.isAuthenticated?.() && req.user) return next();
  if (!req.session) return next();
  if (!isMetered(req.method, req.path)) return next();

  const used = req.session.aiChars ?? 0;
  if (used >= FREE_CHAR_LIMIT) {
    res.status(401).json({
      error: "Sign in with Google to keep using the AI features.",
      code: "login_required",
    });
    return;
  }

  // Reserve a flat charge immediately (before the model runs) so parallel
  // requests can't all observe the same pre-limit total, then top up with
  // the actual response size once known.
  req.session.aiChars = used + REQUEST_RESERVATION;
  req.session.save(() => {});

  const originalJson = res.json.bind(res);
  res.json = ((body: unknown) => {
    try {
      if (res.statusCode < 400 && req.session) {
        const size = JSON.stringify(body ?? "").length;
        const extra = Math.max(0, size - REQUEST_RESERVATION);
        if (extra > 0) {
          req.session.aiChars = (req.session.aiChars ?? 0) + extra;
          req.session.save(() => {});
        }
      }
    } catch {
      /* metering must never break a response */
    }
    return originalJson(body as never);
  }) as typeof res.json;

  next();
};
