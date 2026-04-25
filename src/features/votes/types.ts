import type { MatchVoteRow } from '~/db/schema'
import type { DbToApp } from '../types'

export type MatchVote = DbToApp<MatchVoteRow>

export type MatchVoteSummary = {
  totalVotes: number
  votesByParticipantId: Record<string, number>
}
