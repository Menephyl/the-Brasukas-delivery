import { Router } from 'express';
import protect from '../middlewares/auth.js';
import Order from '../models/Order.js';
import { isIbaasConfigured } from '../config/ibaas.js';
import { createPixDynamicQr } from '../services/ibaasClient.js';

const router = Router();
const webhookBase = process.env.PAYMENTS_WEBHOOK_BASE?.trim() || '';

/** GET /api/payments/config — verifica se PIX iBaaS está configurado. */
router.get('/config', (_req, res) => {
  const configured = isIbaasConfigured();
  res.json({
    pixConfigured: configured && !!webhookBase,
    message: configured
      ? webhookBase
        ? 'PIX iBaaS configurado.'
        : 'Configure PAYMENTS_WEBHOOK_BASE no .env para gerar QR PIX.'
      : 'Configure IBAAS_BASE_URL, IBAAS_USERNAME, IBAAS_PASSWORD, IBAAS_ACCOUNT_ID e IBAAS_PIX_ALIAS no .env.',
  });
});

/**
 * POST /api/orders/:id/mark-paid
 * Marca pedido como pago (apenas em desenvolvimento ou com ALLOW_MARK_PAID=true).
 * Útil até a integração PIX iBaaS estar ativa.
 */
export async function markOrderPaidHandler(req, res, next) {
  try {
    if (process.env.NODE_ENV === 'production' && process.env.ALLOW_MARK_PAID !== 'true') {
      return res.status(403).json({ message: 'Operação não disponível em produção.' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Pedido não encontrado' });
    }
    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Você não pode alterar este pedido' });
    }
    if (order.paymentStatus === 'paid') {
      return res.status(400).json({ message: 'Pedido já está pago' });
    }

    order.paymentStatus = 'paid';
    await order.save();

    res.json({ message: 'Pedido marcado como pago', order });
  } catch (err) {
    next(err);
  }
}

/** POST /api/payments/pix/create-qr — gera QR PIX dinâmico para o pedido. Só funciona quando iBaaS e PAYMENTS_WEBHOOK_BASE estão configurados. */
router.post('/pix/create-qr', protect, async (req, res, next) => {
  try {
    if (!isIbaasConfigured() || !webhookBase) {
      return res.status(503).json({
        code: 'PIX_NOT_CONFIGURED',
        message: 'Pagamento PIX não está configurado. Configure as variáveis iBaaS e PAYMENTS_WEBHOOK_BASE no .env.',
      });
    }
    const { orderId } = req.body;
    if (!orderId) {
      return res.status(400).json({ message: 'orderId é obrigatório.' });
    }
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: 'Pedido não encontrado.' });
    }
    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Você não pode gerar PIX para este pedido.' });
    }
    if (order.paymentStatus === 'paid') {
      return res.status(400).json({ message: 'Pedido já está pago.' });
    }
    const callbackAddress = `${webhookBase.replace(/\/$/, '')}/api/payments/webhook`;
    const result = await createPixDynamicQr(orderId, order.total, callbackAddress);
    order.pixTransactionId = result.transaction_id;
    await order.save();
    res.json({
      transaction_id: result.transaction_id,
      text_content: result.text_content,
      image_content: result.image_content,
      qr_code_url: result.qr_code_url,
    });
  } catch (err) {
    next(err);
  }
});

/** POST /api/payments/webhook — callback da iBaaS quando o PIX for pago. Não usa autenticação (chamado pela Inovanti). */
router.post('/webhook', async (req, res, next) => {
  try {
    const { external_identifier: orderId, transaction_id: transactionId, status } = req.body || {};
    if (!orderId) {
      return res.status(400).json({ message: 'external_identifier ausente.' });
    }
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: 'Pedido não encontrado.' });
    }
    if (order.paymentStatus === 'paid') {
      return res.json({ message: 'Pedido já estava pago.' });
    }
    order.paymentStatus = 'paid';
    if (transactionId) order.pixTransactionId = transactionId;
    await order.save();
    res.json({ message: 'Pagamento registrado.' });
  } catch (err) {
    next(err);
  }
});

export default router;
