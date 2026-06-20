import { createContext, useContext, useState, useEffect } from 'react';
import { USERS } from '../config/users';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session on mount
  useEffect(() => {
    const savedId = localStorage.getItem('gs-uid');
    if (savedId) {
      const user = USERS.find(u => u.id === savedId);
      if (user) setCurrentUser(user);
    }
    setLoading(false);
  }, []);

  function login(mobile, password) {
    const trimMobile = mobile.trim().replace(/\D/g, '');
    const user = USERS.find(u => u.mobile === trimMobile && u.password === password);
    if (!user) {
      throw new Error('Invalid mobile number or password');
    }
    setCurrentUser(user);
    localStorage.setItem('gs-uid', user.id);
    return user;
  }

  function logout() {
    setCurrentUser(null);
    localStorage.removeItem('gs-uid');
  }

  return (
    <AuthContext.Provider value={{ currentUser, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
