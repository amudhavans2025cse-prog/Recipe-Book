import { createContext, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../api/client';
import {
  getStorageItem,
  removeStorageItem,
  setStorageItem,
  STORAGE_KEYS,
} from '../utils/localStorage';

const AuthContext = createContext(null);

const DEFAULT_USERS = [
  {
    id: 'user-demo-1',
    name: 'Chef Amudha',
    email: 'chef@recipebook.app',
    password: 'password123',
    role: 'Head Chef',
    createdAt: '2026-11-01T09:00:00.000Z',
  },
];

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(() =>
    getStorageItem(STORAGE_KEYS.USERS, DEFAULT_USERS)
  );
  const [user, setUser] = useState(() =>
    getStorageItem(STORAGE_KEYS.CURRENT_USER, null)
  );

  useEffect(() => {
    setStorageItem(STORAGE_KEYS.USERS, users);
  }, [users]);

  useEffect(() => {
    if (user) {
      setStorageItem(STORAGE_KEYS.CURRENT_USER, user);
    } else {
      removeStorageItem(STORAGE_KEYS.CURRENT_USER);
      removeStorageItem(STORAGE_KEYS.AUTH_TOKEN);
    }
  }, [user]);

  const login = async ({ email, password }) => {
    const cleanEmail = email.trim().toLowerCase();

    try {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: cleanEmail, password }),
      });
      setStorageItem(STORAGE_KEYS.AUTH_TOKEN, data.token);
      if (Array.isArray(data.favorites)) {
        setStorageItem(STORAGE_KEYS.FAVORITES, data.favorites);
      }
      setUser(data.user);
      return { success: true, user: data.user };
    } catch (err) {
      // If backend responded with an auth error, return it directly
      if (err.status && err.status >= 400 && err.status < 500) {
        return { success: false, error: err.message };
      }

      // Offline / frontend-only fallback via LocalStorage
      const matched = users.find(
        (u) => u.email.toLowerCase() === cleanEmail && u.password === password
      );

      if (!matched) {
        return {
          success: false,
          error:
            'Invalid email or password. Try chef@recipebook.app / password123 or create a new account.',
        };
      }

      const sessionUser = {
        id: matched.id,
        name: matched.name,
        email: matched.email,
        role: matched.role || 'Home Chef',
      };
      setUser(sessionUser);
      return { success: true, user: sessionUser };
    }
  };

  const register = async ({ name, email, password }) => {
    const cleanEmail = email.trim().toLowerCase();

    try {
      const data = await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name: name.trim(), email: cleanEmail, password }),
      });
      setStorageItem(STORAGE_KEYS.AUTH_TOKEN, data.token);
      if (Array.isArray(data.favorites)) {
        setStorageItem(STORAGE_KEYS.FAVORITES, data.favorites);
      }
      setUser(data.user);
      return { success: true, user: data.user };
    } catch (err) {
      if (err.status && err.status >= 400 && err.status < 500) {
        return { success: false, error: err.message };
      }

      const exists = users.some((u) => u.email.toLowerCase() === cleanEmail);
      if (exists) {
        return {
          success: false,
          error: 'An account with this email already exists. Please sign in instead.',
        };
      }

      const newUser = {
        id: `user-${Date.now()}`,
        name: name.trim(),
        email: cleanEmail,
        password,
        role: 'Home Chef',
        createdAt: new Date().toISOString(),
      };

      setUsers((prev) => [...prev, newUser]);
      const sessionUser = {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
      };
      setUser(sessionUser);
      return { success: true, user: sessionUser };
    }
  };

  const updateProfile = async ({ name, role }) => {
    if (!user) return;
    const updatedSession = {
      ...user,
      name: name.trim() || user.name,
      role: role.trim() || user.role,
    };
    setUser(updatedSession);
    setUsers((prev) =>
      prev.map((u) =>
        u.id === user.id
          ? { ...u, name: updatedSession.name, role: updatedSession.role }
          : u
      )
    );

    try {
      await apiRequest('/auth/profile', {
        method: 'PUT',
        body: JSON.stringify({ name: updatedSession.name, role: updatedSession.role }),
      });
    } catch {
      // Keep local update if backend is offline
    }
  };

  const logout = () => {
    removeStorageItem(STORAGE_KEYS.AUTH_TOKEN);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        login,
        register,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
