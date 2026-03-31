import { Router } from 'express';
import mongoose from 'mongoose';
import Order from '../models/Order.js';
import protect, { requireDeliveryPerson } from '../middlewares/auth.js';
import { io } from '../index.js';

const router = Router();

// Todas as rotas exigem autenticação e role delivery_person
router.use(protect, requireDeliveryPerson);

/**
 * GET /api/delivery/available
 * Pedidos disponíveis para entrega: status preparing, paymentStatus paid, sem entregador atribuído.
 */
router.get('/available', async (req, res, next) => {
  try {
    const orders = await Order.find({
      status: 'preparing',
      paymentStatus: 'paid',
      assignedTo: null,
    })
      .populate('store', 'name image address')
      .populate('user', 'name phone')
      .sort({ createdAt: 1 })
      .lean();
    res.json(orders);
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/delivery/orders/:id/accept
 * Entregador aceita a corrida: atribui a si e coloca status delivering.
 */
router.post('/orders/:id/accept', async (req, res, next) => {
  try {
    const id = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'ID do pedido inválido' });
    }
    const order = await Order.findOne({
      _id: id,
      status: 'preparing',
      paymentStatus: 'paid',
      assignedTo: null,
    });
    if (!order) {
      return res.status(404).json({ message: 'Pedido não disponível para entrega' });
    }
    order.assignedTo = req.user._id;
    order.status = 'delivering';
    await order.save();

    const storeId = order.store.toString();
    io.to(`store_${storeId}`).emit('orderStatusUpdated', {
      _id: order._id,
      status: order.status,
      assignedTo: order.assignedTo,
    });
    io.to(`user_${order.user}`).emit('newNotification', {
      title: 'Entregador a caminho',
      message: 'Seu pedido está em entrega.',
      createdAt: new Date(),
      read: false,
      relatedId: order._id,
    });

    const populated = await Order.findById(order._id)
      .populate('store', 'name image address')
      .populate('user', 'name phone')
      .populate('assignedTo', 'name');
    res.json(populated);
  } catch (err) {
    next(err);
  }
});

/**
 * PATCH /api/delivery/orders/:id/status
 * Body: { status: 'delivering' | 'delivered' }
 * Só o entregador atribuído pode alterar; delivered finaliza a corrida.
 */
router.patch('/orders/:id/status', async (req, res, next) => {
  try {
    const id = req.params.id;
    const { status } = req.body;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'ID do pedido inválido' });
    }
    if (!['delivering', 'delivered'].includes(status)) {
      return res.status(400).json({ message: 'Status deve ser delivering ou delivered' });
    }
    const order = await Order.findOne({ _id: id, assignedTo: req.user._id });
    if (!order) {
      return res.status(404).json({ message: 'Pedido não encontrado ou você não é o entregador' });
    }
    order.status = status;
    await order.save();

    const storeId = order.store.toString();
    io.to(`store_${storeId}`).emit('orderStatusUpdated', {
      _id: order._id,
      status: order.status,
    });
    if (status === 'delivered') {
      io.to(`user_${order.user}`).emit('newNotification', {
        title: 'Pedido entregue',
        message: 'Seu pedido foi entregue. Obrigado!',
        createdAt: new Date(),
        read: false,
        relatedId: order._id,
      });
    }

    const populated = await Order.findById(order._id)
      .populate('store', 'name image')
      .populate('user', 'name phone')
      .populate('assignedTo', 'name');
    res.json(populated);
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/delivery/my-deliveries
 * Corridas atribuídas ao entregador logado (delivering ou delivered).
 */
router.get('/my-deliveries', async (req, res, next) => {
  try {
    const orders = await Order.find({ assignedTo: req.user._id })
      .populate('store', 'name image address')
      .populate('user', 'name phone')
      .sort({ createdAt: -1 })
      .lean();
    res.json(orders);
  } catch (err) {
    next(err);
  }
});

export default router;
