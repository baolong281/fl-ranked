import { Link, Outlet, createFileRoute } from '@tanstack/react-router'
import { getRecentMatchesPageData } from '~/features/matches/server'

export const Route = createFileRoute('/matches')({
  loader: () => getRecentMatchesPageData(),
  component: MatchesLayout,
})

function MatchesLayout() {
  const data = Route.useLoaderData()

  return (
    <main>
      <h1>Matches</h1>
      <section>
        <h2>Recent</h2>
        {data.matches.length === 0 ? <p>No matches yet.</p> : null}
        <ul>
          {data.matches.map((view) => (
            <li key={view.match.id}>
              <Link to="/matches/$matchId" params={{ matchId: view.match.id }}>
                {view.match.id}
              </Link>{' '}
              {view.match.status}
            </li>
          ))}
        </ul>
      </section>
      <Outlet />
    </main>
  )
}
