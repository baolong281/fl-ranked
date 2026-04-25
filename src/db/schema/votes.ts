import type { InferSelectModel } from 'drizzle-orm'
import { index, pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core'
import { matchParticipants, matches } from './matches'

export const matchVotes = pgTable(
  'match_votes',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    matchId: uuid('match_id')
      .notNull()
      .references(() => matches.id),
    voterUserId: text('voter_user_id').notNull(),
    votedForParticipantId: uuid('voted_for_participant_id')
      .notNull()
      .references(() => matchParticipants.id),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
  },
  (table) => ({
    matchVoterUnique: uniqueIndex('match_votes_match_id_voter_user_id_unique').on(
      table.matchId,
      table.voterUserId,
    ),
    matchIdIdx: index('match_votes_match_id_idx').on(table.matchId),
    votedForParticipantIdIdx: index('match_votes_voted_for_participant_id_idx').on(
      table.votedForParticipantId,
    ),
  }),
)

export type MatchVoteRow = InferSelectModel<typeof matchVotes>
