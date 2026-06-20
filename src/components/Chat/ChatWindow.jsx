import { useEffect, useRef } from 'react';
import { useChat } from '../../contexts/ChatContext';
import { useWebRTC } from '../../contexts/WebRTCContext';
import { MessageBubble } from './MessageBubble';
import { MessageInput } from './MessageInput';
import { Avatar } from '../UI/Avatar';

export function ChatWindow() {
  const { messages, otherUser } = useChat();
  const { startCall } = useWebRTC();
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="chat-window">
      {/* Conversation header */}
      <div className="chat-header">
        <Avatar user={otherUser} size={42} online />
        <div className="chat-peer-info">
          <strong className="chat-peer-name">{otherUser.name}</strong>
          <span className="chat-peer-status">Online</span>
        </div>

        <div className="call-btns">
          <button
            className="icon-btn call-audio-btn"
            onClick={() => startCall(false)}
            title="Voice call"
            aria-label="Voice call"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
              <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.28-.28.67-.36 1.02-.25 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/>
            </svg>
          </button>

          <button
            className="icon-btn call-video-btn"
            onClick={() => startCall(true)}
            title="Video call"
            aria-label="Video call"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
              <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/>
            </svg>
          </button>
        </div>
      </div>

      {/* Messages list */}
      <div className="messages-list">
        {messages.length === 0 && (
          <div className="empty-state">
            <img src="/gs-logo.svg" alt="" className="empty-logo" />
            <p>No messages yet</p>
            <p className="empty-sub">Start the conversation below ↓</p>
          </div>
        )}

        {messages.map(msg => (
          <MessageBubble key={msg.id} message={msg} />
        ))}

        <div ref={bottomRef} />
      </div>

      <MessageInput />
    </div>
  );
}
