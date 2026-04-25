import { and, count, eq } from 'drizzle-orm'
import { db, matchVotes } from '~/db'
import type { MatchVote, MatchVoteSummary } from '~/features/votes/types'
import type { VoteRepository } from '../voteRepository'

function serializeVote(row: typeof matchVotes.$inferSelect): MatchVote {
  return {
    ...row,
    createdAt: row.createdAt.toISOString(),
  }
}

export class DrizzleVoteRepository implements VoteRepository {
  async getSummary(matchId: string): Promise<MatchVoteSummary> {
    const rows = await db
      .select({
        votedForParticipantId: matchVotes.votedForParticipantId,
        votes: count(),
      })
      .from(matchVotes)
      .where(eq(matchVotes.matchId, matchId))
      .groupBy(matchVotes.votedForParticipantId)

    return {
      totalVotes: rows.reduce((total, row) => total + row.votes, 0),
      votesByParticipantId: Object.fromEntries(
        rows.map((row) => [row.votedForParticipantId, row.votes]),
      ),
    }
  }

  async getByMatchAndVoter(
    matchId: string,
    voterUserId: string,
  ): Promise<MatchVote | null> {
    const rows = await db
      .select()
      .from(matchVotes)
      .where(and(eq(matchVotes.matchId, matchId), eq(matchVotes.voterUserId, voterUserId)))
      .limit(1)

    return rows[0] ? serializeVote(rows[0]) : null
  }

  async create(input: {
    matchId: string
    voterUserId: string
    votedForParticipantId: string
    createdAt: string
  }): Promise<MatchVote> {
    const rows = await db
      .insert(matchVotes)
      .values({
        ...input,
        createdAt: new Date(input.createdAt),
      })
      .returning()

    const row = rows[0]

    if (!row) {
      throw new Error('Failed to create vote.')
    }

    return serializeVote(row)
  }
}
