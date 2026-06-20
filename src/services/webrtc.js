const ICE_CONFIG = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' },
  ],
};

class WebRTCService {
  constructor() {
    this.pc = null;
    this.localStream = null;
    this.remoteStream = null;
    this._handlers = {};
  }

  on(event, handler) {
    if (!this._handlers[event]) this._handlers[event] = [];
    this._handlers[event].push(handler);
    return () => {
      this._handlers[event] = this._handlers[event]?.filter(h => h !== handler);
    };
  }

  _emit(event, data) {
    this._handlers[event]?.forEach(h => h(data));
  }

  async startCall(isVideo = false) {
    this.localStream = await navigator.mediaDevices.getUserMedia({
      video: isVideo,
      audio: true,
    });
    this._setupPeerConnection();
    this.localStream.getTracks().forEach(t => this.pc.addTrack(t, this.localStream));

    const offer = await this.pc.createOffer();
    await this.pc.setLocalDescription(offer);
    this._emit('LocalStream', this.localStream);
    return offer;
  }

  async handleIncomingOffer(offerStr, isVideo = false) {
    const offer = typeof offerStr === 'string' ? JSON.parse(offerStr) : offerStr;
    this.localStream = await navigator.mediaDevices.getUserMedia({
      video: isVideo,
      audio: true,
    });
    this._setupPeerConnection();
    this.localStream.getTracks().forEach(t => this.pc.addTrack(t, this.localStream));

    await this.pc.setRemoteDescription(new RTCSessionDescription(offer));
    const answer = await this.pc.createAnswer();
    await this.pc.setLocalDescription(answer);
    this._emit('LocalStream', this.localStream);
    return answer;
  }

  async handleAnswer(answerStr) {
    const answer = typeof answerStr === 'string' ? JSON.parse(answerStr) : answerStr;
    if (this.pc) {
      await this.pc.setRemoteDescription(new RTCSessionDescription(answer));
    }
  }

  async addIceCandidate(candidateStr) {
    const candidate = typeof candidateStr === 'string' ? JSON.parse(candidateStr) : candidateStr;
    if (this.pc && candidate) {
      await this.pc.addIceCandidate(new RTCIceCandidate(candidate));
    }
  }

  toggleMute() {
    const track = this.localStream?.getAudioTracks()[0];
    if (track) track.enabled = !track.enabled;
    return track ? !track.enabled : false;
  }

  toggleVideo() {
    const track = this.localStream?.getVideoTracks()[0];
    if (track) track.enabled = !track.enabled;
    return track ? !track.enabled : false;
  }

  endCall() {
    this.localStream?.getTracks().forEach(t => t.stop());
    this.localStream = null;
    this.remoteStream = null;
    this.pc?.close();
    this.pc = null;
    this._emit('CallEnded', {});
  }

  getLocalStream() { return this.localStream; }
  getRemoteStream() { return this.remoteStream; }

  _setupPeerConnection() {
    this.pc = new RTCPeerConnection(ICE_CONFIG);
    this.remoteStream = new MediaStream();

    this.pc.onicecandidate = ({ candidate }) => {
      if (candidate) this._emit('IceCandidate', candidate);
    };

    this.pc.ontrack = ({ streams }) => {
      streams[0]?.getTracks().forEach(t => this.remoteStream.addTrack(t));
      this._emit('RemoteStream', this.remoteStream);
    };

    this.pc.onconnectionstatechange = () => {
      this._emit('ConnectionState', this.pc.connectionState);
      if (this.pc.connectionState === 'disconnected' || this.pc.connectionState === 'failed') {
        this._emit('CallEnded', {});
      }
    };
  }
}

export const webRTCService = new WebRTCService();
