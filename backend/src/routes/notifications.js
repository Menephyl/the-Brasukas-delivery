import { Router } from 'express';
import Notification from '../models/Notification.js';
import protect from '../middlewares/auth.js';

const router = Router();

// GET /api/notifications - Lista notificações do usuário
router.get('/', protect, async (req, res) => {
  try {
    const notifications = await Notification.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(20)
      .select('-__v');

    const unreadCount = await Notification.countDocuments({
      user: req.user._id,
      read: false,
    });

    res.json({
      notifications,
      unreadCount,
    });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao listar notificações', error: error.message });
  }
});

// PATCH /api/notifications/:id/read - Marca uma como lida
router.patch('/:id/read', protect, async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { read: true },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ message: 'Notificação não encontrada' });
    }

    res.json({ message: 'Notificação marcada como lida', notification });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao marcar como lida', error: error.message });
  }
});

// PATCH /api/notifications/read-all - Marca todas como lidas
router.patch('/read-all', protect, async (req, res) => {
  try {
    await Notification.updateMany(
      { user: req.user._id, read: false },
      { read: true }
    );

    res.json({ message: 'Todas notificações marcadas como lidas' });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao marcar todas como lidas', error: error.message });
  }
});

export default router;