import ProductCardSkeleton from "./ProductCardSkeleton";

/**
 * Grid de skeletons para produtos durante carregamento.
 * Mantém o mesmo layout do grid de produtos (1/2/3 colunas).
 */
export default function ProductGridSkeleton({ count = 6 }) {
  return (
    <div className="space-y-10">
      <div>
        <div className="h-6 bg-gray-200 dark:bg-white/10 rounded w-32 mb-4 ml-3 animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: count }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}
