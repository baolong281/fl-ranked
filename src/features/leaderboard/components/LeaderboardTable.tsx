import type { LeaderboardEntry } from '../types'

export function LeaderboardTable({ entries }: { entries: LeaderboardEntry[] }) {
  if (entries.length === 0) {
    return <p>No leaderboard entries yet.</p>
  }

  return (
    <table>
      <thead>
        <tr>
          <th>Rank</th>
          <th>Handle</th>
          <th>Name</th>
          <th>ELO</th>
          <th>Tier</th>
          <th>W</th>
          <th>L</th>
          <th>D</th>
        </tr>
      </thead>
      <tbody>
        {entries.map((entry, index) => (
          <tr key={entry.userId}>
            <td>{index + 1}</td>
            <td>{entry.handle}</td>
            <td>{entry.displayName}</td>
            <td>{entry.elo}</td>
            <td>{entry.rankTier}</td>
            <td>{entry.wins}</td>
            <td>{entry.losses}</td>
            <td>{entry.draws}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
