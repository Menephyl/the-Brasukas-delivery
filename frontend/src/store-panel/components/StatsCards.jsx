import React from "react";
import { TrendingUp, ShoppingBag, BarChart3, CheckCircle } from "lucide-react";

const StatsCards = ({ metrics, store }) => {
  const todaySales = metrics?.todaySales || 0;
  const totalSales = metrics?.totalSales || 0;
  const totalOrders = metrics?.totalOrders || 0;
  const avgTicket = metrics?.averageTicket?.toFixed(2) || "0.00";

  const rating = store?.rating || 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      <StatCard
        title="VENDAS HOJE"
        value={`R$ ${Number(todaySales).toFixed(2)}`}
        icon={<TrendingUp />}
        color="emerald"
      />

      <StatCard
        title="PEDIDOS ATIVOS"
        value={totalOrders}
        icon={<ShoppingBag />}
        color="blue"
      />

      <StatCard
        title="TICKET MÉDIO"
        value={`R$ ${avgTicket}`}
        icon={<BarChart3 />}
        color="purple"
      />

      <StatCard
        title="RATING LOJA"
        value={rating.toFixed(1)}
        icon={<CheckCircle className="w-6 h-6" />}
        color="orange"
      />
    </div>
  );
};

export default StatsCards;

// COMPONENTE CARD COM ÍCONE
const StatCard = ({ title, value, icon, color }) => {
  const colors = {
    emerald: "bg-emerald-500/10 text-emerald-400",
    blue: "bg-blue-500/10 text-blue-400",
    purple: "bg-purple-500/10 text-purple-400",
    orange: "bg-orange-500/10 text-orange-400",
  };

  return (
    <div className="bg-[#161616] border border-white/10 rounded-[32px] p-6 flex items-center justify-between">
      <div className="">
        <div
          className={`w-12 h-12 rounded-2xl flex items-center justify-center ${colors[color]}`}
        >
          {icon}
        </div>
        <p className="text-xs text-gray-400 tracking-widest mb-2">{title}</p>
        <h2 className="text-2xl font-bold">{value}</h2>
      </div>
    </div>
  );
};
