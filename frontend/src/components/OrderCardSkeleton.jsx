/**
 * Skeleton placeholder para card de pedido durante carregamento.
 */
export default function OrderCardSkeleton() {
  return (
    <div className="bg-white dark:bg-[#161616] rounded-xl shadow-md overflow-hidden border border-gray-200 dark:border-gray-800 animate-pulse">
      <div className="p-5 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 rounded bg-gray-200 dark:bg-white/10" />
          <div className="space-y-2">
            <div className="h-4 bg-gray-200 dark:bg-white/10 rounded w-24" />
            <div className="h-3 bg-gray-200 dark:bg-white/10 rounded w-32" />
          </div>
        </div>
        <div className="h-6 w-20 rounded-full bg-gray-200 dark:bg-white/10" />
      </div>
      <div className="p-5">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-full bg-gray-200 dark:bg-white/10" />
          <div className="space-y-2">
            <div className="h-4 bg-gray-200 dark:bg-white/10 rounded w-28" />
            <div className="h-3 bg-gray-200 dark:bg-white/10 rounded w-16" />
          </div>
        </div>
        <div className="flex justify-between items-center pt-4 border-t border-gray-200 dark:border-gray-800">
          <div className="h-5 w-20 bg-gray-200 dark:bg-white/10 rounded" />
          <div className="h-4 w-24 bg-gray-200 dark:bg-white/10 rounded" />
        </div>
      </div>
    </div>
  );
}
