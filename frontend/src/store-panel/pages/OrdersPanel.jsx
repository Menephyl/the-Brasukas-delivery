import React, { useEffect, useState } from "react";
import api from "../../lib/api";
import useStoreSocket from "../hooks/useStoreSocket";
import { Clock, MapPin, Phone, ChefHat, Truck, CheckCircle2, AlertCircle } from "lucide-react";
import toast from "react-hot-toast";

const statuses = ["pending", "preparing", "delivering", "delivered"];

const statusConfig = {
  pending: { label: "Pendente", color: "bg-yellow-500", bgLight: "bg-yellow-50", textColor: "text-yellow-700", icon: "⏳" },
  preparing: { label: "Preparando", color: "bg-blue-500", bgLight: "bg-blue-50", textColor: "text-blue-700", icon: "👨‍🍳" },
  delivering: { label: "Entregando", color: "bg-purple-500", bgLight: "bg-purple-50", textColor: "text-purple-700", icon: "🚗" },
  delivered: { label: "Entregue", color: "bg-green-500", bgLight: "bg-green-50", textColor: "text-green-700", icon: "✅" },
};

export default function OrdersPanel() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState({});

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      const res = await api.get("/store/orders");
      setOrders(res.data || []);
    } catch (err) {
      console.error("Erro ao carregar pedidos:", err);
    }
  };

  useStoreSocket((order) => {
    setOrders((prev) => {
      const exists = prev.find((o) => o._id === order._id);
      if (exists) {
        return prev.map((o) => (o._id === order._id ? order : o));
      }
      return [order, ...prev];
    });
  });

  const updateStatus = async (id, newStatus) => {
    setLoading((prev) => ({ ...prev, [id]: true }));
    try {
      await api.patch(`/store/orders/${id}/status`, { status: newStatus });
      await loadOrders();
      toast.success("Status atualizado com sucesso!");
    } catch (err) {
      console.error("Erro ao atualizar status:", err);
      toast.error("Erro ao atualizar pedido");
    } finally {
      setLoading((prev) => ({ ...prev, [id]: false }));
    }
  };

  const getElapsedTime = (createdAt, currentStatus) => {
    const now = new Date();
    const created = new Date(createdAt);
    const diffMs = now - created;
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return "Agora";
    if (diffMins < 60) return `${diffMins}min atrás`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h atrás`;
    return "Ontem";
  };

  const getNextStatus = (currentStatus) => {
    const index = statuses.indexOf(currentStatus);
    return index < statuses.length - 1 ? statuses[index + 1] : null;
  };

  const OrderCard = ({ order }) => {
    const config = statusConfig[order.status];
    const nextStatus = getNextStatus(order.status);
    const elapsedTime = getElapsedTime(order.createdAt, order.status);

    return (
      <div className="bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all hover:border-gray-300 dark:hover:border-gray-600">
        {/* Cabeçalho com Status */}
        <div className={`${config.bgLight} px-4 py-3 border-b-2 border-gray-200 dark:border-gray-700`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-2xl">{config.icon}</span>
              <div>
                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">PEDIDO</p>
                <p className="font-bold text-gray-900 dark:text-white">#{order._id.slice(-6).toUpperCase()}</p>
              </div>
            </div>
            <div className="text-right">
              <p className={`text-sm font-bold px-3 py-1 rounded-full ${config.color} text-white`}>
                {config.label}
              </p>
            </div>
          </div>
        </div>

        {/* Conteúdo Principal */}
        <div className="p-4 space-y-3">
          {/* Info do Cliente */}
          <div className="space-y-2">
            <h3 className="font-bold text-gray-900 dark:text-white text-sm">
              {order.user?.name || "Cliente Desconhecido"}
            </h3>
            <div className="space-y-1 text-xs">
              {order.user?.phone && (
                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                  <Phone className="w-4 h-4" />
                  <a href={`tel:${order.user.phone}`} className="hover:text-green-600 dark:hover:text-green-400">
                    {order.user.phone}
                  </a>
                </div>
              )}
              {order.address && (
                <div className="flex items-start gap-2 text-gray-600 dark:text-gray-400">
                  <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <span className="line-clamp-2">{order.address}</span>
                </div>
              )}
            </div>
          </div>

          {/* Items */}
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2">ITENS ({order.items?.length || 0})</p>
            <div className="space-y-1 max-h-24 overflow-y-auto">
              {order.items?.map((item, idx) => (
                <div key={idx} className="flex justify-between text-xs text-gray-700 dark:text-gray-300">
                  <span className="font-medium truncate">{item.name || item.product?.name}</span>
                  <span className="text-gray-500 dark:text-gray-400 ml-2">x{item.quantity}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Valor Total */}
          <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-3 border border-green-200 dark:border-green-800">
            <p className="text-xs font-semibold text-green-700 dark:text-green-400 mb-1">TOTAL</p>
            <p className="text-2xl font-bold text-green-600 dark:text-green-400">
              R$ {typeof order.total === "number" ? order.total.toFixed(2).replace(".", ",") : "0,00"}
            </p>
          </div>

          {/* Tempo Decorrido */}
          <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 rounded px-2 py-1.5">
            <Clock className="w-3.5 h-3.5" />
            <span>{elapsedTime}</span>
          </div>

          {/* Ações */}
          <div className="flex gap-2 pt-2">
            {nextStatus ? (
              <button
                onClick={() => updateStatus(order._id, nextStatus)}
                disabled={loading[order._id]}
                className="flex-1 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-2.5 px-3 rounded-lg transition-all active:scale-95 flex items-center justify-center gap-1 text-sm"
              >
                {loading[order._id] ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Atualizando...</span>
                  </>
                ) : (
                  <>
                    <span>Próximo</span>
                    <span className="text-lg">→</span>
                  </>
                )}
              </button>
            ) : (
              <div className="flex-1 bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400 font-bold py-2.5 px-3 rounded-lg flex items-center justify-center gap-2 text-sm">
                <CheckCircle2 className="w-4 h-4" />
                Completado
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-950 dark:to-gray-900 min-h-screen">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Painel de Pedidos</h1>
        <p className="text-gray-600 dark:text-gray-400">Gerenciamento em tempo real dos seus pedidos</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statuses.map((status) => {
          const ordersInStatus = orders.filter((o) => o.status === status);
          const config = statusConfig[status];

          return (
            <div key={status} className="space-y-4">
              {/* Cabeçalho da Coluna */}
              <div className="flex items-center gap-2 px-2">
                <div className={`w-3 h-3 rounded-full ${config.color}`}></div>
                <h2 className="font-bold text-gray-900 dark:text-white text-lg">{config.label}</h2>
                <span className="ml-auto bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs font-bold rounded-full px-3 py-1">
                  {ordersInStatus.length}
                </span>
              </div>

              {/* Cards da Coluna */}
              <div className="space-y-4">
                {ordersInStatus.length === 0 ? (
                  <div className="bg-white dark:bg-gray-900 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl p-8 text-center">
                    <p className="text-gray-500 dark:text-gray-400 text-sm">
                      Nenhum pedido aqui
                    </p>
                  </div>
                ) : (
                  ordersInStatus.map((order) => <OrderCard key={order._id} order={order} />)
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
