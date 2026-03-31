import { Clock, Package, Truck, CheckCircle, XCircle } from "lucide-react";

/** Labels em pt-BR para cada status de pedido */
export const ORDER_STATUS_LABELS = {
  pending: "Pendente",
  preparing: "Em Preparação",
  delivering: "Em Entrega",
  delivered: "Entregue",
  cancelled: "Cancelado",
};

/**
 * Retorna o texto do status em português.
 * @param {string} status - Status do pedido
 * @returns {string}
 */
export function getStatusText(status) {
  return ORDER_STATUS_LABELS[status] || status;
}

/**
 * Retorna o ícone React do status.
 * @param {string} status - Status do pedido
 * @param {string} className - Classes CSS (ex.: "w-6 h-6 text-yellow-500")
 * @returns {JSX.Element}
 */
export function getStatusIcon(status, className = "w-6 h-6") {
  const base = className || "w-6 h-6";
  const cls = (color) => `${base} ${color}`.trim();
  switch (status) {
    case "pending":
      return <Clock className={cls("text-yellow-500")} />;
    case "preparing":
      return <Package className={cls("text-blue-500")} />;
    case "delivering":
      return <Truck className={cls("text-purple-500")} />;
    case "delivered":
      return <CheckCircle className={cls("text-green-500")} />;
    case "cancelled":
      return <XCircle className={cls("text-red-500")} />;
    default:
      return <Clock className={cls("text-gray-500")} />;
  }
}
