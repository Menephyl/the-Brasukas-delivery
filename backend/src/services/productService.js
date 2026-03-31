import Product from '../models/Product.js';

/**
 * Lista produtos de uma loja (apenas disponíveis).
 * @param {string} storeId - ID da loja
 * @param {object} options - { limit?, skip? } opcionais para paginação
 * @returns {Promise<object[] | { products: object[], total: number }>}
 *   Sem limit/skip: retorna array. Com limit/skip: retorna { products, total }.
 */
export async function listByStore(storeId, options = {}) {
  const { limit: limitRaw, skip: skipRaw } = options;
  const hasPagination = limitRaw !== undefined || skipRaw !== undefined;

  const query = Product.find({ store: storeId, isAvailable: true }).select('-__v');

  if (hasPagination) {
    const limit = Math.min(Math.max(0, parseInt(limitRaw, 10) || 50), 100);
    const skip = Math.max(0, parseInt(skipRaw, 10) || 0);
    const [products, total] = await Promise.all([
      query.clone().limit(limit).skip(skip),
      Product.countDocuments({ store: storeId, isAvailable: true }),
    ]);
    return { products, total };
  }

  return query;
}
