import { useState, useTransition } from 'react'
import { useRouter } from '@tanstack/react-router'
import { castMatchVote } from '../server'

type VoteOption = {
  participantId: string
  label: string
}

export function VoteForm({
  matchId,
  options,
}: {
  matchId: string
  options: VoteOption[]
}) {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  async function handleSubmit(formData: FormData) {
    setError(null)

    try {
      await castMatchVote({
        data: {
          matchId,
          participantId: String(formData.get('participantId') || ''),
        },
      })

      startTransition(() => {
        router.invalidate()
      })
    } catch (voteError) {
      setError(voteError instanceof Error ? voteError.message : 'Vote failed.')
    }
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        void handleSubmit(new FormData(event.currentTarget))
      }}
    >
      <h3>Vote</h3>
      <p>{error}</p>
      {options.map((option) => (
        <p key={option.participantId}>
          <label>
            <input name="participantId" type="radio" value={option.participantId} />
            {option.label}
          </label>
        </p>
      ))}
      <button disabled={isPending} type="submit">
        Cast vote
      </button>
    </form>
  )
}
