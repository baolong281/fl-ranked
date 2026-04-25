import { createFileRoute } from '@tanstack/react-router'
import { getMatchPageData } from '~/features/matches/server'
import { VoteForm } from '~/features/votes/components/VoteForm'

export const Route = createFileRoute('/matches/$matchId')({
  loader: ({ params }) => getMatchPageData({ data: params.matchId }),
  component: MatchDetailPage,
})

function MatchDetailPage() {
  const data = Route.useLoaderData()

  if (!data.matchView) {
    return <p>Match not found.</p>
  }

  return (
    <section>
      <h2>Match {data.matchView.match.id}</h2>
      <p>Status: {data.matchView.match.status}</p>
      <p>
        Prompt:{' '}
        {data.matchView.prompt
          ? `${data.matchView.prompt.genre} / ${data.matchView.prompt.artistName} / ${data.matchView.prompt.trackTitle}`
          : 'No prompt assigned'}
      </p>
      {data.matchView.prompt?.referenceUrl ? (
        <p>
          Reference: <a href={data.matchView.prompt.referenceUrl}>Open</a>
        </p>
      ) : null}
      <section>
        <h3>Submissions</h3>
        {data.submissions.map(({ participant, artifact }) => (
          <article key={participant.id}>
            <h4>Participant {participant.slot}</h4>
            <p>User: {participant.userId}</p>
            <p>Ready at: {participant.preflightReadyAt ?? 'not ready'}</p>
            <p>Latest submission: {artifact?.title ?? 'none'}</p>
            <p>Submitted at: {artifact?.submittedAt ?? 'n/a'}</p>
            {artifact?.externalUrl ? (
              <p>
                <a href={artifact.externalUrl}>Open submission</a>
              </p>
            ) : null}
            <p>
              Votes:{' '}
              {data.voteSummary.votesByParticipantId[participant.id] ?? 0}
            </p>
          </article>
        ))}
      </section>
      <p>Total votes: {data.voteSummary.totalVotes}</p>
      <p>Vote closes: {data.matchView.match.voteClosesAt ?? 'not in voting'}</p>
      {data.canVote ? (
        <VoteForm
          matchId={data.matchView.match.id}
          options={data.submissions.map(({ participant }) => ({
            participantId: participant.id,
            label: `Participant ${participant.slot}`,
          }))}
        />
      ) : (
        <p>{data.existingVote ? 'You already voted.' : 'Voting unavailable.'}</p>
      )}
    </section>
  )
}
