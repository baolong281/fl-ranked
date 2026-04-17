import { RelayMessage } from "~/types/video/signal";

export class VideoClient {
    ws: WebSocket
    roomId: string
    peerConnection: RTCPeerConnection
    onRemoteStream?: (stream: MediaStream) => void

    constructor(addr: string, roomId: string) {
        this.ws = new WebSocket(addr);
        this.roomId = roomId
        this.peerConnection = new RTCPeerConnection({
            iceServers: [
                { urls: "stun:stun.l.google.com:19302" }
            ]
        })

        this.peerConnection.onicecandidate = (event) => {
            if (event.candidate) {
                this.ws.send(JSON.stringify({
                type: "ice",
                candidate: event.candidate,
                roomId: this.roomId
                }))
            }
        }

        this.peerConnection.onconnectionstatechange = () => {
            console.log(this.peerConnection.connectionState)
        }

        this.peerConnection.oniceconnectionstatechange = () => {
            console.log(this.peerConnection.iceConnectionState)
        }

        this.peerConnection.ontrack = (event) => {
            const remoteStream = event.streams[0]
            this.onRemoteStream?.(remoteStream)
        }

        this.ws.onopen = () => {
            console.log("[ws] open")
            this.ws.send(JSON.stringify({ type: "join", roomId: this.roomId }))
        }

        this.ws.onmessage = (e) => {
            console.log("[ws] message", e.data)
        }

        this.ws.onerror = (e) => {
            console.log("[ws] error", e)
        }

        this.ws.onclose = (e) => {
            console.log("[ws] close", {
                code: e.code,
                reason: e.reason,
                wasClean: e.wasClean
            })
        }
    }

    attachLocalStream(stream: MediaStream) {
        stream.getTracks().forEach(track => {
            this.peerConnection.addTrack(track, stream)
        })    
    }

    start() {
        this.ws.onopen = () => {
            this.ws.send(JSON.stringify({type : 'join', roomId: this.roomId}))
            console.log("ws connection opened")
        }

        this.ws.onmessage = async (e) => {
            const msg = JSON.parse(e.data) as RelayMessage

            console.log(msg)

            if (msg.type == "ice") {
                await this.peerConnection.addIceCandidate(msg.candidate)
            } else if (msg.type === "offer") {
                await this.peerConnection.setRemoteDescription(msg.sdp)

                const answer = await this.peerConnection.createAnswer()
                await this.peerConnection.setLocalDescription(answer)

                this.ws.send(JSON.stringify({
                    type: "answer",
                    sdp: answer,
                    roomId: this.roomId
                }))
            } else if (msg.type === "answer") {
                await this.peerConnection.setRemoteDescription(msg.sdp)
            }
        }
    }

    async offer() {
        const offer = await this.peerConnection.createOffer()
        await this.peerConnection.setLocalDescription(offer)

        this.ws.send(JSON.stringify({
            type: "offer",
            sdp: offer,
            roomId: this.roomId
        }))
    }


}