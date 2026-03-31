/**
 * Skeleton de loading para a página de detalhes do pedido.
 * Estrutura alinhada ao layout de OrderDetails.
 */
export default function OrderDetailsSkeleton() {
  return (
    <main className="flex-1 container mx-auto px-4 py-8 max-w-4xl">
      {/* Botão Voltar */}
      <div className="mb-6">
        <div className="h-6 w-48 bg-gray-200 dark:bg-white/10 rounded animate-pulse" />
      </div>

      {/* Título */}
      <div className="mb-8">
        <div className="h-9 w-64 bg-gray-200 dark:bg-white/10 rounded animate-pulse" />
      </div>

      {/* Bloco Timeline/Status */}
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-md p-6 mb-8 border border-gray-200 dark:border-gray-800">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-white/10 animate-pulse" />
          <div className="h-6 w-48 bg-gray-200 dark:bg-white/10 rounded animate-pulse" />
        </div>
        <div className="relative">
          <div className="absolute top-6 left-0 right-0 h-1 bg-gray-200 dark:bg-white/10 rounded" />
          <div className="flex justify-between relative">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex flex-col items-center">
                <div className="w-12 h-12 rounded-full bg-gray-200 dark:bg-white/10 animate-pulse" />
                <div className="mt-2 h-4 w-20 bg-gray-200 dark:bg-white/10 rounded animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bloco Loja */}
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-md p-6 mb-8 border border-gray-200 dark:border-gray-800">
        <div className="h-5 w-16 bg-gray-200 dark:bg-white/10 rounded mb-4 animate-pulse" />
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-gray-200 dark:bg-white/10 animate-pulse" />
          <div className="h-5 w-32 bg-gray-200 dark:bg-white/10 rounded animate-pulse" />
        </div>
      </div>

      {/* Bloco Itens */}
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-md p-6 mb-8 border border-gray-200 dark:border-gray-800">
        <div className="h-5 w-40 bg-gray-200 dark:bg-white/10 rounded mb-4 animate-pulse" />
        <div className="space-y-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex gap-4 border-b border-gray-200 dark:border-gray-800 pb-6 last:border-b-0 last:pb-0">
              <div className="w-20 h-20 rounded-lg bg-gray-200 dark:bg-white/10 animate-pulse shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-5 w-3/4 bg-gray-200 dark:bg-white/10 rounded animate-pulse" />
                <div className="h-4 w-1/2 bg-gray-200 dark:bg-white/10 rounded animate-pulse" />
                <div className="h-4 w-24 bg-gray-200 dark:bg-white/10 rounded animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bloco Endereço */}
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-md p-6 mb-8 border border-gray-200 dark:border-gray-800">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-5 h-5 rounded bg-gray-200 dark:bg-white/10 animate-pulse" />
          <div className="h-5 w-44 bg-gray-200 dark:bg-white/10 rounded animate-pulse" />
        </div>
        <div className="space-y-2">
          <div className="h-4 w-full bg-gray-200 dark:bg-white/10 rounded animate-pulse" />
          <div className="h-4 w-2/3 bg-gray-200 dark:bg-white/10 rounded animate-pulse" />
        </div>
      </div>

      {/* Bloco Resumo */}
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-md p-6 border border-gray-200 dark:border-gray-800">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-5 h-5 rounded bg-gray-200 dark:bg-white/10 animate-pulse" />
          <div className="h-5 w-36 bg-gray-200 dark:bg-white/10 rounded animate-pulse" />
        </div>
        <div className="space-y-3">
          <div className="flex justify-between">
            <div className="h-4 w-20 bg-gray-200 dark:bg-white/10 rounded animate-pulse" />
            <div className="h-4 w-16 bg-gray-200 dark:bg-white/10 rounded animate-pulse" />
          </div>
          <div className="flex justify-between">
            <div className="h-4 w-28 bg-gray-200 dark:bg-white/10 rounded animate-pulse" />
            <div className="h-4 w-16 bg-gray-200 dark:bg-white/10 rounded animate-pulse" />
          </div>
          <div className="flex justify-between pt-3 mt-3 border-t border-gray-200 dark:border-gray-800">
            <div className="h-5 w-16 bg-gray-200 dark:bg-white/10 rounded animate-pulse" />
            <div className="h-5 w-20 bg-gray-200 dark:bg-white/10 rounded animate-pulse" />
          </div>
        </div>
      </div>
    </main>
  );
}
