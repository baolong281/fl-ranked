import { createServerFn } from "@tanstack/react-start";
import { requireClerkUserId } from "~/server/auth";
import { getRepositories } from "~/server/repos";
import { MATCH_DURATION_MINUTES, pickFifoPair } from "../matches/state";

export const getQueuePageData = createServerFn({ method: "GET" }).handler(
  async () => {
    const clerkUserId = await requireClerkUserId();
    const repositories = getRepositories();

    const [queueEntry, activeMatch, queueEntries] = await Promise.all([
      repositories.queueRepository.getByUserId(clerkUserId),
      repositories.matchRepository.getActiveByUserId(clerkUserId),
      repositories.queueRepository.listActiveOrdered(),
    ]);

    return {
      queueEntry,
      activeMatchId: activeMatch?.match.id ?? null,
      queueEntries,
    };
  },
);

export const joinQueue = createServerFn({ method: "POST" }).handler(
  async () => {
    const clerkUserId = await requireClerkUserId();
    const repositories = getRepositories();

    const activeMatch =
      await repositories.matchRepository.getActiveByUserId(clerkUserId);
    if (activeMatch) {
      return {
        status: "already-in-match" as const,
        matchId: activeMatch.match.id,
      };
    }

    const existingEntry =
      await repositories.queueRepository.getByUserId(clerkUserId);
    if (!existingEntry) {
      await repositories.queueRepository.create(clerkUserId);
    }

    const orderedEntries =
      await repositories.queueRepository.listActiveOrdered();
    const pair = pickFifoPair(orderedEntries);

    if (!pair) {
      return {
        status: "queued" as const,
        matchId: null,
      };
    }

    const matchedUserIds = pair.map((entry) => entry.userId);
    if (!matchedUserIds.includes(clerkUserId)) {
      return {
        status: "queued" as const,
        matchId: null,
      };
    }

    const prompt =
      await repositories.promptRepository.getActivePromptForNewMatch();

    if (!prompt) {
      throw new Error("No active prompt is available for matches.");
    }

    const createdMatch = await repositories.matchRepository.createQueuedMatch({
      promptId: prompt.id,
      participantUserIds: matchedUserIds,
    });

    await repositories.queueRepository.removeByIds(
      pair.map((entry) => entry.id),
    );

    return {
      status: "matched" as const,
      matchId: createdMatch.match.id,
      scheduledDurationMinutes: MATCH_DURATION_MINUTES,
    };
  },
);

export const leaveQueue = createServerFn({ method: "POST" }).handler(
  async () => {
    const clerkUserId = await requireClerkUserId();
    const repositories = getRepositories();

    await repositories.queueRepository.removeByUserId(clerkUserId);

    return {
      status: "removed" as const,
    };
  },
);
