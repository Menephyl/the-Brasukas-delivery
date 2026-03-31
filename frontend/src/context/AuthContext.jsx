import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { getCurrentUser, getMyApprovalStatus } from '../lib/api';
import useCartStore from '../store/cartStore';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [approvalStatus, setApprovalStatus] = useState(null); // { pending: boolean, requestedRole?: string }
  const [loading, setLoading] = useState(true);
  const fetchCart = useCartStore((s) => s.fetchCart);

  const fetchApprovalStatus = useCallback(async () => {
    try {
      const res = await getMyApprovalStatus();
      setApprovalStatus(res.data?.pending ? { pending: true, requestedRole: res.data.requestedRole } : { pending: false });
    } catch {
      setApprovalStatus({ pending: false });
    }
  }, []);

  // Sincroniza com 401 do interceptor (api.js): logout + toast
  useEffect(() => {
    const onAuthLogout = () => {
      setUser(null);
      setApprovalStatus(null);
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      toast.error('Sessão expirada. Faça login novamente.');
    };
    window.addEventListener('auth:logout', onAuthLogout);
    return () => window.removeEventListener('auth:logout', onAuthLogout);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      setApprovalStatus(null);
      return;
    }
    getCurrentUser()
      .then((res) => {
        setUser(res.data.user ?? null);
        fetchCart();
        return getMyApprovalStatus();
      })
      .then((res) => {
        setApprovalStatus(res?.data?.pending ? { pending: true, requestedRole: res.data.requestedRole } : { pending: false });
      })
      .catch((err) => {
        const isFirstRequest = !err?.config?.url?.includes('approval-status');
        if (isFirstRequest) {
          localStorage.removeItem('token');
          setUser(null);
          setApprovalStatus(null);
        } else {
          setApprovalStatus({ pending: false });
        }
      })
      .finally(() => setLoading(false));
  }, [fetchCart]);

  const login = (token, userData, refreshToken = null) => {
    localStorage.setItem('token', token);
    if (refreshToken) localStorage.setItem('refreshToken', refreshToken);
    setUser(userData ?? null);
    fetchCart();
    getMyApprovalStatus()
      .then((res) => setApprovalStatus(res?.data?.pending ? { pending: true, requestedRole: res.data.requestedRole } : { pending: false }))
      .catch(() => setApprovalStatus({ pending: false }));
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    setUser(null);
    setApprovalStatus(null);
  };

  const value = {
    user,
    approvalStatus,
    fetchApprovalStatus,
    loading,
    setUser,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider');
  }
  return ctx;
}
