import type { InferSelectModel } from 'drizzle-orm'
import { sql } from 'drizzle-orm'
import { integer, pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core'

export const profiles = pgTable(
  'profiles',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    clerkUserId: text('clerk_user_id').notNull(),
    handle: text('handle').notNull(),
    displayName: text('display_name').notNull(),
    bio: text('bio').notNull().default(''),
    avatarUrl: text('avatar_url'),
    elo: integer('elo').notNull().default(1000),
    rankTier: text('rank_tier').notNull().default('Unranked'),
    wins: integer('wins').notNull().default(0),
    losses: integer('losses').notNull().default(0),
    draws: integer('draws').notNull().default(0),
    favoriteGenres: text('favorite_genres')
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    clerkUserIdUnique: uniqueIndex('profiles_clerk_user_id_unique').on(
      table.clerkUserId,
    ),
    handleUnique: uniqueIndex('profiles_handle_unique').on(table.handle),
  }),
)

export type ProfileRow = InferSelectModel<typeof profiles>
