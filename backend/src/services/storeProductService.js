/**
 * Serviço de produtos da loja (owner).
 * Centraliza lógica de CRUD e reordenação.
 */

import Product from "../models/Product.js";

function notFound(message = "Produto não encontrado") {
  const err = new Error(message);
  err.statusCode = 404;
  throw err;
}

function forbidden(message = "Produto não pertence à sua loja") {
  const err = new Error(message);
  err.statusCode = 403;
  throw err;
}

function belongsToStores(productStoreId, storeIdOrIds) {
  const ids = Array.isArray(storeIdOrIds) ? storeIdOrIds : [storeIdOrIds];
  const str = productStoreId?.toString?.() ?? productStoreId;
  return ids.some((s) => (s?.toString?.() ?? s) === str);
}

/**
 * Lista produtos da(s) loja(s) com paginação opcional.
 * @param {string | string[]} storeIdOrIds - ID da loja ou array de IDs (para usuários com múltiplas lojas)
 * @param {{ limit?: number, skip?: number }} options
 * @returns {Promise<{ products: object[], total: number } | object[]>}
 */
export async function listByStore(storeIdOrIds, options = {}) {
  const storeIds = Array.isArray(storeIdOrIds)
    ? storeIdOrIds
    : [storeIdOrIds];
  const storeFilter = storeIds.length === 1
    ? { store: storeIds[0] }
    : { store: { $in: storeIds } };

  const { limit, skip } = options;
  const hasPagination = limit !== undefined || skip !== undefined;

  if (hasPagination) {
    const limitNum = Math.min(Math.max(parseInt(limit, 10) || 50, 1), 200);
    const skipNum = Math.max(parseInt(skip, 10) || 0, 0);

    const [products, total] = await Promise.all([
      Product.find(storeFilter)
        .sort({ order: 1, createdAt: -1 })
        .skip(skipNum)
        .limit(limitNum)
        .lean(),
      Product.countDocuments(storeFilter),
    ]);
    return { products, total };
  }

  const products = await Product.find(storeFilter)
    .sort({ order: 1, createdAt: -1 })
    .lean();
  return products;
}

/**
 * Cria produto na loja.
 * @param {string} storeId
 * @param {object} data - { name, description?, price, image?, category? }
 * @returns {Promise<object>}
 */
export async function create(storeId, data) {
  const maxOrder = await Product.findOne({ store: storeId })
    .sort({ order: -1 })
    .select("order")
    .lean();
  const nextOrder = (maxOrder?.order ?? -1) + 1;

  const product = new Product({
    ...data,
    store: storeId,
    order: nextOrder,
  });
  await product.save();
  return product;
}

/**
 * Atualiza produto.
 * @param {string} productId
 * @param {string} storeId
 * @param {object} data
 * @returns {Promise<object>}
 */
export async function update(productId, storeIdOrIds, data) {
  const product = await Product.findById(productId);
  if (!product) notFound();
  if (!belongsToStores(product.store, storeIdOrIds)) forbidden();
  Object.assign(product, data);
  await product.save();
  return product;
}

/**
 * Alterna isAvailable do produto.
 * @param {string} productId
 * @param {string} storeId
 * @returns {Promise<object>}
 */
export async function toggle(productId, storeIdOrIds) {
  const product = await Product.findById(productId);
  if (!product) notFound();
  if (!belongsToStores(product.store, storeIdOrIds)) forbidden();
  product.isAvailable = !product.isAvailable;
  await product.save();
  return product;
}

/**
 * Remove produto.
 * @param {string} productId
 * @param {string} storeId
 */
export async function remove(productId, storeIdOrIds) {
  const product = await Product.findById(productId);
  if (!product) notFound();
  if (!belongsToStores(product.store, storeIdOrIds)) forbidden();
  await product.deleteOne();
}

/**
 * Reordena produtos. Atualiza campo order de cada item.
 * @param {string} storeId
 * @param {{ id: string, order: number }[]} updates
 */
export async function reorder(storeIdOrIds, updates) {
  for (const { id, order } of updates) {
    const product = await Product.findById(id);
    if (!product) notFound();
    if (!belongsToStores(product.store, storeIdOrIds)) forbidden();
    product.order = typeof order === "number" ? order : 0;
    await product.save();
  }
}
