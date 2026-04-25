import { ServerWebSocket } from 'bun'
import {
  JoinMessage,
  PeerPresenceMessage,
  RelayMessage,
  SignalMessage,
} from '../../src/types/video/signal'
import { verifyRtcToken } from '../../src/features/rtc/token'

type Room = Set<Conn>
type Conn = ServerWebSocket<unknown>
type ConnectionState = {
  roomId?: string
  participantId?: string
}

export class SignalServer {
  rooms: Map<string, Room>

  constructor() {
    this.rooms = new Map()
  }

  relayToRoom(room: Room, sender: Conn, msg: SignalMessage) {
    const data = JSON.stringify(msg)
    for (const peer of room) {
      if (peer !== sender) peer.send(data)
    }
  }

  relayToRoomId(sender: Conn, msg: RelayMessage) {
    const data = JSON.stringify(msg)
    for (const peer of this.rooms.get(msg.roomId) ?? []) {
      if (peer !== sender) peer.send(data)
    }
  }

  async join(msg: JoinMessage, ws: Conn) {
    const isValid = await verifyRtcToken(msg.token, {
      roomId: msg.roomId,
      participantId: msg.participantId,
    })

    if (!isValid) {
      ws.close(4001, 'Invalid RTC token')
      return
    }

    const { roomId, participantId } = msg
    if (!this.rooms.has(roomId)) this.rooms.set(roomId, new Set())
    const room = this.rooms.get(roomId)!
    this.relayToRoom(room, ws, { type: 'peer-joined', participantId })

    const socketState = ws as typeof ws & { data?: ConnectionState }
    const state = (socketState.data ??= {})
    state.roomId = roomId
    state.participantId = participantId

    room.add(ws)
  }

  removeMember(ws: Conn) {
    const socketState = ws as typeof ws & { data?: ConnectionState }
    const state = socketState.data
    if (!state) return
    const roomId = state.roomId
    if (!roomId) return
    const room = this.rooms.get(roomId)
    if (!room) return

    room.delete(ws)
    if (state.participantId) {
      const leaveMessage: PeerPresenceMessage = {
        type: 'peer-left',
        participantId: state.participantId,
      }
      this.relayToRoom(room, ws, leaveMessage)
    }
    if (room.size === 0) this.rooms.delete(roomId)
  }
}
