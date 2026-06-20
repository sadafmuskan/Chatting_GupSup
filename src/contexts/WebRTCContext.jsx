import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { webRTCService } from '../services/webrtc';
import { signalRService } from '../services/signalR';
import { useChat } from './ChatContext';

const WebRTCContext = createContext(null);

export function WebRTCProvider({ children }) {
  const { currentUser, otherUser } = useChat();

  const [callState, setCallState] = useState(null);
  // callState shape: { type: 'video'|'audio', direction: 'outgoing'|'incoming', status: 'ringing'|'active'|'ended' }

  const [localStream, setLocalStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);

  useEffect(() => {
    const removers = [
      webRTCService.on('LocalStream', setLocalStream),
      webRTCService.on('RemoteStream', setRemoteStream),
      webRTCService.on('CallEnded', () => {
        setCallState(null);
        setLocalStream(null);
        setRemoteStream(null);
        setIsMuted(false);
        setIsVideoOff(false);
      }),

      signalRService.on('CallOffer', async (callerId, offerStr, isVideo) => {
        setCallState({
          type: isVideo ? 'video' : 'audio',
          direction: 'incoming',
          status: 'ringing',
          callerId,
          offerStr,
        });
      }),

      signalRService.on('CallAnswer', async (answerStr) => {
        await webRTCService.handleAnswer(answerStr);
        setCallState(prev => prev ? { ...prev, status: 'active' } : null);
      }),

      signalRService.on('IceCandidate', async (candidateStr) => {
        await webRTCService.addIceCandidate(candidateStr);
      }),

      signalRService.on('CallEnded', () => {
        webRTCService.endCall();
      }),

      signalRService.on('CallRejected', () => {
        webRTCService.endCall();
        setCallState(null);
      }),
    ];

    return () => removers.forEach(r => r());
  }, []);

  // Forward ICE candidates to remote peer via SignalR
  useEffect(() => {
    const remove = webRTCService.on('IceCandidate', async (candidate) => {
      if (signalRService.isConnected()) {
        try {
          await signalRService.sendIceCandidate(otherUser.id, candidate);
        } catch (err) {
          console.warn('ICE candidate send failed:', err);
        }
      }
    });
    return remove;
  }, [otherUser.id]);

  const startCall = useCallback(async (isVideo) => {
    try {
      const offer = await webRTCService.startCall(isVideo);
      setCallState({ type: isVideo ? 'video' : 'audio', direction: 'outgoing', status: 'ringing' });

      if (signalRService.isConnected()) {
        await signalRService.sendCallOffer(otherUser.id, offer, isVideo);
      }
    } catch (err) {
      console.error('startCall failed:', err);
      webRTCService.endCall();
    }
  }, [otherUser.id]);

  const acceptCall = useCallback(async () => {
    if (!callState?.offerStr) return;
    try {
      const answer = await webRTCService.handleIncomingOffer(
        callState.offerStr,
        callState.type === 'video'
      );
      setCallState(prev => prev ? { ...prev, status: 'active' } : null);

      if (signalRService.isConnected()) {
        await signalRService.sendCallAnswer(callState.callerId, answer);
      }
    } catch (err) {
      console.error('acceptCall failed:', err);
      endCall();
    }
  }, [callState]);

  const rejectCall = useCallback(async () => {
    if (callState?.callerId && signalRService.isConnected()) {
      await signalRService.rejectCall(callState.callerId).catch(() => {});
    }
    webRTCService.endCall();
    setCallState(null);
  }, [callState]);

  const endCall = useCallback(async () => {
    if (signalRService.isConnected()) {
      await signalRService.endCall(otherUser.id).catch(() => {});
    }
    webRTCService.endCall();
    setCallState(null);
  }, [otherUser.id]);

  const toggleMute = useCallback(() => {
    const muted = webRTCService.toggleMute();
    setIsMuted(muted);
  }, []);

  const toggleVideo = useCallback(() => {
    const off = webRTCService.toggleVideo();
    setIsVideoOff(off);
  }, []);

  return (
    <WebRTCContext.Provider value={{
      callState,
      localStream,
      remoteStream,
      isMuted,
      isVideoOff,
      startCall,
      acceptCall,
      rejectCall,
      endCall,
      toggleMute,
      toggleVideo,
    }}>
      {children}
    </WebRTCContext.Provider>
  );
}

export const useWebRTC = () => useContext(WebRTCContext);
