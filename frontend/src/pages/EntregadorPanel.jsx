import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Package, MapPin, User, Check, Truck, ArrowLeft } from "lucide-react";
import toast from "react-hot-toast";
import Header from "../components/Header";
import Footer from "../components/Footer";
import {
  getDeliveryAvailable,
  getMyDeliveries,
  acceptDelivery,
  updateDeliveryStatus,
} from "../lib/api";

export default function EntregadorPanel() {
  const [available, setAvailable] = useState([]);
  const [myDeliveries, setMyDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [avRes, myRes] = await Promise.all([
        getDeliveryAvailable(),
        getMyDeliveries(),
      ]);
      setAvailable(avRes.data || []);
      setMyDeliveries(myRes.data || []);
    } catch (err) {
      toast.error("Erro ao carregar corridas");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleAccept = async (orderId) => {
    try {
      await acceptDelivery(orderId);
      toast.success("Corrida aceita!");
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Erro ao aceitar corrida");
    }
  };

  const handleStatus = async (orderId, status) => {
    try {
      await updateDeliveryStatus(orderId, status);
      toast.success(status === "delivered" ? "Entrega concluída!" : "Status atualizado");
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Erro ao atualizar status");
    }
  };

  const delivering = myDeliveries.filter((o) => o.status === "delivering");
  const delivered = myDeliveries.filter((o) => o.status === "delivered");

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-[#0c0c0c]">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8 max-w-2xl">
        <div className="flex items-center gap-3 mb-8">
          <div className="p-3 rounded-xl bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400">
            <Truck className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Área do entregador
            </h1>
            <p className="text-gray-500 dark:text-gray-400 text-sm">
              Aceite corridas e atualize o status das entregas
            </p>
          </div>
        </div>

        {loading ? (
          <p className="text-gray-500 dark:text-gray-400">Carregando…</p>
        ) : (
          <div className="space-y-8">
            {/* Disponíveis */}
            <section>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Package className="w-5 h-5 text-amber-500" />
                Disponíveis para entrega ({available.length})
              </h2>
              {available.length === 0 ? (
                <p className="text-gray-500 dark:text-gray-400 text-sm">
                  Nenhum pedido disponível no momento.
                </p>
              ) : (
                <ul className="space-y-3">
                  {available.map((order) => (
                    <li
                      key={order._id}
                      className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-semibold text-gray-900 dark:text-white">
                            {order.store?.name}
                          </p>
                          <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1 mt-1">
                            <User className="w-4 h-4" />
                            {order.user?.name} · {order.user?.phone || "—"}
                          </p>
                          {order.deliveryAddress?.street && (
                            <p className="text-sm text-gray-600 dark:text-gray-300 flex items-center gap-1 mt-1">
                              <MapPin className="w-4 h-4 flex-shrink-0" />
                              {order.deliveryAddress.street}
                              {order.deliveryAddress.number && `, ${order.deliveryAddress.number}`}
                            </p>
                          )}
                          <p className="text-green-600 dark:text-green-400 font-bold mt-2">
                            R$ {Number(order.total).toFixed(2).replace(".", ",")}
                          </p>
                        </div>
                        <button
                          onClick={() => handleAccept(order._id)}
                          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition"
                        >
                          <Check className="w-4 h-4" />
                          Aceitar
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* Minhas corridas em entrega */}
            <section>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Truck className="w-5 h-5 text-blue-500" />
                Em entrega ({delivering.length})
              </h2>
              {delivering.length === 0 ? (
                <p className="text-gray-500 dark:text-gray-400 text-sm">
                  Nenhuma corrida em andamento.
                </p>
              ) : (
                <ul className="space-y-3">
                  {delivering.map((order) => (
                    <li
                      key={order._id}
                      className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700"
                    >
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {order.store?.name} → {order.user?.name}
                      </p>
                      {order.deliveryAddress?.street && (
                        <p className="text-sm text-gray-600 dark:text-gray-300 flex items-center gap-1 mt-1">
                          <MapPin className="w-4 h-4 flex-shrink-0" />
                          {order.deliveryAddress.street}
                          {order.deliveryAddress.number && `, ${order.deliveryAddress.number}`}
                        </p>
                      )}
                      <button
                        onClick={() => handleStatus(order._id, "delivered")}
                        className="mt-3 w-full flex items-center justify-center gap-2 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition"
                      >
                        <Check className="w-4 h-4" />
                        Marcar como entregue
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* Histórico entregues */}
            {delivered.length > 0 && (
              <section>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
                  Entregues recentemente
                </h2>
                <ul className="space-y-2">
                  {delivered.slice(0, 5).map((order) => (
                    <li
                      key={order._id}
                      className="bg-white dark:bg-gray-800 rounded-lg px-4 py-2 text-sm text-gray-600 dark:text-gray-400 flex justify-between"
                    >
                      <span>{order.store?.name} → {order.user?.name}</span>
                      <span className="text-green-600 dark:text-green-400">Entregue</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}

        <div className="mt-8">
          <Link href="/">
            <span className="inline-flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-green-600 dark:hover:text-green-400">
              <ArrowLeft className="w-4 h-4" />
              Voltar ao início
            </span>
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
