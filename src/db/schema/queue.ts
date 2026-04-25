import type { InferSelectModel } from "drizzle-orm";
import {
  index,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

export const queueEntryStatusEnum = pgEnum("queue_entry_status", [
  "queued",
  "matched",
  "removed",
]);

export const queueEntries = pgTable(
  "queue_entries",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id").notNull(),
    queuedAt: timestamp("queued_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    status: queueEntryStatusEnum("status").notNull().default("queued"),
  },
  (table) => ({
    userIdUnique: uniqueIndex("queue_entries_user_id_unique").on(table.userId),
    statusQueuedAtIdx: index("queue_entries_status_queued_at_idx").on(
      table.status,
      table.queuedAt,
    ),
  }),
);

export type QueueEntryRow = InferSelectModel<typeof queueEntries>;
export type QueueEntryStatus = (typeof queueEntryStatusEnum.enumValues)[number];
