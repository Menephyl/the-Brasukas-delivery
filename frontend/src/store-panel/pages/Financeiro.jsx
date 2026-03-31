import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";
import Sidebar from "../layout/Sidebar";
import Header from "../layout/Header";
import { useStore } from "../context/StoreContext";
import { getStoreFinancial } from "../../lib/api";
import {
  BarChart3,
  Loader2,
  DollarSign,
  ShoppingBag,
  Clock,
  Calendar,
  TrendingUp,
} from "lucide-react";

const PERIODS = [
  { label: "Últimos 7 dias", days: 7 },
  { label: "Últimos 30 dias", days: 30 },
  { label: "Últimos 90 dias", days: 90 },
];

function formatCurrency(value) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

function formatDateBR(dateStr) {
  if (!dateStr) return "—";
  const [y, m, d] = dateStr.split("-");
  return `${d}/${m}/${y}`;
}

export default function Financeiro() {
  const { store, user } = useStore();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [periodIndex, setPeriodIndex] = useState(1); // 30 dias

  const period = PERIODS[periodIndex] || PERIODS[1];
  const end = new Date();
  const start = new Date(end);
  start.setDate(start.getDate() - period.days);
  const from = start.toISOString().slice(0, 10);
  const to = end.toISOString().slice(0, 10);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getStoreFinancial({ from, to })
      .then((res) => {
        if (!cancelled) {
          setData(res.data);
        }
      })
      .catch(() => {
        if (!cancelled) {
          toast.error("Erro ao carregar dados financeiros.");
          setData(null);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [from, to]);

  return (
    <div className="min-h-screen bg-[#0c0c0c] text-white flex">
      <Sidebar
        isMobileOpen={isMobileMenuOpen}
        setIsMobileOpen={setIsMobileMenuOpen}
        storeName={store?.name}
        userName={user?.name}
      />

      <main className="flex-1 lg:ml-64 flex flex-col min-h-screen">
        <Header onOpenMobileMenu={() => setIsMobileMenuOpen(true)} />

        <div className="p-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                <BarChart3 className="w-7 h-7 text-brand" />
                Financeiro
              </h1>
              <p className="text-gray-500 text-sm mt-1">
                Receita e pedidos por período
              </p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Calendar className="w-5 h-5 text-gray-500" />
              {PERIODS.map((p, i) => (
                <button
                  key={p.days}
                  onClick={() => setPeriodIndex(i)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition ${
                    periodIndex === i
                      ? "bg-brand text-black"
                      : "bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-10 h-10 text-brand animate-spin" />
            </div>
          ) : data ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-[#161616] border border-white/10 rounded-[32px] p-6">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 mb-3">
                    <DollarSign className="w-6 h-6" />
                  </div>
                  <p className="text-xs text-gray-400 tracking-widest uppercase">
                    Receita recebida
                  </p>
                  <p className="text-2xl font-bold text-white mt-1">
                    {formatCurrency(data.paidRevenue)}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {data.paidOrders} pedido(s) pago(s)
                  </p>
                </div>

                <div className="bg-[#161616] border border-white/10 rounded-[32px] p-6">
                  <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-400 mb-3">
                    <ShoppingBag className="w-6 h-6" />
                  </div>
                  <p className="text-xs text-gray-400 tracking-widest uppercase">
                    Pedidos pagos
                  </p>
                  <p className="text-2xl font-bold text-white mt-1">
                    {data.paidOrders}
                  </p>
                </div>

                <div className="bg-[#161616] border border-white/10 rounded-[32px] p-6">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-400 mb-3">
                    <Clock className="w-6 h-6" />
                  </div>
                  <p className="text-xs text-gray-400 tracking-widest uppercase">
                    Receita pendente
                  </p>
                  <p className="text-2xl font-bold text-white mt-1">
                    {formatCurrency(data.pendingRevenue)}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {data.pendingOrders} pedido(s) aguardando pagamento
                  </p>
                </div>

                <div className="bg-[#161616] border border-white/10 rounded-[32px] p-6">
                  <div className="w-12 h-12 rounded-2xl bg-purple-500/10 flex items-center justify-center text-purple-400 mb-3">
                    <TrendingUp className="w-6 h-6" />
                  </div>
                  <p className="text-xs text-gray-400 tracking-widest uppercase">
                    Período
                  </p>
                  <p className="text-lg font-bold text-white mt-1">
                    {formatDateBR(data.from)} – {formatDateBR(data.to)}
                  </p>
                </div>
              </div>

              {data.daily && data.daily.length > 0 && (
                <div className="bg-[#161616] border border-white/10 rounded-[32px] p-6">
                  <h2 className="text-lg font-bold text-white mb-4">
                    Receita por dia
                  </h2>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="text-gray-400 text-xs uppercase tracking-wider border-b border-white/10">
                          <th className="pb-3 pr-4">Data</th>
                          <th className="pb-3 pr-4 text-right">Pedidos</th>
                          <th className="pb-3 text-right">Receita</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[...data.daily].reverse().map((row) => (
                          <tr
                            key={row.date}
                            className="border-b border-white/5 text-gray-300"
                          >
                            <td className="py-3 pr-4 font-medium text-white">
                              {formatDateBR(row.date)}
                            </td>
                            <td className="py-3 pr-4 text-right">
                              {row.count}
                            </td>
                            <td className="py-3 text-right font-medium text-emerald-400">
                              {formatCurrency(row.revenue)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {data.daily && data.daily.length === 0 && (
                <div className="bg-[#161616] border border-white/10 rounded-[32px] p-8 text-center text-gray-500">
                  Nenhuma venda no período selecionado.
                </div>
              )}
            </>
          ) : (
            <div className="bg-[#161616] border border-white/10 rounded-[32px] p-8 text-center text-gray-500">
              Não foi possível carregar os dados. Tente novamente.
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
