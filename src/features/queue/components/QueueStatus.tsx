import { Link } from '@tanstack/react-router'
import type { QueueEntry } from '../types'

type QueueStatusProps = {
  queueEntry: QueueEntry | null
  activeMatchId: string | null
  queueEntries: QueueEntry[]
}

export function QueueStatus({
  queueEntry,
  activeMatchId,
  queueEntries,
}: QueueStatusProps) {
  return (
    <section>
      <h2>Status</h2>
      {activeMatchId ? (
        <p>
          You already have an active match.{' '}
          <Link to="/play/$matchId" params={{ matchId: activeMatchId }}>
            Go to the room
          </Link>
          .
        </p>
      ) : null}
      {queueEntry ? (
        <p>Queued at: {new Date(queueEntry.queuedAt).toLocaleString()}</p>
      ) : (
        <p>You are not in the queue.</p>
      )}
      <p>Current queue length: {queueEntries.length}</p>
    </section>
  )
}
