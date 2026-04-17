import { createFileRoute } from '@tanstack/react-router'
import { useRef, useState } from 'react'
import { VideoClient } from '~/utils/video/signalClient'

export const Route = createFileRoute('/')({
  component: Home,
})

function Home() {
  const localRef = useRef<HTMLVideoElement>(null)
  const remoteRef = useRef<HTMLVideoElement>(null)
  const clientRef = useRef<VideoClient | null>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const [cam, setCam] = useState("off")

  const startClient = () => {
    const client = new VideoClient("ws://192.168.1.107:3001", "room1")

    client.onRemoteStream = (stream) => {
      if (remoteRef.current) {
        remoteRef.current.srcObject = stream
      }
    }

    client.start()
    clientRef.current = client
  }

  const startVideo = async () => {
    console.log(navigator.mediaDevices)
    console.log(navigator.userAgent)
    console.log(window.isSecureContext)
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: true,
      video: true
    })
    streamRef.current = stream

    if (localRef.current) {
      localRef.current.srcObject = stream
    }

    clientRef.current?.attachLocalStream(stream)
  }

  const startCall = async () => {
    clientRef.current?.offer()
  }

  return (
    <div className="p-2">
      <h1>welcome to fl ranked</h1>
      <h2>{cam}</h2>

      <div className="flex gap-4">
        <video autoPlay muted playsInline className="border-2" ref={localRef} />
        <video autoPlay className="border-2" ref={remoteRef} />
      </div>

      <div className="flex gap-4">
        <button onClick={startClient} className="border-2">
          init client
        </button>

        <button onClick={startVideo} className="border-2">
          start video
        </button>

        <button onClick={startCall} className="border-2">
          start call
        </button>
      </div>
    </div>
  )
}