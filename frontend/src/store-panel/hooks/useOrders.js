import { useState, useCallback, useEffect } from "react";
import api from "../../lib/api";
import { useStore } from "../context/StoreContext";
import useStoreSocket from "./useStoreSocket";
import toast from "react-hot-toast";
import { playNewOrderSound } from "../../lib/sound";

/**
 * Hook que centraliza estado e ações da página de pedidos (Kanban).
 * Aceita filtros opcionais: { status, from, to, search, limit, skip }.
 * A API retorna { orders, total }; compatível com resposta em array.
 */
const DEFAULT_LIMIT = 20;

export default function useOrders(filters = {}) {
  const { store: contextStore } = useStore();
  const [orders, setOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [store, setStore] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [updatingDetailsId, setUpdatingDetailsId] = useState(null);

  const storeId = store?._id || (typeof localStorage !== "undefined" ? localStorage.getItem("activeStoreId") : null);

  const load = useCallback(async (params = {}, options = {}) => {
    const ctxStore = contextStore;
    const query = Object.keys(params).length ? params : filters;
    const append = options.append === true;
    try {
      if (append) setLoadingMore(true);
      else {
        setLoading(true);
        setError(null);
      }
      if (!append) {
        if (ctxStore?._id) {
          const ordersRes = await api.get("/store-dashboard/orders", {
            params: query,
          });
          setStore(ctxStore);
          const data = ordersRes.data;
          const orderList = Array.isArray(data) ? data : (data?.orders ?? []);
          const totalCount =
            Array.isArray(data) ? data.length : (data?.total ?? orderList.length);
          setOrders(orderList);
          setTotal(totalCount);
        } else {
          const [dashboardRes, ordersRes] = await Promise.all([
            api.get("/store-dashboard"),
            api.get("/store-dashboard/orders", { params: query }),
          ]);
          setStore(dashboardRes.data.store);
          const data = ordersRes.data;
          const orderList = Array.isArray(data) ? data : (data?.orders ?? []);
          const totalCount =
            Array.isArray(data) ? data.length : (data?.total ?? orderList.length);
          setOrders(orderList);
          setTotal(totalCount);
        }
      } else {
        const ordersRes = await api.get("/store-dashboard/orders", {
          params: query,
        });
        const data = ordersRes.data;
        const orderList = Array.isArray(data) ? data : (data?.orders ?? []);
        const totalCount =
          Array.isArray(data) ? data.length : (data?.total ?? 0);
        setOrders((prev) => [...prev, ...orderList]);
        setTotal(totalCount);
      }
    } catch (err) {
      console.error(err);
      if (!append) {
        if (err.response?.status === 401) {
          setError("unauthorized");
          toast.error("Sessão expirada. Faça login novamente.");
        } else {
          setError(err?.message || "Erro ao carregar pedidos");
          toast.error("Erro ao carregar pedidos");
        }
      }
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [contextStore]);

  useEffect(() => {
    load(filters);
  }, [
    filters?.status,
    filters?.search,
    filters?.from,
    filters?.to,
    filters?.limit,
    filters?.skip,
    contextStore?._id,
  ]);

  const loadMore = useCallback(() => {
    const limit = filters.limit ?? DEFAULT_LIMIT;
    load(
      { ...filters, skip: orders.length, limit },
      { append: true }
    );
  }, [filters, orders.length, load]);

  const onNewOrder = useCallback((order) => {
    if (!order) return;
    if (typeof navigator !== "undefined" && navigator.vibrate) {
      navigator.vibrate([200, 100, 200]);
    }
    toast.success("🛒 Novo pedido!");
    setOrders((prev) => {
      if (prev.some((o) => o._id === order._id)) return prev;
      return [order, ...prev];
    });
    playNewOrderSound();
  }, []);

  useStoreSocket(storeId, onNewOrder);

  const updateStatus = useCallback(async (orderId, newStatus) => {
    const order = orders.find((o) => o._id === orderId);
    if (!order || order.status === newStatus) return;
    try {
      setUpdatingId(orderId);
      await api.patch(`/store-dashboard/orders/${orderId}/status`, {
        status: newStatus,
      });
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? { ...o, status: newStatus } : o))
      );
      toast.success("Status atualizado");
    } catch (err) {
      console.error(err);
      toast.error("Erro ao atualizar status");
    } finally {
      setUpdatingId(null);
    }
  }, [orders]);

  const updateOrderDetails = useCallback(async (orderId, payload) => {
    const { storeNotes, estimatedMinutes } = payload;
    if (storeNotes === undefined && estimatedMinutes === undefined) return;
    try {
      setUpdatingDetailsId(orderId);
      await api.patch(`/store-dashboard/orders/${orderId}`, {
        storeNotes: storeNotes !== undefined ? storeNotes : undefined,
        estimatedMinutes: estimatedMinutes !== undefined ? estimatedMinutes : undefined,
      });
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? { ...o, ...payload } : o))
      );
      toast.success("Detalhes salvos");
    } catch (err) {
      console.error(err);
      toast.error("Erro ao salvar");
    } finally {
      setUpdatingDetailsId(null);
    }
  }, []);

  return {
    orders,
    total,
    store,
    loading,
    loadingMore,
    error,
    updatingId,
    updatingDetailsId,
    updateStatus,
    updateOrderDetails,
    refetch: () => load(filters),
    loadMore,
  };
}
