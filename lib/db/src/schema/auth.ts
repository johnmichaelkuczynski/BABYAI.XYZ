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

// Google-login user accounts. Login is optional — the app itself is fully
// open; accounts exist so sign-ins can be recorded and the owner recognized.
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
export type LoginVisitRow = typeof loginVisitsTable.$inferSelect;
