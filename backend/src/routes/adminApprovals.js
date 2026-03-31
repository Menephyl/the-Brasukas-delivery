import { Router } from 'express';
import protect, { requireAdmin } from '../middlewares/auth.js';
import ApprovalRequest from '../models/ApprovalRequest.js';
import User from '../models/User.js';

const router = Router();

// GET /api/admin/approvals — lista solicitações (default: status=pending)
router.get('/approvals', protect, requireAdmin, async (req, res, next) => {
  try {
    const status = req.query.status || 'pending';
    if (!['pending', 'approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status inválido' });
    }

    const list = await ApprovalRequest.find({ status })
      .sort({ createdAt: -1 })
      .populate('user', 'name email phone createdAt')
      .populate('reviewedBy', 'name')
      .lean();

    res.json({
      message: 'Solicitações de aprovação',
      approvals: list,
    });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/admin/approvals/:id — aprovar ou rejeitar
router.patch('/approvals/:id', protect, requireAdmin, async (req, res, next) => {
  try {
    const { action, rejectionReason } = req.body;
    if (!['approve', 'reject'].includes(action)) {
      return res.status(400).json({ message: 'Ação inválida. Use approve ou reject.' });
    }

    const approval = await ApprovalRequest.findById(req.params.id);
    if (!approval) {
      return res.status(404).json({ message: 'Solicitação não encontrada' });
    }
    if (approval.status !== 'pending') {
      return res.status(400).json({ message: 'Esta solicitação já foi analisada' });
    }

    const now = new Date();

    if (action === 'approve') {
      await User.findByIdAndUpdate(approval.user, { role: approval.requestedRole });
      approval.status = 'approved';
    } else {
      approval.status = 'rejected';
      if (rejectionReason && typeof rejectionReason === 'string') {
        approval.rejectionReason = rejectionReason.trim().slice(0, 500);
      }
    }

    approval.reviewedBy = req.user._id;
    approval.reviewedAt = now;
    await approval.save();

    res.json({
      message: action === 'approve' ? 'Solicitação aprovada' : 'Solicitação rejeitada',
      approval: {
        id: approval._id,
        status: approval.status,
        reviewedAt: approval.reviewedAt,
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
