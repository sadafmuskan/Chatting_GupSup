import { useState, useRef } from 'react';
import { useChat } from '../../contexts/ChatContext';

const COMMON_EMOJI = ['😊','😂','❤️','👍','🙏','😭','😍','🔥','🎉','😎'];

export function MessageInput() {
  const [text, setText] = useState('');
  const [showEmoji, setShowEmoji] = useState(false);
  const { sendMessage } = useChat();
  const textareaRef = useRef(null);

  function submit(e) {
    e?.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    sendMessage(trimmed);
    setText('');
    setShowEmoji(false);
    textareaRef.current?.focus();
  }

  function onKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  }

  function insertEmoji(emoji) {
    setText(prev => prev + emoji);
    textareaRef.current?.focus();
  }

  // Auto-grow textarea
  function onInput(e) {
    const el = e.target;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 120) + 'px';
    setText(el.value);
  }

  return (
    <div className="input-area">
      {showEmoji && (
        <div className="emoji-tray">
          {COMMON_EMOJI.map(e => (
            <button key={e} className="emoji-tray-btn" onClick={() => insertEmoji(e)}>
              {e}
            </button>
          ))}
        </div>
      )}

      <form className="input-form" onSubmit={submit}>
        <button
          type="button"
          className="icon-btn emoji-toggle-btn"
          onClick={() => setShowEmoji(v => !v)}
          aria-label="Emoji"
        >
          😊
        </button>

        <textarea
          ref={textareaRef}
          className="msg-input"
          value={text}
          onChange={e => setText(e.target.value)}
          onInput={onInput}
          onKeyDown={onKeyDown}
          placeholder="Type a message…"
          rows={1}
          aria-label="Message"
        />

        <button
          type="submit"
          className="send-btn"
          disabled={!text.trim()}
          aria-label="Send"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="22" y1="2" x2="11" y2="13" />
            <polygon points="22 2 15 22 11 13 2 9 22 2" />
          </svg>
        </button>
      </form>
    </div>
  );
}
