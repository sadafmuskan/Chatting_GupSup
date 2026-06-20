import { useEffect } from 'react';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ChatProvider } from './contexts/ChatContext';
import { WebRTCProvider } from './contexts/WebRTCContext';
import { LoginPage } from './pages/LoginPage';
import { IconNav } from './components/Layout/IconNav';
import { Sidebar } from './components/Layout/Sidebar';
import { ChatWindow } from './components/Chat/ChatWindow';
import { CallModal } from './components/WebRTC/CallModal';
import { fcmService } from './services/fcm';
import './App.css';

function ChatApp() {
  useEffect(() => {
    if (!fcmService.isAvailable()) return;
    fcmService.requestPermission().then(granted => {
      if (granted) fcmService.registerAndGetToken();
    });
    const unsub = fcmService.onForegroundMessage(payload => {
      const { title, body } = payload.notification || {};
      if (Notification.permission === 'granted') {
        new Notification(title || 'GupSup', { body: body || 'New message', icon: '/gs-logo.svg' });
      }
    });
    return unsub;
  }, []);

  return (
    <div className="app-layout">
      <div className="app-main">
        <IconNav />
        <Sidebar />
        <div className="chat-panel">
          <ChatWindow />
        </div>
      </div>
      <CallModal />
    </div>
  );
}

function AppRouter() {
  const { currentUser, loading } = useAuth();

  if (loading) {
    return (
      <div className="app-loading">
        <img src="/gs-logo.svg" alt="GupSup" className="app-loading-logo" />
      </div>
    );
  }

  if (!currentUser) return <LoginPage />;

  return (
    <ChatProvider>
      <WebRTCProvider>
        <ChatApp />
      </WebRTCProvider>
    </ChatProvider>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppRouter />
      </AuthProvider>
    </ThemeProvider>
  );
}
