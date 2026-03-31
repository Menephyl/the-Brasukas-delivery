import { Router } from "express";
import protect from "../middlewares/auth.js";
import Store from "../models/Store.js";
import {
  validateCreateProduct,
  validateUpdateProduct,
  validateReorderProducts,
} from "../validators/productValidator.js";
import * as storeProductService from "../services/storeProductService.js";

const router = Router();

const onlyStoreOwner = (req, res, next) => {
  if (req.user.role !== "store_owner") {
    return res.status(403).json({ message: "Apenas lojistas podem acessar" });
  }
  next();
};

function getStoreOr404(req, res, next) {
  return Store.find({ owner: req.user._id })
    .then((stores) => {
      if (!stores || stores.length === 0) {
        return res.status(404).json({
          message: "Loja não encontrada. Crie uma loja em Configurações.",
        });
      }
      req.stores = stores;
      req.store = stores[0];
      req.storeIds = stores.map((s) => s._id);
      next();
    })
    .catch((err) => res.status(500).json({ message: "Erro ao buscar loja" }));
}

function handleServiceError(err, res) {
  const code = err.statusCode || 500;
  const message = err.message || "Erro interno";
  res.status(code).json({ message });
}

// GET /api/store/products — retorna produtos de todas as lojas do usuário
router.get("/products", protect, onlyStoreOwner, getStoreOr404, async (req, res) => {
  try {
    const limitRaw = req.query.limit;
    const skipRaw = req.query.skip;
    const hasPagination = limitRaw !== undefined || skipRaw !== undefined;

    if (hasPagination) {
      const limit = Math.min(Math.max(parseInt(limitRaw, 10) || 50, 1), 200);
      const skip = Math.max(parseInt(skipRaw, 10) || 0, 0);
      const result = await storeProductService.listByStore(req.storeIds, { limit, skip });
      return res.json(result);
    }

    const products = await storeProductService.listByStore(req.storeIds, {});
    res.json(products);
  } catch (error) {
    handleServiceError(error, res);
  }
});

// PATCH /api/store/products/reorder — deve vir antes de /:id
router.patch("/products/reorder", protect, onlyStoreOwner, getStoreOr404, async (req, res) => {
  try {
    const validation = validateReorderProducts(req.body);
    if (!validation.valid) {
      return res.status(400).json({ message: validation.message });
    }

    await storeProductService.reorder(req.storeIds, validation.items);
    res.json({ message: "Ordem atualizada" });
  } catch (error) {
    handleServiceError(error, res);
  }
});

// POST /api/store/products
router.post("/products", protect, onlyStoreOwner, getStoreOr404, async (req, res) => {
  try {
    const validation = validateCreateProduct(req.body);
    if (!validation.valid) {
      return res.status(400).json({ message: validation.message });
    }

    const product = await storeProductService.create(req.store._id, validation.data); // usa primeira loja para criar
    res.status(201).json({ message: "Produto criado", product });
  } catch (error) {
    handleServiceError(error, res);
  }
});

// PATCH /api/store/products/:id
router.patch("/products/:id", protect, onlyStoreOwner, getStoreOr404, async (req, res) => {
  try {
    const validation = validateUpdateProduct(req.body);
    if (!validation.valid) {
      return res.status(400).json({ message: validation.message });
    }
    if (Object.keys(validation.data).length === 0) {
      const product = await storeProductService.update(req.params.id, req.storeIds, {});
      return res.json({ message: "Produto atualizado", product });
    }

    const product = await storeProductService.update(req.params.id, req.storeIds, validation.data);
    res.json({ message: "Produto atualizado", product });
  } catch (error) {
    handleServiceError(error, res);
  }
});

// PATCH /api/store/products/:id/toggle
router.patch("/products/:id/toggle", protect, onlyStoreOwner, getStoreOr404, async (req, res) => {
  try {
    const product = await storeProductService.toggle(req.params.id, req.storeIds);
    res.json({
      message: `Produto ${product.isAvailable ? "ativado" : "desativado"}`,
      product,
    });
  } catch (error) {
    handleServiceError(error, res);
  }
});

// DELETE /api/store/products/:id
router.delete("/products/:id", protect, onlyStoreOwner, getStoreOr404, async (req, res) => {
  try {
    await storeProductService.remove(req.params.id, req.storeIds);
    res.json({ message: "Produto removido" });
  } catch (error) {
    handleServiceError(error, res);
  }
});

export default router;
