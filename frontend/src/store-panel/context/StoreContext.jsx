import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { useLocation } from "wouter";
import api from "../../lib/api";
import useStoreSocket from "../hooks/useStoreSocket";
import toast from "react-hot-toast";

const StoreContext = createContext(null);

const STORE_PANEL_PATHS = [
  "/store-dashboard",
  "/pedidos",
  "/pdv",
  "/financeiro",
  "/store/manager",
  "/store/settings",
];

function isStorePanelPath(path) {
  return STORE_PANEL_PATHS.some((p) => path === p || path?.startsWith(p + "/"));
}

export function StoreProvider({ children }) {
  const [pathname] = useLocation();
  const [store, setStore] = useState(null);
  const [user, setUser] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get("/store-dashboard");
      setStore(res.data.store);
      setUser(res.data.user ?? null);
      setMetrics(res.data.metrics ?? null);
      setRecentOrders(res.data.recentOrders ?? []);
    } catch (err) {
      if (err.response?.status === 401) {
        setError("unauthorized");
        toast.error("Sessão expirada. Faça login novamente.");
      } else if (err.response?.status === 404) {
        setError("no_store");
      } else {
        setError(err?.message ?? "Erro ao carregar painel");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isStorePanelPath(pathname)) {
      refetch();
    } else {
      setStore(null);
      setUser(null);
      setMetrics(null);
      setRecentOrders([]);
      setError(null);
    }
  }, [pathname, refetch]);

  useStoreSocket(store?._id, (order, metricsUpdate) => {
    if (order) {
      toast.success(`🛒 Novo pedido — R$ ${order.total}`);
      setRecentOrders((prev) => {
        if (prev.some((o) => o._id === order._id)) return prev;
        return [order, ...prev];
      });
    }
    if (metricsUpdate) {
      setMetrics(metricsUpdate);
    }
  });

  const value = {
    store,
    user,
    metrics,
    recentOrders,
    loading,
    error,
    refetch,
    setMetrics,
    setRecentOrders,
  };

  return (
    <StoreContext.Provider value={value}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  return ctx ?? {
    store: null,
    user: null,
    metrics: null,
    recentOrders: [],
    loading: false,
    error: null,
    refetch: () => {},
    setMetrics: () => {},
    setRecentOrders: () => {},
  };
}
