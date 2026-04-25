import type {
  QueueEntryRow,
  QueueEntryStatus as SchemaQueueEntryStatus,
} from "~/db/schema";
import type { DbToApp } from "../types";

export type QueueEntry = DbToApp<QueueEntryRow>;
export type QueueEntryStatus = SchemaQueueEntryStatus;
