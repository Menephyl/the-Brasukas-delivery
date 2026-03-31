import React, { useState, useEffect } from "react";
import { Search, Store, ChevronDown } from "lucide-react";
import StoreCard, { StoreCardSkeleton } from "./StoreCard";
import api from "../lib/api";

/**
 * Grid de lojas. Se receber stores/loading/error do pai (Home), usa e não faz fetch.
 * Senão (páginas de categoria), faz GET /stores e filtra por category.
 * "Ver mais": quando do pai usa loadMore; senão expande visibleCount.
 */
export default function StoreGrid({
  title = "Lojas em Destaque",
  category,
  stores: storesProp,
  loading: loadingProp,
  error: errorProp,
  onRetry,
  loadMore,
  hasMore,
}) {
  const isControlled = storesProp !== undefined;

  const [internalStores, setInternalStores] = useState([]);
  const [internalLoading, setInternalLoading] = useState(!isControlled);
  const [internalError, setInternalError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [visibleCount, setVisibleCount] = useState(6);

  const stores = isControlled ? storesProp : internalStores;
  const loading = isControlled ? loadingProp : internalLoading;
  const error = isControlled ? errorProp : internalError;

  useEffect(() => {
    if (isControlled) return;
    const loadStores = async () => {
      setInternalLoading(true);
      setInternalError(null);
      try {
        const params = category ? { category, limit: 200 } : {};
        const response = await api.get("/stores", { params });
        const data = response.data;
        setInternalStores(Array.isArray(data) ? data : (data?.stores ?? []));
      } catch (err) {
        setInternalError("Erro ao carregar lojas. Tente novamente.");
        if (process.env.NODE_ENV === "development") {
          console.error("Erro ao buscar lojas:", err);
        }
      } finally {
        setInternalLoading(false);
      }
    };
    loadStores();
  }, [isControlled, category]);

  const filteredStores = stores.filter((store) => {
    const matchesSearch =
      store.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (store.category &&
        store.category.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = category
      ? store.category?.toLowerCase() === category.toLowerCase()
      : true;
    return matchesSearch && matchesCategory;
  });

  const showExpandButton = isControlled
    ? hasMore
    : filteredStores.length > visibleCount;
  const displayStores = isControlled
    ? filteredStores
    : filteredStores.slice(0, visibleCount);

  const handleExpand = () => {
    if (isControlled && loadMore) {
      loadMore();
    } else {
      setVisibleCount((prev) => prev + 6);
    }
  };

  if (loading) {
    return (
      <section className="container mx-auto px-4 py-8 lg:py-12" id="lojas">
        <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-6">
          {title}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <StoreCardSkeleton key={i} />
          ))}
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="container mx-auto px-4 py-8 lg:py-12 text-center">
        <p className="text-red-600 dark:text-red-400">{error}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-3 text-green-600 dark:text-green-400 underline"
          >
            Tentar novamente
          </button>
        )}
      </section>
    );
  }

  return (
    <section className="container mx-auto px-4 py-8 lg:py-12" id="lojas">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
            <Store className="w-6 h-6 text-green-600" />
            {title}
          </h2>
          <p className="text-gray-500 dark:text-gray-400">
            Escolha entre os melhores estabelecimentos da região.
          </p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <input
              type="text"
              placeholder="Buscar lojas..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 pl-10 pr-4 py-2.5 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all shadow-sm placeholder-gray-400 dark:placeholder-gray-500"
            />
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {displayStores.map((store) => (
          <StoreCard key={store._id} store={store} />
        ))}
      </div>

      {showExpandButton && (
        <div className="flex justify-center mt-10">
          <button
            onClick={handleExpand}
            className="flex flex-col items-center gap-2 text-gray-500 hover:text-green-600 dark:text-gray-400 dark:hover:text-green-500 transition-colors group"
          >
            <span className="text-sm font-medium">Ver mais lojas</span>
            <div className="p-3 rounded-full bg-white dark:bg-gray-800 shadow-sm border border-gray-200 dark:border-gray-700 group-hover:border-green-500/50 transition-all">
              <ChevronDown className="w-6 h-6 group-hover:translate-y-1 transition-transform" />
            </div>
          </button>
        </div>
      )}

      {filteredStores.length === 0 && !loading && (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          Nenhuma loja encontrada para &quot;{searchTerm || category || "esta busca"}&quot;.
        </div>
      )}
    </section>
  );
}
