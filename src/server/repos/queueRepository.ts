import type { QueueEntry } from '~/features/queue/types'

export interface QueueRepository {
  getByUserId(userId: string): Promise<QueueEntry | null>
  listActiveOrdered(): Promise<QueueEntry[]>
  create(userId: string): Promise<QueueEntry>
  removeByUserId(userId: string): Promise<void>
  removeByIds(queueEntryIds: string[]): Promise<void>
  countActive(): Promise<number>
}
