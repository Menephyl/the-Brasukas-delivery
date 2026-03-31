/**
 * Validação e sanitização de dados de loja (Store).
 * Usado em PATCH /api/stores/:id.
 * Apenas campos enviados são validados e retornados; compatível com clientes que enviam subset.
 */

const MAX_NAME = 200;
const MAX_DESCRIPTION = 2000;
const MAX_IMAGE = 500000;
const MAX_PHONE = 100;
const MAX_EMAIL = 200;
const MAX_RUC = 50;
const MAX_OPENING_HOURS_JSON = 4000;

const CATEGORY_ENUM = ['Restaurantes', 'Mercados', 'Padaria', 'Bebidas', 'Farmácia', 'Outros'];

/**
 * Normaliza address: aceita objeto (street, number, etc.) ou string (grava em street).
 * Mantém compatibilidade com quem já envia objeto.
 * @param {object|string} value
 * @returns {object|undefined}
 */
function normalizeAddress(value) {
  if (value == null) return undefined;
  if (typeof value === 'string') {
    const trimmed = value.trim().slice(0, 500);
    return trimmed ? { street: trimmed } : undefined;
  }
  if (typeof value !== 'object' || Array.isArray(value)) return undefined;
  const obj = {};
  if (value.street != null) obj.street = String(value.street).trim().slice(0, 200);
  if (value.number != null) obj.number = String(value.number).trim().slice(0, 20);
  if (value.neighborhood != null) obj.neighborhood = String(value.neighborhood).trim().slice(0, 100);
  if (value.city != null) obj.city = String(value.city).trim().slice(0, 100);
  if (value.country != null) obj.country = String(value.country).trim().slice(0, 100);
  if (value.location != null && typeof value.location === 'object') obj.location = value.location;
  return Object.keys(obj).length ? obj : undefined;
}

/**
 * Valida e sanitiza dados para atualização de loja (PATCH).
 * Só inclui em data os campos que foram enviados e passaram na validação.
 * @param {object} body - req.body
 * @returns {{ valid: boolean, data?: object, message?: string }}
 */
export function validateUpdateStore(body) {
  const data = {};

  if (body.name !== undefined) {
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    if (!name) {
      return { valid: false, message: 'Nome da loja não pode ser vazio' };
    }
    if (name.length > MAX_NAME) {
      return { valid: false, message: `Nome deve ter no máximo ${MAX_NAME} caracteres` };
    }
    data.name = name;
  }

  if (body.description !== undefined) {
    data.description = String(body.description).trim().slice(0, MAX_DESCRIPTION) || undefined;
  }

  if (body.category !== undefined) {
    const category = String(body.category).trim();
    if (!CATEGORY_ENUM.includes(category)) {
      return { valid: false, message: `Categoria deve ser uma das: ${CATEGORY_ENUM.join(', ')}` };
    }
    data.category = category;
  }

  if (body.image !== undefined) {
    data.image = String(body.image).trim().slice(0, MAX_IMAGE) || undefined;
  }

  if (body.coverImage !== undefined) {
    data.coverImage = String(body.coverImage).trim().slice(0, MAX_IMAGE) || undefined;
  }

  if (body.address !== undefined) {
    const normalized = normalizeAddress(body.address);
    if (normalized !== undefined) {
      data.address = normalized;
    }
  }

  if (body.phone !== undefined) {
    data.phone = String(body.phone).trim().slice(0, MAX_PHONE) || undefined;
  }

  if (body.isOpen !== undefined) {
    data.isOpen = Boolean(body.isOpen);
  }

  if (body.email !== undefined) {
    data.email = String(body.email).trim().slice(0, MAX_EMAIL) || undefined;
  }

  if (body.ruc !== undefined) {
    data.ruc = String(body.ruc).trim().slice(0, MAX_RUC) || undefined;
  }

  if (body.deliveryFee !== undefined) {
    const n = Number(body.deliveryFee);
    if (Number.isNaN(n) || n < 0) {
      return { valid: false, message: 'Taxa de entrega deve ser um número >= 0' };
    }
    data.deliveryFee = Math.round(n * 100) / 100;
  }

  if (body.minOrder !== undefined) {
    const n = Number(body.minOrder);
    if (Number.isNaN(n) || n < 0) {
      return { valid: false, message: 'Pedido mínimo deve ser um número >= 0' };
    }
    data.minOrder = Math.round(n * 100) / 100;
  }

  if (body.estimatedDeliveryMin !== undefined) {
    const n = Number(body.estimatedDeliveryMin);
    if (Number.isNaN(n) || n < 0) {
      return { valid: false, message: 'Tempo mínimo de entrega deve ser um número >= 0' };
    }
    data.estimatedDeliveryMin = Math.min(9999, Math.max(0, Math.floor(n)));
  }

  if (body.estimatedDeliveryMax !== undefined) {
    const n = Number(body.estimatedDeliveryMax);
    if (Number.isNaN(n) || n < 0) {
      return { valid: false, message: 'Tempo máximo de entrega deve ser um número >= 0' };
    }
    data.estimatedDeliveryMax = Math.min(9999, Math.max(0, Math.floor(n)));
  }

  if (body.openingHours !== undefined) {
    if (body.openingHours !== null && typeof body.openingHours !== 'object') {
      return { valid: false, message: 'openingHours deve ser um objeto' };
    }
    const json = JSON.stringify(body.openingHours || {});
    if (json.length > MAX_OPENING_HOURS_JSON) {
      return { valid: false, message: 'openingHours excede o tamanho permitido' };
    }
    data.openingHours = body.openingHours;
  }

  return { valid: true, data };
}
