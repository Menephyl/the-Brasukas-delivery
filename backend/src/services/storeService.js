import Store from '../models/Store.js';

function notFound(message = 'Loja não encontrada') {
  const err = new Error(message);
  err.statusCode = 404;
  throw err;
}

function forbidden(message = 'Você não é o dono desta loja') {
  const err = new Error(message);
  err.statusCode = 403;
  throw err;
}

/**
 * Obtém uma loja por ID.
 * Owner é populado apenas com 'name' (não expor email em listagem pública).
 * @param {string} id - ObjectId da loja
 * @returns {Promise<Store|null>} Documento da loja ou null se não existir
 */
export async function getStoreById(id) {
  const store = await Store.findById(id).populate('owner', 'name');
  return store;
}

/**
 * Obtém a loja do dono (usuário logado). Usado pelo painel (ex.: GET /api/stores/me).
 * @param {string} userId - ObjectId do usuário (owner)
 * @returns {Promise<object|null>} Documento da loja em plain object ou null se não tiver loja
 */
export async function getStoreByOwner(userId) {
  const store = await Store.findOne({ owner: userId }).lean();
  return store;
}

/**
 * Atualiza loja; apenas o dono pode atualizar.
 * Aplica somente os campos presentes em data (partial update).
 * @param {string} storeId - ObjectId da loja
 * @param {string} userId - ObjectId do usuário (deve ser o owner)
 * @param {object} data - Campos validados pelo storeValidator
 * @returns {Promise<import('../models/Store.js').default>} Documento atualizado
 */
export async function updateStore(storeId, userId, data) {
  const store = await Store.findById(storeId);
  if (!store) notFound();
  if (store.owner.toString() !== userId.toString()) forbidden();

  const keys = Object.keys(data);
  for (const key of keys) {
    if (key === 'address' && data.address != null) {
      // Merge parcial: preserva subcampos existentes não enviados
      const current = store.address && typeof store.address === 'object'
        ? { ...(store.address.toObject?.() ?? store.address) }
        : {};
      store.address = { ...current, ...data.address };
    } else {
      store[key] = data[key];
    }
  }

  await store.save();
  return store;
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Lista lojas com suporte a filtros e paginação.
 * @param {object} params - { newest, limit, skip, category, search }
 * @returns {Promise<{ stores: Store[] } | Store[]>} Array ou { stores, total } conforme params
 */
export async function listStores(params = {}) {
  const {
    newest: newestRaw,
    limit: limitRaw,
    skip: skipRaw,
    category,
    search,
  } = params;

  const categoryTrimmed = typeof category === 'string' ? category.trim() : undefined;
  const searchTrimmed = typeof search === 'string' ? search.trim() : undefined;

  // Modo ?newest=N — retorna array
  if (newestRaw !== undefined && newestRaw !== '') {
    const newest = Math.min(Math.max(0, parseInt(newestRaw, 10) || 6), 200);
    let q = Store.find().sort({ createdAt: -1 }).limit(newest);
    if (categoryTrimmed) q = q.where('category', categoryTrimmed);
    if (searchTrimmed) {
      q = q.where({
        $or: [
          { name: new RegExp(escapeRegex(searchTrimmed), 'i') },
          { description: new RegExp(escapeRegex(searchTrimmed), 'i') },
        ],
      });
    }
    const stores = await q.populate('owner', 'name').select('-__v');
    return stores;
  }

  const hasParams =
    limitRaw !== undefined ||
    skipRaw !== undefined ||
    categoryTrimmed ||
    searchTrimmed;

  const limit = hasParams
    ? Math.min(Math.max(0, parseInt(limitRaw, 10) || 100), 200)
    : undefined;
  const skip = hasParams ? Math.max(0, parseInt(skipRaw, 10) || 0) : undefined;

  let query = Store.find();
  if (categoryTrimmed) query = query.where('category', categoryTrimmed);
  if (searchTrimmed) {
    query = query.where({
      $or: [
        { name: new RegExp(escapeRegex(searchTrimmed), 'i') },
        { description: new RegExp(escapeRegex(searchTrimmed), 'i') },
      ],
    });
  }
  query = query.populate('owner', 'name').select('-__v');

  if (hasParams) {
    const total = await Store.countDocuments(query.getQuery());
    const stores = await query.limit(limit).skip(skip);
    return { stores, total };
  }

  const stores = await query;
  return stores;
}
