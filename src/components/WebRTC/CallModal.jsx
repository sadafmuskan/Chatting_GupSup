import { useEffect, useRef } from 'react';
import { useWebRTC } from '../../contexts/WebRTCContext';
import { useChat } from '../../contexts/ChatContext';

export function CallModal() {
  const { callState, localStream, remoteStream, isMuted, isVideoOff,
          acceptCall, rejectCall, endCall, toggleMute, toggleVideo } = useWebRTC();
  const { otherUser, currentUser } = useChat();

  const localRef  = useRef(null);
  const remoteRef = useRef(null);

  useEffect(() => {
    if (localRef.current && localStream) localRef.current.srcObject = localStream;
  }, [localStream]);

  useEffect(() => {
    if (remoteRef.current && remoteStream) remoteRef.current.srcObject = remoteStream;
  }, [remoteStream]);

  if (!callState) return null;

  const isIncoming = callState.direction === 'incoming';
  const isActive   = callState.status === 'active';
  const isVideo    = callState.type === 'video';
  const peerName   = isIncoming ? otherUser.name : otherUser.name;

  return (
    <div className="call-overlay">
      <div className={`call-modal ${isVideo ? 'call-modal-video' : 'call-modal-audio'}`}>

        {isVideo && (
          <div className="video-stage">
            <video ref={remoteRef} autoPlay playsInline className="remote-video" />
            <video ref={localRef}  autoPlay playsInline muted className="local-video" />
          </div>
        )}

        {!isVideo && (
          <div className="audio-call-stage">
            <div className="call-avatar">{peerName[0]?.toUpperCase()}</div>
            <p className="call-peer-name">{peerName}</p>
            <p className="call-status-text">
              {isActive ? 'In call' : isIncoming ? 'Incoming call…' : 'Calling…'}
            </p>
          </div>
        )}

        <div className="call-controls">
          {!isActive && isIncoming && (
            <>
              <button className="call-ctrl accept-btn" onClick={acceptCall} aria-label="Accept">
                <svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24">
                  <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.28-.28.67-.36 1.02-.25 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/>
                </svg>
              </button>
              <button className="call-ctrl reject-btn" onClick={rejectCall} aria-label="Reject">
                <svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24" style={{ transform: 'rotate(135deg)' }}>
                  <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.28-.28.67-.36 1.02-.25 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/>
                </svg>
              </button>
            </>
          )}

          {isActive && (
            <>
              <button
                className={`call-ctrl ctrl-mute ${isMuted ? 'ctrl-active' : ''}`}
                onClick={toggleMute}
                aria-label={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted ? '🔇' : '🎤'}
              </button>

              {isVideo && (
                <button
                  className={`call-ctrl ctrl-video ${isVideoOff ? 'ctrl-active' : ''}`}
                  onClick={toggleVideo}
                  aria-label={isVideoOff ? 'Turn video on' : 'Turn video off'}
                >
                  {isVideoOff ? '📷' : '📹'}
                </button>
              )}

              <button className="call-ctrl end-btn" onClick={endCall} aria-label="End call">
                <svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24" style={{ transform: 'rotate(135deg)' }}>
                  <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.28-.28.67-.36 1.02-.25 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/>
                </svg>
              </button>
            </>
          )}

          {!isActive && !isIncoming && (
            <button className="call-ctrl end-btn" onClick={endCall} aria-label="Cancel call">
              ✕
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
