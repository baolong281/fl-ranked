import type { MatchVote, MatchVoteSummary } from '~/features/votes/types'

export interface VoteRepository {
  getSummary(matchId: string): Promise<MatchVoteSummary>
  getByMatchAndVoter(
    matchId: string,
    voterUserId: string,
  ): Promise<MatchVote | null>
  create(input: {
    matchId: string
    voterUserId: string
    votedForParticipantId: string
    createdAt: string
  }): Promise<MatchVote>
}
