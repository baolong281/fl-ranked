import type { BeatArtifact, MatchParticipant } from './types'
import type { QueueEntry } from '../queue/types'

export const MATCH_DURATION_MINUTES = 15
export const VOTE_DURATION_HOURS = 24

export function pickFifoPair(entries: QueueEntry[]) {
  if (entries.length < 2) {
    return null
  }

  const orderedEntries = [...entries].sort((left, right) => {
    return (
      new Date(left.queuedAt).getTime() - new Date(right.queuedAt).getTime()
    )
  })

  return orderedEntries.slice(0, 2)
}

export function selectLatestArtifacts(
  artifacts: BeatArtifact[],
): Record<string, BeatArtifact> {
  return artifacts.reduce<Record<string, BeatArtifact>>((latest, artifact) => {
    const existing = latest[artifact.participantId]

    if (!existing) {
      latest[artifact.participantId] = artifact
      return latest
    }

    if (
      new Date(artifact.submittedAt).getTime() >
      new Date(existing.submittedAt).getTime()
    ) {
      latest[artifact.participantId] = artifact
    }

    return latest
  }, {})
}

export function getSubmissionState(
  participants: MatchParticipant[],
  artifacts: BeatArtifact[],
) {
  const latestArtifacts = selectLatestArtifacts(artifacts)

  return participants.map((participant) => ({
    participant,
    artifact: latestArtifacts[participant.id] ?? null,
  }))
}

export function allParticipantsReady(participants: MatchParticipant[]) {
  return participants.every((participant) => participant.preflightReadyAt)
}
