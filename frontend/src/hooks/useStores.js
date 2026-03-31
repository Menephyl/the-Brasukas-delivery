import { useState, useEffect, useCallback } from 'react';
import { getStores } from '../lib/api';

const DEFAULT_LIMIT = 50;
const NEWEST_LIMIT = 6;

/**
 * Hook unificado de lojas para a Home: um fetch para o grid (com paginação)
 * e um para novidades (?newest=6). Retorna refetch e loadMore para UX.
 */
export function useStores() {
  const [stores, setStores] = useState([]);
  const [newStores, setNewStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [hasMore, setHasMore] = useState(false);

  const fetchStores = useCallback(async (skip = 0) => {
    const { data } = await getStores({ limit: DEFAULT_LIMIT, skip });
    return Array.isArray(data) ? data : (data?.stores ?? []);
  }, []);

  const fetchNewest = useCallback(async () => {
    const { data } = await getStores({ newest: NEWEST_LIMIT });
    return Array.isArray(data) ? data : (data?.stores ?? []);
  }, []);

  const loadInitial = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [list, newest] = await Promise.all([
        fetchStores(0),
        fetchNewest().catch(() => []),
      ]);
      setStores(list);
      setNewStores(newest);
      setHasMore(list.length === DEFAULT_LIMIT);
    } catch (err) {
      setError('Não foi possível carregar as lojas.');
      if (process.env.NODE_ENV === 'development') {
        console.error('useStores:', err);
      }
    } finally {
      setLoading(false);
    }
  }, [fetchStores, fetchNewest]);

  const refetch = useCallback(() => {
    loadInitial();
  }, [loadInitial]);

  const loadMore = useCallback(async () => {
    if (loading || !hasMore) return;
    try {
      const nextList = await fetchStores(stores.length);
      setStores((prev) => [...prev, ...nextList]);
      setHasMore(nextList.length === DEFAULT_LIMIT);
    } catch (err) {
      if (process.env.NODE_ENV === 'development') {
        console.error('useStores loadMore:', err);
      }
    }
  }, [loading, hasMore, stores.length, fetchStores]);

  useEffect(() => {
    loadInitial();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- fetch once on mount

  return {
    stores,
    newStores,
    loading,
    error,
    refetch,
    loadMore,
    hasMore,
  };
}
