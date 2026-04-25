import type { RelayMessage } from "~/types/video/signal";

export class RtcRoomClient {
  ws: WebSocket;
  roomId: string;
  participantId: string;
  peerConnection: RTCPeerConnection;
  stream: MediaStream | null = null;
  onRemoteStream?: (stream: MediaStream) => void;

  constructor(input: {
    addr: string;
    roomId: string;
    participantId: string;
    token: string;
  }) {
    this.roomId = input.roomId;
    this.participantId = input.participantId;
    this.ws = new WebSocket(input.addr);
    this.peerConnection = new RTCPeerConnection({
      iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
    });

    this.peerConnection.onicecandidate = (event) => {
      if (!event.candidate) return;

      this.ws.send(
        JSON.stringify({
          type: "ice",
          roomId: this.roomId,
          participantId: this.participantId,
          candidate: event.candidate,
        }),
      );
    };

    this.peerConnection.ontrack = (event) => {
      const [remoteStream] = event.streams;
      if (remoteStream) {
        this.onRemoteStream?.(remoteStream);
      }
    };

    this.ws.onopen = () => {
      this.ws.send(
        JSON.stringify({
          type: "join",
          roomId: this.roomId,
          participantId: this.participantId,
          token: input.token,
        }),
      );
    };

    this.ws.onmessage = async (event) => {
      const message = JSON.parse(event.data) as
        | RelayMessage
        | { type: "peer-joined" };

      if (message.type === "peer-joined") {
        await this.offer();
        return;
      }

      if (message.type === "ice") {
        await this.peerConnection.addIceCandidate(message.candidate);
        return;
      }

      if (message.type === "offer") {
        await this.peerConnection.setRemoteDescription(message.sdp);
        const answer = await this.peerConnection.createAnswer();
        await this.peerConnection.setLocalDescription(answer);
        this.ws.send(
          JSON.stringify({
            type: "answer",
            roomId: this.roomId,
            participantId: this.participantId,
            sdp: answer,
          }),
        );
        return;
      }

      if (message.type === "answer") {
        await this.peerConnection.setRemoteDescription(message.sdp);
      }
    };
  }

  attachLocalStream(stream: MediaStream) {
    this.stream = stream;
    stream.getTracks().forEach((track) => {
      this.peerConnection.addTrack(track, stream);
    });
  }

  async offer() {
    if (this.peerConnection.signalingState !== "stable") {
      return;
    }

    const offer = await this.peerConnection.createOffer();
    await this.peerConnection.setLocalDescription(offer);
    this.ws.send(
      JSON.stringify({
        type: "offer",
        roomId: this.roomId,
        participantId: this.participantId,
        sdp: offer,
      }),
    );
  }

  destroy() {
    this.peerConnection.close();
    this.ws.close();
  }
}
