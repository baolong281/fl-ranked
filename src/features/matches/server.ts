import { createServerFn } from '@tanstack/react-start'
import { getOptionalClerkUserId, requireClerkUserId } from '~/server/auth'
import { getRepositories } from '~/server/repos'
import { issueRtcToken } from '../rtc/token'
import {
  MATCH_DURATION_MINUTES,
  VOTE_DURATION_HOURS,
  allParticipantsReady,
  getSubmissionState,
} from './state'
import type { SubmitBeatArtifactInput } from './types'

export const getRecentMatchesPageData = createServerFn({ method: 'GET' }).handler(
  async () => {
    const repositories = getRepositories()
    const views = await repositories.matchRepository.getRecent()

    const sortedViews = [...views].sort((left, right) => {
      const leftVoting = left.match.status === 'voting' ? 0 : 1
      const rightVoting = right.match.status === 'voting' ? 0 : 1

      if (leftVoting !== rightVoting) {
        return leftVoting - rightVoting
      }

      return (
        new Date(right.match.createdAt).getTime() -
        new Date(left.match.createdAt).getTime()
      )
    })

    return {
      matches: sortedViews,
    }
  },
)

export const getMatchPageData = createServerFn({ method: 'GET' })
  .inputValidator((matchId: string) => matchId)
  .handler(async ({ data }) => {
    const voterUserId = await getOptionalClerkUserId()
    const repositories = getRepositories()
    const matchView = await repositories.matchRepository.getViewById(data)
    const voteSummary = await repositories.voteRepository.getSummary(data)

    const isParticipant = Boolean(
      voterUserId &&
        matchView?.participants.some((participant) => participant.userId === voterUserId),
    )

    const existingVote =
      voterUserId
        ? await repositories.voteRepository.getByMatchAndVoter(data, voterUserId)
        : null

    return {
      matchView,
      submissions: matchView
        ? getSubmissionState(matchView.participants, matchView.artifacts)
        : [],
      voteSummary,
      canVote:
        Boolean(voterUserId) &&
        Boolean(matchView) &&
        matchView?.match.status === 'voting' &&
        !isParticipant &&
        !existingVote,
      existingVote,
    }
  })

export const getPlayMatchPageData = createServerFn({ method: 'GET' })
  .inputValidator((matchId: string) => matchId)
  .handler(async ({ data }) => {
    const clerkUserId = await requireClerkUserId()
    const repositories = getRepositories()

    const matchView = await repositories.matchRepository.getViewById(data)
    if (!matchView) {
      return {
        matchView: null,
        participant: null,
        submissions: [],
        rtc: null,
      }
    }

    const participant =
      matchView.participants.find((entry) => entry.userId === clerkUserId) ?? null

    if (!participant) {
      throw new Error('You are not a participant in this match.')
    }

    const expiresAt = new Date(Date.now() + 1000 * 60 * 60).toISOString()
    const avRoomId = `match:${matchView.match.id}:av`
    const screenRoomId = `match:${matchView.match.id}:screen`

    return {
      matchView,
      participant,
      submissions: getSubmissionState(matchView.participants, matchView.artifacts),
      rtc: {
        participantId: participant.id,
        avRoomId,
        avToken: await issueRtcToken({
          roomId: avRoomId,
          participantId: participant.id,
          expiresAt,
        }),
        screenRoomId,
        screenToken: await issueRtcToken({
          roomId: screenRoomId,
          participantId: participant.id,
          expiresAt,
        }),
      },
    }
  })

export const markMatchPreflightReady = createServerFn({ method: 'POST' })
  .inputValidator((data: { matchId: string }) => data)
  .handler(async ({ data }) => {
    const clerkUserId = await requireClerkUserId()
    const repositories = getRepositories()

    const participant = await repositories.matchRepository.markParticipantReady(
      data.matchId,
      clerkUserId,
    )

    const refreshedView = await repositories.matchRepository.getViewById(data.matchId)
    if (
      refreshedView &&
      refreshedView.match.status === 'preflight' &&
      allParticipantsReady(refreshedView.participants)
    ) {
      const startedAt = new Date().toISOString()
      const endedAt = new Date(
        Date.now() + MATCH_DURATION_MINUTES * 60 * 1000,
      ).toISOString()

      await repositories.matchRepository.startMatch(data.matchId, startedAt, endedAt)
    }

    return participant
  })

function parseSubmitBeatArtifactInput(data: SubmitBeatArtifactInput) {
  return {
    externalUrl: data.externalUrl.trim(),
    storageKey: data.storageKey.trim(),
    title: data.title.trim(),
  }
}

export const submitBeatArtifact = createServerFn({ method: 'POST' })
  .inputValidator(
    (data: { matchId: string; artifact: SubmitBeatArtifactInput }) => ({
      matchId: data.matchId,
      artifact: parseSubmitBeatArtifactInput(data.artifact),
    }),
  )
  .handler(async ({ data }) => {
    const clerkUserId = await requireClerkUserId()
    const repositories = getRepositories()

    const matchView = await repositories.matchRepository.getViewById(data.matchId)
    if (!matchView) {
      throw new Error('Match not found.')
    }

    if (matchView.match.status !== 'active') {
      throw new Error('Match is not accepting submissions.')
    }

    if (
      matchView.match.endedAt &&
      new Date(matchView.match.endedAt).getTime() <= Date.now()
    ) {
      throw new Error('Submission window has closed.')
    }

    const participant = matchView.participants.find(
      (entry) => entry.userId === clerkUserId,
    )

    if (!participant) {
      throw new Error('You are not a participant in this match.')
    }

    return repositories.matchRepository.upsertLatestBeatArtifact({
      matchId: data.matchId,
      participantId: participant.id,
      artifact: data.artifact,
      submittedAt: new Date().toISOString(),
    })
  })

export const matchTimingDefaults = {
  matchDurationMinutes: MATCH_DURATION_MINUTES,
  voteDurationHours: VOTE_DURATION_HOURS,
}
