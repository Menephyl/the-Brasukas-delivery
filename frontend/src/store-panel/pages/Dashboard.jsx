import React, { useEffect, useState } from "react";
import { Link } from "wouter";
import toast from "react-hot-toast";
import Sidebar from "../layout/Sidebar";
import Header from "../layout/Header";
import StatsCards from "../components/StatsCards";
import RecentOrdersTable from "../components/RecentOrdersTable";
import PerformanceWidget from "../components/PerformanceWidget";
import AlertWidget from "../components/AlertWidget";
import DashboardSkeleton from "../components/DashboardSkeleton";
import AuthModal from "../../components/AuthModal";
import { useAuth } from "../../context/AuthContext";
import { useStore } from "../context/StoreContext";
import { createStore } from "../../lib/api";
import { LogIn, XCircle, Store, Loader2 } from "lucide-react";

const STORE_CATEGORIES = ["Restaurantes", "Mercados", "Padaria", "Bebidas", "Farmácia", "Outros"];

const Dashboard = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [onboardName, setOnboardName] = useState("");
  const [onboardDescription, setOnboardDescription] = useState("");
  const [onboardCategory, setOnboardCategory] = useState(STORE_CATEGORIES[0]);
  const [onboardSubmitting, setOnboardSubmitting] = useState(false);
  const { user: authUser } = useAuth();
  const { store, user, metrics, recentOrders, loading, error, refetch } = useStore();

  useEffect(() => {
    if (authUser && error === "unauthorized") {
      refetch();
    }
  }, [authUser, error, refetch]);

  const userName = user?.name || store?.name || "Lojista";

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
          {error === "unauthorized" ? (
            <div className="flex-1 flex flex-col items-center justify-center min-h-[50vh] text-center px-4">
              <LogIn className="w-16 h-16 text-gray-500 mb-4" />
              <h2 className="text-xl font-semibold text-white mb-2">Sessão expirada</h2>
              <p className="text-gray-500 mb-6">Faça login novamente para acessar o painel.</p>
              <button
                onClick={() => setIsAuthModalOpen(true)}
                className="inline-flex items-center gap-2 bg-brand text-black px-6 py-3 rounded-full font-bold hover:bg-brand/90 transition"
              >
                <LogIn className="w-5 h-5" />
                Fazer login
              </button>
              <Link href="/" className="mt-4">
                <span className="text-gray-500 hover:text-white text-sm font-medium">Ir para página inicial</span>
              </Link>
              <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
            </div>
          ) : error === "no_store" ? (
            <div className="flex-1 flex flex-col items-center justify-center min-h-[50vh] px-4">
              <div className="w-full max-w-md rounded-2xl bg-white/5 border border-white/10 p-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-3 rounded-xl bg-brand/20">
                    <Store className="w-8 h-8 text-brand" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white">Crie sua primeira loja</h2>
                    <p className="text-gray-500 text-sm">Preencha os dados abaixo para começar a receber pedidos.</p>
                  </div>
                </div>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const name = onboardName.trim();
                    if (!name) {
                      toast.error("Informe o nome da loja.");
                      return;
                    }
                    setOnboardSubmitting(true);
                    try {
                      await createStore({
                        name,
                        description: onboardDescription.trim() || undefined,
                        category: onboardCategory,
                      });
                      toast.success("Loja criada! Redirecionando ao painel.");
                      await refetch();
                    } catch (err) {
                      toast.error(err.response?.data?.message || "Erro ao criar loja.");
                    } finally {
                      setOnboardSubmitting(false);
                    }
                  }}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Nome da loja *</label>
                    <input
                      type="text"
                      value={onboardName}
                      onChange={(e) => setOnboardName(e.target.value)}
                      placeholder="Ex: Restaurante do João"
                      className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/10 text-white placeholder-gray-500 focus:ring-2 focus:ring-brand focus:border-transparent"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Descrição (opcional)</label>
                    <input
                      type="text"
                      value={onboardDescription}
                      onChange={(e) => setOnboardDescription(e.target.value)}
                      placeholder="Ex: Culinária caseira e delivery"
                      className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/10 text-white placeholder-gray-500 focus:ring-2 focus:ring-brand focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Categoria</label>
                    <select
                      value={onboardCategory}
                      onChange={(e) => setOnboardCategory(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/10 text-white focus:ring-2 focus:ring-brand focus:border-transparent"
                    >
                      {STORE_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat} className="bg-gray-900 text-white">
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="submit"
                    disabled={onboardSubmitting}
                    className="w-full py-3 rounded-xl bg-brand text-black font-bold hover:bg-brand/90 transition disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {onboardSubmitting ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Criando...
                      </>
                    ) : (
                      "Criar loja"
                    )}
                  </button>
                </form>
              </div>
            </div>
          ) : error ? (
            <div className="flex-1 flex flex-col items-center justify-center min-h-[50vh] text-center px-4">
              <XCircle className="w-16 h-16 text-red-500 mb-4" />
              <h2 className="text-xl font-semibold text-white mb-2">Erro ao carregar painel</h2>
              <p className="text-gray-500 mb-6">{error}</p>
              <button
                onClick={() => refetch()}
                className="px-6 py-3 rounded-full bg-brand text-black font-bold hover:bg-brand/90 transition"
              >
                Tentar novamente
              </button>
            </div>
          ) : loading ? (
            <DashboardSkeleton />
          ) : (
            <>
              {/* Welcome */}
              <div className="space-y-1">
                <h1 className="text-3xl font-black">
                  Seja bem-vindo, {userName}! 🚀
                </h1>
                <p className="text-gray-500">
                  Seu painel está pronto. Comece cadastrando seus primeiros produtos para receber pedidos!
                </p>
              </div>

              {/* Stats Grid */}
              <StatsCards metrics={metrics} store={store} />

              {/* Recent Orders Section */}
              <div className="grid lg:grid-cols-3 gap-8">
                <RecentOrdersTable orders={recentOrders} />

                <div className="space-y-6">
                  <PerformanceWidget
                    isNewUser={!metrics?.totalOrders || metrics.totalOrders === 0}
                    deliveryRate={metrics?.deliveryRate}
                    avgPrepTimeMinutes={metrics?.avgPrepTimeMinutes}
                  />
                  <AlertWidget />
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
