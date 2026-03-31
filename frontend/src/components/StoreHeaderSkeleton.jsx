/**
 * Skeleton do cabeçalho da loja (banner + avatar + info) durante carregamento.
 */
export default function StoreHeaderSkeleton() {
  return (
    <div className="bg-white dark:bg-[#161616] border-b border-gray-200 dark:border-white/5 animate-pulse">
      <div className="h-32 md:h-48 bg-gray-200 dark:bg-white/10 w-full" />
      <div className="container mx-auto px-4 -mt-10 relative pb-6">
        <div className="flex flex-col md:flex-row items-start md:items-end gap-4 md:gap-6">
          <div className="w-24 h-24 rounded-full border-4 border-white dark:border-[#161616] bg-gray-200 dark:bg-white/10 shrink-0" />
          <div className="flex-1 space-y-3 mb-2">
            <div className="h-8 bg-gray-200 dark:bg-white/10 rounded w-48" />
            <div className="flex gap-4">
              <div className="h-4 bg-gray-200 dark:bg-white/10 rounded w-24" />
              <div className="h-4 bg-gray-200 dark:bg-white/10 rounded w-20" />
              <div className="h-4 bg-gray-200 dark:bg-white/10 rounded w-28" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
