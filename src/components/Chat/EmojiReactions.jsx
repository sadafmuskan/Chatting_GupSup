import { useState, useRef, useEffect } from 'react';
import { useChat } from '../../contexts/ChatContext';
import { QUICK_REACTIONS } from '../../config/constants';

export function EmojiReactions({ messageId, reactions = {}, isSent }) {
  const { addReaction, currentUser } = useChat();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  const entries = Object.entries(reactions).filter(([, users]) => users.length > 0);

  useEffect(() => {
    if (!open) return;
    function onClick(e) {
      if (!ref.current?.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [open]);

  return (
    <div className={`emoji-reactions ${isSent ? 'er-sent' : 'er-received'}`} ref={ref}>
      {entries.length > 0 && (
        <div className="reaction-badges">
          {entries.map(([emoji, users]) => (
            <button
              key={emoji}
              className={`reaction-badge ${users.includes(currentUser.id) ? 'reaction-badge-mine' : ''}`}
              onClick={() => addReaction(messageId, emoji)}
              title={`${users.length} reaction${users.length > 1 ? 's' : ''}`}
            >
              {emoji}
              {users.length > 1 && <span className="reaction-count">{users.length}</span>}
            </button>
          ))}
        </div>
      )}

      <div className="reaction-add-wrapper">
        <button
          className="reaction-add-btn"
          onClick={() => setOpen(v => !v)}
          aria-label="Add reaction"
        >
          <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14">
            <path d="M10 2a8 8 0 100 16A8 8 0 0010 2zm0 14.5A6.5 6.5 0 1110 3.5a6.5 6.5 0 010 13zm-2-8a1 1 0 100-2 1 1 0 000 2zm4 0a1 1 0 100-2 1 1 0 000 2zm-4.47 4.47a4.5 4.5 0 006.94 0 .75.75 0 10-1.16-.94 3 3 0 01-4.62 0 .75.75 0 10-1.16.94z"/>
          </svg>
        </button>

        {open && (
          <div className={`quick-picker ${isSent ? 'picker-sent' : 'picker-received'}`}>
            {QUICK_REACTIONS.map(emoji => (
              <button
                key={emoji}
                className="quick-emoji-btn"
                onClick={() => { addReaction(messageId, emoji); setOpen(false); }}
              >
                {emoji}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
