import { useState } from 'react';
import { useChat } from '../../contexts/ChatContext';
import { Avatar } from '../UI/Avatar';

const TABS = ['All', 'Unread', 'Groups'];

export function Sidebar() {
  const { currentUser, otherUser, messages, clearChat } = useChat();
  const [activeTab, setActiveTab] = useState('All');

  const lastMsg = messages[messages.length - 1];
  const lastMsgPreview = lastMsg?.content
    ? (lastMsg.content.length > 36 ? lastMsg.content.slice(0, 36) + '…' : lastMsg.content)
    : 'No messages yet';
  const lastMsgTime = lastMsg
    ? new Date(lastMsg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : '';

  return (
    <aside className="sidebar">

      {/* ── Header: "Chats" + search + add ───────── */}
      <div className="sidebar-header">
        <span className="sidebar-header-title">Chats</span>
        <div className="sidebar-header-actions">
          <button className="icon-btn" title="Search" aria-label="Search">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
              <circle cx="11" cy="11" r="8"/>
              <line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
          </button>
          <button className="sidebar-add-btn" onClick={clearChat} title="New chat" aria-label="New chat">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="16" height="16">
              <line x1="12" y1="5" x2="12" y2="19"/>
              <line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
          </button>
        </div>
      </div>

      {/* ── Pill tabs: All / Unread / Groups ──────── */}
      <div className="chat-tabs">
        {TABS.map(tab => (
          <button
            key={tab}
            className={`chat-tab${activeTab === tab ? ' chat-tab-active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* ── Conversation list ─────────────────────── */}
      <div className="conv-list">
        {activeTab === 'All' && otherUser && (
          <div className="conv-item conv-item-active">
            <Avatar user={otherUser} size={50} online />
            <div className="conv-info">
              <div className="conv-top">
                <span className="conv-name">{otherUser.name}</span>
                {lastMsgTime && <span className="conv-time">{lastMsgTime}</span>}
              </div>
              <div className="conv-bottom">
                <span className="conv-preview">
                  {lastMsg?.senderId === currentUser?.id && (
                    <span className="conv-preview-you">You: </span>
                  )}
                  {lastMsgPreview}
                </span>
              </div>
            </div>
          </div>
        )}
        {activeTab === 'Unread' && (
          <div className="tab-empty">No unread messages</div>
        )}
        {activeTab === 'Groups' && (
          <div className="tab-empty">No groups yet</div>
        )}
      </div>

    </aside>
  );
}
