import { and, asc, count, desc, eq, gte, inArray } from "drizzle-orm";
import {
  db,
  beatArtifacts,
  matchParticipants,
  matchStatusEnum,
  matches,
  prompts,
} from "~/db";
import type {
  BeatArtifact,
  Match,
  MatchParticipant,
  MatchView,
} from "~/features/matches/types";
import type { MatchPrompt } from "~/features/prompts/types";
import type { MatchRepository } from "../matchRepository";

const ACTIVE_MATCH_STATUSES = [
  "preflight",
  "active",
  "voting",
] as const satisfies ReadonlyArray<(typeof matchStatusEnum.enumValues)[number]>;

const RECENT_MATCH_WINDOW_DAYS = 7;

function serializeMatch(row: typeof matches.$inferSelect): Match {
  return {
    ...row,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    voteClosesAt: row.voteClosesAt?.toISOString() ?? null,
    startedAt: row.startedAt?.toISOString() ?? null,
    endedAt: row.endedAt?.toISOString() ?? null,
  };
}

function serializeParticipant(
  row: typeof matchParticipants.$inferSelect,
): MatchParticipant {
  return {
    ...row,
    createdAt: row.createdAt.toISOString(),
    preflightReadyAt: row.preflightReadyAt?.toISOString() ?? null,
    lastSubmittedAt: row.lastSubmittedAt?.toISOString() ?? null,
    forfeitedAt: row.forfeitedAt?.toISOString() ?? null,
  };
}

function serializeArtifact(
  row: typeof beatArtifacts.$inferSelect,
): BeatArtifact {
  return {
    ...row,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    submittedAt: row.submittedAt.toISOString(),
  };
}

function serializePrompt(row: typeof prompts.$inferSelect): MatchPrompt {
  return {
    ...row,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

type MatchViewRows = {
  matchRows: Array<typeof matches.$inferSelect>;
  promptRows: Array<typeof prompts.$inferSelect>;
  participantRows: Array<typeof matchParticipants.$inferSelect>;
  artifactRows: Array<typeof beatArtifacts.$inferSelect>;
};

function buildMatchViews({
  matchRows,
  promptRows,
  participantRows,
  artifactRows,
}: MatchViewRows): MatchView[] {
  const promptMap = new Map(promptRows.map((row) => [row.id, row]));
  const participantsByMatchId = new Map<
    string,
    Array<typeof matchParticipants.$inferSelect>
  >();
  const artifactsByMatchId = new Map<
    string,
    Array<typeof beatArtifacts.$inferSelect>
  >();

  for (const row of participantRows) {
    const existing = participantsByMatchId.get(row.matchId) ?? [];
    existing.push(row);
    participantsByMatchId.set(row.matchId, existing);
  }

  for (const row of artifactRows) {
    const existing = artifactsByMatchId.get(row.matchId) ?? [];
    existing.push(row);
    artifactsByMatchId.set(row.matchId, existing);
  }

  return matchRows.map((matchRow) => {
    const promptRow = promptMap.get(matchRow.promptId);

    return {
      match: serializeMatch(matchRow),
      prompt: promptRow ? serializePrompt(promptRow) : null,
      participants: (participantsByMatchId.get(matchRow.id) ?? [])
        .sort((left, right) => left.slot - right.slot)
        .map(serializeParticipant),
      artifacts: (artifactsByMatchId.get(matchRow.id) ?? [])
        .sort(
          (left, right) =>
            right.submittedAt.getTime() - left.submittedAt.getTime(),
        )
        .map(serializeArtifact),
    };
  });
}

function recentMatchCutoff() {
  return new Date(Date.now() - RECENT_MATCH_WINDOW_DAYS * 24 * 60 * 60 * 1000);
}

export class DrizzleMatchRepository implements MatchRepository {
  async countActive(): Promise<number> {
    const rows = await db
      .select({ count: count() })
      .from(matches)
      .where(inArray(matches.status, ACTIVE_MATCH_STATUSES));

    return rows[0]?.count ?? 0;
  }

  async countRecent(): Promise<number> {
    const rows = await db
      .select({ count: count() })
      .from(matches)
      .where(gte(matches.createdAt, recentMatchCutoff()));

    return rows[0]?.count ?? 0;
  }

  async getById(matchId: string): Promise<Match | null> {
    const rows = await db
      .select()
      .from(matches)
      .where(eq(matches.id, matchId))
      .limit(1);

    return rows[0] ? serializeMatch(rows[0]) : null;
  }

  async getViewById(matchId: string): Promise<MatchView | null> {
    const matchRows = await db
      .select()
      .from(matches)
      .where(eq(matches.id, matchId))
      .limit(1);

    if (!matchRows[0]) {
      return null;
    }

    const [promptRows, participantRows, artifactRows] = await Promise.all([
      db
        .select()
        .from(prompts)
        .where(eq(prompts.id, matchRows[0].promptId))
        .limit(1),
      db
        .select()
        .from(matchParticipants)
        .where(eq(matchParticipants.matchId, matchId))
        .orderBy(asc(matchParticipants.slot)),
      db
        .select()
        .from(beatArtifacts)
        .where(eq(beatArtifacts.matchId, matchId))
        .orderBy(desc(beatArtifacts.submittedAt)),
    ]);

    return (
      buildMatchViews({
        matchRows,
        promptRows,
        participantRows,
        artifactRows,
      })[0] ?? null
    );
  }

  async getRecent(): Promise<MatchView[]> {
    const cutoff = recentMatchCutoff();
    const matchRows = await db
      .select()
      .from(matches)
      .where(gte(matches.createdAt, cutoff))
      .orderBy(desc(matches.createdAt));

    if (matchRows.length === 0) {
      return [];
    }

    const matchIds = matchRows.map((row) => row.id);
    const promptIds = [...new Set(matchRows.map((row) => row.promptId))];

    const [promptRows, participantRows, artifactRows] = await Promise.all([
      db.select().from(prompts).where(inArray(prompts.id, promptIds)),
      db
        .select()
        .from(matchParticipants)
        .where(inArray(matchParticipants.matchId, matchIds))
        .orderBy(asc(matchParticipants.matchId), asc(matchParticipants.slot)),
      db
        .select()
        .from(beatArtifacts)
        .where(inArray(beatArtifacts.matchId, matchIds))
        .orderBy(asc(beatArtifacts.matchId), desc(beatArtifacts.submittedAt)),
    ]);

    return buildMatchViews({
      matchRows,
      promptRows,
      participantRows,
      artifactRows,
    });
  }

  async getActiveByUserId(userId: string): Promise<MatchView | null> {
    const rows = await db
      .select({ matchId: matchParticipants.matchId })
      .from(matchParticipants)
      .innerJoin(matches, eq(matchParticipants.matchId, matches.id))
      .where(
        and(
          eq(matchParticipants.userId, userId),
          inArray(matches.status, ACTIVE_MATCH_STATUSES),
        ),
      )
      .orderBy(desc(matches.createdAt))
      .limit(1);

    if (!rows[0]) {
      return null;
    }

    return this.getViewById(rows[0].matchId);
  }

  async createQueuedMatch(input: {
    promptId: string;
    participantUserIds: string[];
  }): Promise<MatchView> {
    const [createdMatch] = await db
      .insert(matches)
      .values({
        promptId: input.promptId,
        status: "preflight",
      })
      .returning();

    if (!createdMatch) {
      throw new Error("Failed to create match.");
    }

    await db.insert(matchParticipants).values(
      input.participantUserIds.map((userId, index) => ({
        matchId: createdMatch.id,
        userId,
        slot: index + 1,
      })),
    );

    const createdView = await this.getViewById(createdMatch.id);

    if (!createdView) {
      throw new Error("Failed to create match view.");
    }

    return createdView;
  }

  async markParticipantReady(
    matchId: string,
    userId: string,
  ): Promise<MatchParticipant> {
    const rows = await db
      .update(matchParticipants)
      .set({ preflightReadyAt: new Date() })
      .where(
        and(
          eq(matchParticipants.matchId, matchId),
          eq(matchParticipants.userId, userId),
        ),
      )
      .returning();

    if (!rows[0]) {
      throw new Error("Participant not found.");
    }

    return serializeParticipant(rows[0]);
  }

  async startMatch(
    matchId: string,
    startedAt: string,
    endedAt: string,
  ): Promise<Match> {
    const rows = await db
      .update(matches)
      .set({
        status: "active",
        startedAt: new Date(startedAt),
        endedAt: new Date(endedAt),
      })
      .where(eq(matches.id, matchId))
      .returning();

    if (!rows[0]) {
      throw new Error("Match not found.");
    }

    return serializeMatch(rows[0]);
  }

  async upsertLatestBeatArtifact(input: {
    matchId: string;
    participantId: string;
    artifact: { externalUrl: string; storageKey: string; title: string };
    submittedAt: string;
  }): Promise<BeatArtifact> {
    const submittedAtDate = new Date(input.submittedAt);
    const rows = await db
      .insert(beatArtifacts)
      .values({
        matchId: input.matchId,
        participantId: input.participantId,
        externalUrl: input.artifact.externalUrl,
        storageKey: input.artifact.storageKey || null,
        title: input.artifact.title,
        submittedAt: submittedAtDate,
      })
      .onConflictDoUpdate({
        target: beatArtifacts.participantId,
        set: {
          matchId: input.matchId,
          externalUrl: input.artifact.externalUrl,
          storageKey: input.artifact.storageKey || null,
          title: input.artifact.title,
          submittedAt: submittedAtDate,
          updatedAt: new Date(),
        },
      })
      .returning();

    await db
      .update(matchParticipants)
      .set({ lastSubmittedAt: submittedAtDate })
      .where(eq(matchParticipants.id, input.participantId));

    const row = rows[0];

    if (!row) {
      throw new Error("Failed to save submission.");
    }

    return serializeArtifact(row);
  }
}
