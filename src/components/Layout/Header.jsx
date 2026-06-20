import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { Avatar } from '../UI/Avatar';

export function Header() {
  const { theme, toggleTheme } = useTheme();
  const { currentUser, logout } = useAuth();

  return (
    <header className="navbar">
      <div className="navbar-brand">
        <img src="/gs-logo.svg" alt="GupSup" className="navbar-logo" />
        <span className="navbar-title">GupSup</span>
      </div>

      <div className="navbar-right">
        {currentUser && (
          <div className="navbar-user">
            <Avatar user={currentUser} size={34} />
            <div className="navbar-user-info">
              <span className="navbar-username">{currentUser.name}</span>
              <span className="navbar-usermobile">{currentUser.mobile}</span>
            </div>
          </div>
        )}

        <button
          className="icon-btn"
          onClick={toggleTheme}
          title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          aria-label="Toggle theme"
        >
          {theme === 'light' ? '🌙' : '☀️'}
        </button>

        {currentUser && (
          <button className="navbar-logout-btn" onClick={logout} title="Logout" aria-label="Logout">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
            Logout
          </button>
        )}
      </div>
    </header>
  );
}
