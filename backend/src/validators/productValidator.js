/**
 * Validação e sanitização de dados de produto.
 * Usado em POST e PATCH de /api/store/products.
 */

const MAX_NAME = 200;
const MAX_DESCRIPTION = 2000;
/** Base64 data URLs (upload) podem ter ~100–300k caracteres; URLs externas são menores */
const MAX_IMAGE = 500000;
const MAX_CATEGORY = 100;

/**
 * Valida e sanitiza dados para criação de produto (POST).
 * @param {object} body - req.body
 * @returns {{ valid: boolean, data?: object, message?: string }}
 */
export function validateCreateProduct(body) {
  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (!name) {
    return { valid: false, message: "Nome do produto é obrigatório" };
  }
  if (name.length > MAX_NAME) {
    return { valid: false, message: `Nome deve ter no máximo ${MAX_NAME} caracteres` };
  }

  const priceRaw = body.price;
  const price = typeof priceRaw === "number" ? priceRaw : parseFloat(priceRaw);
  if (price == null || Number.isNaN(price) || price < 0) {
    return { valid: false, message: "Preço é obrigatório e deve ser um número >= 0" };
  }

  const description =
    body.description != null
      ? String(body.description).trim().slice(0, MAX_DESCRIPTION)
      : "";
  const image =
    body.image != null
      ? String(body.image).trim().slice(0, MAX_IMAGE)
      : undefined;
  const category =
    body.category != null
      ? String(body.category).trim().slice(0, MAX_CATEGORY)
      : undefined;

  return {
    valid: true,
    data: {
      name,
      description: description || undefined,
      price: Math.round(price * 100) / 100,
      image: image || undefined,
      category: category || undefined,
    },
  };
}

/**
 * Valida e sanitiza dados para atualização de produto (PATCH).
 * Apenas campos enviados são validados e retornados.
 * @param {object} body - req.body
 * @returns {{ valid: boolean, data?: object, message?: string }}
 */
export function validateUpdateProduct(body) {
  const data = {};

  if (body.name !== undefined) {
    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (!name) {
      return { valid: false, message: "Nome não pode ser vazio" };
    }
    if (name.length > MAX_NAME) {
      return { valid: false, message: `Nome deve ter no máximo ${MAX_NAME} caracteres` };
    }
    data.name = name;
  }

  if (body.price !== undefined) {
    const priceRaw = body.price;
    const price = typeof priceRaw === "number" ? priceRaw : parseFloat(priceRaw);
    if (Number.isNaN(price) || price < 0) {
      return { valid: false, message: "Preço deve ser um número >= 0" };
    }
    data.price = Math.round(price * 100) / 100;
  }

  if (body.description !== undefined) {
    data.description = String(body.description).trim().slice(0, MAX_DESCRIPTION) || undefined;
  }

  if (body.image !== undefined) {
    data.image = String(body.image).trim().slice(0, MAX_IMAGE) || undefined;
  }

  if (body.category !== undefined) {
    data.category = String(body.category).trim().slice(0, MAX_CATEGORY) || undefined;
  }

  if (body.isAvailable !== undefined) {
    data.isAvailable = Boolean(body.isAvailable);
  }

  if (body.order !== undefined) {
    const n = Number(body.order);
    data.order = Number.isNaN(n) ? 0 : Math.max(0, Math.floor(n));
  }

  return { valid: true, data };
}

/**
 * Valida payload de reordenação: [{ id: string, order: number }].
 * @param {object} body - req.body
 * @returns {{ valid: boolean, items?: { id: string, order: number }[], message?: string }}
 */
export function validateReorderProducts(body) {
  const items = body.items ?? body;
  if (!Array.isArray(items) || items.length === 0) {
    return { valid: false, message: "items deve ser um array não vazio" };
  }
  const parsed = [];
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const id = item?.id ?? item?._id;
    if (!id || typeof id !== "string") {
      return { valid: false, message: `items[${i}]: id é obrigatório` };
    }
    const order = Number(item.order);
    parsed.push({ id: String(id).trim(), order: Number.isNaN(order) ? i : Math.max(0, Math.floor(order)) });
  }
  return { valid: true, items: parsed };
}
