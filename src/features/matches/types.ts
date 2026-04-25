import type {
  BeatArtifactRow,
  MatchParticipantRow,
  MatchRow,
  MatchStatus as SchemaMatchStatus,
} from '~/db/schema'
import type { DbToApp } from '../types'
import type { MatchPrompt } from '../prompts/types'

export type MatchStatus = SchemaMatchStatus
export type Match = DbToApp<MatchRow>
export type MatchParticipant = DbToApp<MatchParticipantRow>
export type BeatArtifact = DbToApp<BeatArtifactRow>

export type SubmitBeatArtifactInput = {
  externalUrl: string
  storageKey: string
  title: string
}

export type MatchView = {
  match: Match
  prompt: MatchPrompt | null
  participants: MatchParticipant[]
  artifacts: BeatArtifact[]
}
