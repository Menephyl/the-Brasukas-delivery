import { useState, useEffect, useCallback } from "react";
import { Link } from "wouter";
import api from "../lib/api";
import toast from "react-hot-toast";
import { Package, ArrowLeft, LogIn, XCircle } from "lucide-react";
import AuthModal from "../components/AuthModal";
import { useAuth } from "../context/AuthContext";
import Header from "../components/Header";
import Footer from "../components/Footer";
import OrderListSkeleton from "../components/OrderListSkeleton";
import { getStatusIcon, getStatusText } from "../utils/orderStatus";
import { useOrderStatusSocket } from "../hooks/useOrderStatusSocket";

const ORDERS_PAGE_SIZE = 20;

export default function MyOrders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const loadOrders = useCallback(async (skip = 0, append = false, statusFilter = null) => {
    if (append) setLoadingMore(true);
    else {
      setLoading(true);
      setError(null);
    }
    try {
      const params = { limit: ORDERS_PAGE_SIZE, skip };
      if (statusFilter) params.status = statusFilter;
      const res = await api.get("/orders", { params });
      const data = res.data;
      const orderList = Array.isArray(data) ? data : (data?.orders ?? []);
      const totalCount = Array.isArray(data) ? data.length : (data?.total ?? orderList.length);

      if (append) {
        setOrders((prev) => [...prev, ...orderList]);
      } else {
        setOrders(orderList);
      }
      setTotal(totalCount);
    } catch (err) {
      console.error("Erro ao carregar pedidos:", err);
      if (err.response?.status === 401) {
        setError("unauthorized");
        toast.error("Faça login para ver seus pedidos.");
      } else {
        setError("Não foi possível carregar os pedidos.");
        toast.error("Erro ao carregar seus pedidos.");
      }
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  const [statusFilter, setStatusFilter] = useState(null);

  const handleLoadMore = () => {
    loadOrders(orders.length, true, statusFilter);
  };

  const handleFilterChange = (filter) => {
    setStatusFilter(filter);
    loadOrders(0, false, filter);
  };

  const handleOrderStatusUpdated = useCallback((updatedOrder) => {
    setOrders((prev) =>
      prev.map((o) =>
        String(o._id) === String(updatedOrder._id) ? updatedOrder : o
      )
    );
  }, []);

  useOrderStatusSocket(user?._id, { onOrderUpdated: handleOrderStatusUpdated });

  useEffect(() => {
    loadOrders(0, false, null);
  }, []);

  useEffect(() => {
    if (user && error === "unauthorized") {
      setError(null);
      loadOrders();
    }
  }, [user, error]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-[#0c0c0c]">
        <Header />
        <main className="flex-1">
          <OrderListSkeleton count={6} />
        </main>
        <Footer />
      </div>
    );
  }

  if (error === "unauthorized") {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-[#0c0c0c]">
        <Header />
        <main className="flex-1 flex flex-col items-center justify-center px-4">
        <Package className="w-16 h-16 text-gray-400 dark:text-gray-500 mb-4" />
        <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2 text-center">
          Faça login para ver seus pedidos
        </h2>
        <p className="text-gray-500 dark:text-gray-400 mb-6 text-center">
          Você precisa estar logado para acessar esta página.
        </p>
        <button
          onClick={() => setIsAuthModalOpen(true)}
          className="inline-flex items-center gap-2 bg-green-600 text-white px-6 py-3 rounded-full font-medium hover:bg-green-700 transition"
        >
          <LogIn className="w-5 h-5" />
          Fazer login
        </button>
        <Link href="/" className="mt-4">
          <button className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 text-sm font-medium">
            Ir para página inicial
          </button>
        </Link>
        <AuthModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
        />
        </main>
        <Footer />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-[#0c0c0c]">
        <Header />
        <main className="flex-1 flex flex-col items-center justify-center px-4">
        <XCircle className="w-16 h-16 text-red-500 mb-4" />
        <p className="text-red-600 dark:text-red-400 text-center mb-6">{error}</p>
        <button
          onClick={() => loadOrders()}
          className="bg-green-600 text-white px-6 py-3 rounded-full font-medium hover:bg-green-700 transition"
        >
          Tentar novamente
        </button>
        <Link href="/" className="mt-4">
          <button className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 text-sm font-medium">
            Ir para página inicial
          </button>
        </Link>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-[#0c0c0c]">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">
        Meus Pedidos
      </h1>

      {/* Filtro por status */}
      <div className="flex flex-wrap gap-2 mb-6">
        {[
          { value: null, label: "Todos" },
          { value: "pending", label: "Pendentes" },
          { value: "preparing", label: "Em preparação" },
          { value: "delivering", label: "Em entrega" },
          { value: "delivered", label: "Entregues" },
          { value: "cancelled", label: "Cancelados" },
        ].map(({ value, label }) => (
          <button
            key={label}
            onClick={() => handleFilterChange(value)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition ${
              statusFilter === value
                ? "bg-green-600 text-white"
                : "bg-white dark:bg-[#161616] text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-white/5 hover:border-green-500"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-16">
          <Package className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">
            Você ainda não fez nenhum pedido
          </h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6">
            Quando fizer seu primeiro pedido, ele aparecerá aqui!
          </p>
          <Link href="/">
            <button className="bg-green-600 text-white px-6 py-3 rounded-full font-medium hover:bg-green-700 transition">
              Ver lojas
            </button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {orders.map((order) => (
            <div
              key={order._id}
              className="bg-white dark:bg-gray-900 rounded-xl shadow-md overflow-hidden border border-gray-200 dark:border-gray-800 hover:shadow-lg transition-shadow"
            >
              {/* Cabeçalho */}
              <div className="p-5 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {getStatusIcon(order.status)}
                  <div>
                    <h3 className="font-bold text-gray-900 dark:text-white">
                      Pedido #{order.displayId || order._id?.toString().slice(-6)}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {new Date(order.createdAt).toLocaleDateString("pt-BR", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium text-center ${
                    order.status === "delivered"
                      ? "bg-green-100 text-green-800"
                      : order.status === "cancelled"
                        ? "bg-red-100 text-red-800"
                        : order.status === "delivering"
                          ? "bg-purple-100 text-purple-800"
                          : order.status === "preparing"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-yellow-100 text-yellow-800"
                  }`}
                >
                  {getStatusText(order.status)}
                </span>
              </div>

              {/* Loja e itens */}
              <div className="p-5">
                <div className="flex items-center gap-3 mb-4">
                  <img
                    src={order.storeImage || order.store?.image}
                    alt={order.store?.name}
                    className="w-12 h-12 rounded-full object-cover border border-gray-200 dark:border-gray-700"
                  />
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {order.store?.name || "Loja"}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {order.items.length} item(s)
                    </p>
                  </div>
                </div>

                {/* Total */}
                <div className="flex justify-between items-center pt-4 border-t border-gray-200 dark:border-gray-800">
                  <span className="text-lg font-bold text-gray-900 dark:text-white">
                    Total: R$ {order.total.toFixed(2).replace(".", ",")}
                  </span>
                  <Link href={`/orders/${order._id}`}>
                    <button className="text-green-600 hover:text-green-700 dark:text-green-400 dark:hover:text-green-300 font-medium text-sm flex items-center gap-1">
                      Ver detalhes →
                    </button>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Carregar mais */}
      {orders.length < total && total > 0 && (
        <div className="mt-8 text-center">
          <button
            onClick={handleLoadMore}
            disabled={loadingMore}
            className={`px-6 py-3 rounded-full font-medium transition ${
              loadingMore
                ? "bg-gray-300 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                : "bg-green-600 text-white hover:bg-green-700"
            }`}
          >
            {loadingMore ? "Carregando..." : `Carregar mais (${orders.length} de ${total})`}
          </button>
        </div>
      )}

      {/* Botão Voltar no rodapé (para quando rolar a página) */}
      <div className="mt-12 text-center">
        <Link href="/">
          <button className="inline-flex items-center gap-2 px-6 py-3 bg-gray-200 dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-full font-medium hover:bg-gray-300 dark:hover:bg-gray-700 transition">
            <ArrowLeft className="w-5 h-5" />
            Voltar para Pág. Inicial
          </button>
        </Link>
      </div>
      </main>
      <Footer />
    </div>
  );
}
