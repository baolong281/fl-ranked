import { useState, useTransition } from 'react'
import { useRouter } from '@tanstack/react-router'
import { updateMyProfile } from '../server'
import type { UserProfile } from '../types'

export function ProfileForm({ profile }: { profile: UserProfile | null }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(formData: FormData) {
    setError(null)

    try {
      await updateMyProfile({
        data: {
          handle: String(formData.get('handle') || ''),
          displayName: String(formData.get('displayName') || ''),
          bio: String(formData.get('bio') || ''),
          avatarUrl: String(formData.get('avatarUrl') || ''),
          favoriteGenres: String(formData.get('favoriteGenres') || '')
            .split(',')
            .map((value) => value.trim())
            .filter(Boolean),
        },
      })

      startTransition(() => {
        router.invalidate()
      })
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : 'Profile update failed.',
      )
    }
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        void handleSubmit(new FormData(event.currentTarget))
      }}
    >
      <p>{error}</p>
      <p>
        <label>
          Handle
          <br />
          <input defaultValue={profile?.handle ?? ''} name="handle" />
        </label>
      </p>
      <p>
        <label>
          Display name
          <br />
          <input defaultValue={profile?.displayName ?? ''} name="displayName" />
        </label>
      </p>
      <p>
        <label>
          Bio
          <br />
          <textarea defaultValue={profile?.bio ?? ''} name="bio" rows={4} />
        </label>
      </p>
      <p>
        <label>
          Avatar URL
          <br />
          <input defaultValue={profile?.avatarUrl ?? ''} name="avatarUrl" />
        </label>
      </p>
      <p>
        <label>
          Favorite genres
          <br />
          <input
            defaultValue={profile?.favoriteGenres.join(', ') ?? ''}
            name="favoriteGenres"
          />
        </label>
      </p>
      <button disabled={isPending} type="submit">
        Save profile
      </button>
    </form>
  )
}
