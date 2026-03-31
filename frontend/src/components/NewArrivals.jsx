import { useLocation } from "wouter";
import { Star, Clock } from "lucide-react";

/**
 * Exibe lojas em "Novidades". Se receber newStores ou stores do pai (Home), não faz fetch.
 * Fallback: newStores vazio → usa stores.slice(0, 6).
 */
export default function NewArrivals({
  newStores: newStoresProp,
  stores: storesProp,
  loading,
  error,
  onRetry,
}) {
  const [, setLocation] = useLocation();

  const newStores =
    Array.isArray(newStoresProp) && newStoresProp.length > 0
      ? newStoresProp
      : Array.isArray(storesProp)
        ? storesProp.slice(0, 6)
        : [];

  if (loading) {
    return <div className="text-center py-8">Carregando novidades...</div>;
  }
  if (error) {
    return (
      <section className="container mx-auto px-4 py-8">
        <div className="text-center py-8 text-red-600 dark:text-red-400">
          {error}
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="ml-3 text-green-600 dark:text-green-400 underline"
            >
              Tentar novamente
            </button>
          )}
        </div>
      </section>
    );
  }
  if (newStores.length === 0) return null;

  return (
    <section className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <span className="text-2xl">✨</span> Novidades no Brazukas
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {newStores.map((store) => (
          <div
            key={store._id}
            onClick={() => setLocation(`/store/${store._id}`)}
            className="group bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-100 dark:border-gray-700 hover:border-green-500/30 hover:shadow-lg transition-all cursor-pointer flex items-center gap-4"
          >
            <div className="w-16 h-16 rounded-full overflow-hidden border border-gray-100 shrink-0">
              <img
                src={store.image || "https://via.placeholder.com/64?text=Loja"}
                alt={store.name}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex-1">
              <h3 className="font-bold text-gray-900 dark:text-white group-hover:text-green-500 transition-colors">
                {store.name}
              </h3>
              <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400 mt-1">
                <span className="flex items-center gap-1 text-yellow-500">
                  <Star className="w-3 h-3 fill-current" />{" "}
                  {store.rating ?? "Novo"}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  {store.category || "Geral"}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" /> 30-45 min
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
