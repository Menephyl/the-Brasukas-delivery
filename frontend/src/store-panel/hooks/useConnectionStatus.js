import { useState, useEffect } from "react";
import socket from "../../lib/socket";

/**
 * Retorna estado de conexão: rede (navigator.onLine) e socket (socket.io).
 * Útil para exibir "Sem conexão" ou "Reconectando..." na UI.
 */
export default function useConnectionStatus() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine : true
  );
  const [socketConnected, setSocketConnected] = useState(socket?.connected ?? false);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    const onConnect = () => setSocketConnected(true);
    const onDisconnect = () => setSocketConnected(false);
    if (socket) {
      setSocketConnected(socket.connected);
      socket.on("connect", onConnect);
      socket.on("disconnect", onDisconnect);
    }

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      if (socket) {
        socket.off("connect", onConnect);
        socket.off("disconnect", onDisconnect);
      }
    };
  }, []);

  return {
    isOnline,
    socketConnected,
    isFullyConnected: isOnline && socketConnected,
  };
}
