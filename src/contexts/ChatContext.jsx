import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { USERS, CONVERSATION_ID } from '../config/users';
import { CONNECTION_STATE } from '../config/constants';
import { dbService } from '../services/db';
import { signalRService } from '../services/signalR';
import { useAuth } from './AuthContext';

const ChatContext = createContext(null);
const bc = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('gupsup-messages') : null;
const LS_SIGNAL = 'gs-new-msg-signal';

const log = {
  conn: (msg, ...a) => console.log(`%c[GupSup 🔗] ${msg}`, 'color:#f59e0b;font-weight:bold', ...a),
  ok:   (msg, ...a) => console.log(`%c[GupSup ✅] ${msg}`, 'color:#22c55e;font-weight:bold', ...a),
  err:  (msg, ...a) => console.log(`%c[GupSup ❌] ${msg}`, 'color:#ef4444;font-weight:bold', ...a),
  send: (msg, ...a) => console.log(`%c[GupSup 📤] ${msg}`, 'color:#8A0303;font-weight:bold', ...a),
  recv: (msg, ...a) => console.log(`%c[GupSup 📨] ${msg}`, 'color:#3b82f6;font-weight:bold', ...a),
  poll: (msg, ...a) => console.log(`%c[GupSup 🔄] ${msg}`, 'color:#8b5cf6;font-weight:bold', ...a),
};

export function ChatProvider({ children }) {
  const { currentUser } = useAuth();
  const otherUser = USERS.find(u => u.id !== currentUser?.id) ?? USERS[1];

  const [messages, setMessages]   = useState([]);
  const [connState, setConnState] = useState(CONNECTION_STATE.DISCONNECTED);

  const liveRef = useRef({ currentUser, otherUser });
  useEffect(() => { liveRef.current = { currentUser, otherUser }; }, [currentUser, otherUser]);

  // ── Core sync: read DB and merge new messages into state ──────────────
  const syncFromDB = useCallback(async (reason) => {
    try {
      const dbMessages = await dbService.getMessages(CONVERSATION_ID);
      setMessages(prev => {
        const existingIds = new Set(prev.map(m => m.id));
        // Accept any DB message not already in state (ignore still-optimistic drafts)
        const fresh = dbMessages.filter(m => !existingIds.has(m.id) && m.isOptimistic !== true);

        if (fresh.length > 0) {
          log.poll(`syncFromDB [${reason}]: found ${fresh.length} new msg(s)`, fresh.map(m => ({
            id: m.id, from: m.senderId, content: m.content,
          })));
          return [...prev, ...fresh].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
        }

        // Nothing new — log only every ~10s to avoid spam
        return prev;
      });
    } catch (err) {
      log.err('syncFromDB error', err);
    }
  }, []);

  // Initial load on login
  useEffect(() => {
    if (!currentUser) return;
    log.conn(`Loading messages from DB for "${currentUser.name}"…`);
    syncFromDB('initial-load');
  }, [currentUser?.id, syncFromDB]);

  // Poll every 1.5 s (catches any missed BC / storage events)
  useEffect(() => {
    if (!currentUser) return;
    const id = setInterval(() => syncFromDB('poll'), 1500);
    return () => clearInterval(id);
  }, [currentUser?.id, syncFromDB]);

  // localStorage signal — fires instantly in the OTHER tab (unlike same-tab BC)
  useEffect(() => {
    function onStorage(e) {
      if (e.key !== LS_SIGNAL) return;
      log.recv('storage event → immediate DB sync');
      syncFromDB('storage-event');
    }
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [syncFromDB]);

  // BroadcastChannel (instant cross-tab delivery, belt-and-suspenders)
  useEffect(() => {
    if (!bc) return;
    function onBcMessage(e) {
      if (e.data?.type !== 'NEW_MESSAGE') return;
      const msg = e.data.message;
      setMessages(prev => {
        if (prev.some(m => m.id === msg.id ||
            (m.clientMessageId && m.clientMessageId === msg.clientMessageId))) return prev;
        log.recv('RECEIVE via BroadcastChannel', { from: msg.senderId, content: msg.content });
        return [...prev, msg].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
      });
    }
    bc.addEventListener('message', onBcMessage);
    return () => bc.removeEventListener('message', onBcMessage);
  }, []);

  // ── SignalR connect / disconnect ──────────────────────────────────────
  useEffect(() => {
    if (!currentUser) return;

    const hubUrl = import.meta.env.VITE_SIGNALR_HUB_URL;
    const token  = currentUser.token;

    if (hubUrl) {
      log.conn(`Connecting to SignalR hub as "${currentUser.name}"…`, {
        hubUrl, token: token ? '(set)' : '(not set)',
      });
      setConnState(CONNECTION_STATE.CONNECTING);
      signalRService.connect(hubUrl, token)
        .then(() => { log.ok(`SignalR CONNECTED as "${currentUser.name}"`); setConnState(CONNECTION_STATE.CONNECTED); })
        .catch(err => { log.err('SignalR FAILED → local/demo mode', err); setConnState(CONNECTION_STATE.OFFLINE); });
    } else {
      log.conn('No VITE_SIGNALR_HUB_URL → local/demo mode (IndexedDB + BC + storage event)');
      setConnState(CONNECTION_STATE.OFFLINE);
    }

    return () => { signalRService.disconnect().catch(() => {}); };
  }, [currentUser?.id]);

  // ── SignalR event handlers ────────────────────────────────────────────
  useEffect(() => {
    const removers = [
      signalRService.on('ReceiveMessage', async (payload) => {
        log.recv('RECEIVE via SignalR ← ReceiveMessage', {
          from: payload.senderId ?? payload.SenderId,
          content: payload.encryptedPayload ?? payload.EncryptedPayload,
          raw: payload,
        });
        const msg = {
          id:              payload.messageId   ?? payload.MessageId,
          conversationId:  CONVERSATION_ID,
          senderId:        payload.senderId    ?? payload.SenderId,
          receiverId:      payload.receiverId  ?? payload.ReceiverId,
          content:         payload.encryptedPayload ?? payload.EncryptedPayload ?? '',
          type:            payload.messageType ?? payload.MessageType ?? 'Text',
          timestamp:       payload.sentAt      ?? payload.SentAt ?? new Date().toISOString(),
          status:          'Sent',
          reactions:       {},
          clientMessageId: payload.clientMessageId ?? payload.ClientMessageId,
          isOptimistic:    false,
        };
        await dbService.saveMessage(msg);
        bc?.postMessage({ type: 'NEW_MESSAGE', message: msg });
        setMessages(prev => {
          const idx = prev.findIndex(m => m.isOptimistic && m.clientMessageId === msg.clientMessageId);
          if (idx !== -1) { const next = [...prev]; next[idx] = msg; return next; }
          if (prev.some(m => m.id === msg.id)) return prev;
          return [...prev, msg];
        });
      }),

      signalRService.on('MessageStatusUpdated', async (messageId, status) => {
        log.ok(`MessageStatusUpdated — id:${messageId} status:${status}`);
        await dbService.updateMessageStatus(messageId, status);
        setMessages(prev => prev.map(m => m.id === messageId ? { ...m, status } : m));
      }),

      signalRService.on('ConnectionClosed', () => { log.err('SignalR ConnectionClosed'); setConnState(CONNECTION_STATE.DISCONNECTED); }),
      signalRService.on('Reconnecting',     () => { log.conn('SignalR Reconnecting…');   setConnState(CONNECTION_STATE.RECONNECTING); }),
      signalRService.on('Reconnected',      () => { log.ok('SignalR Reconnected ✓');      setConnState(CONNECTION_STATE.CONNECTED); }),
    ];
    return () => removers.forEach(r => r());
  }, []);

  // ── sendMessage ───────────────────────────────────────────────────────
  const sendMessage = useCallback(async (content) => {
    if (!content.trim()) return;
    const { currentUser: me, otherUser: them } = liveRef.current;
    if (!me) return;

    const clientMessageId = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const optimistic = {
      id: clientMessageId, conversationId: CONVERSATION_ID,
      senderId: me.id, receiverId: them.id,
      content: content.trim(), type: 'Text',
      timestamp: new Date().toISOString(),
      status: 'Sending', reactions: {}, clientMessageId, isOptimistic: true,
    };

    setMessages(prev => [...prev, optimistic]);
    await dbService.saveMessage(optimistic);

    if (!signalRService.isConnected()) {
      const saved = { ...optimistic, isOptimistic: false, status: 'Sent' };
      await dbService.saveMessage(saved);
      setMessages(prev => prev.map(m => m.clientMessageId === clientMessageId ? saved : m));

      // Signal other tabs via localStorage (fires 'storage' event there instantly)
      localStorage.setItem(LS_SIGNAL, `${clientMessageId}:${Date.now()}`);

      // Also signal via BroadcastChannel
      bc?.postMessage({ type: 'NEW_MESSAGE', message: saved });

      log.send(`SEND (local/demo) → "${them.name}"`, {
        from: me.name, to: them.name, content: content.trim(),
        via: 'IndexedDB + localStorage signal + BroadcastChannel',
      });
      return;
    }

    log.send(`SEND (SignalR) → "${them.name}"`, { from: me.name, to: them.name, content: content.trim() });

    try {
      await signalRService.sendMessage({
        receiverId: them.id, senderProfileId: me.profileId,
        receiverProfileId: them.profileId, profileType: me.profileType,
        messageType: 'Text', encryptedPayload: content.trim(), clientMessageId,
      });
      log.ok(`SEND acknowledged by server — clientMessageId: ${clientMessageId}`);
    } catch (err) {
      log.err(`SEND failed — clientMessageId: ${clientMessageId}`, err);
      const failed = { ...optimistic, status: 'Failed' };
      await dbService.saveMessage(failed);
      setMessages(prev => prev.map(m => m.clientMessageId === clientMessageId ? failed : m));
    }
  }, []);

  const addReaction = useCallback(async (messageId, emoji) => {
    const me = liveRef.current.currentUser;
    if (!me) return;
    const updated = await dbService.toggleReaction(messageId, emoji, me.id);
    if (updated) setMessages(prev => prev.map(m => m.id === messageId ? { ...m, reactions: updated.reactions } : m));
  }, []);

  const clearChat = useCallback(async () => {
    await dbService.clearConversation(CONVERSATION_ID);
    setMessages([]);
  }, []);

  return (
    <ChatContext.Provider value={{ currentUser, otherUser, messages, connState, sendMessage, addReaction, clearChat }}>
      {children}
    </ChatContext.Provider>
  );
}

export const useChat = () => useContext(ChatContext);
