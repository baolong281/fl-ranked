import type {
  BeatArtifact,
  Match,
  MatchParticipant,
  MatchView,
  SubmitBeatArtifactInput,
} from '~/features/matches/types'

export interface MatchRepository {
  countActive(): Promise<number>
  countRecent(): Promise<number>
  getById(matchId: string): Promise<Match | null>
  getViewById(matchId: string): Promise<MatchView | null>
  getRecent(): Promise<MatchView[]>
  getActiveByUserId(userId: string): Promise<MatchView | null>
  createQueuedMatch(input: {
    promptId: string
    participantUserIds: string[]
  }): Promise<MatchView>
  markParticipantReady(matchId: string, userId: string): Promise<MatchParticipant>
  startMatch(matchId: string, startedAt: string, endedAt: string): Promise<Match>
  upsertLatestBeatArtifact(input: {
    matchId: string
    participantId: string
    artifact: SubmitBeatArtifactInput
    submittedAt: string
  }): Promise<BeatArtifact>
}
