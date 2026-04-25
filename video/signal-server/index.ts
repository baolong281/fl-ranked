import { JoinMessage, RelayMessage, SignalMessage } from '../../src/types/video/signal'
import { SignalServer } from './signal'

let signalServer = new SignalServer()

let port = 3001

Bun.serve({
  port: port,
  hostname: '0.0.0.0',
  fetch(req, server) {
    if (server.upgrade(req)) {
      return
    }
    return new Response('Upgrade failed', { status: 500 })
  },
  websocket: {
    open() {
      console.log('client connected')
    },
    async message(ws, raw) {
      const msg = JSON.parse(raw as string) as SignalMessage

      if (msg.type === 'join') {
        await signalServer.join(msg as JoinMessage, ws)
      } else {
        signalServer.relayToRoomId(ws, msg as RelayMessage)
      }
    },
    close(ws) {
      signalServer.removeMember(ws)
    },
  },
})

console.log(`Started signal server on port ${port}.`)
