import type { InferSelectModel } from 'drizzle-orm'
import { index, integer, pgEnum, pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core'
import { prompts } from './prompts'

export const matchStatusEnum = pgEnum('match_status', [
  'queued',
  'preflight',
  'active',
  'voting',
  'finalized',
  'forfeit',
  'canceled',
])

export const matches = pgTable(
  'matches',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    status: matchStatusEnum('status').notNull().default('queued'),
    promptId: uuid('prompt_id')
      .notNull()
      .references(() => prompts.id),
    voteClosesAt: timestamp('vote_closes_at', { withTimezone: true }),
    startedAt: timestamp('started_at', { withTimezone: true }),
    endedAt: timestamp('ended_at', { withTimezone: true }),
    winnerUserId: text('winner_user_id'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    statusIdx: index('matches_status_idx').on(table.status),
    createdAtIdx: index('matches_created_at_idx').on(table.createdAt),
    promptIdIdx: index('matches_prompt_id_idx').on(table.promptId),
  }),
)

export type MatchStatus = (typeof matchStatusEnum.enumValues)[number]
export type MatchRow = InferSelectModel<typeof matches>
export type MatchParticipantRow = InferSelectModel<typeof matchParticipants>
export type BeatArtifactRow = InferSelectModel<typeof beatArtifacts>

export const matchParticipants = pgTable(
  'match_participants',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    matchId: uuid('match_id')
      .notNull()
      .references(() => matches.id),
    userId: text('user_id').notNull(),
    slot: integer('slot').notNull(),
    preflightReadyAt: timestamp('preflight_ready_at', { withTimezone: true }),
    lastSubmittedAt: timestamp('last_submitted_at', { withTimezone: true }),
    forfeitedAt: timestamp('forfeited_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    matchUserUnique: uniqueIndex('match_participants_match_id_user_id_unique').on(
      table.matchId,
      table.userId,
    ),
    matchSlotUnique: uniqueIndex('match_participants_match_id_slot_unique').on(
      table.matchId,
      table.slot,
    ),
    userIdIdx: index('match_participants_user_id_idx').on(table.userId),
    matchIdIdx: index('match_participants_match_id_idx').on(table.matchId),
  }),
)

export const beatArtifacts = pgTable(
  'beat_artifacts',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    matchId: uuid('match_id')
      .notNull()
      .references(() => matches.id),
    participantId: uuid('participant_id')
      .notNull()
      .references(() => matchParticipants.id),
    externalUrl: text('external_url').notNull(),
    storageKey: text('storage_key'),
    title: text('title').notNull(),
    submittedAt: timestamp('submitted_at', { withTimezone: true }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    participantIdUnique: uniqueIndex('beat_artifacts_participant_id_unique').on(
      table.participantId,
    ),
    matchIdIdx: index('beat_artifacts_match_id_idx').on(table.matchId),
  }),
)
