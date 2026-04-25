import { Link } from '@tanstack/react-router'

type HomePageProps = {
  data: {
    isSignedIn: boolean
    queueCount: number
    activeMatchCount: number
    recentMatchCount: number
    myProfileHandle: string | null
    myActiveMatchId: string | null
  }
}

export function HomePage({ data }: HomePageProps) {
  return (
    <main>
      <h1>FL Ranked</h1>
      <p>Beat battles with timed matches, live screen share, and community voting.</p>

      <section>
        <h2>Platform</h2>
        <ul>
          <li>Queued players: {data.queueCount}</li>
          <li>Active matches: {data.activeMatchCount}</li>
          <li>Recent matches: {data.recentMatchCount}</li>
        </ul>
      </section>

      <section>
        <h2>Navigate</h2>
        <ul>
          <li>
            <Link to="/leaderboard">Leaderboard</Link>
          </li>
          <li>
            <Link to="/matches">Recent matches</Link>
          </li>
          {data.isSignedIn ? (
            <>
              <li>
                <Link to="/queue">Queue</Link>
              </li>
              <li>
                <Link to="/settings/profile">Profile settings</Link>
              </li>
            </>
          ) : null}
          {data.myProfileHandle ? (
            <li>
              <Link to="/profile/$handle" params={{ handle: data.myProfileHandle }}>
                My public profile
              </Link>
            </li>
          ) : null}
          {data.myActiveMatchId ? (
            <li>
              <Link to="/play/$matchId" params={{ matchId: data.myActiveMatchId }}>
                Return to active match
              </Link>
            </li>
          ) : null}
        </ul>
      </section>
    </main>
  )
}
