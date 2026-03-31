import { useEffect } from "react";
import { io } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:5000";
const socket = io(SOCKET_URL);

export default function useSocketStore(storeId, onNewOrder) {
  useEffect(() => {
    if (!storeId) return;

    // escuta novos pedidos
    socket.on("newOrder", (order) => {
      if (import.meta.env.DEV) {
        console.log("🛎️ Novo pedido recebido:", order);
      }
      if (onNewOrder) {
        onNewOrder(order);
      }
    });

    return () => {
      socket.off("newOrder");
    };
  }, [storeId, onNewOrder]);
}
