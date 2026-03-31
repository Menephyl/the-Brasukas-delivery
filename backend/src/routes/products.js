import { Router } from 'express';
import Product from '../models/Product.js';
import Store from '../models/Store.js';
import protect from '../middlewares/auth.js';
import { listByStore } from '../services/productService.js';

const router = Router();

// GET /api/products?storeId=xxx - Lista produtos de uma loja
// Opcionais: ?limit=N&skip=M para paginação (retorna { products, total })
// Sem limit/skip: retorna array (retrocompatível)
router.get('/', async (req, res) => {
  try {
    const { storeId, limit, skip } = req.query;

    if (!storeId) {
      return res.status(400).json({ message: 'storeId é obrigatório na query' });
    }

    const options = {};
    if (limit !== undefined || skip !== undefined) {
      options.limit = limit;
      options.skip = skip;
    }

    const result = await listByStore(storeId, options);
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao listar produtos', error: error.message });
  }
});

// GET /api/products/:id - Detalhes de um produto
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('store', 'name category');

    if (!product) {
      return res.status(404).json({ message: 'Produto não encontrado' });
    }

    res.json(product);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao obter produto', error: error.message });
  }
});

// POST /api/products - Cria produto (protegido - dono da loja)
router.post('/', protect, async (req, res) => {
  try {
    const { storeId, name, description, price, image, category } = req.body;

    if (!storeId || !name || !price) {
      return res.status(400).json({ message: 'storeId, name e price são obrigatórios' });
    }

    // Verifica se a loja existe e se o usuário é o dono
    const store = await Store.findById(storeId);
    if (!store) {
      return res.status(404).json({ message: 'Loja não encontrada' });
    }

    if (store.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Você não é dono desta loja' });
    }

    const product = new Product({
      name,
      description,
      price,
      image,
      category,
      store: storeId,
    });

    await product.save();

    res.status(201).json({
      message: 'Produto criado com sucesso',
      product,
    });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao criar produto', error: error.message });
  }
});

export default router;