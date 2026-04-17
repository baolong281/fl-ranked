
export type ControlMessage = { type: 'join'; roomId: string } | { type: 'peer-joined' } | { type: 'peer-left' }
export type RelayMessage = 
  | { type: 'offer';  roomId: string; sdp: RTCSessionDescriptionInit }
  | { type: 'answer'; roomId: string; sdp: RTCSessionDescriptionInit }
  | { type: 'ice';    roomId: string; candidate: RTCIceCandidateInit }

export type SignalMessage = ControlMessage | RelayMessage
