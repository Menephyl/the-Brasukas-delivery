import { Router } from 'express';
import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Review from '../models/Review.js';
import Store from '../models/Store.js';
import Notification from '../models/Notification.js';
import protect, { isStoreOwnerOfOrder } from '../middlewares/auth.js';
import { io } from '../index.js';
import { recalcStoreMetricsInternal } from '../controllers/storeController.js';
import { createOrderFromCart, updateOrderStatus, cancelOrderByClient, getOrdersByUser, getOrderByIdForUser } from '../services/orderService.js';
import { validatePostOrder } from '../validators/orderValidator.js';
import { markOrderPaidHandler } from './payments.js';

const router = Router();

// POST /api/orders - Criar pedido a partir do carrinho (body: apenas deliveryAddress opcional)
router.post('/', protect, async (req, res) => {
  try {
    const validation = validatePostOrder(req.body);
    if (!validation.valid) {
      return res.status(400).json({ message: validation.message });
    }

    const { order, notification, storeId } = await createOrderFromCart(
      req.user._id,
      validation.data.deliveryAddress
    );

    io.to(`store_${storeId}`).emit('newOrder', {
      _id: order._id,
      total: order.total,
      status: order.status,
      createdAt: order.createdAt,
      items: order.items,
    });

    const metrics = await recalcStoreMetricsInternal(storeId);
    io.to(`store_${storeId}`).emit('storeMetricsUpdated', metrics);

    const store = await Store.findById(storeId).select('owner').lean();
    if (store?.owner) {
      const storeNotif = new Notification({
        user: store.owner,
        title: 'Novo pedido',
        message: `Pedido #${order._id.toString().slice(-6).toUpperCase()} — R$ ${Number(order.total).toFixed(2)}`,
        type: 'order_update',
        relatedId: order._id,
      });
      await storeNotif.save();
      io.to(`store_${storeId}`).emit('newNotification', {
        _id: storeNotif._id,
        title: storeNotif.title,
        message: storeNotif.message,
        createdAt: storeNotif.createdAt,
        read: storeNotif.read,
        relatedId: storeNotif.relatedId,
      });
    }

    io.to(`user_${req.user._id}`).emit('newNotification', {
      title: notification.title,
      message: notification.message,
      createdAt: notification.createdAt,
      read: notification.read,
      _id: notification._id,
      relatedId: notification.relatedId,
    });

    const populatedOrder = await Order.findById(order._id)
      .populate('store', 'name image')
      .populate('user', 'name email phone');

    if (process.env.NODE_ENV === 'development') {
      console.log('✅ Pedido criado com sucesso:', {
        _id: populatedOrder._id,
        user: populatedOrder.user,
        total: populatedOrder.total,
      });
    }

    res.status(201).json({
      message: 'Pedido criado com sucesso',
      order: populatedOrder,
    });
  } catch (error) {
    const status = error.statusCode || 500;
    const msg = error.message || 'Erro ao criar pedido';
    if (process.env.NODE_ENV === 'development') {
      console.error('Erro ao criar pedido:', error);
    }
    res.status(status).json({ message: msg, error: error.message });
  }
});

// GET /api/orders - Lista pedidos do usuário
// Opcionais: ?limit=N&skip=M para paginação (retorna { orders, total })
//           ?status=xxx para filtrar por status
// Sem limit/skip: retorna array (retrocompatível)
router.get('/', protect, async (req, res) => {
  try {
    const { limit, skip, status } = req.query;
    const options = {};
    if (limit !== undefined || skip !== undefined) {
      options.limit = limit;
      options.skip = skip;
    }
    if (status !== undefined) options.status = status;

    const result = await getOrdersByUser(req.user._id, options);
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao listar pedidos', error: error.message });
  }
});

// GET /api/orders/:id/review - Review do pedido (se existir) para o usuário logado
router.get('/:id/review', protect, async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'ID do pedido inválido' });
    }
    const review = await Review.findOne({
      order: req.params.id,
      user: req.user._id,
    }).populate('user', 'name');
    if (!review) return res.status(404).json({ message: 'Avaliação não encontrada' });
    res.json(review);
  } catch (err) {
    next(err);
  }
});

// POST /api/orders/:id/review - Criar avaliação (só dono do pedido, pedido entregue, uma por pedido)
router.post('/:id/review', protect, async (req, res, next) => {
  try {
    const id = req.params.id;
    const { rating, comment } = req.body || {};
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'ID do pedido inválido' });
    }
    const numRating = typeof rating === 'number' ? rating : parseInt(rating, 10);
    if (!Number.isFinite(numRating) || numRating < 1 || numRating > 5) {
      return res.status(400).json({ message: 'Avaliação deve ser entre 1 e 5' });
    }
    const order = await Order.findOne({ _id: id, user: req.user._id });
    if (!order) {
      return res.status(404).json({ message: 'Pedido não encontrado' });
    }
    if (order.status !== 'delivered') {
      return res.status(400).json({ message: 'Só é possível avaliar pedidos entregues' });
    }
    const existing = await Review.findOne({ order: id });
    if (existing) {
      return res.status(400).json({ message: 'Este pedido já foi avaliado' });
    }
    const review = new Review({
      order: id,
      store: order.store,
      user: req.user._id,
      rating: numRating,
      comment: typeof comment === 'string' ? comment.slice(0, 500) : '',
    });
    await review.save();

    const [agg] = await Review.aggregate([
      { $match: { store: order.store } },
      { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
    ]);
    const avgRating = agg?.avg != null ? agg.avg : 0;
    const roundedRating = Math.round(avgRating * 10) / 10;
    await Store.findByIdAndUpdate(order.store, { rating: roundedRating });

    const populated = await Review.findById(review._id).populate('user', 'name');
    res.status(201).json(populated);
  } catch (err) {
    next(err);
  }
});

// GET /api/orders/:id - Detalhes de um pedido específico
router.get('/:id', protect, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'ID do pedido inválido' });
    }
    const order = await getOrderByIdForUser(req.params.id, req.user._id);

    if (!order) {
      return res.status(404).json({ message: 'Pedido não encontrado ou não pertence ao usuário' });
    }

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao obter pedido', error: error.message });
  }
});

// POST /api/orders/:id/mark-paid - Marcar como pago (dev ou ALLOW_MARK_PAID=true)
router.post('/:id/mark-paid', protect, markOrderPaidHandler);

// PATCH /api/orders/:id/cancel - Cancelamento pelo cliente (só dono do pedido, só pending)
router.patch('/:id/cancel', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Pedido não encontrado' });
    }
    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Você não pode cancelar este pedido' });
    }

    const { order: updatedOrder, notification } = await cancelOrderByClient(order);

    const metrics = await recalcStoreMetricsInternal(order.store);
    io.to(`store_${order.store}`).emit('storeMetricsUpdated', metrics);

    io.to(`user_${req.user._id}`).emit('newNotification', {
      title: notification.title,
      message: notification.message,
      createdAt: notification.createdAt,
      read: notification.read,
      _id: notification._id,
      relatedId: notification.relatedId,
    });

    const orderPayload = updatedOrder.toObject ? updatedOrder.toObject() : updatedOrder;
    io.to(`user_${req.user._id}`).emit('orderStatusUpdated', {
      orderId: updatedOrder._id,
      status: 'cancelled',
      order: orderPayload,
    });

    res.json({
      message: 'Pedido cancelado com sucesso',
      order: updatedOrder,
    });
  } catch (error) {
    const status = error.statusCode || 500;
    const msg = error.message || 'Erro ao cancelar pedido';
    res.status(status).json({ message: msg, error: error.message });
  }
});

// PATCH /api/orders/:id/status - Atualiza status (loja/entregador) — usa OrderService
router.patch('/:id/status', protect, isStoreOwnerOfOrder, async (req, res) => {
  try {
    const { status } = req.body;
    const { order, notification } = await updateOrderStatus(req.order, status);

    const metrics = await recalcStoreMetricsInternal(req.order.store);
    io.to(`store_${req.order.store}`).emit('storeMetricsUpdated', metrics);

    io.to(`user_${req.order.user}`).emit('newNotification', {
      title: notification.title,
      message: notification.message,
      createdAt: notification.createdAt,
      read: notification.read,
      _id: notification._id,
      relatedId: notification.relatedId,
    });

    const orderPayload = order.toObject ? order.toObject() : order;
    io.to(`user_${req.order.user}`).emit('orderStatusUpdated', {
      orderId: order._id,
      status,
      order: orderPayload,
    });

    res.json({
      message: `Status atualizado para ${status}`,
      order,
    });
  } catch (error) {
    const status = error.statusCode || 500;
    const msg = error.message || 'Erro ao atualizar status';
    res.status(status).json({ message: msg, error: error.message });
  }
});

export default router;
