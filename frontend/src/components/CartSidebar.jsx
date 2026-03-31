import React, { useState } from "react";
import { X, ShoppingBag, Plus, Minus, Trash2 } from "lucide-react";
import { useLocation } from "wouter";
import toast from "react-hot-toast";
import useCartStore from "../store/cartStore";
import api from "../lib/api";
import PaymentModal from "./PaymentModal";

const CartSidebar = () => {
  const {
    cart,
    loading,
    error,
    updateQuantity,
    removeItem,
    fetchCart,
    isCartOpen,
    closeCart,
  } = useCartStore();

  const [, setLocation] = useLocation();
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [paymentOrder, setPaymentOrder] = useState(null); // { orderId, total } após criar pedido
  const [address, setAddress] = useState({
    street: "",
    number: "",
    neighborhood: "",
  });

  // Recarrega carrinho quando abre
  React.useEffect(() => {
    if (isCartOpen) {
      fetchCart();
    }
  }, [isCartOpen, fetchCart]);

  // Cálculos
  const subtotal = cart.items.reduce(
    (acc, item) => acc + item.priceAtAdd * item.quantity,
    0,
  );
  const deliveryFee = 5.0;
  const total = subtotal + deliveryFee;

  if (!isCartOpen) return null;

  const handleFinalize = async () => {
    setAddress({
      street: "",
      number: "",
      neighborhood: "",
    });
    // Abre modal de endereço
    setShowAddressModal(true);
  };

  const finalizeWithAddress = async () => {
    if (!address.street || !address.number) {
      toast.error("Preencha rua e número");
      return;
    }

    try {
      const res = await api.post("/orders", { deliveryAddress: address });
      const order = res.data?.order;
      setShowAddressModal(false);
      if (order?._id != null) {
        setPaymentOrder({ orderId: order._id, total: order.total ?? 0 });
      } else {
        fetchCart();
        closeCart();
        toast("Resposta inesperada. Verifique em Meus pedidos se o pedido foi criado.", {
          icon: "⚠️",
          duration: 5000,
        });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Erro ao finalizar pedido. Tente novamente.");
    }
  };

  const onPaymentDone = () => {
    setPaymentOrder(null);
    fetchCart();
    closeCart();
    toast.success("Pedido criado com sucesso!");
    setLocation("/my-orders");
  };
  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-150 animate-in fade-in duration-300"
        onClick={closeCart}
      />

      {/* Sidebar */}
      <div
        className={`fixed top-0 right-0 h-full w-full max-w-md bg-white dark:bg-gray-900 z-160 shadow-2xl transition-transform duration-500 ease-out transform ${
          isCartOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <ShoppingBag className="w-6 h-6 text-green-600" />
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Sua Sacola
              </h2>
            </div>
            <button
              onClick={closeCart}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
            >
              <X className="w-6 h-6 text-gray-500" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {loading ? (
              <div className="h-full flex items-center justify-center">
                <p>Carregando carrinho...</p>
              </div>
            ) : error ? (
              <div className="h-full flex items-center justify-center text-red-600">
                <p>{error}</p>
              </div>
            ) : cart.items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center">
                <div className="w-20 h-20 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
                  <ShoppingBag className="w-10 h-10 text-gray-400" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                  Sua sacola está vazia
                </h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm mt-2">
                  Que tal adicionar alguns itens deliciosos?
                </p>
                <button
                  onClick={closeCart}
                  className="mt-6 text-green-600 font-bold hover:underline"
                >
                  Vou escolher algo
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {cart.items.map((item) => (
                  <div key={item.product._id} className="flex gap-4 group">
                    <img
                      src={
                        item.product.image || "https://via.placeholder.com/80"
                      }
                      alt={item.product.name}
                      className="w-20 h-20 rounded-xl object-cover shadow-sm"
                    />
                    <div className="flex-1">
                      <h4 className="text-sm font-bold text-gray-900 dark:text-white leading-tight mb-1">
                        {item.product.name}
                      </h4>
                      <p className="text-sm text-green-600 font-bold">
                        R${" "}
                        {(item.priceAtAdd * item.quantity)
                          .toFixed(2)
                          .replace(".", ",")}
                      </p>

                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center gap-3 bg-gray-50 dark:bg-gray-800 rounded-lg px-2 py-1">
                          <button
                            onClick={() => updateQuantity(item.product._id, -1)}
                            className="p-1 hover:text-green-600 transition-colors"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="text-sm font-bold min-w-[20px] text-center">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.product._id, 1)}
                            className="p-1 hover:text-green-600 transition-colors"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                        <button
                          onClick={() => removeItem(item.product._id)}
                          className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          {cart.items.length > 0 && !loading && (
            <div className="p-6 border-t border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/30">
              <div className="space-y-2 mb-6 text-sm">
                <div className="flex justify-between text-gray-500 dark:text-gray-400">
                  <span>Subtotal</span>
                  <span>R$ {subtotal.toFixed(2).replace(".", ",")}</span>
                </div>
                <div className="flex justify-between text-gray-500 dark:text-gray-400">
                  <span>Taxa de Entrega</span>
                  <span>R$ {deliveryFee.toFixed(2).replace(".", ",")}</span>
                </div>
                <div className="flex justify-between text-lg font-black text-gray-900 dark:text-white pt-2">
                  <span>Total</span>
                  <span className="text-green-600">
                    R$ {total.toFixed(2).replace(".", ",")}
                  </span>
                </div>
              </div>
              <button
                onClick={handleFinalize}
                className="w-full bg-green-600 text-white h-14 rounded-2xl font-bold text-lg hover:bg-green-700 transition-all shadow-xl shadow-green-600/20 active:scale-[0.98]"
              >
                Finalizar Pedido
              </button>
            </div>
          )}

          {/* Modal de endereço */}
          {showAddressModal && (
            <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-200">
              <div className="bg-white dark:bg-gray-900 p-6 rounded-xl max-w-md w-full">
                <h3 className="text-xl font-bold mb-4">Endereço de Entrega</h3>
                <input
                  type="text"
                  placeholder="Rua"
                  value={address.street}
                  onChange={(e) =>
                    setAddress({ ...address, street: e.target.value })
                  }
                  className="w-full p-3 mb-3 border rounded dark:bg-gray-800 dark:text-white"
                />
                <input
                  type="text"
                  placeholder="Número"
                  value={address.number}
                  onChange={(e) =>
                    setAddress({ ...address, number: e.target.value })
                  }
                  className="w-full p-3 mb-3 border rounded dark:bg-gray-800 dark:text-white"
                />
                <input
                  type="text"
                  placeholder="Bairro"
                  value={address.neighborhood}
                  onChange={(e) =>
                    setAddress({ ...address, neighborhood: e.target.value })
                  }
                  className="w-full p-3 mb-3 border rounded dark:bg-gray-800 dark:text-white"
                />
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowAddressModal(false)}
                    className="flex-1 p-3 bg-red-400 rounded"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={finalizeWithAddress}
                    className="flex-1 p-3 bg-green-600 rounded"
                  >
                    Confirmar
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Modal de pagamento (após criar pedido) */}
          {paymentOrder && (
            <PaymentModal
              orderId={paymentOrder.orderId}
              total={paymentOrder.total}
              onSuccess={onPaymentDone}
              onClose={() => {
                setPaymentOrder(null);
                fetchCart();
                closeCart();
                toast.success("Pedido criado. Você pode pagar depois em Meus pedidos.");
                setLocation("/my-orders");
              }}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default CartSidebar;
