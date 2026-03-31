import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Order from '../models/Order.js';
import Store from '../models/Store.js';

const protect = async (req, res, next) => {
  let token;

  // Verifica se o token veio no header Authorization: Bearer <token>
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // Pega só o token (remove "Bearer ")
      token = req.headers.authorization.split(' ')[1];

      // Verifica e decodifica o token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Busca o usuário pelo ID do token (sem trazer a senha)
      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        return res.status(401).json({ message: 'Usuário não encontrado' });
      }

      next(); // Prossegue para a rota protegida
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('Erro na autenticação:', error);
      }
      return res.status(401).json({ message: 'Token inválido ou expirado' });
    }
  } else {
    return res.status(401).json({ message: 'Não autorizado - token não fornecido' });
  }
};

export const requireAdmin = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ message: 'Acesso permitido apenas para administradores' });
  }
  next();
};

export const requireDeliveryPerson = (req, res, next) => {
  if (req.user?.role !== 'delivery_person') {
    return res.status(403).json({ message: 'Acesso permitido apenas para entregadores' });
  }
  next();
};

export const isStoreOwnerOfOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Pedido não encontrado' });
    }

    const store = await Store.findById(order.store);
    if (!store) {
      return res.status(404).json({ message: 'Loja do pedido não encontrada' });
    }

    if (store.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Você não é o dono desta loja' });
    }

    req.order = order; // passa o pedido para o controller
    next();
  } catch (error) {
    res.status(500).json({ message: 'Erro na verificação de propriedade', error: error.message });
  }
};

export default protect;