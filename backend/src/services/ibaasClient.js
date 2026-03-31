/**
 * Cliente HTTP para a API Inovanti iBaaS.
 * Usado apenas quando isIbaasConfigured() === true.
 * Documentação: Default module.md (auth login/refresh, make-pix-dynamic-qr-code).
 */
import axios from 'axios';
import { ibaasConfig } from '../config/ibaas.js';

const { baseUrl, username, password, accountId, pixAlias } = ibaasConfig;

let cachedToken = null;
let cachedRefreshToken = null;
let tokenExpiresAt = 0;
const TOKEN_BUFFER_MS = 60 * 1000; // renovar 1 min antes de expirar

function api() {
  const client = axios.create({
    baseURL: baseUrl.replace(/\/$/, ''),
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
  });
  client.interceptors.request.use((config) => {
    if (cachedToken) config.headers.Authorization = `Bearer ${cachedToken}`;
    return config;
  });
  return client;
}

/**
 * Faz login e guarda token + refresh_token em memória.
 * @returns { Promise<{ token: string, refreshToken: string }> }
 */
export async function login() {
  const { data } = await api().post('/v1/auth/login', { username, password });
  cachedToken = data?.authorization?.token ?? null;
  cachedRefreshToken = data?.authorization?.refresh_token ?? null;
  tokenExpiresAt = Date.now() + 15 * 60 * 1000; // assumir 15 min se a API não informar
  return { token: cachedToken, refreshToken: cachedRefreshToken };
}

/**
 * Renova o JWT usando refresh_token.
 * @returns { Promise<string> } novo token
 */
export async function refreshAuth() {
  if (!cachedRefreshToken) throw new Error('Sem refresh token');
  const { data } = await api().post('/v1/auth/refresh', {
    refresh_token: cachedRefreshToken,
  });
  cachedToken = data?.authorization?.token ?? null;
  tokenExpiresAt = Date.now() + 15 * 60 * 1000;
  return cachedToken;
}

/**
 * Garante que temos um token válido (login ou refresh).
 * @returns { Promise<string> }
 */
export async function getToken() {
  if (cachedToken && Date.now() < tokenExpiresAt - TOKEN_BUFFER_MS) {
    return cachedToken;
  }
  if (cachedRefreshToken) {
    try {
      return await refreshAuth();
    } catch (_) {
      cachedRefreshToken = null;
    }
  }
  const { token } = await login();
  return token;
}

/**
 * Gera QR PIX dinâmico para um pedido.
 * @param { string } externalIdentifier - id do pedido (ex.: order._id)
 * @param { number } totalAmount - valor total (ex.: 29.90)
 * @param { string } callbackAddress - URL pública do webhook (ex.: https://seu-dominio.com/api/payments/webhook)
 * @param { number } expirationSeconds - tempo de expiração do QR em segundos (default 1200 = 20 min)
 * @returns { Promise<{ transaction_id: string, text_content: string, image_content: string, qr_code_url?: string }> }
 */
export async function createPixDynamicQr(
  externalIdentifier,
  totalAmount,
  callbackAddress,
  expirationSeconds = 1200
) {
  await getToken();
  const amountStr = String(Number(totalAmount).toFixed(2));
  const url = `/v1/aaas/cash-in/${accountId}/pix/dynamic-qr-code`;
  const body = {
    external_identifier: String(externalIdentifier),
    total_amount: amountStr,
    currency: 'BRL',
    expiration: expirationSeconds,
    alias: pixAlias,
    recipients: [
      {
        account_id: accountId,
        amount: amountStr,
        currency: 'BRL',
        sender_comment: `Pedido ${externalIdentifier}`,
        recipient_comment: '',
        mediator_fee: 0,
      },
    ],
    callback_address: callbackAddress,
  };
  const { data } = await api().post(url, body);
  return {
    transaction_id: data?.transaction_id,
    text_content: data?.details?.text_content ?? '',
    image_content: data?.details?.image_content ?? '',
    qr_code_url: data?.details?.qr_code_url,
  };
}
