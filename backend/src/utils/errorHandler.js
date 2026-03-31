/**
 * Error Response Standardizer
 * Padroniza todas as respostas de erro da API
 */

export const errorResponse = (res, statusCode, message, details = null) => {
  const errorObject = {
    status: 'error',
    statusCode,
    message,
    timestamp: new Date().toISOString(),
  };

  if (details && process.env.NODE_ENV === 'development') {
    errorObject.details = details;
  }

  return res.status(statusCode).json(errorObject);
};

export const successResponse = (res, data, message = 'Sucesso', statusCode = 200) => {
  return res.status(statusCode).json({
    status: 'success',
    statusCode,
    message,
    data,
    timestamp: new Date().toISOString(),
  });
};

/**
 * Error Handler Middleware
 * Captura e trata erros não tratados
 */
export const errorHandler = (err, req, res, next) => {
  const isProd = process.env.NODE_ENV === 'production';

  // Log sempre (em prod sem stack no cliente; stack só no servidor)
  if (isProd) {
    console.error('❌ ERROR:', err.message, req.method, req.path);
  } else {
    console.error('❌ ERROR:', {
      message: err.message,
      stack: err.stack,
      path: req.path,
      method: req.method,
    });
  }

  // Erros de validação
  if (err.name === 'ValidationError') {
    return errorResponse(res, 400, 'Dados inválidos', err.errors);
  }

  // Erros de Mongoose
  if (err.name === 'MongoError' || err.name === 'MongoServerError') {
    return errorResponse(res, 500, 'Erro ao acessar banco de dados');
  }

  // Erros de autenticação
  if (err.name === 'JsonWebTokenError') {
    return errorResponse(res, 401, 'Token inválido ou expirado');
  }

  // Erros de não encontrado
  if (err.statusCode === 404) {
    return errorResponse(res, 404, err.message || 'Recurso não encontrado');
  }

  // Erro padrão: em produção 500 não expõe message nem details
  const statusCode = err.statusCode || 500;
  const message =
    statusCode === 500 && isProd
      ? 'Erro interno do servidor'
      : (err.message || 'Erro interno do servidor');

  return errorResponse(res, statusCode, message, isProd && statusCode === 500 ? null : err);
};

/**
 * Wrapper para async/await em routes
 * Evita try-catch em toda rota
 */
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
