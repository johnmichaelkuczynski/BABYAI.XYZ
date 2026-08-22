import {
  pgTable,
  integer,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";

// Anonymous unique-visitor tracking. One row per browser, keyed by a random
// id the frontend stores in localStorage.
export const siteVisitorsTable = pgTable("site_visitors", {
  visitorId: varchar("visitor_id", { length: 80 }).primaryKey(),
  firstSeen: timestamp("first_seen", { withTimezone: true }).notNull().defaultNow(),
  lastSeen: timestamp("last_seen", { withTimezone: true }).notNull().defaultNow(),
  visitCount: integer("visit_count").notNull().default(1),
});

export type SiteVisitorRow = typeof siteVisitorsTable.$inferSelect;
