import express, { type Express } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import path from "node:path";
import fs from "node:fs";
import router from "./routes";
import { logger } from "./lib/logger";
import { setupAuth } from "./auth";

const app: Express = express();

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);

// Credentialed CORS must not reflect arbitrary origins (the session cookie is
// SameSite=None): allow only the app's own domains and Replit dev/preview.
const ALLOWED_ORIGIN_SUFFIXES = [
  ".replit.dev",
  ".replit.app",
  "babyartificialintelligence.xyz",
  "babyartificialintellience.xyz",
];
app.use(
  cors({
    credentials: true,
    origin: (origin, cb) => {
      if (!origin) return cb(null, true); // same-origin / curl
      try {
        const host = new URL(origin).hostname;
        const ok = ALLOWED_ORIGIN_SUFFIXES.some(
          (s) => host === s.replace(/^\./, "") || host.endsWith(s),
        );
        return cb(null, ok);
      } catch {
        return cb(null, false);
      }
    },
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Google OAuth login (optional — the app itself stays fully open).
// Registers /api/auth/google, /api/auth/google/callback, /api/auth/user,
// /api/auth/me, /api/auth/logout, and /api/admin/visits.
setupAuth(app);

app.use("/api", router);

// In production, serve the built qr-course frontend from the same process.
// On Replit the deploy sidecar handles this; on Render (single web service)
// the API server serves both /api and the static SPA.
if (process.env.NODE_ENV === "production") {
  const candidates = [
    path.resolve(process.cwd(), "artifacts/qr-course/dist/public"),
    path.resolve(process.cwd(), "../qr-course/dist/public"),
    path.resolve(process.cwd(), "../../artifacts/qr-course/dist/public"),
  ];
  const staticDir = candidates.find((p) => fs.existsSync(p));

  if (staticDir) {
    const indexHtml = path.join(staticDir, "index.html");
    logger.info({ staticDir }, "Serving qr-course static bundle");
    app.use(express.static(staticDir, { index: false }));
    app.get(/^\/(?!api\/).*/, (_req, res, next) => {
      if (!fs.existsSync(indexHtml)) return next();
      res.sendFile(indexHtml);
    });
  } else {
    logger.warn(
      { tried: candidates },
      "qr-course static bundle not found; only /api will be served",
    );
  }
}

export default app;
