import type { ProfileRow } from '~/db/schema'
import type { DbToApp } from '../types'

export type UserProfile = DbToApp<ProfileRow>

export type UpdateProfileInput = {
  handle: string
  displayName: string
  bio: string
  avatarUrl: string
  favoriteGenres: string[]
}
