import { createFileRoute } from '@tanstack/react-router'
import { LeaderboardTable } from '~/features/leaderboard/components/LeaderboardTable'
import { getLeaderboardPageData } from '~/features/leaderboard/server'

export const Route = createFileRoute('/leaderboard')({
  loader: () => getLeaderboardPageData(),
  component: LeaderboardPage,
})

function LeaderboardPage() {
  const data = Route.useLoaderData()

  return (
    <main>
      <h1>Leaderboard</h1>
      <LeaderboardTable entries={data.entries} />
    </main>
  )
}
