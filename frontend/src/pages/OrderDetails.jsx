import { useState, useEffect, useCallback } from 'react';
import { Link, useParams } from 'wouter';
import api, { cancelOrder, getOrderReview, createOrderReview } from '../lib/api';
import toast from 'react-hot-toast';
import { Clock, Package, Truck, CheckCircle, XCircle, MapPin, DollarSign, AlertTriangle, ArrowLeft, LogIn, RotateCcw, Star } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import AuthModal from '../components/AuthModal';
import ConfirmCancelModal from '../components/ConfirmCancelModal';
import OrderDetailsSkeleton from '../components/OrderDetailsSkeleton';
import { getStatusIcon, getStatusText } from '../utils/orderStatus';
import { useOrderStatusSocket } from '../hooks/useOrderStatusSocket';
import { useAuth } from '../context/AuthContext';

export default function OrderDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [canceling, setCanceling] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [review, setReview] = useState(null);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadOrder = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(`/orders/${id}`);
      setOrder(res.data);
    } catch (err) {
      console.error('Erro ao carregar pedido:', err);
      if (err.response?.status === 401) {
        setError('unauthorized');
        toast.error('Faça login para ver os detalhes do pedido.');
      } else {
        setError('Pedido não encontrado ou erro ao carregar.');
        toast.error('Não foi possível carregar os detalhes do pedido.');
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  // Carregar avaliação quando pedido entregue
  useEffect(() => {
    if (!order?.id && !order?._id) return;
    if (order?.status !== 'delivered') return;
    getOrderReview(order._id || order.id)
      .then((res) => setReview(res.data))
      .catch(() => setReview(null));
  }, [order?._id, order?.id, order?.status]);

  useEffect(() => {
    if (user && error === 'unauthorized') {
      setError(null);
      loadOrder();
    }
  }, [user, error, loadOrder]);

  const handleOrderStatusUpdated = useCallback((updatedOrder) => {
    setOrder((prev) =>
      prev && String(prev._id) === String(updatedOrder._id) ? updatedOrder : prev
    );
  }, []);

  useOrderStatusSocket(user?._id, { onOrderUpdated: handleOrderStatusUpdated });

  const handleCancelOrder = async () => {
    setCanceling(true);
    try {
      await cancelOrder(id);
      setOrder(prev => ({ ...prev, status: 'cancelled' }));
      setShowCancelModal(false);
      toast.success('Pedido cancelado com sucesso!');
    } catch (err) {
      console.error('Erro ao cancelar:', err);
      toast.error('Não foi possível cancelar o pedido.');
    } finally {
      setCanceling(false);
    }
  };

  const handleRetry = () => {
    setError(null);
    loadOrder();
  };

  const handleSubmitReview = async () => {
    setSubmittingReview(true);
    try {
      const res = await createOrderReview(order._id, { rating: reviewRating, comment: reviewComment });
      setReview(res.data);
      setShowReviewModal(false);
      setReviewComment('');
      setReviewRating(5);
      toast.success('Avaliação enviada! Obrigado.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erro ao enviar avaliação.');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-[#0c0c0c]">
        <Header />
        <OrderDetailsSkeleton />
        <Footer />
      </div>
    );
  }

  if (error === 'unauthorized') {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-[#0c0c0c]">
        <Header />
        <main className="flex-1 flex flex-col items-center justify-center text-center px-4">
          <Package className="w-16 h-16 text-gray-400 dark:text-gray-500 mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Faça login para ver os detalhes do pedido</h1>
          <p className="text-gray-600 dark:text-gray-400 mb-6">Você precisa estar logado para acessar esta página.</p>
          <button
            onClick={() => setIsAuthModalOpen(true)}
            className="inline-flex items-center gap-2 bg-green-600 text-white px-6 py-3 rounded-full font-medium hover:bg-green-700 transition"
          >
            <LogIn className="w-5 h-5" />
            Fazer login
          </button>
          <Link href="/" className="mt-4">
            <button className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 text-sm font-medium">
              Ir para página inicial
            </button>
          </Link>
        </main>
        <Footer />
        <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-[#0c0c0c]">
        <Header />
        <main className="flex-1 flex flex-col items-center justify-center text-center px-4">
          <XCircle className="w-16 h-16 text-red-500 mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Pedido não encontrado</h1>
          <p className="text-gray-600 dark:text-gray-400 mb-6">{error || 'Tente novamente mais tarde.'}</p>
          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={handleRetry}
              className="inline-flex items-center justify-center gap-2 bg-gray-700 dark:bg-gray-600 text-white px-6 py-3 rounded-full font-medium hover:bg-gray-600 dark:hover:bg-gray-500 transition"
            >
              <RotateCcw className="w-5 h-5" />
              Tentar novamente
            </button>
            <Link href="/my-orders">
              <button className="bg-green-600 text-white px-6 py-3 rounded-full font-medium hover:bg-green-700 transition">
                Voltar para Meus Pedidos
              </button>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const statusSequence = ['pending', 'preparing', 'delivering', 'delivered'];
  const currentIndex = statusSequence.indexOf(order.status);
  const isCancelled = order.status === 'cancelled';

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-[#0c0c0c]">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8 max-w-4xl">
      {/* Botão Voltar no topo */}
      <div className="mb-6">
        <Link href="/my-orders">
          <button className="flex items-center gap-2 text-green-600 hover:text-green-700 dark:text-green-400 dark:hover:text-green-300 font-medium text-lg">
            <ArrowLeft className="w-5 h-5" />
            Voltar para Meus Pedidos
          </button>
        </Link>
      </div>

      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
        Pedido #{order.displayId || order._id?.toString().slice(-6)}
      </h1>
      {order.createdAt && (
        <p className="text-gray-500 dark:text-gray-400 mb-8">
          Pedido feito em {new Date(order.createdAt).toLocaleDateString('pt-BR')} às{' '}
          {new Date(order.createdAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
        </p>
      )}
      {!order.createdAt && <div className="mb-8" />}

      {/* Timeline visual de status */}
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-md p-6 mb-8 border border-gray-200 dark:border-gray-800">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
          {getStatusIcon(order.status, 'w-8 h-8')}
          Status do Pedido: {getStatusText(order.status)}
        </h2>

        {isCancelled ? (
          <div className="text-center py-6">
            <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <p className="text-lg font-medium text-red-600 dark:text-red-400">
              Este pedido foi cancelado.
            </p>
          </div>
        ) : (
          <>
          <div className="relative">
            {/* Linha de progresso */}
            <div className="absolute top-6 left-0 right-0 h-1 bg-gray-200 dark:bg-gray-700">
              <div
                className="h-full bg-green-600 transition-all duration-500"
                style={{ width: `${(currentIndex / (statusSequence.length - 1)) * 100}%` }}
              ></div>
            </div>

            {/* Ícones e labels */}
            <div className="flex justify-between relative">
              {statusSequence.map((step, index) => (
                <div key={step} className="flex flex-col items-center">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center border-4 ${
                      index <= currentIndex
                        ? 'bg-green-600 border-green-600 text-white'
                        : 'bg-gray-200 dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-500'
                    }`}
                  >
                    {index === 0 ? <Clock className="w-6 h-6" /> :
                     index === 1 ? <Package className="w-6 h-6" /> :
                     index === 2 ? <Truck className="w-6 h-6" /> :
                     <CheckCircle className="w-6 h-6" />}
                  </div>
                  <p className={`mt-2 text-sm font-medium text-center ${
                    index <= currentIndex ? 'text-green-600 dark:text-green-400' : 'text-gray-500 dark:text-gray-400'
                  }`}>
                    {getStatusText(step)}
                  </p>
                </div>
              ))}
            </div>
          </div>
          {(order.estimatedMinutes && ['preparing', 'delivering'].includes(order.status)) && (
            <p className="mt-6 text-center text-gray-600 dark:text-gray-400">
              Previsão de entrega: ~{order.estimatedMinutes} min
            </p>
          )}
          {order.paymentStatus && (
            <p className="mt-4 text-center">
              <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${
                order.paymentStatus === 'paid'
                  ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                  : order.paymentStatus === 'failed'
                    ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                    : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
              }`}>
                {order.paymentStatus === 'paid' ? 'Pago' : order.paymentStatus === 'failed' ? 'Pagamento falhou' : 'Pagamento pendente'}
              </span>
            </p>
          )}
          </>
        )}
      </div>

      {/* Avaliação (só se entregue) */}
      {order.status === 'delivered' && (
        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-md p-6 mb-8 border border-gray-200 dark:border-gray-800">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Sua avaliação</h3>
          {review ? (
            <div className="flex items-center gap-2 text-amber-500">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star key={i} className={`w-6 h-6 ${i <= review.rating ? 'fill-current' : ''}`} />
              ))}
              <span className="text-gray-600 dark:text-gray-400 ml-2">{review.rating}/5</span>
              {review.comment && <p className="w-full mt-2 text-gray-600 dark:text-gray-400">{review.comment}</p>}
            </div>
          ) : (
            <button
              onClick={() => setShowReviewModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-amber-500 text-white rounded-lg font-medium hover:bg-amber-600 transition"
            >
              <Star className="w-5 h-5" />
              Avaliar este pedido
            </button>
          )}
        </div>
      )}

      {/* Botão Cancelar (só se pending) */}
      {order.status === 'pending' && (
        <div className="mb-8">
          <button
            onClick={() => setShowCancelModal(true)}
            disabled={canceling}
            className={`flex items-center gap-2 px-6 py-3 rounded-full font-medium transition-all ${
              canceling
                ? 'bg-gray-400 text-gray-700 cursor-not-allowed'
                : 'bg-red-600 hover:bg-red-700 text-white'
            }`}
          >
            <AlertTriangle className="w-5 h-5" />
            {canceling ? 'Cancelando...' : 'Cancelar Pedido'}
          </button>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
            Você pode cancelar enquanto o pedido estiver pendente.
          </p>
        </div>
      )}

      {order.storeNotes && order.storeNotes.trim() && (
        <div className="bg-amber-50 dark:bg-amber-900/20 rounded-xl p-4 mb-8 border border-amber-200 dark:border-amber-800">
          <p className="text-sm font-medium text-amber-800 dark:text-amber-200 mb-1">Observação da loja</p>
          <p className="text-gray-700 dark:text-gray-300">{order.storeNotes}</p>
        </div>
      )}

      {/* Loja */}
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-md p-6 mb-8 border border-gray-200 dark:border-gray-800">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Loja</h3>
        {order.store && (order.store._id || order.store) ? (
          <Link href={`/store/${order.store._id || order.store}`}>
            <div className="flex items-center gap-4 transition-opacity hover:opacity-80 cursor-pointer group">
              <img
                src={order.storeImage || order.store?.image || 'https://via.placeholder.com/64?text=Loja'}
                alt={order.store?.name || 'Loja'}
                className="w-16 h-16 rounded-full object-cover border border-gray-200 dark:border-gray-700"
              />
              <div>
                <p className="font-medium text-gray-900 dark:text-white group-hover:underline">{order.store?.name || 'Loja'}</p>
              </div>
            </div>
          </Link>
        ) : (
          <div className="flex items-center gap-4">
            <img
              src={order.storeImage || order.store?.image || 'https://via.placeholder.com/64?text=Loja'}
              alt={order.store?.name || 'Loja'}
              className="w-16 h-16 rounded-full object-cover border border-gray-200 dark:border-gray-700"
            />
            <div>
              <p className="font-medium text-gray-900 dark:text-white">{order.store?.name || 'Loja'}</p>
            </div>
          </div>
        )}
      </div>

      {/* Itens */}
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-md p-6 mb-8 border border-gray-200 dark:border-gray-800">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Itens do Pedido</h3>
        <div className="space-y-6">
          {order.items.map((item, index) => (
            <div key={index} className="flex gap-4 border-b border-gray-200 dark:border-gray-800 pb-6 last:border-b-0 last:pb-0">
              <img
                src={item.image || 'https://via.placeholder.com/80?text=Produto'}
                alt={item.name}
                className="w-20 h-20 rounded-lg object-cover border border-gray-200 dark:border-gray-700"
              />
              <div className="flex-1">
                <h4 className="font-medium text-gray-900 dark:text-white">{item.name}</h4>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Quantidade: {item.quantity} × R$ {item.price.toFixed(2).replace('.', ',')}
                </p>
                <p className="text-sm font-medium text-green-600 dark:text-green-400 mt-1">
                  Subtotal: R$ {(item.price * item.quantity).toFixed(2).replace('.', ',')}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Endereço */}
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-md p-6 mb-8 border border-gray-200 dark:border-gray-800">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <MapPin className="w-5 h-5 text-green-600" />
          Endereço de Entrega
        </h3>
        <p className="text-gray-700 dark:text-gray-300">
          {[
            `${order.deliveryAddress?.street || 'Não informado'}, ${order.deliveryAddress?.number || 'S/N'}`,
            order.deliveryAddress?.neighborhood,
            order.deliveryAddress?.city && order.deliveryAddress?.country
              ? `${order.deliveryAddress.city}, ${order.deliveryAddress.country}`
              : order.deliveryAddress?.city || order.deliveryAddress?.country,
          ]
            .filter(Boolean)
            .join(' — ')}
        </p>
        {order.deliveryAddress?.reference && order.deliveryAddress.reference.trim() && (
          <p className="text-gray-500 dark:text-gray-400 mt-2">Referência: {order.deliveryAddress.reference}</p>
        )}
      </div>

      {/* Resumo */}
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-md p-6 border border-gray-200 dark:border-gray-800">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-green-600" />
          Resumo Financeiro
        </h3>
        <div className="space-y-3">
          <div className="flex justify-between text-gray-700 dark:text-gray-300">
            <span>Subtotal</span>
            <span>R$ {order.subtotal.toFixed(2).replace('.', ',')}</span>
          </div>
          <div className="flex justify-between text-gray-700 dark:text-gray-300">
            <span>Taxa de Entrega</span>
            <span>R$ {order.deliveryFee.toFixed(2).replace('.', ',')}</span>
          </div>
          <div className="flex justify-between font-bold text-lg border-t border-gray-200 dark:border-gray-800 pt-3 mt-3">
            <span>Total</span>
            <span className="text-green-600">R$ {order.total.toFixed(2).replace('.', ',')}</span>
          </div>
        </div>
      </div>

      {/* Modal de avaliação */}
      {showReviewModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[200] p-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl max-w-md w-full p-6 shadow-xl">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Avaliar pedido</h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">Como foi sua experiência?</p>
            <div className="flex gap-2 mb-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setReviewRating(i)}
                  className="p-2 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-amber-50 dark:hover:bg-gray-800 transition"
                >
                  <Star className={`w-8 h-8 ${i <= reviewRating ? 'fill-amber-500 text-amber-500' : 'text-gray-400'}`} />
                </button>
              ))}
            </div>
            <textarea
              placeholder="Comentário (opcional)"
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value.slice(0, 500))}
              className="w-full p-3 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white mb-4 resize-none"
              rows={3}
            />
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowReviewModal(false)}
                className="flex-1 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-medium"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSubmitReview}
                disabled={submittingReview}
                className="flex-1 py-2 rounded-lg bg-amber-500 text-white font-medium hover:bg-amber-600 disabled:opacity-50"
              >
                {submittingReview ? 'Enviando...' : 'Enviar'}
              </button>
            </div>
          </div>
        </div>
      )}

      </main>
      <Footer />
      <ConfirmCancelModal
        isOpen={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        onConfirm={handleCancelOrder}
        loading={canceling}
      />
    </div>
  );
}