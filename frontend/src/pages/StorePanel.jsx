import { useEffect, useState } from "react";
import api from "../lib/api";
import useSocketStore from "../hooks/useSocketStore";

export default function StorePanel() {
  const [store, setStore] = useState(null);
  const [orders, setOrders] = useState([]);

  // Carrega dados da loja
  useEffect(() => {
    async function load() {
      try {
        const res = await api.get("/store-dashboard");
        setStore(res.data.store ?? null);
        setOrders(res.data.recentOrders || []);
      } catch {
        setStore(null);
        setOrders([]);
      }
    }
    load();
  }, []);

  // Realtime pedidos
  useSocketStore(store?._id, (newOrder) => {
    setOrders((prev) => [newOrder, ...prev]);
  });

  if (!store) return <div>Carregando painel da loja...</div>;

  return (
    <div style={{ padding: 20 }}>
      <h1>🏪 Painel da Loja</h1>
      <h2>{store.name}</h2>

      <h3>Pedidos em tempo real:</h3>

      {orders.length === 0 && <p>Nenhum pedido ainda</p>}

      {orders.map((order) => (
        <div
          key={order._id}
          style={{
            border: "1px solid #ddd",
            padding: 10,
            marginBottom: 10,
            borderRadius: 8,
          }}
        >
          <strong>Pedido #{order._id.slice(-6)}</strong>
          <br />
          Total: R$ {order.total}
          <br />
          Status: {order.status}
        </div>
      ))}
    </div>
  );
}
