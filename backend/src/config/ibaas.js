/**
 * Configuração do Inovanti iBaaS para pagamento PIX.
 * Documentação: Default module.md (Authentication: login username/password → JWT Bearer).
 *
 * Variáveis de ambiente (ver .env.example):
 * - IBAAS_BASE_URL
 * - IBAAS_USERNAME
 * - IBAAS_PASSWORD
 * - IBAAS_ACCOUNT_ID (UUID da conta que recebe o PIX)
 * - IBAAS_PIX_ALIAS (chave PIX da conta para o QR dinâmico)
 */

const baseUrl = process.env.IBAAS_BASE_URL?.trim() || '';
const username = process.env.IBAAS_USERNAME?.trim() || '';
const password = process.env.IBAAS_PASSWORD?.trim() || '';
const accountId = process.env.IBAAS_ACCOUNT_ID?.trim() || '';
const pixAlias = process.env.IBAAS_PIX_ALIAS?.trim() || '';

export const ibaasConfig = {
  baseUrl,
  username,
  password,
  accountId,
  pixAlias,
};

/**
 * Retorna true se há configuração mínima para chamar a API iBaaS (base URL + login + conta + alias).
 * Usado para retornar 501 "Pagamento não configurado" quando PIX não estiver ativo.
 */
export function isIbaasConfigured() {
  return Boolean(baseUrl && username && password && accountId && pixAlias);
}
