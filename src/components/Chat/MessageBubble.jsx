import { EmojiReactions } from './EmojiReactions';
import { useChat } from '../../contexts/ChatContext';

const STATUS = {
  Sending:   { icon: '⌛', cls: '' },
  Sent:      { icon: '✓',  cls: '' },
  Delivered: { icon: '✓✓', cls: '' },
  Read:      { icon: '✓✓', cls: 'status-read' },
  Failed:    { icon: '⚠',  cls: 'status-failed' },
};

export function MessageBubble({ message }) {
  const { currentUser } = useChat();
  const isSent = message.senderId === currentUser.id;

  const time = new Date(message.timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  const status = STATUS[message.status] || STATUS.Sent;

  return (
    <div className={`msg-wrapper ${isSent ? 'msg-sent' : 'msg-received'}`}>
      <div className={`bubble ${isSent ? 'bubble-sent' : 'bubble-received'}`}>
        <p className="bubble-text">{message.content}</p>
        <div className="bubble-meta">
          <span className="bubble-time">{time}</span>
          {isSent && (
            <span className={`bubble-status ${status.cls}`}>{status.icon}</span>
          )}
        </div>
      </div>

      <EmojiReactions
        messageId={message.id}
        reactions={message.reactions ?? {}}
        isSent={isSent}
      />
    </div>
  );
}
