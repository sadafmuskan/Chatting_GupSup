import { initializeApp, getApps } from 'firebase/app';
import { getMessaging, getToken, onMessage } from 'firebase/messaging';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

function getMessagingInstance() {
  const app = getApps().length
    ? getApps()[0]
    : initializeApp(firebaseConfig);
  return getMessaging(app);
}

function isConfigured() {
  return !!(
    import.meta.env.VITE_FIREBASE_API_KEY &&
    import.meta.env.VITE_FIREBASE_PROJECT_ID
  );
}

export const fcmService = {
  isAvailable() {
    return isConfigured() && 'Notification' in window && 'serviceWorker' in navigator;
  },

  async requestPermission() {
    if (!this.isAvailable()) return false;
    const perm = await Notification.requestPermission();
    return perm === 'granted';
  },

  async registerAndGetToken() {
    if (!this.isAvailable()) return null;
    try {
      const sw = await navigator.serviceWorker.register('/firebase-messaging-sw.js');
      // Send firebase config to service worker
      sw.active?.postMessage({ type: 'FIREBASE_CONFIG', config: firebaseConfig });

      const msg = getMessagingInstance();
      return await getToken(msg, {
        vapidKey: import.meta.env.VITE_FIREBASE_VAPID_KEY,
        serviceWorkerRegistration: sw,
      });
    } catch (err) {
      console.warn('FCM token registration failed:', err);
      return null;
    }
  },

  onForegroundMessage(callback) {
    if (!isConfigured()) return () => {};
    const msg = getMessagingInstance();
    return onMessage(msg, callback);
  },
};
