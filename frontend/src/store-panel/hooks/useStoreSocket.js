import { useEffect } from "react";
import socket from "../../lib/socket";

export default function useStoreSocket(storeId, onNewOrder) {
  useEffect(() => {
    if (!storeId) return;

    const handleNewOrder = (order) => {
      onNewOrder(order);
    };

    const handleMetrics = (metrics) => {
      onNewOrder(null, metrics);
    };

    const handleNewNotification = () => {
      window.dispatchEvent(new CustomEvent("storeNewNotification"));
    };

    socket.on("newOrder", handleNewOrder);
    socket.on("storeMetricsUpdated", handleMetrics);
    socket.on("newNotification", handleNewNotification);

    return () => {
      socket.off("newOrder", handleNewOrder);
      socket.off("storeMetricsUpdated", handleMetrics);
      socket.off("newNotification", handleNewNotification);
    };
  }, [storeId, onNewOrder]);
}
