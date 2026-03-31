import { Router } from 'express';
import mongoose from 'mongoose';
import protect from '../middlewares/auth.js';
import Store from '../models/Store.js';
import Order from '../models/Order.js';
import CashRegisterSession from '../models/CashRegisterSession.js';
import { getStoreDashboard, recalcStoreMetricsInternal } from '../controllers/storeController.js';
import { updateOrderStatus } from '../services/orderService.js';
import { io } from '../index.js';

const router = Router();

// Middleware: só dono da loja
const onlyStoreOwner = (req, res, next) => {
  if (req.user.role !== 'store_owner') {
    return res.status(403).json({ message: 'Acesso permitido apenas para lojistas' });
  }
  next();
};

// GET /api/store-dashboard/dashboard
router.get('/', protect, getStoreDashboard);

// GET /api/store-dashboard/financial — resumo financeiro (receita paga/pendente) com filtro de período. Query: from, to (YYYY-MM-DD).
router.get('/financial', protect, onlyStoreOwner, async (req, res) => {
  try {
    const store = await Store.findOne({ owner: req.user._id });
    if (!store) {
      return res.status(404).json({ message: 'Loja não encontrada' });
    }

    const fromStr = req.query.from ? String(req.query.from).trim() : null;
    const toStr = req.query.to ? String(req.query.to).trim() : null;
    const dateOnly = /^\d{4}-\d{2}-\d{2}$/;
    let startDate = null;
    let endDate = null;
    if (fromStr && dateOnly.test(fromStr)) {
      startDate = new Date(fromStr + 'T00:00:00.000Z');
    }
    if (toStr && dateOnly.test(toStr)) {
      endDate = new Date(toStr + 'T23:59:59.999Z');
    }
    // Default: últimos 30 dias
    if (!endDate) {
      endDate = new Date();
      endDate.setHours(23, 59, 59, 999);
    }
    if (!startDate) {
      startDate = new Date(endDate);
      startDate.setDate(startDate.getDate() - 30);
      startDate.setHours(0, 0, 0, 0);
    }
    if (startDate > endDate) {
      [startDate, endDate] = [endDate, startDate];
    }

    const matchBase = {
      store: store._id,
      status: { $ne: 'cancelled' },
      createdAt: { $gte: startDate, $lte: endDate },
    };

    const [paid, pending, daily] = await Promise.all([
      Order.aggregate([
        { $match: { ...matchBase, paymentStatus: 'paid' } },
        {
          $group: {
            _id: null,
            revenue: { $sum: '$total' },
            count: { $sum: 1 },
          },
        },
      ]),
      Order.aggregate([
        { $match: { ...matchBase, paymentStatus: 'pending' } },
        {
          $group: {
            _id: null,
            revenue: { $sum: '$total' },
            count: { $sum: 1 },
          },
        },
      ]),
      Order.aggregate([
        { $match: { ...matchBase, paymentStatus: 'paid' } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            revenue: { $sum: '$total' },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);

    const paidData = paid[0] || { revenue: 0, count: 0 };
    const pendingData = pending[0] || { revenue: 0, count: 0 };

    res.json({
      from: startDate.toISOString().slice(0, 10),
      to: endDate.toISOString().slice(0, 10),
      paidRevenue: paidData.revenue,
      paidOrders: paidData.count,
      pendingRevenue: pendingData.revenue,
      pendingOrders: pendingData.count,
      daily: daily.map((d) => ({ date: d._id, revenue: d.revenue, count: d.count })),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erro ao carregar dados financeiros' });
  }
});

// GET /api/store-dashboard/orders — aceita query: status, from, to, search, limit, skip
router.get('/orders', protect, onlyStoreOwner, async (req, res) => {
  try {
    const store = await Store.findOne({ owner: req.user._id });

    if (!store) {
      return res.status(404).json({ message: 'Loja não encontrada' });
    }

    const { status, from, to, search, limit, skip } = req.query;
    const query = { store: store._id };

    if (status) {
      const statusList = status.split(',').map((s) => s.trim()).filter(Boolean);
      if (statusList.length) query.status = { $in: statusList };
    }
    if (from || to) {
      const fromStr = from ? String(from).trim() : null;
      const toStr = to ? String(to).trim() : null;
      const dateOnly = /^\d{4}-\d{2}-\d{2}$/;
      const fromDate = fromStr && dateOnly.test(fromStr) ? new Date(fromStr + 'T00:00:00.000Z') : (fromStr ? new Date(fromStr) : null);
      const toDate = toStr && dateOnly.test(toStr) ? new Date(toStr + 'T23:59:59.999Z') : (toStr ? new Date(toStr) : null);
      const fromValid = fromDate && !Number.isNaN(fromDate.getTime());
      const toValid = toDate && !Number.isNaN(toDate.getTime());
      if (fromValid || toValid) {
        query.createdAt = {};
        if (fromValid) query.createdAt.$gte = fromDate;
        if (toValid) query.createdAt.$lte = toDate;
      }
    }
    const limitNum = Math.min(Math.max(parseInt(limit, 10) || 100, 1), 200);
    const skipNum = Math.max(parseInt(skip, 10) || 0, 0);

    // Busca por nome/telefone/endereço: user é referência, então usamos agregação com $lookup
    const searchTrimmed = search && String(search).trim();
    const term = searchTrimmed ? searchTrimmed.replace(/\s+/g, ' ').slice(0, 150) : '';
    if (term) {
      const escapedTerm = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const searchRegex = new RegExp(escapedTerm, 'i');
      // Telefone: busca por sequência de dígitos ignorando formatação (ex: "353235" encontra "(35) 3235-1234")
      const digitsOnly = term.replace(/\D/g, '');
      const phoneSearchRegex = digitsOnly.length >= 2
        ? new RegExp(digitsOnly.split('').join('\\D*'), 'i')
        : null;

      const orConditions = [
        { 'userDoc.name': searchRegex },
        { 'deliveryAddress.street': searchRegex },
        { 'deliveryAddress.neighborhood': searchRegex },
      ];
      if (phoneSearchRegex) orConditions.push({ 'userDoc.phone': phoneSearchRegex });

      const pipeline = [
        { $match: query },
        {
          $lookup: {
            from: 'users',
            localField: 'user',
            foreignField: '_id',
            as: 'userDoc',
            pipeline: [{ $project: { name: 1, phone: 1, email: 1 } }],
          },
        },
        { $unwind: { path: '$userDoc', preserveNullAndEmptyArrays: true } },
        {
          $match: {
            $or: orConditions,
          },
        },
        { $sort: { createdAt: -1 } },
        {
          $facet: {
            totalCount: [{ $count: 'count' }],
            orders: [
              { $skip: skipNum },
              { $limit: limitNum },
              { $addFields: { user: '$userDoc' } },
              { $project: { userDoc: 0 } },
            ],
          },
        },
      ];
      const [result] = await Order.aggregate(pipeline);
      const total = result?.totalCount?.[0]?.count ?? 0;
      const orders = result?.orders ?? [];
      return res.json({ orders, total });
    }

    const total = await Order.countDocuments(query);
    const orders = await Order.find(query)
      .sort({ createdAt: -1 })
      .populate('user', 'name phone email')
      .lean()
      .skip(skipNum)
      .limit(limitNum);

    res.json({ orders, total });
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.error('❌ Erro ao listar pedidos:', error);
    }
    res.status(500).json({ message: 'Erro ao listar pedidos da loja', error: error.message });
  }
});

// GET /api/store-dashboard/orders/:id — detalhe de um pedido (só da loja do usuário)
router.get('/orders/:id', protect, onlyStoreOwner, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'ID do pedido inválido' });
    }
    const store = await Store.findOne({ owner: req.user._id });
    if (!store) {
      return res.status(404).json({ message: 'Loja não encontrada' });
    }

    const order = await Order.findOne({
      _id: req.params.id,
      store: store._id,
    })
      .populate('user', 'name phone email')
      .lean();

    if (!order) {
      return res.status(404).json({ message: 'Pedido não encontrado' });
    }

    res.json(order);
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.error('❌ Erro ao buscar pedido:', error);
    }
    res.status(500).json({ message: 'Erro ao buscar pedido', error: error.message });
  }
});

// PATCH /api/store-dashboard/orders/:id/status — usa OrderService (contrato unificado)
router.patch('/orders/:id/status', protect, onlyStoreOwner, async (req, res) => {
  try {
    const { status } = req.body;

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Pedido não encontrado' });
    }

    const store = await Store.findOne({ owner: req.user._id });
    if (!store || order.store.toString() !== store._id.toString()) {
      return res.status(403).json({ message: 'Pedido não pertence à sua loja' });
    }

    const { order: updatedOrder, notification } = await updateOrderStatus(order, status);

    const metrics = await recalcStoreMetricsInternal(order.store);
    io.to(`store_${order.store}`).emit('storeMetricsUpdated', metrics);

    io.to(`user_${order.user}`).emit('newNotification', {
      title: notification.title,
      message: notification.message,
      createdAt: notification.createdAt,
      read: notification.read,
      _id: notification._id,
      relatedId: notification.relatedId,
    });

    res.json({ message: 'Status atualizado', order: updatedOrder });
  } catch (error) {
    const code = error.statusCode || 500;
    const msg = error.message || 'Erro ao atualizar status';
    res.status(code).json({ message: msg });
  }
});

// PATCH /api/store-dashboard/orders/:id — atualiza storeNotes e/ou estimatedMinutes (só da loja do usuário)
router.patch('/orders/:id', protect, onlyStoreOwner, async (req, res) => {
  try {
    const store = await Store.findOne({ owner: req.user._id });
    if (!store) {
      return res.status(404).json({ message: 'Loja não encontrada' });
    }

    const order = await Order.findOne({
      _id: req.params.id,
      store: store._id,
    });
    if (!order) {
      return res.status(404).json({ message: 'Pedido não encontrado' });
    }

    const { storeNotes, estimatedMinutes } = req.body;
    if (storeNotes !== undefined) order.storeNotes = String(storeNotes ?? '').slice(0, 2000);
    if (estimatedMinutes !== undefined) {
      const n = Number(estimatedMinutes);
      order.estimatedMinutes = Number.isNaN(n) || n < 0 ? null : Math.min(Math.floor(n), 9999);
    }

    await order.save();
    res.json({ message: 'Pedido atualizado', order });
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.error('❌ Erro ao atualizar pedido:', error);
    }
    res.status(500).json({ message: 'Erro ao atualizar pedido', error: error.message });
  }
});

// GET /api/store-dashboard/metrics — agregação MongoDB para escalabilidade
router.get('/metrics', protect, onlyStoreOwner, async (req, res) => {
  try {
    const store = await Store.findOne({ owner: req.user._id });

    if (!store) {
      return res.status(404).json({ message: 'Loja não encontrada' });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [result] = await Order.aggregate([
      { $match: { store: store._id } },
      {
        $facet: {
          all: [
            {
              $group: {
                _id: null,
                totalRevenue: { $sum: '$total' },
                totalOrders: { $sum: 1 },
              },
            },
          ],
          byStatus: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
          today: [
            { $match: { createdAt: { $gte: today } } },
            {
              $group: {
                _id: null,
                todayOrders: { $sum: 1 },
                todayRevenue: {
                  $sum: { $cond: [{ $ne: ['$status', 'cancelled'] }, '$total', 0] },
                },
                todayCancelled: {
                  $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] },
                },
              },
            },
          ],
        },
      },
    ]);

    const totalRevenue = result?.all?.[0]?.totalRevenue ?? 0;
    const totalOrders = result?.all?.[0]?.totalOrders ?? 0;
    const todayData = result?.today?.[0];
    const todayOrdersCount = todayData?.todayOrders ?? 0;
    const todayRevenue = todayData?.todayRevenue ?? 0;
    const todayCancelled = todayData?.todayCancelled ?? 0;

    const ordersByStatus = {
      pending: 0,
      preparing: 0,
      delivering: 0,
      delivered: 0,
      cancelled: 0,
    };
    (result?.byStatus ?? []).forEach(({ _id, count }) => {
      if (ordersByStatus[_id] !== undefined) ordersByStatus[_id] = count;
    });

    const averageTicket = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    res.json({
      totalRevenue,
      todayRevenue,
      todayOrders: todayOrdersCount,
      todayCancelled,
      totalOrders,
      averageTicket,
      ordersByStatus,
    });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao calcular métricas' });
  }
});

// --- Caixa (Cash Register) ---

// GET /api/store-dashboard/cash-register/current — sessão aberta da loja (ou null)
router.get('/cash-register/current', protect, onlyStoreOwner, async (req, res) => {
  try {
    const store = await Store.findOne({ owner: req.user._id });
    if (!store) {
      return res.status(404).json({ message: 'Loja não encontrada' });
    }
    const session = await CashRegisterSession.findOne({ store: store._id, status: 'open' })
      .sort({ openedAt: -1 })
      .lean();
    res.json({ session: session || null });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao obter caixa', error: error.message });
  }
});

// POST /api/store-dashboard/cash-register/open — abre caixa (cria sessão)
router.post('/cash-register/open', protect, onlyStoreOwner, async (req, res) => {
  try {
    const store = await Store.findOne({ owner: req.user._id });
    if (!store) {
      return res.status(404).json({ message: 'Loja não encontrada' });
    }
    const existing = await CashRegisterSession.findOne({ store: store._id, status: 'open' });
    if (existing) {
      return res.status(400).json({ message: 'Já existe um caixa aberto. Feche-o antes de abrir outro.' });
    }
    const session = new CashRegisterSession({
      store: store._id,
      openedAt: new Date(),
      status: 'open',
    });
    await session.save();
    res.status(201).json({ message: 'Caixa aberto', session });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao abrir caixa', error: error.message });
  }
});

// POST /api/store-dashboard/cash-register/close — fecha caixa (recalcula totais do período)
router.post('/cash-register/close', protect, onlyStoreOwner, async (req, res) => {
  try {
    const store = await Store.findOne({ owner: req.user._id });
    if (!store) {
      return res.status(404).json({ message: 'Loja não encontrada' });
    }
    const session = await CashRegisterSession.findOne({ store: store._id, status: 'open' });
    if (!session) {
      return res.status(400).json({ message: 'Não há caixa aberto para fechar.' });
    }
    const now = new Date();
    const [agg] = await Order.aggregate([
      {
        $match: {
          store: store._id,
          createdAt: { $gte: session.openedAt, $lte: now },
          status: { $ne: 'cancelled' },
        },
      },
      {
        $group: {
          _id: null,
          ordersCount: { $sum: 1 },
          totalSales: { $sum: '$total' },
        },
      },
    ]);
    session.closedAt = now;
    session.status = 'closed';
    session.ordersCount = agg?.ordersCount ?? 0;
    session.totalSales = agg?.totalSales ?? 0;
    await session.save();
    res.json({ message: 'Caixa fechado', session });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao fechar caixa', error: error.message });
  }
});

// GET /api/store-dashboard/cash-register/history — histórico de sessões (limit/skip)
router.get('/cash-register/history', protect, onlyStoreOwner, async (req, res) => {
  try {
    const store = await Store.findOne({ owner: req.user._id });
    if (!store) {
      return res.status(404).json({ message: 'Loja não encontrada' });
    }
    const limit = Math.min(Math.max(1, parseInt(req.query.limit, 10) || 20), 50);
    const skip = Math.max(0, parseInt(req.query.skip, 10) || 0);
    const sessions = await CashRegisterSession.find({ store: store._id, status: 'closed' })
      .sort({ closedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();
    const total = await CashRegisterSession.countDocuments({ store: store._id, status: 'closed' });
    res.json({ sessions, total });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao listar histórico', error: error.message });
  }
});

export default router;
