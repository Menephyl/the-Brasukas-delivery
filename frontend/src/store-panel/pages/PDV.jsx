import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";
import Sidebar from "../layout/Sidebar";
import Header from "../layout/Header";
import { useStore } from "../context/StoreContext";
import {
  getCashRegisterCurrent,
  openCashRegister,
  closeCashRegister,
  getCashRegisterHistory,
} from "../../lib/api";
import { Receipt, Loader2, Lock, Unlock, History } from "lucide-react";

function formatDate(d) {
  if (!d) return "—";
  return new Date(d).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function PDV() {
  const { store } = useStore();
  const [session, setSession] = useState(null);
  const [history, setHistory] = useState([]);
  const [totalHistory, setTotalHistory] = useState(0);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(false);

  const fetchCurrent = async () => {
    try {
      const res = await getCashRegisterCurrent();
      setSession(res.data?.session ?? null);
    } catch (err) {
      toast.error(err.response?.data?.message || "Erro ao carregar caixa");
      setSession(null);
    }
  };

  const fetchHistory = async () => {
    try {
      const res = await getCashRegisterHistory({ limit: 10, skip: 0 });
      setHistory(res.data?.sessions ?? []);
      setTotalHistory(res.data?.total ?? 0);
    } catch (err) {
      toast.error(err.response?.data?.message || "Erro ao carregar histórico");
      setHistory([]);
    }
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      await fetchCurrent();
      await fetchHistory();
      if (!cancelled) setLoading(false);
    })();
    return () => { cancelled = true; };
  }, []);

  const handleOpen = async () => {
    setActing(true);
    try {
      await openCashRegister();
      toast.success("Caixa aberto!");
      await fetchCurrent();
    } catch (err) {
      toast.error(err.response?.data?.message || "Erro ao abrir caixa");
    } finally {
      setActing(false);
    }
  };

  const handleClose = async () => {
    setActing(true);
    try {
      await closeCashRegister();
      toast.success("Caixa fechado!");
      await fetchCurrent();
      await fetchHistory();
    } catch (err) {
      toast.error(err.response?.data?.message || "Erro ao fechar caixa");
    } finally {
      setActing(false);
    }
  };

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#0c0c0c] text-white flex">
      <Sidebar
        isMobileOpen={isMobileMenuOpen}
        setIsMobileOpen={setIsMobileMenuOpen}
        storeName={store?.name}
      />
      <main className="flex-1 lg:ml-64 flex flex-col min-h-screen">
        <Header onOpenMobileMenu={() => setIsMobileMenuOpen(true)} />
        <div className="p-8 space-y-8">
          <div>
            <h1 className="text-3xl font-black flex items-center gap-3">
              <Receipt className="w-8 h-8 text-brand" />
              PDV (Caixa)
            </h1>
            <p className="text-gray-500 mt-1">
              Abra ou feche o caixa e consulte o histórico de sessões.
            </p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-8 h-8 animate-spin text-brand" />
            </div>
          ) : (
            <>
              {/* Status atual */}
              <div className="bg-[#161616] border border-white/10 rounded-2xl p-6">
                <h2 className="text-lg font-bold text-gray-300 mb-4 flex items-center gap-2">
                  {session ? (
                    <>
                      <Unlock className="w-5 h-5 text-green-500" />
                      Caixa aberto
                    </>
                  ) : (
                    <>
                      <Lock className="w-5 h-5 text-amber-500" />
                      Caixa fechado
                    </>
                  )}
                </h2>
                {session ? (
                  <div className="space-y-2 text-gray-400">
                    <p>Aberto em: {formatDate(session.openedAt)}</p>
                    <div className="pt-4">
                      <button
                        onClick={handleClose}
                        disabled={acting}
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold disabled:opacity-50 transition"
                      >
                        {acting ? (
                          <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                          <Lock className="w-5 h-5" />
                        )}
                        Fechar caixa
                      </button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <p className="text-gray-500 mb-4">Nenhuma sessão aberta. Abra o caixa para começar.</p>
                    <button
                      onClick={handleOpen}
                      disabled={acting}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand text-black font-semibold hover:bg-brand/90 disabled:opacity-50 transition"
                    >
                      {acting ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <Unlock className="w-5 h-5" />
                      )}
                      Abrir caixa
                    </button>
                  </div>
                )}
              </div>

              {/* Histórico */}
              <div className="bg-[#161616] border border-white/10 rounded-2xl p-6">
                <h2 className="text-lg font-bold text-gray-300 mb-4 flex items-center gap-2">
                  <History className="w-5 h-5" />
                  Histórico de sessões
                </h2>
                {history.length === 0 ? (
                  <p className="text-gray-500">Nenhuma sessão fechada ainda.</p>
                ) : (
                  <ul className="space-y-3">
                    {history.map((s) => (
                      <li
                        key={s._id}
                        className="flex flex-wrap items-center justify-between gap-2 py-3 border-b border-white/5 last:border-0"
                      >
                        <span className="text-gray-400 text-sm">
                          {formatDate(s.openedAt)} → {formatDate(s.closedAt)}
                        </span>
                        <span className="text-white font-medium">
                          {s.ordersCount} pedido(s) · R$ {Number(s.totalSales).toFixed(2)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
                {totalHistory > history.length && (
                  <p className="text-gray-500 text-sm mt-2">
                    Mostrando {history.length} de {totalHistory} sessões.
                  </p>
                )}
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
