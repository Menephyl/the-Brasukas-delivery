import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import Store from '../models/Store.js';
import Notification from '../models/Notification.js';
import { sanitizeDeliveryAddress } from '../utils/sanitizeDeliveryAddress.js';

const STATUS_MAP = {
  pending: 'Pendente',
  preparing: 'Em Preparação',
  delivering: 'Em Entrega',
  delivered: 'Entregue',
  cancelled: 'Cancelado',
};

const VALID_STATUSES = ['pending', 'preparing', 'delivering', 'delivered', 'cancelled'];

/**
 * Lista pedidos do usuário com suporte opcional a paginação e filtro por status.
 * @param {string} userId - ID do usuário
 * @param {object} options - { limit?, skip?, status? }
 * @returns {Promise<Order[] | { orders: Order[], total: number }>}
 *   Sem limit/skip: retorna array. Com limit/skip: retorna { orders, total }.
 */
export async function getOrdersByUser(userId, options = {}) {
  const { limit: limitRaw, skip: skipRaw, status } = options;
  const hasPagination = limitRaw !== undefined || skipRaw !== undefined;

  const filter = { user: userId };
  if (status && VALID_STATUSES.includes(status)) {
    filter.status = status;
  }

  const query = Order.find(filter)
    .sort({ createdAt: -1 })
    .populate('store', 'name image')
    .select('-__v');

  if (hasPagination) {
    const limit = Math.min(Math.max(0, parseInt(limitRaw, 10) || 20), 50);
    const skip = Math.max(0, parseInt(skipRaw, 10) || 0);
    const [orders, total] = await Promise.all([
      query.clone().limit(limit).skip(skip),
      Order.countDocuments(filter),
    ]);
    return { orders, total };
  }

  return query;
}

/**
 * Obtém um pedido por ID, desde que pertença ao usuário.
 * @param {string} orderId - ID do pedido
 * @param {string} userId - ID do usuário
 * @returns {Promise<import('mongoose').Document|null>} Documento ou null se não encontrado
 */
export async function getOrderByIdForUser(orderId, userId) {
  const order = await Order.findOne({ _id: orderId, user: userId })
    .populate('store', 'name image')
    .populate('user', 'name email');
  return order ?? null;
}

/**
 * Cria um pedido a partir do carrinho do usuário.
 * Usa transação para garantir atomicidade (order + cart + notification).
 * @param {string} userId - ID do usuário
 * @param {object} rawDeliveryAddress - deliveryAddress do body (será sanitizado)
 * @returns {{ order: Order, notification: Notification, storeId: string }}
 */
export async function createOrderFromCart(userId, rawDeliveryAddress) {
  const cart = await Cart.findOne({ user: userId }).populate({
    path: 'items.product',
    populate: { path: 'store', select: 'name image' },
  });

  if (!cart || cart.items.length === 0) {
    const err = new Error('Carrinho vazio ou não encontrado');
    err.statusCode = 400;
    throw err;
  }

  const firstProduct = cart.items[0].product;
  if (!firstProduct || !firstProduct.store) {
    const err = new Error('Loja não encontrada nos itens do carrinho');
    err.statusCode = 400;
    throw err;
  }

  const storeId = firstProduct.store._id.toString();
  const store = await Store.findById(storeId).select('image commissionRate');
  if (!store) {
    const err = new Error('Loja não encontrada');
    err.statusCode = 400;
    throw err;
  }

  const subtotal = cart.items.reduce(
    (acc, item) => acc + item.priceAtAdd * item.quantity,
    0
  );
  const deliveryFee = 5.0;
  const total = subtotal + deliveryFee;

  const orderItems = cart.items.map((item) => ({
    product: item.product._id,
    name: item.product.name,
    image: item.product.image,
    quantity: item.quantity,
    price: item.priceAtAdd,
  }));

  const deliveryAddress = sanitizeDeliveryAddress(rawDeliveryAddress);

  const order = new Order({
    user: userId,
    store: storeId,
    storeImage: firstProduct.store.image,
    items: orderItems,
    subtotal,
    deliveryFee,
    total,
    deliveryAddress,
    status: 'pending',
    paymentStatus: 'pending',
  });

  const notification = new Notification({
    user: userId,
    title: 'Pedido Criado!',
    message: `Seu pedido #${order._id.toString().slice(-6)} foi recebido com sucesso! Acompanhe o andamento.`,
    type: 'order_update',
    relatedId: order._id,
  });

  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      await order.save({ session });
      cart.items = [];
      await cart.save({ session });
      await notification.save({ session });
    });
  } catch (txErr) {
    if (process.env.NODE_ENV === 'development') {
      console.error('Erro na transação ao criar pedido:', txErr);
    }
    throw txErr;
  } finally {
    session.endSession();
  }

  return { order, notification, storeId };
}

/**
 * Atualiza o status de um pedido (loja/entregador).
 * Valida transições; cria notificação para o cliente.
 * @param {object} orderDoc - Documento do Order (já carregado e autorizado)
 * @param {string} newStatus - Novo status
 * @returns {{ order: Order, notification: Notification }}
 */
export async function updateOrderStatus(orderDoc, newStatus) {
  if (!VALID_STATUSES.includes(newStatus)) {
    const err = new Error('Status inválido');
    err.statusCode = 400;
    throw err;
  }

  if (orderDoc.status === 'delivered' || orderDoc.status === 'cancelled') {
    const err = new Error('Pedido já finalizado, não pode alterar');
    err.statusCode = 400;
    throw err;
  }

  orderDoc.status = newStatus;
  await orderDoc.save();

  const statusPortugues = STATUS_MAP[newStatus] || newStatus.toUpperCase();
  const notification = new Notification({
    user: orderDoc.user,
    title: `Seu pedido #${orderDoc._id.toString().slice(-6)} atualizado`,
    message: `O status mudou para: ${statusPortugues}. Acompanhe o andamento!`,
    type: 'order_update',
    relatedId: orderDoc._id,
  });
  await notification.save();

  const updatedOrder = await Order.findById(orderDoc._id)
    .populate('store', 'name')
    .populate('user', 'name email');

  return {
    order: updatedOrder,
    notification,
  };
}

/**
 * Cancela um pedido pelo cliente (dono do pedido).
 * Só permite cancelar quando status é 'pending'.
 * @param {object} orderDoc - Documento do Order (já carregado, user === req.user._id)
 * @returns {{ order: Order, notification: Notification }}
 */
export async function cancelOrderByClient(orderDoc) {
  if (orderDoc.status !== 'pending') {
    const err = new Error('Só é possível cancelar pedidos pendentes');
    err.statusCode = 400;
    throw err;
  }

  orderDoc.status = 'cancelled';
  await orderDoc.save();

  const notification = new Notification({
    user: orderDoc.user,
    title: `Pedido #${orderDoc._id.toString().slice(-6)} cancelado`,
    message: 'Você cancelou este pedido.',
    type: 'order_update',
    relatedId: orderDoc._id,
  });
  await notification.save();

  const updatedOrder = await Order.findById(orderDoc._id)
    .populate('store', 'name')
    .populate('user', 'name email');

  return {
    order: updatedOrder,
    notification,
  };
}
