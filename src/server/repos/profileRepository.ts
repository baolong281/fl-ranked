import type { UpdateProfileInput, UserProfile } from '~/features/profiles/types'
import type { LeaderboardEntry } from '~/features/leaderboard/types'

export interface ProfileRepository {
  getByClerkUserId(clerkUserId: string): Promise<UserProfile | null>
  getByHandle(handle: string): Promise<UserProfile | null>
  listForLeaderboard(): Promise<LeaderboardEntry[]>
  updateByClerkUserId(
    clerkUserId: string,
    input: UpdateProfileInput,
  ): Promise<UserProfile>
}
