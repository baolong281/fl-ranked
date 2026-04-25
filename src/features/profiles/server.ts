import { createServerFn } from '@tanstack/react-start'
import { getOptionalClerkUserId, requireClerkUserId } from '~/server/auth'
import { getRepositories } from '~/server/repos'
import type { UpdateProfileInput } from './types'

function parseProfileInput(data: UpdateProfileInput) {
  return {
    handle: data.handle.trim(),
    displayName: data.displayName.trim(),
    bio: data.bio.trim(),
    avatarUrl: data.avatarUrl.trim(),
    favoriteGenres: data.favoriteGenres,
  }
}

export const getProfilePageData = createServerFn({ method: 'GET' })
  .inputValidator((handle: string) => handle)
  .handler(async ({ data }) => {
    const currentClerkUserId = await getOptionalClerkUserId()
    const repositories = getRepositories()
    const profile = await repositories.profileRepository.getByHandle(data)

    return {
      profile,
      isCurrentUser: Boolean(
        profile && currentClerkUserId && profile.clerkUserId === currentClerkUserId,
      ),
    }
  })

export const getMyProfileSettings = createServerFn({ method: 'GET' }).handler(
  async () => {
    const clerkUserId = await requireClerkUserId()
    const repositories = getRepositories()
    return {
      profile: await repositories.profileRepository.getByClerkUserId(clerkUserId),
    }
  },
)

export const updateMyProfile = createServerFn({ method: 'POST' })
  .inputValidator((data: UpdateProfileInput) => parseProfileInput(data))
  .handler(async ({ data }) => {
    const clerkUserId = await requireClerkUserId()
    const repositories = getRepositories()

    return repositories.profileRepository.updateByClerkUserId(clerkUserId, data)
  })
