import * as signalR from '@microsoft/signalr';

class SignalRService {
  constructor() {
    this.connection = null;
    this._handlers = {};
  }

  async connect(hubUrl, token) {
    const urlOptions = token ? { accessTokenFactory: () => token } : {};
    this.connection = new signalR.HubConnectionBuilder()
      .withUrl(hubUrl, urlOptions)
      .withAutomaticReconnect([0, 2000, 5000, 10000, 30000])
      .configureLogging(signalR.LogLevel.Warning)
      .build();

    const events = [
      'ReceiveMessage',
      'MessageStatusUpdated',
      'CallOffer',
      'CallAnswer',
      'IceCandidate',
      'CallEnded',
      'CallRejected',
    ];

    events.forEach(evt => {
      this.connection.on(evt, (...args) => this._emit(evt, ...args));
    });

    this.connection.onclose(() => this._emit('ConnectionClosed'));
    this.connection.onreconnecting(() => this._emit('Reconnecting'));
    this.connection.onreconnected(() => this._emit('Reconnected'));

    await this.connection.start();
  }

  async disconnect() {
    if (this.connection) {
      await this.connection.stop();
      this.connection = null;
    }
  }

  on(event, handler) {
    if (!this._handlers[event]) this._handlers[event] = [];
    this._handlers[event].push(handler);
    return () => {
      this._handlers[event] = this._handlers[event]?.filter(h => h !== handler);
    };
  }

  _emit(event, ...args) {
    this._handlers[event]?.forEach(h => h(...args));
  }

  isConnected() {
    return this.connection?.state === signalR.HubConnectionState.Connected;
  }

  getState() {
    return this.connection?.state ?? 'Disconnected';
  }

  async sendMessage(p) {
    await this.connection.invoke(
      'SendMessage',
      p.receiverId,
      p.senderProfileId,
      p.receiverProfileId,
      p.profileType,
      p.messageType,
      p.encryptedPayload ?? null,
      p.encryptedMediaKey ?? null,
      p.mediaEncryptedUrl ?? null,
      p.blobName ?? null,
      p.mediaType ?? null,
      p.fileName ?? null,
      p.size ?? null,
      p.region ?? null,
      p.clientMessageId ?? null,
    );
  }

  async sendCallOffer(receiverId, offer, isVideo) {
    await this.connection.invoke('SendCallOffer', receiverId, JSON.stringify(offer), isVideo);
  }

  async sendCallAnswer(receiverId, answer) {
    await this.connection.invoke('SendCallAnswer', receiverId, JSON.stringify(answer));
  }

  async sendIceCandidate(receiverId, candidate) {
    await this.connection.invoke('SendIceCandidate', receiverId, JSON.stringify(candidate));
  }

  async rejectCall(receiverId) {
    await this.connection.invoke('RejectCall', receiverId);
  }

  async endCall(receiverId) {
    await this.connection.invoke('EndCall', receiverId);
  }
}

export const signalRService = new SignalRService();
