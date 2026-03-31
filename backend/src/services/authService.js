import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import User from '../models/User.js';
import ApprovalRequest from '../models/ApprovalRequest.js';
import { sendPasswordResetEmail } from '../utils/sendPasswordResetEmail.js';

const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClient = googleClientId ? new OAuth2Client(googleClientId) : null;

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1d';
const REFRESH_TOKEN_EXPIRES_MS = 7 * 24 * 60 * 60 * 1000; // 7 dias
const RESET_TOKEN_EXPIRES_MS = 60 * 60 * 1000; // 1 hora

function hashRefreshToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

/**
 * @param {object} data - { name, email, password, phone?, role? }
 * @returns {{ user: object, approvalPending?: boolean }}
 * @throws {Error} statusCode 400 se e-mail já cadastrado
 */
export async function register(data) {
  const existingUser = await User.findOne({ email: data.email });
  if (existingUser) {
    const err = new Error('E-mail já cadastrado');
    err.statusCode = 400;
    throw err;
  }

  const isStoreOwnerOrDelivery = data.role === 'store_owner' || data.role === 'delivery_person';
  const roleToSave = isStoreOwnerOrDelivery ? 'user' : (data.role && ['user', 'store_owner', 'delivery_person'].includes(data.role) ? data.role : 'user');

  const user = new User({
    name: data.name,
    email: data.email,
    password: data.password,
    role: roleToSave,
    ...(data.phone !== undefined && data.phone !== '' && { phone: data.phone }),
  });

  await user.save();

  let approvalPending = false;
  if (isStoreOwnerOrDelivery) {
    await ApprovalRequest.create({
      user: user._id,
      requestedRole: data.role,
      status: 'pending',
    });
    approvalPending = true;
  }

  return {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
    ...(approvalPending && { approvalPending: true }),
  };
}

/**
 * @param {string} email
 * @param {string} password
 * @returns {{ token: string, user: object }}
 * @throws {Error} statusCode 401 se credenciais inválidas
 */
export async function login(email, password) {
  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    const err = new Error('Credenciais inválidas');
    err.statusCode = 401;
    throw err;
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    const err = new Error('Credenciais inválidas');
    err.statusCode = 401;
    throw err;
  }

  const token = jwt.sign(
    { id: user._id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );

  const refreshToken = crypto.randomBytes(40).toString('hex');
  const refreshExpires = new Date(Date.now() + REFRESH_TOKEN_EXPIRES_MS);
  await User.findByIdAndUpdate(user._id, {
    refreshTokenHash: hashRefreshToken(refreshToken),
    refreshTokenExpires: refreshExpires,
  });

  return {
    token,
    refreshToken,
    expiresIn: JWT_EXPIRES_IN,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
}

/**
 * Login/cadastro com Google (ID token do frontend).
 * @param {string} idToken - credential do Google One Tap / Sign-In
 * @returns {{ token: string, refreshToken: string, expiresIn: string, user: object }}
 */
export async function loginWithGoogle(idToken) {
  if (!googleClient) {
    const err = new Error('Login com Google não configurado');
    err.statusCode = 501;
    throw err;
  }
  const ticket = await googleClient.verifyIdToken({ idToken, audience: googleClientId });
  const payload = ticket.getPayload();
  const googleId = payload.sub;
  const email = (payload.email || '').toLowerCase().trim();
  const name = (payload.name || payload.given_name || email.split('@')[0] || 'Usuário').trim();
  if (!email) {
    const err = new Error('E-mail não disponível na conta Google');
    err.statusCode = 400;
    throw err;
  }

  let user = await User.findOne({ $or: [{ googleId }, { email }] }).select('+password');
  if (user) {
    if (!user.googleId) {
      user.googleId = googleId;
      await user.save({ validateBeforeSave: false });
    }
  } else {
    user = new User({ name, email, googleId, role: 'user' });
    await user.save({ validateBeforeSave: false });
  }

  const token = jwt.sign(
    { id: user._id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
  const refreshToken = crypto.randomBytes(40).toString('hex');
  await User.findByIdAndUpdate(user._id, {
    refreshTokenHash: hashRefreshToken(refreshToken),
    refreshTokenExpires: new Date(Date.now() + REFRESH_TOKEN_EXPIRES_MS),
  });

  return {
    token,
    refreshToken,
    expiresIn: JWT_EXPIRES_IN,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
}

/**
 * Login/cadastro com Facebook (access token do frontend).
 * @param {string} accessToken - token retornado por FB.login
 * @returns {{ token: string, refreshToken: string, expiresIn: string, user: object }}
 */
export async function loginWithFacebook(accessToken) {
  if (!accessToken || typeof accessToken !== 'string') {
    const err = new Error('Token do Facebook é obrigatório');
    err.statusCode = 400;
    throw err;
  }
  const url = `https://graph.facebook.com/me?fields=id,name,email&access_token=${encodeURIComponent(accessToken)}`;
  const res = await fetch(url);
  const data = await res.json();
  if (!res.ok || data.error) {
    const err = new Error(data.error?.message || 'Token do Facebook inválido');
    err.statusCode = 401;
    throw err;
  }
  const facebookId = data.id;
  const email = (data.email || '').toLowerCase().trim();
  const name = (data.name || (email ? email.split('@')[0] : 'Usuário') || 'Usuário').trim();
  if (!email) {
    const err = new Error('E-mail não disponível na conta Facebook. Permita o acesso ao e-mail no login.');
    err.statusCode = 400;
    throw err;
  }

  let user = await User.findOne({ $or: [{ facebookId }, { email }] }).select('+password');
  if (user) {
    if (!user.facebookId) {
      user.facebookId = facebookId;
      await user.save({ validateBeforeSave: false });
    }
  } else {
    user = new User({ name, email, facebookId, role: 'user' });
    await user.save({ validateBeforeSave: false });
  }

  const token = jwt.sign(
    { id: user._id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
  const refreshToken = crypto.randomBytes(40).toString('hex');
  await User.findByIdAndUpdate(user._id, {
    refreshTokenHash: hashRefreshToken(refreshToken),
    refreshTokenExpires: new Date(Date.now() + REFRESH_TOKEN_EXPIRES_MS),
  });

  return {
    token,
    refreshToken,
    expiresIn: JWT_EXPIRES_IN,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
}

/**
 * Renova o access token usando o refresh token.
 * @param {string} refreshToken - Token opaco enviado pelo cliente
 * @returns {{ token: string, expiresIn: string }}
 * @throws {Error} statusCode 401 se token inválido ou expirado
 */
export async function refresh(refreshTokenValue) {
  if (!refreshTokenValue || typeof refreshTokenValue !== 'string') {
    const err = new Error('Token inválido');
    err.statusCode = 401;
    throw err;
  }
  const hash = hashRefreshToken(refreshTokenValue);
  const user = await User.findOne({
    refreshTokenHash: hash,
    refreshTokenExpires: { $gt: new Date() },
  }).select('_id email role name');

  if (!user) {
    const err = new Error('Token inválido ou expirado');
    err.statusCode = 401;
    throw err;
  }

  const token = jwt.sign(
    { id: user._id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );

  return { token, expiresIn: JWT_EXPIRES_IN };
}

/**
 * Gera token de reset, persiste no usuário e envia e-mail (ou loga em dev).
 * Resposta sempre genérica para não revelar se o e-mail existe.
 * @param {string} email
 * @returns {Promise<void>}
 */
export async function forgotPassword(email) {
  const user = await User.findOne({ email }).select('+passwordResetToken +passwordResetExpires');
  if (!user) return;

  const token = crypto.randomBytes(32).toString('hex');
  user.passwordResetToken = token;
  user.passwordResetExpires = new Date(Date.now() + RESET_TOKEN_EXPIRES_MS);
  await user.save({ validateBeforeSave: false });

  await sendPasswordResetEmail(user.email, token);
}

/**
 * @param {string} token
 * @param {string} newPassword
 * @throws {Error} statusCode 400 se token inválido ou expirado
 */
export async function resetPassword(token, newPassword) {
  const user = await User.findOne({
    passwordResetToken: token,
    passwordResetExpires: { $gt: new Date() },
  }).select('+passwordResetToken +passwordResetExpires +password');

  if (!user) {
    const err = new Error('Token inválido ou expirado. Solicite uma nova redefinição de senha.');
    err.statusCode = 400;
    throw err;
  }

  user.password = newPassword;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  return { message: 'Senha alterada com sucesso.' };
}

/**
 * Atualiza perfil do usuário (name, phone, address).
 * @param {string} userId
 * @param {{ name?: string, phone?: string, address?: object }} data
 * @returns {Promise<object>} usuário atualizado (sem senha)
 */
export async function updateProfile(userId, data) {
  const user = await User.findById(userId);
  if (!user) {
    const err = new Error('Usuário não encontrado');
    err.statusCode = 404;
    throw err;
  }
  if (data.name !== undefined) user.name = data.name.trim();
  if (data.phone !== undefined) user.phone = data.phone?.trim() ?? '';
  if (data.address !== undefined && typeof data.address === 'object') {
    const a = data.address;
    if (!user.address) user.address = {};
    if (a.street !== undefined) user.address.street = a.street;
    if (a.number !== undefined) user.address.number = a.number;
    if (a.neighborhood !== undefined) user.address.neighborhood = a.neighborhood;
    if (a.city !== undefined) user.address.city = a.city;
    if (a.country !== undefined) user.address.country = a.country;
  }
  await user.save();
  return User.findById(userId).select('-password').lean();
}

/**
 * Altera senha do usuário logado (requer senha atual). Só funciona para usuários com senha (não apenas OAuth).
 * @param {string} userId
 * @param {string} currentPassword
 * @param {string} newPassword
 * @throws {Error} statusCode 400 se usuário não tem senha ou senha atual incorreta; 401 se nova senha inválida
 */
export async function changePassword(userId, currentPassword, newPassword) {
  const user = await User.findById(userId).select('+password');
  if (!user) {
    const err = new Error('Usuário não encontrado');
    err.statusCode = 404;
    throw err;
  }
  if (!user.password) {
    const err = new Error('Conta vinculada ao Google ou Facebook. Use a opção "Esqueci minha senha" ou altere a senha na rede social.');
    err.statusCode = 400;
    throw err;
  }
  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    const err = new Error('Senha atual incorreta');
    err.statusCode = 400;
    throw err;
  }
  if (!newPassword || String(newPassword).length < 6) {
    const err = new Error('Nova senha deve ter no mínimo 6 caracteres');
    err.statusCode = 400;
    throw err;
  }
  user.password = newPassword;
  await user.save();
  return { message: 'Senha alterada com sucesso.' };
}
