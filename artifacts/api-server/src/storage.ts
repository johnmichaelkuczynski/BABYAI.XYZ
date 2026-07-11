import { db, usersTable, loginVisitsTable, type UserRow } from "@workspace/db";
import { eq, desc, gte } from "drizzle-orm";

// Storage layer backing the canonical auth implementation (src/auth.ts).
export const storage = {
  async getUserById(id: number): Promise<UserRow | undefined> {
    const rows = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.id, id))
      .limit(1);
    return rows[0];
  },

  async getUserByGoogleId(googleId: string): Promise<UserRow | undefined> {
    const rows = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.googleId, googleId))
      .limit(1);
    return rows[0];
  },

  async getUserByEmail(email: string): Promise<UserRow | undefined> {
    const rows = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.email, email))
      .limit(1);
    return rows[0];
  },

  async createUserWithGoogle(input: {
    username: string;
    googleId: string;
    email: string | null;
    displayName: string | null;
  }): Promise<UserRow> {
    const rows = await db.insert(usersTable).values(input).returning();
    return rows[0]!;
  },

  async updateUserGoogle(
    id: number,
    fields: { googleId?: string; displayName?: string | null },
  ): Promise<UserRow> {
    const rows = await db
      .update(usersTable)
      .set(fields)
      .where(eq(usersTable.id, id))
      .returning();
    return rows[0]!;
  },

  async recordVisit(userId: number, email: string | null): Promise<void> {
    await db.insert(loginVisitsTable).values({ userId, email });
  },

  async getVisits(
    limit: number,
  ): Promise<Array<{ id: number; email: string | null; visitedAt: Date }>> {
    return db
      .select({
        id: loginVisitsTable.id,
        email: loginVisitsTable.email,
        visitedAt: loginVisitsTable.visitedAt,
      })
      .from(loginVisitsTable)
      .orderBy(desc(loginVisitsTable.visitedAt))
      .limit(limit);
  },

  async getVisitTimestampsSince(since: Date | null): Promise<Date[]> {
    const rows = since
      ? await db
          .select({ visitedAt: loginVisitsTable.visitedAt })
          .from(loginVisitsTable)
          .where(gte(loginVisitsTable.visitedAt, since))
      : await db
          .select({ visitedAt: loginVisitsTable.visitedAt })
          .from(loginVisitsTable);
    return rows.map((r) => r.visitedAt);
  },
};
