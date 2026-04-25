import { and, count, eq, inArray } from "drizzle-orm";
import { db, queueEntries } from "~/db";
import type { QueueEntry } from "~/features/queue/types";
import type { QueueRepository } from "../queueRepository";

function serializeQueueEntry(
  entry: typeof queueEntries.$inferSelect,
): QueueEntry {
  return {
    ...entry,
    queuedAt: entry.queuedAt.toISOString(),
  };
}

export class DrizzleQueueRepository implements QueueRepository {
  async getByUserId(userId: string): Promise<QueueEntry | null> {
    const rows = await db
      .select()
      .from(queueEntries)
      .where(
        and(eq(queueEntries.userId, userId), eq(queueEntries.status, "queued")),
      );

    return rows[0] ? serializeQueueEntry(rows[0]) : null;
  }

  async listActiveOrdered(): Promise<QueueEntry[]> {
    const rows = await db
      .select()
      .from(queueEntries)
      .where(eq(queueEntries.status, "queued"))
      .orderBy(queueEntries.queuedAt);

    return rows.map(serializeQueueEntry);
  }

  async create(userId: string): Promise<QueueEntry> {
    console.log("starting queue: " + userId);
    const rows = await db
      .insert(queueEntries)
      .values({ userId, status: "queued", queuedAt: new Date() })
      .onConflictDoUpdate({
        target: queueEntries.userId,
        set: {
          status: "queued",
          queuedAt: new Date(),
        },
      })
      .returning();

    const row = rows[0];

    if (!row) {
      throw new Error("Failed to create queue entry.");
    }

    return serializeQueueEntry(row);
  }

  async removeByUserId(userId: string): Promise<void> {
    await db
      .update(queueEntries)
      .set({ status: "removed" })
      .where(eq(queueEntries.userId, userId));
  }

  async removeByIds(queueEntryIds: string[]): Promise<void> {
    if (queueEntryIds.length === 0) {
      return;
    }

    await db
      .update(queueEntries)
      .set({ status: "removed" })
      .where(inArray(queueEntries.id, queueEntryIds));
  }

  async countActive(): Promise<number> {
    const rows = await db
      .select({ count: count() })
      .from(queueEntries)
      .where(eq(queueEntries.status, "queued"));

    return rows[0]?.count ?? 0;
  }
}
