importScripts('https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.7.1/firebase-messaging-compat.js');

// This will be replaced by actual env values during build or runtime
// For now it reads from a manifest injected by the app
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'FIREBASE_CONFIG') {
    firebase.initializeApp(event.data.config);
    const messaging = firebase.messaging();

    messaging.onBackgroundMessage((payload) => {
      const { title, body, icon } = payload.notification || {};
      self.registration.showNotification(title || 'GupSup', {
        body: body || 'New message',
        icon: icon || '/gs-logo.svg',
        badge: '/gs-logo.svg',
        data: payload.data,
      });
    });
  }
});
