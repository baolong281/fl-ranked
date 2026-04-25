export type JoinMessage = {
  type: 'join'
  roomId: string
  participantId: string
  token: string
}

export type PeerPresenceMessage =
  | { type: 'peer-joined'; participantId: string }
  | { type: 'peer-left'; participantId: string }

export type RelayMessage =
  | {
      type: 'offer'
      roomId: string
      participantId: string
      sdp: RTCSessionDescriptionInit
    }
  | {
      type: 'answer'
      roomId: string
      participantId: string
      sdp: RTCSessionDescriptionInit
    }
  | {
      type: 'ice'
      roomId: string
      participantId: string
      candidate: RTCIceCandidateInit
    }

export type ControlMessage = JoinMessage | PeerPresenceMessage
export type SignalMessage = ControlMessage | RelayMessage
