import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import User from '../models/User.js';
import ApprovalRequest from '../models/ApprovalRequest.js';
import protect from '../middlewares/auth.js';
import { validateRegister, validateLogin, validateForgotPassword, validateResetPassword } from '../validators/authValidator.js';
import * as authService from '../services/authService.js';

const WINDOW_MS = Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000; // 15 min
const LOGIN_MAX = Number(process.env.RATE_LIMIT_LOGIN_MAX) || 5;
const REGISTER_MAX = Number(process.env.RATE_LIMIT_REGISTER_MAX) || 3;
const FORGOT_PASSWORD_MAX = Number(process.env.RATE_LIMIT_FORGOT_PASSWORD_MAX) || 3;

const socialLimiter = rateLimit({
  windowMs: WINDOW_MS,
  max: 10,
  message: { message: 'Muitas tentativas. Tente novamente em alguns minutos.' },
  standardHeaders: true,
  legacyHeaders: false,
});

const router = Router();

const loginLimiter = rateLimit({
  windowMs: WINDOW_MS,
  max: LOGIN_MAX,
  message: { message: 'Muitas tentativas de login. Tente novamente em alguns minutos.' },
  standardHeaders: true,
  legacyHeaders: false,
});

const registerLimiter = rateLimit({
  windowMs: WINDOW_MS,
  max: REGISTER_MAX,
  message: { message: 'Muitas tentativas de cadastro. Tente novamente em alguns minutos.' },
  standardHeaders: true,
  legacyHeaders: false,
});

const forgotPasswordLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hora
  max: FORGOT_PASSWORD_MAX,
  message: { message: 'Muitas tentativas. Tente novamente em 1 hora.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// POST /api/auth/register
router.post('/register', registerLimiter, async (req, res, next) => {
  try {
    const validation = validateRegister(req.body);
    if (!validation.valid) {
      return res.status(400).json({ message: validation.message });
    }
    const result = await authService.register(validation.data);
    res.status(201).json({
      message: 'Usuário cadastrado com sucesso',
      user: result.user,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/auth/login
router.post('/login', loginLimiter, async (req, res, next) => {
  try {
    const validation = validateLogin(req.body);
    if (!validation.valid) {
      return res.status(400).json({ message: validation.message });
    }
    const result = await authService.login(validation.data.email, validation.data.password);
    res.json({
      message: 'Login realizado com sucesso',
      token: result.token,
      refreshToken: result.refreshToken,
      expiresIn: result.expiresIn,
      user: result.user,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/auth/google — login/cadastro com Google (body: { idToken })
router.post('/google', socialLimiter, async (req, res, next) => {
  try {
    const { idToken } = req.body || {};
    if (!idToken) {
      return res.status(400).json({ message: 'Token do Google é obrigatório' });
    }
    const result = await authService.loginWithGoogle(idToken);
    res.json({
      message: 'Login realizado com sucesso',
      token: result.token,
      refreshToken: result.refreshToken,
      expiresIn: result.expiresIn,
      user: result.user,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/auth/facebook — login/cadastro com Facebook (body: { accessToken })
router.post('/facebook', socialLimiter, async (req, res, next) => {
  try {
    const { accessToken } = req.body || {};
    if (!accessToken) {
      return res.status(400).json({ message: 'Token do Facebook é obrigatório' });
    }
    const result = await authService.loginWithFacebook(accessToken);
    res.json({
      message: 'Login realizado com sucesso',
      token: result.token,
      refreshToken: result.refreshToken,
      expiresIn: result.expiresIn,
      user: result.user,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/auth/refresh — renova o access token usando o refresh token
router.post('/refresh', async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    const result = await authService.refresh(refreshToken);
    res.json({ token: result.token, expiresIn: result.expiresIn });
  } catch (error) {
    next(error);
  }
});

// POST /api/auth/forgot-password
router.post('/forgot-password', forgotPasswordLimiter, async (req, res, next) => {
  try {
    const validation = validateForgotPassword(req.body);
    if (!validation.valid) {
      return res.status(400).json({ message: validation.message });
    }
    await authService.forgotPassword(validation.data.email);
    res.json({
      message: 'Se existir uma conta com este e-mail, você receberá instruções para redefinir sua senha.',
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/auth/reset-password
router.post('/reset-password', async (req, res, next) => {
  try {
    const validation = validateResetPassword(req.body);
    if (!validation.valid) {
      return res.status(400).json({ message: validation.message });
    }
    await authService.resetPassword(validation.data.token, validation.data.newPassword);
    res.json({ message: 'Senha alterada com sucesso. Faça login com a nova senha.' });
  } catch (error) {
    next(error);
  }
});

// GET /api/auth/me  (rota protegida)
router.get('/me', protect, async (req, res, next) => {
  try {
    res.json({
      message: 'Dados do usuário autenticado',
      user: req.user,
    });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/auth/me — atualizar perfil (name, phone, address)
router.patch('/me', protect, async (req, res, next) => {
  try {
    const { name, phone, address } = req.body || {};
    const data = {};
    if (name !== undefined) data.name = name;
    if (phone !== undefined) data.phone = phone;
    if (address !== undefined) data.address = address;
    const user = await authService.updateProfile(req.user._id, data);
    res.json({ message: 'Perfil atualizado', user });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/auth/me/password — alterar senha (currentPassword, newPassword)
router.patch('/me/password', protect, async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body || {};
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Senha atual e nova senha são obrigatórias' });
    }
    await authService.changePassword(req.user._id, currentPassword, newPassword);
    res.json({ message: 'Senha alterada com sucesso.' });
  } catch (error) {
    next(error);
  }
});

// GET /api/auth/me/approval-status — status da solicitação de aprovação (lojista/entregador)
router.get('/me/approval-status', protect, async (req, res, next) => {
  try {
    const pending = await ApprovalRequest.findOne({
      user: req.user._id,
      status: 'pending',
    }).lean();

    if (pending) {
      return res.json({
        pending: true,
        requestedRole: pending.requestedRole,
      });
    }
    res.json({ pending: false });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/auth/me/role  (apenas desenvolvimento; em produção use ALLOW_ROLE_SWITCH=true para permitir)
router.patch('/me/role', protect, async (req, res, next) => {
  try {
    if (process.env.NODE_ENV === 'production' && process.env.ALLOW_ROLE_SWITCH !== 'true') {
      return res.status(403).json({ message: 'Operação não disponível em produção.' });
    }
    const { role } = req.body;

    if (!['user', 'store_owner', 'delivery_person', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Role inválido' });
    }

    req.user.role = role;
    await req.user.save();

    res.json({
      message: 'Role atualizado com sucesso',
      user: req.user,
    });
  } catch (error) {
    next(error);
  }
});

export default router;