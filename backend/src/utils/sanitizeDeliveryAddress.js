/**
 * Sanitiza o objeto deliveryAddress do body para evitar campos inesperados e limitar tamanho.
 * Alinha com o schema do Order (street, number, neighborhood, city, country, reference).
 * Não altera location (objeto com coordinates) nesta versão; pode ser adicionado depois.
 */

const ALLOWED_KEYS = ['street', 'number', 'neighborhood', 'city', 'country', 'reference'];
const MAX_LENGTH = 300;

function trimAndCap(str) {
  if (str == null || typeof str !== 'string') return '';
  return str.trim().slice(0, MAX_LENGTH);
}

/**
 * @param {object} raw - Objeto vindo do req.body.deliveryAddress
 * @returns {object} Objeto apenas com chaves permitidas e valores sanitizados (strings)
 */
export function sanitizeDeliveryAddress(raw) {
  if (!raw || typeof raw !== 'object') return {};
  const out = {};
  for (const key of ALLOWED_KEYS) {
    if (Object.prototype.hasOwnProperty.call(raw, key) && raw[key] != null) {
      out[key] = trimAndCap(String(raw[key]));
    }
  }
  return out;
}
