import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState, useTransition } from "react";
import { QueueStatus } from "~/features/queue/components/QueueStatus";
import {
  getQueuePageData,
  joinQueue,
  leaveQueue,
} from "~/features/queue/server";

export const Route = createFileRoute("/_authed/queue")({
  loader: () => getQueuePageData(),
  component: QueuePage,
});

function QueuePage() {
  const data = Route.useLoaderData();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  async function handleJoin() {
    setError(null);

    try {
      const result = await joinQueue();

      if (result.status === "matched" && result.matchId) {
        await router.navigate({
          to: "/play/$matchId",
          params: { matchId: result.matchId },
        });
        return;
      }

      startTransition(() => {
        router.invalidate();
      });
    } catch (joinError) {
      setError(
        joinError instanceof Error ? joinError.message : "Queue join failed.",
      );
    }
  }

  async function handleLeave() {
    setError(null);

    try {
      await leaveQueue();
      startTransition(() => {
        router.invalidate();
      });
    } catch (leaveError) {
      setError(
        leaveError instanceof Error
          ? leaveError.message
          : "Queue leave failed.",
      );
    }
  }

  return (
    <main>
      <h1>Queue</h1>
      <p>{error}</p>
      <QueueStatus
        activeMatchId={data.activeMatchId}
        queueEntries={data.queueEntries}
        queueEntry={data.queueEntry}
      />
      <p>
        <button
          disabled={isPending || Boolean(data.activeMatchId)}
          onClick={() => void handleJoin()}
          type="button"
        >
          Join queue
        </button>
      </p>
      <p>
        <button
          disabled={isPending || !data.queueEntry}
          onClick={() => void handleLeave()}
          type="button"
        >
          Leave queue
        </button>
      </p>
    </main>
  );
}
