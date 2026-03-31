import React from "react";
import { Link } from "wouter";
import { Package, ShoppingBag } from "lucide-react";

const statusMap = {
  pending: "Aguardando",
  preparing: "Em preparo",
  delivering: "Saiu para entrega",
  delivered: "Concluído",
  cancelled: "Cancelado",
};

const statusColor = {
  delivered: "bg-brand/10 text-brand",
  preparing: "bg-blue-500/10 text-blue-400",
  delivering: "bg-yellow-500/10 text-yellow-400",
  pending: "bg-gray-800 text-gray-400",
  cancelled: "bg-red-500/10 text-red-400",
};

const RecentOrdersTable = ({ orders = [] }) => {
  return (
    <div className="lg:col-span-2 bg-[#161616] border border-white/10 rounded-[40px] overflow-hidden">
      <div className="p-8 border-b border-white/5 flex items-center justify-between">
        <h3 className="text-xl font-bold">Pedidos Recentes</h3>
        <Link
          href="/pedidos"
          className="text-sm font-bold text-brand hover:underline"
        >
          Ver todos
        </Link>
      </div>

      <div className="overflow-x-auto">
        {orders.length > 0 ? (
          <table className="w-full text-left">
            <thead>
              <tr className="text-gray-500 text-xs font-black uppercase tracking-widest border-b border-white/5">
                <th className="px-8 py-4">ID</th>
                <th className="px-4 py-4">VALOR</th>
                <th className="px-4 py-4">STATUS</th>
                <th className="px-8 py-4">HORA</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/5">
              {orders.map((order) => (
                <tr
                  key={order._id}
                  className="hover:bg-white/5 transition-colors"
                >
                  <td className="px-8 py-5 font-bold text-gray-400">
                    #{order._id.slice(-5)}
                  </td>

                  <td className="px-4 py-5 font-bold">
                    R$ {order.total?.toFixed(2)}
                  </td>

                  <td className="px-4 py-5">
                    <span
                      className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                        statusColor[order.status] ||
                        "bg-gray-800 text-gray-400"
                      }`}
                    >
                      {statusMap[order.status] || order.status}
                    </span>
                  </td>

                  <td className="px-8 py-5 text-gray-500 text-sm">
                    {new Date(order.createdAt).toLocaleTimeString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="p-20 flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center text-gray-600">
              <Package size={32} />
            </div>

            <div className="space-y-2">
              <p className="text-lg font-bold text-gray-300">
                Nenhum pedido ainda
              </p>
              <p className="text-gray-500 text-sm">
                Assim que seus clientes começarem a comprar, os pedidos aparecerão aqui.
              </p>
            </div>

            <Link
              href="/store/manager"
              className="text-sm font-bold text-brand hover:underline underline-offset-2"
            >
              Configurar Cardápio
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default RecentOrdersTable;
