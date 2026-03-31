import { X } from 'lucide-react';

/**
 * Modal de confirmação para cancelamento de pedido.
 * @param {boolean} isOpen - Se o modal está aberto
 * @param {() => void} onClose - Callback ao fechar
 * @param {() => void} onConfirm - Callback ao confirmar cancelamento
 * @param {boolean} loading - Se está em loading (ex: cancelando)
 */
export default function ConfirmCancelModal({ isOpen, onClose, onConfirm, loading }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center px-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={loading ? undefined : onClose}
        aria-hidden="true"
      />
      <div className="relative w-full max-w-md bg-white dark:bg-gray-900 rounded-2xl shadow-2xl p-6">
        <button
          onClick={onClose}
          disabled={loading}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 transition-colors disabled:opacity-50"
          aria-label="Fechar"
        >
          <X className="w-5 h-5" />
        </button>

        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 pr-8">
          Cancelar pedido?
        </h3>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          Tem certeza? Isso não pode ser desfeito.
        </p>

        <div className="flex gap-3">
          <button
            onClick={onClose}
            disabled={loading}
            className="flex-1 px-4 py-3 rounded-full font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition disabled:opacity-50"
          >
            Não, manter
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="flex-1 px-4 py-3 rounded-full font-medium text-white bg-red-600 hover:bg-red-700 transition disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? 'Cancelando...' : 'Sim, cancelar'}
          </button>
        </div>
      </div>
    </div>
  );
}
