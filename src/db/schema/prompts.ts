import type { InferSelectModel } from 'drizzle-orm'
import { boolean, index, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core'

export const prompts = pgTable(
  'prompts',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    genre: text('genre').notNull(),
    artistName: text('artist_name').notNull(),
    trackTitle: text('track_title').notNull(),
    referenceUrl: text('reference_url').notNull(),
    notes: text('notes').notNull().default(''),
    isActive: boolean('is_active').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    isActiveIdx: index('prompts_is_active_idx').on(table.isActive),
  }),
)

export type PromptRow = InferSelectModel<typeof prompts>
