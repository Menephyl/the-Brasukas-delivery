import { useState, useCallback, useEffect } from "react";
import {
  getStoreProducts,
  createStoreProduct,
  updateStoreProduct,
  toggleStoreProduct,
  deleteStoreProduct,
  reorderStoreProducts,
} from "../../lib/api";

const DEFAULT_PAGE_SIZE = 50;

/**
 * Hook para CRUD de produtos da loja (owner).
 * Usa API /api/store/products.
 * Suporta paginação: limit/skip retornam { products, total }.
 * @returns {{ products, total, loading, loadingMore, error, refetch, loadMore, createProduct, updateProduct, toggleProduct, deleteProduct }}
 */
export default function useStoreProducts() {
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);

  const fetchPage = useCallback(async (skip = 0, append = false) => {
    try {
      const res = await getStoreProducts({ limit: DEFAULT_PAGE_SIZE, skip });
      const data = res.data;

      if (Array.isArray(data)) {
        setProducts(append ? (prev) => [...prev, ...data] : data);
        setTotal(data.length);
        return;
      }

      const list = Array.isArray(data?.products) ? data.products : [];
      const count = typeof data?.total === "number" ? data.total : list.length;
      setProducts(append ? (prev) => [...prev, ...list] : list);
      setTotal(count);
    } catch (err) {
      if (!append) {
        if (err.response?.status === 401) {
          setError("unauthorized");
        } else if (err.response?.status === 404) {
          setError("no_store");
        } else {
          setError(err.response?.data?.message || err.message || "Erro ao carregar produtos");
        }
        setProducts([]);
        setTotal(0);
      }
      throw err;
    }
  }, []);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      await fetchPage(0, false);
    } finally {
      setLoading(false);
    }
  }, [fetchPage]);

  const loadMore = useCallback(async () => {
    if (loadingMore || products.length >= total) return;
    setLoadingMore(true);
    try {
      await fetchPage(products.length, true);
    } finally {
      setLoadingMore(false);
    }
  }, [fetchPage, loadingMore, products.length, total]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  const createProduct = useCallback(async (data) => {
    const payload = {
      name: data.name?.trim() || "",
      description: data.description?.trim() || undefined,
      price: Number(data.price),
      image: data.image?.trim() || undefined,
      category: data.category?.trim() || undefined,
    };
    const res = await createStoreProduct(payload);
    return res.data.product;
  }, []);

  const updateProduct = useCallback(async (id, data) => {
    const payload = {};
    if (data.name !== undefined) payload.name = String(data.name).trim();
    if (data.description !== undefined) payload.description = String(data.description).trim();
    if (data.price !== undefined) payload.price = Number(data.price);
    if (data.image !== undefined) payload.image = String(data.image).trim() || undefined;
    if (data.category !== undefined) payload.category = String(data.category).trim() || undefined;
    if (data.isAvailable !== undefined) payload.isAvailable = Boolean(data.isAvailable);
    const res = await updateStoreProduct(id, payload);
    return res.data.product;
  }, []);

  const toggleProduct = useCallback(async (id) => {
    const res = await toggleStoreProduct(id);
    return res.data.product;
  }, []);

  const deleteProduct = useCallback(async (id) => {
    await deleteStoreProduct(id);
  }, []);

  const reorderProducts = useCallback(async (items) => {
    await reorderStoreProducts(items);
    await refetch();
  }, [refetch]);

  const hasMore = total > products.length;

  return {
    products,
    total,
    loading,
    loadingMore,
    error,
    refetch,
    loadMore,
    hasMore,
    createProduct,
    updateProduct,
    toggleProduct,
    deleteProduct,
    reorderProducts,
  };
}
