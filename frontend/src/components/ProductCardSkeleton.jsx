/**
 * Skeleton placeholder para ProductCard durante carregamento.
 * Alinhado ao layout do ProductCard (imagem h-48, conteúdo, preço).
 */
export default function ProductCardSkeleton() {
  return (
    <div className="bg-white dark:bg-[#161616] rounded-xl overflow-hidden border border-gray-100 dark:border-white/5 flex flex-col h-full animate-pulse">
      <div className="w-full h-48 bg-gray-200 dark:bg-white/10" />
      <div className="flex-1 p-4 flex flex-col gap-3">
        <div className="h-5 bg-gray-200 dark:bg-white/10 rounded w-3/4" />
        <div className="h-4 bg-gray-200 dark:bg-white/10 rounded w-full" />
        <div className="h-4 bg-gray-200 dark:bg-white/10 rounded w-2/3" />
        <div className="flex justify-between mt-auto pt-4">
          <div className="h-6 bg-gray-200 dark:bg-white/10 rounded w-20" />
          <div className="h-12 w-12 rounded-full bg-gray-200 dark:bg-white/10" />
        </div>
      </div>
    </div>
  );
}
