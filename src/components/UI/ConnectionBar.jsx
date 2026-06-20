import { useState } from 'react';
import { useChat } from '../../contexts/ChatContext';
import { CONNECTION_STATE } from '../../config/constants';

const STATE_CONFIG = {
  [CONNECTION_STATE.CONNECTED]:    { color: '#22c55e', label: 'Connected' },
  [CONNECTION_STATE.CONNECTING]:   { color: '#f59e0b', label: 'Connecting…' },
  [CONNECTION_STATE.RECONNECTING]: { color: '#f59e0b', label: 'Reconnecting…' },
  [CONNECTION_STATE.FAILED]:       { color: '#ef4444', label: 'Connection failed' },
  [CONNECTION_STATE.DISCONNECTED]: { color: '#94a3b8', label: 'Disconnected' },
  [CONNECTION_STATE.OFFLINE]:      { color: '#94a3b8', label: 'Offline mode' },
};

export function ConnectionBar() {
  const { connState, authToken, setAuthToken, connect, disconnect, currentUser } = useChat();
  const [showTokenInput, setShowTokenInput] = useState(false);
  const [tokenDraft, setTokenDraft] = useState('');

  const cfg = STATE_CONFIG[connState] || STATE_CONFIG[CONNECTION_STATE.DISCONNECTED];
  const isConnected = connState === CONNECTION_STATE.CONNECTED;
  const isOffline = connState === CONNECTION_STATE.OFFLINE;

  function handleConnect() {
    const token = tokenDraft || currentUser.token;
    if (token) setAuthToken(token);
    connect(token || authToken);
    setShowTokenInput(false);
    setTokenDraft('');
  }

  return (
    <div className="connection-bar">
      <span className="conn-dot" style={{ background: cfg.color }} />
      <span className="conn-label">{cfg.label}</span>

      {!isConnected && !isOffline && (
        <>
          <button
            className="conn-btn"
            onClick={() => setShowTokenInput(v => !v)}
          >
            Connect
          </button>

          {showTokenInput && (
            <div className="token-popup">
              <input
                className="token-input"
                type="password"
                placeholder="Paste JWT token for this user…"
                value={tokenDraft}
                onChange={e => setTokenDraft(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleConnect()}
              />
              <button className="conn-btn" onClick={handleConnect}>Go</button>
            </div>
          )}
        </>
      )}

      {isConnected && (
        <button className="conn-btn conn-btn-danger" onClick={disconnect}>
          Disconnect
        </button>
      )}
    </div>
  );
}
