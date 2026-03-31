/**
 * Envia e-mail com link de redefinição de senha.
 * Se SMTP não estiver configurado (NODE_ENV=development ou variáveis ausentes),
 * apenas loga o link no console para uso em desenvolvimento.
 *
 * Variáveis de ambiente opcionais para envio real:
 * - FRONTEND_URL: base da URL do front (ex: http://localhost:5173)
 * - SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM (para nodemailer)
 */

const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

export function getResetPasswordUrl(token) {
  return `${FRONTEND_URL}/reset-password?token=${encodeURIComponent(token)}`;
}

/**
 * Envia o e-mail (ou loga o link em dev).
 * @param {string} email - Destinatário
 * @param {string} token - Token de reset
 */
export async function sendPasswordResetEmail(email, token) {
  const resetUrl = getResetPasswordUrl(token);

  if (process.env.NODE_ENV === 'production' && process.env.SMTP_HOST) {
    try {
      const nodemailer = await import('nodemailer');
      const transporter = nodemailer.default.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT) || 587,
        secure: process.env.SMTP_SECURE === 'true',
        auth:
          process.env.SMTP_USER && process.env.SMTP_PASS
            ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
            : undefined,
      });
      await transporter.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER || 'noreply@brazukas.com',
        to: email,
        subject: 'Redefinição de senha - Brazukas Delivery',
        text: `Acesse o link para redefinir sua senha (válido por 1 hora):\n${resetUrl}`,
        html: `<p>Acesse o link para redefinir sua senha (válido por 1 hora):</p><p><a href="${resetUrl}">${resetUrl}</a></p>`,
      });
    } catch (err) {
      console.error('Erro ao enviar e-mail de reset:', err.message);
      throw err;
    }
  } else if (process.env.NODE_ENV === 'development') {
    console.log('[DEV] Link de redefinição de senha para', email, ':', resetUrl);
  }
}
