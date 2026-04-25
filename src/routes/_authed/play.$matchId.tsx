import { createFileRoute, useRouter } from '@tanstack/react-router'
import { useEffect, useRef, useState, useTransition } from 'react'
import { SubmissionForm } from '~/features/matches/components/SubmissionForm'
import { getPlayMatchPageData, markMatchPreflightReady } from '~/features/matches/server'
import { RtcRoomClient } from '~/features/rtc/client'

export const Route = createFileRoute('/_authed/play/$matchId')({
  loader: ({ params }) => getPlayMatchPageData({ data: params.matchId }),
  component: PlayMatchPage,
})

function PlayMatchPage() {
  const data = Route.useLoaderData()
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const localAvRef = useRef<HTMLVideoElement>(null)
  const remoteAvRef = useRef<HTMLVideoElement>(null)
  const localScreenRef = useRef<HTMLVideoElement>(null)
  const remoteScreenRef = useRef<HTMLVideoElement>(null)
  const avClientRef = useRef<RtcRoomClient | null>(null)
  const screenClientRef = useRef<RtcRoomClient | null>(null)
  const [hasAv, setHasAv] = useState(false)
  const [hasScreen, setHasScreen] = useState(false)

  useEffect(() => {
    return () => {
      avClientRef.current?.destroy()
      screenClientRef.current?.destroy()
    }
  }, [])

  if (!data.matchView || !data.participant || !data.rtc) {
    return <p>Match unavailable.</p>
  }

  const matchView = data.matchView
  const participant = data.participant
  const rtc = data.rtc

  async function connectAv() {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true,
    })

    if (localAvRef.current) {
      localAvRef.current.srcObject = stream
    }

    const client = new RtcRoomClient({
      addr: window.location.origin.replace(/^http/, 'ws').replace(':3000', ':3001'),
      roomId: rtc.avRoomId,
      participantId: rtc.participantId,
      token: rtc.avToken,
    })

    client.attachLocalStream(stream)
    client.onRemoteStream = (remoteStream) => {
      if (remoteAvRef.current) {
        remoteAvRef.current.srcObject = remoteStream
      }
    }

    avClientRef.current = client
    setHasAv(true)
  }

  async function connectScreen() {
    const stream = await navigator.mediaDevices.getDisplayMedia({
      video: true,
      audio: true,
    })

    if (localScreenRef.current) {
      localScreenRef.current.srcObject = stream
    }

    const client = new RtcRoomClient({
      addr: window.location.origin.replace(/^http/, 'ws').replace(':3000', ':3001'),
      roomId: rtc.screenRoomId,
      participantId: rtc.participantId,
      token: rtc.screenToken,
    })

    client.attachLocalStream(stream)
    client.onRemoteStream = (remoteStream) => {
      if (remoteScreenRef.current) {
        remoteScreenRef.current.srcObject = remoteStream
      }
    }

    screenClientRef.current = client
    setHasScreen(true)
  }

  async function handleReady() {
    setError(null)

    try {
      if (!hasAv || !hasScreen) {
        throw new Error('Camera, microphone, and screen share must be connected first.')
      }

      await markMatchPreflightReady({
        data: { matchId: matchView.match.id },
      })

      startTransition(() => {
        router.invalidate()
      })
    } catch (readyError) {
      setError(readyError instanceof Error ? readyError.message : 'Ready failed.')
    }
  }

  const currentSubmission =
    data.submissions.find((entry) => entry.participant.id === participant.id)
      ?.artifact ?? null

  return (
    <main>
      <h1>Play Match</h1>
      <p>{error}</p>
      <p>ID: {matchView.match.id}</p>
      <p>Status: {matchView.match.status}</p>
      <p>Starts: {matchView.match.startedAt ?? 'waiting on preflight'}</p>
      <p>Ends: {matchView.match.endedAt ?? 'not started'}</p>
      <p>
        Prompt:{' '}
        {matchView.prompt
          ? `${matchView.prompt.genre} / ${matchView.prompt.artistName} / ${matchView.prompt.trackTitle}`
          : 'none'}
      </p>
      {matchView.prompt?.referenceUrl ? (
        <p>
          <a href={matchView.prompt.referenceUrl}>Open reference</a>
        </p>
      ) : null}
      <section>
        <h2>Preflight</h2>
        <p>Camera and mic: {hasAv ? 'connected' : 'not connected'}</p>
        <p>Screen share: {hasScreen ? 'connected' : 'not connected'}</p>
        <p>
          <button onClick={() => void connectAv()} type="button">
            Connect camera and mic
          </button>
        </p>
        <p>
          <button onClick={() => void connectScreen()} type="button">
            Connect screen share
          </button>
        </p>
        <p>
          <button disabled={isPending} onClick={() => void handleReady()} type="button">
            Mark ready
          </button>
        </p>
      </section>
      <section>
        <h2>Streams</h2>
        <article>
          <h3>Local AV</h3>
          <video autoPlay muted playsInline ref={localAvRef} />
        </article>
        <article>
          <h3>Remote AV</h3>
          <video autoPlay playsInline ref={remoteAvRef} />
        </article>
        <article>
          <h3>Local screen</h3>
          <video autoPlay muted playsInline ref={localScreenRef} />
        </article>
        <article>
          <h3>Remote screen</h3>
          <video autoPlay playsInline ref={remoteScreenRef} />
        </article>
      </section>
      <section>
        <h2>Latest submission</h2>
        <p>Title: {currentSubmission?.title ?? 'none'}</p>
        <p>Submitted at: {currentSubmission?.submittedAt ?? 'n/a'}</p>
        <p>Link: {currentSubmission?.externalUrl ?? 'n/a'}</p>
      </section>
      <SubmissionForm
        currentArtifact={currentSubmission}
        matchId={matchView.match.id}
      />
    </main>
  )
}
