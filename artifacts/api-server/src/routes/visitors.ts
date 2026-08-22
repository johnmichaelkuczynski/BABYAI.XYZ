import { Router, type IRouter } from "express";
import { sql } from "drizzle-orm";
import { db, siteVisitorsTable } from "@workspace/db";

const router: IRouter = Router();

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Lightweight per-IP rate limit for the visit ping (in-memory, best-effort).
const pingHits = new Map<string, { count: number; windowStart: number }>();
const PING_WINDOW_MS = 60_000;
const PING_MAX_PER_WINDOW = 5;

function pingAllowed(ip: string): boolean {
  const now = Date.now();
  const entry = pingHits.get(ip);
  if (!entry || now - entry.windowStart > PING_WINDOW_MS) {
    pingHits.set(ip, { count: 1, windowStart: now });
    if (pingHits.size > 10_000) pingHits.clear(); // bound memory
    return true;
  }
  entry.count++;
  return entry.count <= PING_MAX_PER_WINDOW;
}

// Anonymous visitor ping. The frontend generates a random UUID, stores it in
// localStorage, and pings once per browser session. No personal data.
router.post("/visit", async (req, res) => {
  const visitorId = String((req.body as { visitorId?: unknown })?.visitorId ?? "").trim();
  if (!UUID_RE.test(visitorId)) {
    res.status(400).json({ error: "invalid visitorId" });
    return;
  }
  if (!pingAllowed(req.ip ?? "unknown")) {
    res.status(429).json({ error: "too many requests" });
    return;
  }
  try {
    await db
      .insert(siteVisitorsTable)
      .values({ visitorId })
      .onConflictDoUpdate({
        target: siteVisitorsTable.visitorId,
        set: {
          lastSeen: sql`now()`,
          visitCount: sql`${siteVisitorsTable.visitCount} + 1`,
        },
      });
    res.json({ ok: true });
  } catch (e) {
    req.log.error({ err: e }, "visitor ping failed");
    res.status(500).json({ error: "failed" });
  }
});

// Aggregate-only visitor analytics. This contains no account or login data;
// administrator-mode controls whether the frontend exposes the page.
router.get("/admin/unique-visitors", async (req, res) => {
  try {
    const [row] = await db
      .select({
        allTime: sql<number>`count(*)::int`,
        last24Hours: sql<number>`count(*) filter (where ${siteVisitorsTable.lastSeen} >= now() - interval '1 day')::int`,
        lastWeek: sql<number>`count(*) filter (where ${siteVisitorsTable.lastSeen} >= now() - interval '7 days')::int`,
        lastMonth: sql<number>`count(*) filter (where ${siteVisitorsTable.lastSeen} >= now() - interval '30 days')::int`,
        lastYear: sql<number>`count(*) filter (where ${siteVisitorsTable.lastSeen} >= now() - interval '365 days')::int`,
      })
      .from(siteVisitorsTable);
    res.json(row);
  } catch (e) {
    req.log.error({ err: e }, "unique visitors failed");
    res.status(500).json({ error: "failed" });
  }
});

export default router;
