/**
 * Validação do body de POST /orders.
 * Aceita apenas deliveryAddress (objeto opcional). Demais campos são ignorados.
 */
import { sanitizeDeliveryAddress } from '../utils/sanitizeDeliveryAddress.js';

/**
 * Valida e sanitiza o body da requisição de criação de pedido.
 * @param {object} body - req.body
 * @returns {{ valid: boolean, data?: { deliveryAddress: object }, message?: string }}
 */
export function validatePostOrder(body) {
  if (!body || typeof body !== 'object') {
    return { valid: true, data: { deliveryAddress: {} } };
  }

  const raw = body.deliveryAddress;
  if (raw === undefined || raw === null) {
    return { valid: true, data: { deliveryAddress: {} } };
  }

  if (typeof raw !== 'object' || Array.isArray(raw)) {
    return { valid: false, message: 'deliveryAddress deve ser um objeto' };
  }

  const deliveryAddress = sanitizeDeliveryAddress(raw);
  return { valid: true, data: { deliveryAddress } };
}
