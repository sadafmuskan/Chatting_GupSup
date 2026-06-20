import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

export function LoginPage() {
  const { login } = useAuth();
  const [mobile, setMobile]     = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw]     = useState(false);
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);
  const [shake, setShake]       = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!mobile || !password) {
      triggerError('Please enter mobile number and password');
      return;
    }
    setLoading(true);
    setError('');
    try {
      // tiny delay for feel
      await new Promise(r => setTimeout(r, 400));
      login(mobile, password);
    } catch (err) {
      triggerError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function triggerError(msg) {
    setError(msg);
    setShake(true);
    setTimeout(() => setShake(false), 600);
  }

  function fillDemo(n) {
    setMobile(n === 1 ? '9999999999' : '8888888888');
    setPassword('Password@123');
    setError('');
  }

  return (
    <div className="login-page">
      {/* Animated background */}
      <div className="login-bg-glow" />
      <div className="login-ring ring-1" />
      <div className="login-ring ring-2" />
      <div className="login-ring ring-3" />
      <div className="login-ring ring-4" />

      {/* Card */}
      <div className={`login-card ${shake ? 'login-shake' : ''}`}>

        {/* Logo + branding */}
        <div className="login-brand">
          <div className="login-logo-wrap">
            <img src="/gs-logo.svg" alt="GupSup" className="login-logo" />
          </div>
          <h1 className="login-app-name">GupSup</h1>
          <p className="login-tagline">Gupshup chalti rahe ☕</p>
        </div>

        {/* Form */}
        <form className="login-form" onSubmit={handleSubmit} noValidate>
          {/* Mobile field */}
          <div className="login-field">
            <span className="login-field-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
                <rect x="5" y="2" width="14" height="20" rx="2" ry="2"/>
                <line x1="12" y1="18" x2="12.01" y2="18"/>
              </svg>
            </span>
            <input
              className="login-input"
              type="tel"
              placeholder="Mobile number"
              value={mobile}
              onChange={e => { setMobile(e.target.value); setError(''); }}
              maxLength={10}
              autoComplete="tel"
              inputMode="numeric"
            />
          </div>

          {/* Password field */}
          <div className="login-field">
            <span className="login-field-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
            </span>
            <input
              className="login-input"
              type={showPw ? 'text' : 'password'}
              placeholder="Password"
              value={password}
              onChange={e => { setPassword(e.target.value); setError(''); }}
              autoComplete="current-password"
            />
            <button
              type="button"
              className="pw-toggle"
              onClick={() => setShowPw(v => !v)}
              aria-label={showPw ? 'Hide password' : 'Show password'}
              tabIndex={-1}
            >
              {showPw ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
                  <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
                  <line x1="1" y1="1" x2="23" y2="23"/>
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                  <circle cx="12" cy="12" r="3"/>
                </svg>
              )}
            </button>
          </div>

          {/* Error */}
          {error && (
            <div className="login-error" role="alert">
              <svg viewBox="0 0 20 20" fill="currentColor" width="15" height="15">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
              </svg>
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            className="login-btn"
            disabled={loading}
          >
            {loading ? (
              <span className="login-spinner" />
            ) : (
              <>
                Login
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="17" height="17">
                  <line x1="5" y1="12" x2="19" y2="12"/>
                  <polyline points="12 5 19 12 12 19"/>
                </svg>
              </>
            )}
          </button>
        </form>

        {/* Demo accounts */}
        <div className="login-demo">
          <span className="login-demo-label">Demo accounts</span>
          <div className="login-demo-btns">
            <button className="demo-btn" onClick={() => fillDemo(1)} type="button">
              User 1 · 9999999999
            </button>
            <button className="demo-btn" onClick={() => fillDemo(2)} type="button">
              User 2 · 8888888888
            </button>
          </div>
          <span className="login-demo-pw">Password: Password@123</span>
        </div>
      </div>
    </div>
  );
}
