import { openDB } from 'idb';

const DB_NAME = 'GupSupDB';
const DB_VERSION = 1;

let _db = null;

async function getDB() {
  if (_db) return _db;
  _db = await openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains('messages')) {
        const store = db.createObjectStore('messages', { keyPath: 'id' });
        store.createIndex('conversationId', 'conversationId');
        store.createIndex('timestamp', 'timestamp');
      }
      if (!db.objectStoreNames.contains('conversations')) {
        db.createObjectStore('conversations', { keyPath: 'id' });
      }
    },
  });
  return _db;
}

export const dbService = {
  async saveMessage(message) {
    const db = await getDB();
    await db.put('messages', message);
  },

  async getMessages(conversationId) {
    const db = await getDB();
    const all = await db.getAllFromIndex('messages', 'conversationId', conversationId);
    return all.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
  },

  async updateMessageStatus(messageId, status) {
    const db = await getDB();
    const tx = db.transaction('messages', 'readwrite');
    const msg = await tx.store.get(messageId);
    if (msg) {
      msg.status = status;
      await tx.store.put(msg);
    }
    await tx.done;
  },

  async toggleReaction(messageId, emoji, userId) {
    const db = await getDB();
    const tx = db.transaction('messages', 'readwrite');
    const msg = await tx.store.get(messageId);
    if (!msg) { await tx.done; return null; }

    if (!msg.reactions) msg.reactions = {};
    if (!msg.reactions[emoji]) msg.reactions[emoji] = [];

    const idx = msg.reactions[emoji].indexOf(userId);
    if (idx === -1) {
      msg.reactions[emoji].push(userId);
    } else {
      msg.reactions[emoji].splice(idx, 1);
      if (msg.reactions[emoji].length === 0) delete msg.reactions[emoji];
    }

    await tx.store.put(msg);
    await tx.done;
    return { ...msg };
  },

  async clearConversation(conversationId) {
    const db = await getDB();
    const tx = db.transaction('messages', 'readwrite');
    const keys = await tx.store.index('conversationId').getAllKeys(conversationId);
    await Promise.all(keys.map(k => tx.store.delete(k)));
    await tx.done;
  },
};
