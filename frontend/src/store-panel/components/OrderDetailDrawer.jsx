import React, { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { X, Phone, ChevronRight, CheckCircle, Loader2 } from "lucide-react";
import { formatAddress } from "../utils/orderUtils";

const orderShape = {
  _id: PropTypes.string.isRequired,
  status: PropTypes.string.isRequired,
  createdAt: PropTypes.oneOfType([PropTypes.string, PropTypes.instanceOf(Date)]),
  user: PropTypes.shape({
    name: PropTypes.string,
    phone: PropTypes.string,
    email: PropTypes.string,
  }),
  deliveryAddress: PropTypes.object,
  items: PropTypes.arrayOf(
    PropTypes.shape({
      quantity: PropTypes.number,
      name: PropTypes.string,
      price: PropTypes.number,
    })
  ),
  subtotal: PropTypes.number,
  deliveryFee: PropTypes.number,
  total: PropTypes.number.isRequired,
  storeNotes: PropTypes.string,
  estimatedMinutes: PropTypes.number,
};

const STATUS_LABELS = {
  pending: "Aguardando",
  preparing: "Em preparo",
  delivering: "Em entrega",
  delivered: "Concluído",
  cancelled: "Cancelado",
};

export default function OrderDetailDrawer({
  order,
  onClose,
  onUpdateStatus,
  onUpdateOrderDetails,
  isUpdating,
  isUpdatingDetails,
  onPrint,
  nextStep,
}) {
  const drawerRef = useRef(null);
  const [localNotes, setLocalNotes] = useState(order?.storeNotes ?? "");
  const [localEstimatedMin, setLocalEstimatedMin] = useState(
    order?.estimatedMinutes != null ? String(order.estimatedMinutes) : ""
  );

  useEffect(() => {
    setLocalNotes(order?.storeNotes ?? "");
    setLocalEstimatedMin(order?.estimatedMinutes != null ? String(order.estimatedMinutes) : "");
  }, [order?._id, order?.storeNotes, order?.estimatedMinutes]);

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  useEffect(() => {
    if (order && drawerRef.current) {
      const focusable = drawerRef.current.querySelector('button, [href], input');
      if (focusable) focusable.focus();
    }
  }, [order]);

  if (!order) return null;

  const userName = order.user?.name || "Cliente";
  const userPhone = order.user?.phone || null;
  const addressLine = formatAddress(order.deliveryAddress);
  const items = order.items || [];
  const isLocked = order.status === "delivered";
  const canCancel = order.status === "pending" || order.status === "preparing";

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-detail-title"
    >
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden
      />

      {/* Drawer */}
      <div
        ref={drawerRef}
        className="relative w-full max-w-md bg-[#161616] border-l border-white/10 shadow-2xl flex flex-col max-h-full overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4 border-b border-white/10 flex items-center justify-between shrink-0">
          <h2 id="order-detail-title" className="font-bold text-lg">
            Pedido #{order._id.slice(-6).toUpperCase()}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Status</p>
            <p className="font-medium text-white">{STATUS_LABELS[order.status] || order.status}</p>
          </div>

          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Data e hora</p>
            <p className="text-sm text-white">
              {new Date(order.createdAt).toLocaleString("pt-BR", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>

          {onUpdateOrderDetails && (
            <>
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Anotação da loja</p>
                <textarea
                  value={localNotes}
                  onChange={(e) => setLocalNotes(e.target.value)}
                  onBlur={() => {
                    const v = localNotes.slice(0, 2000);
                    if (v !== (order.storeNotes ?? "")) onUpdateOrderDetails(order._id, { storeNotes: v });
                  }}
                  placeholder="Notas internas (só você vê)"
                  className="w-full px-3 py-2 rounded-xl border border-white/10 bg-black/30 text-white text-sm placeholder-gray-500 focus:border-brand/50 outline-none resize-y min-h-[80px]"
                  rows={3}
                />
                {isUpdatingDetails && (
                  <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                    <Loader2 className="w-3 h-3 animate-spin" aria-hidden />
                    Salvando...
                  </p>
                )}
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Previsão de entrega</p>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={0}
                    max={9999}
                    value={localEstimatedMin}
                    onChange={(e) => setLocalEstimatedMin(e.target.value)}
                    onBlur={() => {
                      const n = localEstimatedMin.trim() === "" ? null : parseInt(localEstimatedMin, 10);
                      const valid = n == null || (Number.isNaN(n) === false && n >= 0);
                      const final = valid ? (n == null ? null : Math.min(9999, n)) : order.estimatedMinutes;
                      if (final !== order.estimatedMinutes) onUpdateOrderDetails(order._id, { estimatedMinutes: final });
                      setLocalEstimatedMin(final != null ? String(final) : "");
                    }}
                    placeholder="Ex: 30"
                    className="w-20 px-3 py-2 rounded-xl border border-white/10 bg-black/30 text-white text-sm placeholder-gray-500 focus:border-brand/50 outline-none"
                  />
                  <span className="text-gray-400 text-sm">
                    {order.estimatedMinutes != null ? `Em ${order.estimatedMinutes} min` : "min"}
                  </span>
                </div>
              </div>
            </>
          )}

          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Cliente</p>
            <p className="font-medium text-white">{userName}</p>
            {userPhone && (
              <a
                href={`tel:${userPhone.replace(/\D/g, "")}`}
                className="inline-flex items-center gap-2 mt-1 text-brand font-medium text-sm hover:underline"
              >
                <Phone className="w-4 h-4" />
                Ligar — {userPhone}
              </a>
            )}
          </div>

          {addressLine && (
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Endereço de entrega</p>
              <p className="text-sm text-white">{addressLine}</p>
            </div>
          )}

          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Itens</p>
            <ul className="space-y-1.5">
              {items.map((item, idx) => (
                <li key={idx} className="flex justify-between text-sm text-white">
                  <span>{item.quantity}x {item.name}</span>
                  <span>R$ {(item.quantity * (item.price || 0)).toFixed(2)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-2 border-t border-white/10">
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Subtotal</span>
              <span className="text-white">R$ {Number(order.subtotal).toFixed(2)}</span>
            </div>
            {order.deliveryFee != null && order.deliveryFee > 0 && (
              <div className="flex justify-between text-sm mt-1">
                <span className="text-gray-400">Entrega</span>
                <span className="text-white">R$ {Number(order.deliveryFee).toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-lg mt-2 text-white">
              <span>Total</span>
              <span>R$ {Number(order.total).toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-white/10 space-y-2 shrink-0">
          {nextStep && (
            <button
              type="button"
              onClick={() => onUpdateStatus(order._id, nextStep.status)}
              disabled={isUpdating}
              aria-label={`Avançar para ${nextStep.label}`}
              className="w-full py-2.5 px-3 rounded-xl bg-brand text-black font-bold text-sm flex items-center justify-center gap-2 hover:bg-brand/90 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isUpdating ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden />
              ) : (
                <>
                  <span>{nextStep.label}</span>
                  <ChevronRight className="w-4 h-4" aria-hidden />
                </>
              )}
            </button>
          )}
          {canCancel && (
            <button
              type="button"
              onClick={() => {
                if (window.confirm("Cancelar este pedido? O cliente pode ser notificado.")) {
                  onUpdateStatus(order._id, "cancelled");
                  onClose();
                }
              }}
              disabled={isUpdating}
              aria-label="Cancelar pedido"
              className="w-full py-2 px-3 rounded-xl border border-white/20 text-gray-400 text-sm hover:bg-white/5 hover:text-white transition-colors disabled:opacity-50"
            >
              Cancelar pedido
            </button>
          )}
          {onPrint && (
            <button
              type="button"
              onClick={() => onPrint(order)}
              className="w-full py-2 px-3 rounded-xl border border-white/20 text-gray-400 text-sm hover:bg-white/5 hover:text-white transition-colors"
            >
              Imprimir / Etiqueta
            </button>
          )}
          {isLocked && (
            <div className="flex items-center justify-center gap-1.5 py-2 text-emerald-400/80 text-xs font-medium">
              <CheckCircle className="w-4 h-4" />
              Pedido concluído
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

OrderDetailDrawer.propTypes = {
  order: PropTypes.shape(orderShape),
  onClose: PropTypes.func.isRequired,
  onUpdateStatus: PropTypes.func.isRequired,
  onUpdateOrderDetails: PropTypes.func,
  isUpdating: PropTypes.bool,
  isUpdatingDetails: PropTypes.bool,
  onPrint: PropTypes.func,
  nextStep: PropTypes.shape({
    status: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
  }),
};
