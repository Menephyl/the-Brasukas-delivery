/**
 * Skeleton de loading para o Dashboard do painel da loja.
 * Alinhado ao layout de Dashboard (StatsCards, RecentOrdersTable, PerformanceWidget, AlertWidget).
 */
export default function DashboardSkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
      {/* Welcome */}
      <div className="space-y-2">
        <div className="h-9 w-72 bg-white/10 rounded" />
        <div className="h-5 w-96 bg-white/5 rounded" />
      </div>

      {/* Stats Grid (4 cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-[#161616] border border-white/10 rounded-[32px] p-6">
            <div className="w-12 h-12 rounded-2xl bg-white/10 mb-4" />
            <div className="h-3 w-24 bg-white/5 rounded mb-2" />
            <div className="h-8 w-20 bg-white/10 rounded" />
          </div>
        ))}
      </div>

      {/* Recent Orders + Performance/Alert */}
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-[#161616] border border-white/10 rounded-[40px] overflow-hidden">
          <div className="p-8 border-b border-white/5 flex items-center justify-between">
            <div className="h-6 w-40 bg-white/10 rounded" />
            <div className="h-4 w-20 bg-white/5 rounded" />
          </div>
          <div className="p-8 space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex gap-4 py-4 border-b border-white/5 last:border-b-0">
                <div className="h-5 w-16 bg-white/10 rounded" />
                <div className="h-5 w-20 bg-white/10 rounded" />
                <div className="h-5 w-24 bg-white/5 rounded" />
                <div className="h-5 w-14 bg-white/5 rounded ml-auto" />
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-6">
          <div className="bg-[#161616] border border-white/10 rounded-[40px] p-8">
            <div className="h-6 w-28 bg-white/10 rounded mb-6" />
            <div className="space-y-4">
              <div className="h-2 bg-white/5 rounded-full" />
              <div className="h-2 bg-white/5 rounded-full w-3/4" />
              <div className="h-2 bg-white/5 rounded-full w-1/2 mt-6" />
              <div className="h-2 bg-white/5 rounded-full w-2/3" />
            </div>
          </div>
          <div className="bg-orange-500/10 border border-orange-500/20 rounded-[32px] p-6 flex gap-4">
            <div className="w-6 h-6 rounded bg-orange-500/30 shrink-0" />
            <div className="space-y-2">
              <div className="h-4 w-24 bg-orange-500/20 rounded" />
              <div className="h-3 w-full bg-orange-500/10 rounded" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
