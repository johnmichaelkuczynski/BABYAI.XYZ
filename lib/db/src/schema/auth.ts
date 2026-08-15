import {
  pgTable,
  serial,
  text,
  integer,
  timestamp,
  varchar,
  json,
  index,
} from "drizzle-orm/pg-core";

// Google-login user accounts. Sign-in is required to see the site; accounts
// record sign-ins and let the owner be recognized for admin analytics.
export const usersTable = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull(),
  googleId: text("google_id").unique(),
  email: text("email"),
  displayName: text("display_name"),
});

// One row per successful Google sign-in (login event), used by the owner's
// visitor-analytics endpoint.
export const loginVisitsTable = pgTable("login_visits", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => usersTable.id, {
    onDelete: "set null",
  }),
  email: text("email"),
  visitedAt: timestamp("visited_at").defaultNow().notNull(),
});

// Anonymous unique-visitor tracking (no login needed). One row per browser,
// keyed by a random id the frontend stores in localStorage. Powers the
// owner-only "unique visitors" count.
export const siteVisitorsTable = pgTable("site_visitors", {
  visitorId: varchar("visitor_id", { length: 80 }).primaryKey(),
  firstSeen: timestamp("first_seen", { withTimezone: true }).notNull().defaultNow(),
  lastSeen: timestamp("last_seen", { withTimezone: true }).notNull().defaultNow(),
  visitCount: integer("visit_count").notNull().default(1),
});

// Session storage for connect-pg-simple (express-session). Defined here so
// the table exists via schema push in every environment — the bundled server
// cannot use connect-pg-simple's createTableIfMissing (its table.sql is not
// copied into the esbuild bundle).
export const userSessionsTable = pgTable(
  "user_sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: json("sess").notNull(),
    expire: timestamp("expire", { precision: 6 }).notNull(),
  },
  (table) => [index("IDX_user_sessions_expire").on(table.expire)],
);

export type UserRow = typeof usersTable.$inferSelect;
export type SiteVisitorRow = typeof siteVisitorsTable.$inferSelect;
export type LoginVisitRow = typeof loginVisitsTable.$inferSelect;
