import { asc, desc, eq } from 'drizzle-orm'
import { db, profiles } from '~/db'
import type { LeaderboardEntry } from '~/features/leaderboard/types'
import type { UpdateProfileInput, UserProfile } from '~/features/profiles/types'
import type { ProfileRepository } from '../profileRepository'

function serializeProfile(row: typeof profiles.$inferSelect): UserProfile {
  return {
    ...row,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }
}

function serializeLeaderboardEntry(
  row: typeof profiles.$inferSelect,
): LeaderboardEntry {
  return {
    userId: row.clerkUserId,
    handle: row.handle,
    displayName: row.displayName,
    elo: row.elo,
    rankTier: row.rankTier,
    wins: row.wins,
    losses: row.losses,
    draws: row.draws,
    createdAt: row.createdAt.toISOString(),
  }
}

function normalizeProfileInput(input: UpdateProfileInput) {
  return {
    handle: input.handle.trim(),
    displayName: input.displayName.trim(),
    bio: input.bio.trim(),
    avatarUrl: input.avatarUrl.trim() || null,
    favoriteGenres: input.favoriteGenres.map((value) => value.trim()).filter(Boolean),
  }
}

export class DrizzleProfileRepository implements ProfileRepository {
  async getByClerkUserId(clerkUserId: string): Promise<UserProfile | null> {
    const rows = await db
      .select()
      .from(profiles)
      .where(eq(profiles.clerkUserId, clerkUserId))
      .limit(1)

    return rows[0] ? serializeProfile(rows[0]) : null
  }

  async getByHandle(handle: string): Promise<UserProfile | null> {
    const rows = await db
      .select()
      .from(profiles)
      .where(eq(profiles.handle, handle))
      .limit(1)

    return rows[0] ? serializeProfile(rows[0]) : null
  }

  async listForLeaderboard(): Promise<LeaderboardEntry[]> {
    const rows = await db
      .select()
      .from(profiles)
      .orderBy(desc(profiles.elo), desc(profiles.wins), asc(profiles.createdAt))

    return rows.map(serializeLeaderboardEntry)
  }

  async updateByClerkUserId(
    clerkUserId: string,
    input: UpdateProfileInput,
  ): Promise<UserProfile> {
    const normalized = normalizeProfileInput(input)
    const rows = await db
      .insert(profiles)
      .values({
        clerkUserId,
        ...normalized,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: profiles.clerkUserId,
        set: {
          ...normalized,
          updatedAt: new Date(),
        },
      })
      .returning()

    const row = rows[0]

    if (!row) {
      throw new Error('Failed to save profile.')
    }

    return serializeProfile(row)
  }
}
