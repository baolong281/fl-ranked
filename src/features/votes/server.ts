import { createServerFn } from '@tanstack/react-start'
import { getOptionalClerkUserId, requireClerkUserId } from '~/server/auth'
import { getRepositories } from '~/server/repos'

export const castMatchVote = createServerFn({ method: 'POST' })
  .inputValidator((data: { matchId: string; participantId: string }) => data)
  .handler(async ({ data }) => {
    const voterUserId = await requireClerkUserId()
    const repositories = getRepositories()

    const matchView = await repositories.matchRepository.getViewById(data.matchId)
    if (!matchView || matchView.match.status !== 'voting') {
      throw new Error('Match is not open for voting.')
    }

    if (
      matchView.match.voteClosesAt &&
      new Date(matchView.match.voteClosesAt).getTime() <= Date.now()
    ) {
      throw new Error('Voting is closed.')
    }

    const isParticipant = matchView.participants.some(
      (participant) => participant.userId === voterUserId,
    )

    if (isParticipant) {
      throw new Error('Participants cannot vote on their own match.')
    }

    const existingVote = await repositories.voteRepository.getByMatchAndVoter(
      data.matchId,
      voterUserId,
    )

    if (existingVote) {
      throw new Error('You have already voted on this match.')
    }

    return repositories.voteRepository.create({
      matchId: data.matchId,
      voterUserId,
      votedForParticipantId: data.participantId,
      createdAt: new Date().toISOString(),
    })
  })

export const getVoteContext = createServerFn({ method: 'GET' })
  .inputValidator((matchId: string) => matchId)
  .handler(async ({ data }) => {
    const voterUserId = await getOptionalClerkUserId()
    const repositories = getRepositories()
    const matchView = await repositories.matchRepository.getViewById(data)
    const summary = await repositories.voteRepository.getSummary(data)

    const isParticipant = Boolean(
      voterUserId &&
        matchView?.participants.some((participant) => participant.userId === voterUserId),
    )

    const existingVote =
      voterUserId
        ? await repositories.voteRepository.getByMatchAndVoter(data, voterUserId)
        : null

    return {
      summary,
      canVote:
        Boolean(voterUserId) &&
        Boolean(matchView) &&
        matchView?.match.status === 'voting' &&
        !isParticipant &&
        !existingVote,
      existingVote,
    }
  })
