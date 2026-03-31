/**
 * Validação de entrada para rotas de autenticação (login e register).
 * Usado em POST /api/auth/login e POST /api/auth/register.
 */

const MAX_NAME = 200;
const MAX_EMAIL = 200;
const MIN_PASSWORD = 6;
const MAX_PASSWORD = 128;
const MAX_PHONE = 50;

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

/** Roles que podem ser escolhidos no cadastro público (admin só via seed ou outro admin). */
const PUBLIC_REGISTER_ROLES = ['user', 'store_owner', 'delivery_person'];

/**
 * Valida payload de registro.
 * @param {object} body - req.body
 * @returns {{ valid: boolean, data?: object, message?: string }}
 */
export function validateRegister(body) {
  if (!body || typeof body !== 'object') {
    return { valid: false, message: 'Dados inválidos' };
  }

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  if (!name) return { valid: false, message: 'Nome é obrigatório' };
  if (name.length > MAX_NAME) {
    return { valid: false, message: `Nome deve ter no máximo ${MAX_NAME} caracteres` };
  }

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (!email) return { valid: false, message: 'E-mail é obrigatório' };
  if (!EMAIL_REGEX.test(email)) return { valid: false, message: 'E-mail inválido' };
  if (email.length > MAX_EMAIL) {
    return { valid: false, message: `E-mail deve ter no máximo ${MAX_EMAIL} caracteres` };
  }

  const password = typeof body.password === 'string' ? body.password : '';
  if (!password) return { valid: false, message: 'Senha é obrigatória' };
  if (password.length < MIN_PASSWORD) {
    return { valid: false, message: `Senha deve ter no mínimo ${MIN_PASSWORD} caracteres` };
  }
  if (password.length > MAX_PASSWORD) {
    return { valid: false, message: `Senha deve ter no máximo ${MAX_PASSWORD} caracteres` };
  }

  const phone = body.phone != null ? String(body.phone).trim().slice(0, MAX_PHONE) : undefined;

  let role = 'user';
  if (body.role !== undefined && body.role !== null) {
    const r = String(body.role).trim().toLowerCase();
    if (!PUBLIC_REGISTER_ROLES.includes(r)) {
      return { valid: false, message: 'Tipo de conta inválido' };
    }
    role = r;
  }

  return {
    valid: true,
    data: {
      name,
      email,
      password,
      role,
      ...(phone !== undefined && phone !== '' && { phone }),
    },
  };
}

/**
 * Valida payload de login.
 * @param {object} body - req.body
 * @returns {{ valid: boolean, data?: { email: string, password: string }, message?: string }}
 */
export function validateLogin(body) {
  if (!body || typeof body !== 'object') {
    return { valid: false, message: 'Dados inválidos' };
  }

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (!email) return { valid: false, message: 'E-mail é obrigatório' };
  if (!EMAIL_REGEX.test(email)) return { valid: false, message: 'E-mail inválido' };

  const password = typeof body.password === 'string' ? body.password : '';
  if (!password) return { valid: false, message: 'Senha é obrigatória' };

  return {
    valid: true,
    data: { email, password },
  };
}

/**
 * Valida payload de "esqueci a senha" (só e-mail).
 * @param {object} body - req.body
 */
export function validateForgotPassword(body) {
  if (!body || typeof body !== 'object') {
    return { valid: false, message: 'Dados inválidos' };
  }
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (!email) return { valid: false, message: 'E-mail é obrigatório' };
  if (!EMAIL_REGEX.test(email)) return { valid: false, message: 'E-mail inválido' };
  return { valid: true, data: { email } };
}

/**
 * Valida payload de redefinição de senha (token + nova senha).
 * @param {object} body - req.body
 */
export function validateResetPassword(body) {
  if (!body || typeof body !== 'object') {
    return { valid: false, message: 'Dados inválidos' };
  }
  const token = typeof body.token === 'string' ? body.token.trim() : '';
  if (!token) return { valid: false, message: 'Token é obrigatório' };
  const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';
  if (!newPassword) return { valid: false, message: 'Nova senha é obrigatória' };
  if (newPassword.length < MIN_PASSWORD) {
    return { valid: false, message: `Senha deve ter no mínimo ${MIN_PASSWORD} caracteres` };
  }
  if (newPassword.length > MAX_PASSWORD) {
    return { valid: false, message: `Senha deve ter no máximo ${MAX_PASSWORD} caracteres` };
  }
  return { valid: true, data: { token, newPassword } };
}
