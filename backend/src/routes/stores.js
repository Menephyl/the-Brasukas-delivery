// src/routes/stores.js
import { Router } from 'express';
import Store from '../models/Store.js';
import Review from '../models/Review.js';
import protect from '../middlewares/auth.js';
import { recalcStoreMetricsInternal } from '../controllers/storeController.js';
import { listStores, getStoreById, getStoreByOwner, updateStore } from '../services/storeService.js';
import { validateUpdateStore } from '../validators/storeValidator.js';

const router = Router();

// GET /api/stores - Lista todas as lojas (pública)
// Query: ?newest=N | ?limit=&skip= | ?category= | ?search=
// Sem params: retorna array (retrocompat). Com limit/skip/category/search: retorna { stores, total }
router.get('/', async (req, res) => {
  try {
    const result = await listStores(req.query);
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao listar lojas', error: error.message });
  }
});

// GET /api/stores/me - Loja do usuário logado (protegida). 404 se não tiver loja.
router.get('/me', protect, async (req, res) => {
  try {
    const store = await getStoreByOwner(req.user._id);
    if (!store) {
      return res.status(404).json({ message: 'Loja não encontrada' });
    }
    res.json(store);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao carregar loja', error: error.message });
  }
});

// GET /api/stores/:id/reviews - Avaliações da loja (público)
router.get('/:id/reviews', async (req, res) => {
  try {
    const store = await Store.findById(req.params.id);
    if (!store) {
      return res.status(404).json({ message: 'Loja não encontrada' });
    }
    const reviews = await Review.find({ store: req.params.id })
      .populate('user', 'name')
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao listar avaliações', error: error.message });
  }
});

// GET /api/stores/:id - Detalhes de uma loja
router.get('/:id', async (req, res) => {
  try {
    const store = await getStoreById(req.params.id);

    if (!store) {
      return res.status(404).json({ message: 'Loja não encontrada' });
    }

    res.json(store);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao obter loja', error: error.message });
  }
});

// POST /api/stores - Cria uma nova loja (protegida - só donos)
router.post('/', protect, async (req, res) => {
  try {
    const existingStore = await Store.findOne({ owner: req.user._id });

    if (existingStore) {
      return res.status(400).json({
        message: 'Você já possui uma loja cadastrada',
      });
    }

    if (req.user.role !== 'store_owner') {
      return res.status(403).json({ message: 'Apenas donos de loja podem criar estabelecimentos' });
    }

    const store = new Store({
      ...req.body,
      owner: req.user._id,
      image: req.body.image || `https://api.dicebear.com/7.x/initials/svg?seed=${req.body.name}`, // logo default
      coverImage: req.body.coverImage || 'https://via.placeholder.com/1200x400?text=Capa+da+Loja',
    });

    await store.save();

    res.status(201).json({
      message: 'Loja criada com sucesso',
      store,
    });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao criar loja', error: error.message });
  }
});

// PATCH /api/stores/:id - Atualiza loja (somente o dono pode editar)
router.patch('/:id', protect, async (req, res) => {
  try {
    const validation = validateUpdateStore(req.body);
    if (!validation.valid) {
      return res.status(400).json({ message: validation.message });
    }

    const store = await updateStore(req.params.id, req.user._id, validation.data);

    res.json({
      message: 'Loja atualizada com sucesso',
      store,
    });
  } catch (error) {
    const code = error.statusCode || 500;
    const message = error.statusCode ? error.message : 'Erro ao atualizar loja';
    res.status(code).json({ message });
  }
});

// POST /api/stores/recalculate-metrics
router.post("/recalculate-metrics", protect, recalcStoreMetricsInternal);

export default router;
