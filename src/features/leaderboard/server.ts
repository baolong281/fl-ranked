import { createServerFn } from '@tanstack/react-start'
import { getRepositories } from '~/server/repos'
import type { LeaderboardEntry } from './types'

function sortLeaderboard(entries: LeaderboardEntry[]) {
  return [...entries].sort((left, right) => {
    if (right.elo !== left.elo) return right.elo - left.elo
    if (right.wins !== left.wins) return right.wins - left.wins
    return (
      new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime()
    )
  })
}

export const getLeaderboardPageData = createServerFn({ method: 'GET' }).handler(
  async () => {
    const repositories = getRepositories()
    const entries = await repositories.profileRepository.listForLeaderboard()

    return {
      entries: sortLeaderboard(entries),
    }
  },
)
