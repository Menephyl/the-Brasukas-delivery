import { useEffect } from "react";

/**
 * Escuta eventos de atualização de status de pedido (emitidos via Socket).
 * Atualiza o estado local quando o backend envia orderStatusUpdated.
 * @param {string|null} userId - ID do usuário (garante que useSocket está ativo no Header)
 * @param {object} callbacks - { onOrderUpdated: (order) => void }
 */
export function useOrderStatusSocket(userId, { onOrderUpdated }) {
  useEffect(() => {
    if (!userId || !onOrderUpdated) return;

    const handleOrderStatusUpdated = (event) => {
      const { order } = event.detail || {};
      if (order?._id) {
        onOrderUpdated(order);
      }
    };

    window.addEventListener("orderStatusUpdated", handleOrderStatusUpdated);
    return () => {
      window.removeEventListener("orderStatusUpdated", handleOrderStatusUpdated);
    };
  }, [userId, onOrderUpdated]);
}
