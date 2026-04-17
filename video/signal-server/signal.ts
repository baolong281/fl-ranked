import { ServerWebSocket } from "bun";
import { ControlMessage, RelayMessage, SignalMessage } from "~/types/video/signal";

type Room = Set<ServerWebSocket<unknown>>
type Conn = ServerWebSocket<unknown>


export class SignalServer {

    rooms: Map<string,Room>;

    constructor() {
        this.rooms = new Map();
    }

    relayToRoom(room: Room, sender: Conn, msg: SignalMessage) {

        const data = JSON.stringify(msg)
        for(const peer of room) {
            if(peer !== sender) peer.send(data)
        }
    }

    relayToRoomId(sender: Conn, msg: RelayMessage) {
        const data = JSON.stringify(msg)
        for(const peer of this.rooms.get(msg.roomId) ?? []) {
            if(peer !== sender) peer.send(data)
        }
    }

    // join / create room
    join(msg: ControlMessage, ws: Conn) {
        if(msg.type != "join") return

        const { roomId } = msg;
        if(!this.rooms.has(roomId)) this.rooms.set(roomId, new Set());
        const room = this.rooms.get(roomId)!
        this.relayToRoom(room, ws, { type: 'peer-joined'});

        (ws as any).roomId = roomId;

        room.add(ws);
    }

    removeMember(ws: Conn) {
        const roomId = (ws as any).roomId
        if(!roomId) return
        const room = this.rooms.get(roomId)
        if(!room) return

        room.delete(ws)
        this.relayToRoom(room, ws, {type: 'peer-left'})
        if(room.size === 0) this.rooms.delete(roomId)
    }
}