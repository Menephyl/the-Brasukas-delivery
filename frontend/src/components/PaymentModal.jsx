import React, { useState, useEffect } from "react";
import { X, QrCode, Copy, Check } from "lucide-react";
import { createPixQr, markOrderPaid } from "../lib/api";

/**
 * Modal de pagamento após criar pedido.
 * Tenta gerar QR PIX via iBaaS. Se as credenciais não estiverem configuradas (503),
 * exibe fallback: mensagem + "Ver meus pedidos" e em dev "Marcar como pago".
 */
export default function PaymentModal({ orderId, total, onSuccess, onClose }) {
  const [loading, setLoading] = useState(true);
  const [pixData, setPixData] = useState(null);
  const [notConfigured, setNotConfigured] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [markingPaid, setMarkingPaid] = useState(false);
  const [message, setMessage] = useState("");
  const isDev = import.meta.env.DEV;

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await createPixQr(orderId);
        if (!cancelled && res.data) {
          setPixData({
            text_content: res.data.text_content,
            image_content: res.data.image_content,
            transaction_id: res.data.transaction_id,
          });
        }
      } catch (err) {
        if (cancelled) return;
        const data = err.response?.data;
        if (err.response?.status === 503 && data?.code === "PIX_NOT_CONFIGURED") {
          setNotConfigured(true);
        } else {
          setError(data?.message || "Erro ao gerar QR PIX.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [orderId]);

  const handleCopyCode = async () => {
    if (!pixData?.text_content) return;
    try {
      await navigator.clipboard.writeText(pixData.text_content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (_) {
      setMessage("Não foi possível copiar.");
    }
  };

  const handleMarkPaid = async () => {
    setMarkingPaid(true);
    setMessage("");
    try {
      await markOrderPaid(orderId);
      onSuccess();
    } catch (err) {
      setMessage(err.response?.data?.message || "Erro ao marcar como pago.");
    }
    setMarkingPaid(false);
  };

  const showFallback = notConfigured || error || (!loading && !pixData);

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-200 p-4">
      <div className="bg-white dark:bg-gray-900 rounded-2xl max-w-md w-full shadow-xl max-h-[90vh] overflow-y-auto flex flex-col">
        <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">
            Pagamento PIX
          </h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>
        <div className="p-6 space-y-4">
          <p className="text-center text-gray-700 dark:text-gray-300">
            Valor: <strong>R$ {Number(total).toFixed(2).replace(".", ",")}</strong>
          </p>

          {loading && (
            <p className="text-center text-gray-500 dark:text-gray-400">
              Gerando QR PIX…
            </p>
          )}

          {pixData && !showFallback && (
            <>
              <div className="flex justify-center">
                <div className="p-3 bg-white rounded-xl border border-gray-200 dark:border-gray-700">
                  {pixData.image_content ? (
                    <img
                      src={`data:image/png;base64,${pixData.image_content}`}
                      alt="QR Code PIX"
                      className="w-48 h-48"
                    />
                  ) : (
                    <QrCode className="w-48 h-48 text-green-600 dark:text-green-400" />
                  )}
                </div>
              </div>
              <p className="text-sm text-center text-gray-600 dark:text-gray-400">
                Escaneie o QR Code ou copie o código abaixo no app do seu banco.
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  readOnly
                  value={pixData.text_content}
                  className="flex-1 text-xs p-2 rounded-lg bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 truncate"
                />
                <button
                  onClick={handleCopyCode}
                  className="p-2 rounded-lg bg-green-600 text-white hover:bg-green-700 flex items-center gap-1"
                  title="Copiar código"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copied ? "Copiado" : "Copiar"}
                </button>
              </div>
              <p className="text-xs text-center text-gray-500 dark:text-gray-400">
                O pagamento será confirmado em até alguns minutos.
              </p>
              <button
                onClick={onSuccess}
                className="w-full py-3 rounded-xl bg-green-600 text-white font-bold hover:bg-green-700"
              >
                Ver meus pedidos
              </button>
            </>
          )}

          {showFallback && !loading && (
            <>
              <div className="flex justify-center">
                <div className="p-4 bg-gray-100 dark:bg-gray-800 rounded-2xl">
                  <QrCode className="w-16 h-16 text-green-600 dark:text-green-400" />
                </div>
              </div>
              <p className="text-sm text-center text-gray-500 dark:text-gray-400">
                {notConfigured
                  ? "Pagamento via PIX (Inovanti iBaaS) será ativado quando as credenciais forem configuradas no servidor. Por enquanto você pode ver o pedido e, em desenvolvimento, marcar como pago."
                  : error || "Não foi possível gerar o QR PIX. Você pode ver o pedido e, em desenvolvimento, marcar como pago."}
              </p>
              {message && (
                <p className="text-sm text-red-600 dark:text-red-400 text-center">{message}</p>
              )}
              <div className="flex flex-col gap-2 pt-2">
                <button
                  onClick={onSuccess}
                  className="w-full py-3 rounded-xl bg-green-600 text-white font-bold hover:bg-green-700"
                >
                  Ver meus pedidos
                </button>
                {isDev && (
                  <button
                    onClick={handleMarkPaid}
                    disabled={markingPaid}
                    className="w-full py-3 rounded-xl border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50"
                  >
                    {markingPaid ? "Marcando…" : "Marcar como pago (dev)"}
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
