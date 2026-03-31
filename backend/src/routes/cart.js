import { Router } from 'express';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import protect from '../middlewares/auth.js';

const router = Router();

// GET /api/cart - Obtém o carrinho do usuário logado
router.get('/', protect, async (req, res) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id })
      .populate('items.product', 'name price image description');

    if (!cart) {
      // Cria carrinho vazio se não existir
      cart = new Cart({ user: req.user._id, items: [] });
      await cart.save();
    }

    res.json(cart);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao obter carrinho', error: error.message });
  }
});

// POST /api/cart/add - Adiciona item ao carrinho
router.post('/add', protect, async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;

    if (!productId) {
      return res.status(400).json({ message: 'productId é obrigatório' });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Produto não encontrado' });
    }

    if (!product.isAvailable) {
      return res.status(400).json({ message: 'Produto indisponível' });
    }

    let cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
    }

    // Verifica se o produto já está no carrinho
    const existingItem = cart.items.find(item => item.product.toString() === productId);

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.items.push({
        product: productId,
        quantity,
        priceAtAdd: product.price,
      });
    }

    await cart.save();

    // Retorna carrinho atualizado com populate
    const updatedCart = await Cart.findById(cart._id)
      .populate('items.product', 'name price image');

    res.json({
      message: 'Item adicionado ao carrinho',
      cart: updatedCart,
    });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao adicionar item', error: error.message });
  }
});

// PATCH /api/cart/update - Atualiza quantidade de um item
router.patch('/update', protect, async (req, res) => {
  try {
    const { productId, quantity } = req.body;

    if (!productId || quantity == null || quantity < 1) {
      return res.status(400).json({ message: 'productId e quantity (≥1) são obrigatórios' });
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ message: 'Carrinho não encontrado' });
    }

    const itemIndex = cart.items.findIndex(item => item.product.toString() === productId);
    if (itemIndex === -1) {
      return res.status(404).json({ message: 'Item não encontrado no carrinho' });
    }

    cart.items[itemIndex].quantity = quantity;
    await cart.save();

    const updatedCart = await Cart.findById(cart._id)
      .populate('items.product', 'name price image');

    res.json({
      message: 'Quantidade atualizada',
      cart: updatedCart,
    });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao atualizar carrinho', error: error.message });
  }
});

// DELETE /api/cart/remove/:productId - Remove item do carrinho
router.delete('/remove/:productId', protect, async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ message: 'Carrinho não encontrado' });
    }

    cart.items = cart.items.filter(item => item.product.toString() !== req.params.productId);
    await cart.save();

    const updatedCart = await Cart.findById(cart._id)
      .populate('items.product', 'name price image');

    res.json({
      message: 'Item removido do carrinho',
      cart: updatedCart,
    });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao remover item', error: error.message });
  }
});

// DELETE /api/cart/clear - Limpa todo o carrinho
router.delete('/clear', protect, async (req, res) => {
  try {
    await Cart.findOneAndUpdate(
      { user: req.user._id },
      { items: [] },
      { new: true }
    );

    res.json({ message: 'Carrinho limpo com sucesso' });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao limpar carrinho', error: error.message });
  }
});

export default router;