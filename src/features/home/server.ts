import { createServerFn } from '@tanstack/react-start'
import { getOptionalClerkUserId } from '~/server/auth'
import { getRepositories } from '~/server/repos'

export const getHomePageData = createServerFn({ method: 'GET' }).handler(
  async () => {
    const userId = await getOptionalClerkUserId()
    const repositories = getRepositories()

    const [queueCount, activeMatchCount, recentMatchCount, myProfile, myActiveMatch] = await Promise.all([
      repositories.queueRepository.countActive(),
      repositories.matchRepository.countActive(),
      repositories.matchRepository.countRecent(),
      userId ? repositories.profileRepository.getByClerkUserId(userId) : null,
      userId ? repositories.matchRepository.getActiveByUserId(userId) : null,
    ])

    return {
      isSignedIn: Boolean(userId),
      queueCount,
      activeMatchCount,
      recentMatchCount,
      myProfileHandle: myProfile?.handle ?? null,
      myActiveMatchId: myActiveMatch?.match.id ?? null,
    }
  },
)
