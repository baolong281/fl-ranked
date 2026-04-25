import { useState, useTransition } from 'react'
import { useRouter } from '@tanstack/react-router'
import { submitBeatArtifact } from '../server'
import type { BeatArtifact } from '../types'

type SubmissionFormProps = {
  matchId: string
  currentArtifact: BeatArtifact | null
}

export function SubmissionForm({
  matchId,
  currentArtifact,
}: SubmissionFormProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(formData: FormData) {
    setError(null)

    try {
      await submitBeatArtifact({
        data: {
          matchId,
          artifact: {
            title: String(formData.get('title') || ''),
            externalUrl: String(formData.get('externalUrl') || ''),
            storageKey: String(formData.get('storageKey') || ''),
          },
        },
      })

      startTransition(() => {
        router.invalidate()
      })
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : 'Submission failed.',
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
      <h3>Submit beat</h3>
      <p>Submitting again replaces your current official entry with the newest one.</p>
      <p>{error}</p>
      <p>
        <label>
          Title
          <br />
          <input defaultValue={currentArtifact?.title ?? ''} name="title" />
        </label>
      </p>
      <p>
        <label>
          External URL
          <br />
          <input
            defaultValue={currentArtifact?.externalUrl ?? ''}
            name="externalUrl"
          />
        </label>
      </p>
      <p>
        <label>
          Storage key
          <br />
          <input
            defaultValue={currentArtifact?.storageKey ?? ''}
            name="storageKey"
          />
        </label>
      </p>
      <button disabled={isPending} type="submit">
        Save latest submission
      </button>
    </form>
  )
}
