import { createContext, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../api/client';

const AuthContext = createContext(null);
const ACTIVE_USER_KEY = 'skillswap:activeUserId';

export function AuthProvider({ children }) {
  const [users, setUsers] = useState([]);
  const [activeUserId, setActiveUserId] = useState(() => localStorage.getItem(ACTIVE_USER_KEY) || '');
  const [currentUser, setCurrentUser] = useState(null);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setLoadingUsers(true);
    setAuthError('');

    apiRequest('/users?limit=100', { signal: controller.signal })
      .then((res) => {
        const list = res.data || [];
        setUsers(list);
        setActiveUserId((prev) => {
          const valid = prev && list.some((u) => u.id === prev);
          const chosen = valid ? prev : list[0]?.id || '';
          if (chosen) localStorage.setItem(ACTIVE_USER_KEY, chosen);
          return chosen;
        });
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setAuthError(err.message);
      })
      .finally(() => setLoadingUsers(false));

    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!activeUserId) {
      setCurrentUser(null);
      return;
    }
    const controller = new AbortController();
    localStorage.setItem(ACTIVE_USER_KEY, activeUserId);

    apiRequest('/users/me', { userId: activeUserId, signal: controller.signal })
      .then((res) => setCurrentUser(res.data))
      .catch((err) => {
        if (err.name !== 'AbortError') setAuthError(err.message);
      });

    return () => controller.abort();
  }, [activeUserId]);

  const switchUser = (userId) => {
    if (!userId || userId === activeUserId) return;
    setActiveUserId(userId);
  };

  return (
    <AuthContext.Provider
      value={{
        users,
        activeUserId,
        currentUser,
        setCurrentUser,
        switchUser,
        loadingUsers,
        authError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
