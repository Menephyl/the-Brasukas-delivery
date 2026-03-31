import OrderCardSkeleton from "./OrderCardSkeleton";

/**
 * Grid de skeletons para lista de pedidos durante carregamento.
 */
export default function OrderListSkeleton({ count = 6 }) {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="h-9 w-48 bg-gray-200 dark:bg-white/10 rounded mb-8 animate-pulse" />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: count }).map((_, i) => (
          <OrderCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
