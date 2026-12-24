import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from './useAuth';
import {
  getStoredToken,
  setStoredToken,
  clearStoredToken,
  setUnauthorizedHandler,
  getAuthConfig,
  getCurrentUser,
  loginUser,
  signupUser,
  updateUserPassword as updateUserPasswordRequest
} from '../services/api';

export const AuthProvider = ({ children }) => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [allowSignup, setAllowSignup] = useState(false);
  const [sessionMessage, setSessionMessage] = useState('');

  const handleSessionExpired = useCallback(() => {
    clearStoredToken();
    setUser(null);
    setSessionMessage('Your session has expired. Please sign in again.');
    navigate('/login', { replace: true });
  }, [navigate]);

  useEffect(() => {
    setUnauthorizedHandler(handleSessionExpired);
    return () => setUnauthorizedHandler(null);
  }, [handleSessionExpired]);

  useEffect(() => {
    let active = true;

    async function initAuth() {
      try {
        const configPromise = getAuthConfig()
          .then((res) => {
            if (active && res?.data?.success) {
              setAllowSignup(Boolean(res.data.allowSignup));
            }
          })
          .catch(() => {
            if (active) setAllowSignup(false);
          });

        const token = getStoredToken();
        if (token) {
          try {
            const meRes = await getCurrentUser();
            if (active && meRes?.data?.success && meRes.data.user) {
              setUser(meRes.data.user);
            } else if (active) {
              clearStoredToken();
              setUser(null);
            }
          } catch {
            if (active) {
              clearStoredToken();
              setUser(null);
            }
          }
        }

        await configPromise;
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    initAuth();
    return () => {
      active = false;
    };
  }, []);

  const login = async (email, password) => {
    setSessionMessage('');
    const res = await loginUser({ email, password });
    if (res?.data?.success && res.data.token) {
      setStoredToken(res.data.token);
      setUser(res.data.user);
    }
    return res.data;
  };

  const signup = async ({ name, email, password }) => {
    setSessionMessage('');
    const res = await signupUser({ name, email, password });
    if (res?.data?.success && res.data.token) {
      setStoredToken(res.data.token);
      setUser(res.data.user);
    }
    return res.data;
  };

  const changePassword = async ({ currentPassword, newPassword }) => {
    const res = await updateUserPasswordRequest({ currentPassword, newPassword });
    if (res?.data?.success && res.data.token) {
      setStoredToken(res.data.token);
      setUser(res.data.user);
    }
    return res.data;
  };

  const logout = useCallback(() => {
    clearStoredToken();
    setUser(null);
    setSessionMessage('');
    navigate('/login', { replace: true });
  }, [navigate]);

  const clearSessionMessage = useCallback(() => {
    setSessionMessage('');
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        loading,
        allowSignup,
        sessionMessage,
        clearSessionMessage,
        login,
        signup,
        changePassword,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
