/**
 * Formata telefone conforme o país selecionado:
 * - PY (Paraguai): 09XX XXX XXX
 * - BR (Brasil): (XX) 9XXXX-XXXX ou (XX) XXXX-XXXX
 */

export function onlyDigits(str) {
  return (str || '').replace(/\D/g, '');
}

/**
 * Formata o valor do campo de telefone para o país informado.
 * @param {string} value - Valor atual (pode conter formatação)
 * @param {'PY'|'BR'} country - Paraguai ou Brasil
 * @returns {string} - Valor formatado
 */
export function formatPhoneInput(value, country) {
  const digits = onlyDigits(value);
  if (digits.length === 0) return '';

  if (country === 'BR') {
    // Brasil: remove 55 se digitou código do país; remove 0 inicial (formato PY)
    let rest = digits.startsWith('55') ? digits.slice(2) : digits;
    if (rest.startsWith('0')) rest = rest.slice(1);
    if (rest.length <= 2) return rest.length ? `(${rest}` : '';
    if (rest.length <= 6) return `(${rest.slice(0, 2)}) ${rest.slice(2)}`;
    if (rest.length <= 10) return `(${rest.slice(0, 2)}) ${rest.slice(2, 6)}-${rest.slice(6)}`;
    return `(${rest.slice(0, 2)}) ${rest.slice(2, 7)}-${rest.slice(7, 11)}`;
  }

  // Paraguai: 0981 123 456 (4+3+3) — só formata com espaços, sem inserir dígitos
  let rest = digits.startsWith('595') ? digits.slice(3, 10) : digits.slice(0, 10);
  if (rest.length === 0) return '';
  if (rest.length <= 4) return rest;
  if (rest.length <= 7) return `${rest.slice(0, 4)} ${rest.slice(4)}`;
  return `${rest.slice(0, 4)} ${rest.slice(4, 7)} ${rest.slice(7, 10)}`;
}

/**
 * Tenta inferir o país a partir do número salvo (para definir o seletor ao carregar).
 * @param {string} phone - Número já salvo (pode estar formatado)
 * @returns {'PY'|'BR'} - PY ou BR
 */
export function detectPhoneCountry(phone) {
  const digits = onlyDigits(phone || '');
  if (digits.length === 0) return 'PY';
  if (digits.startsWith('55')) return 'BR';
  if (digits.startsWith('595')) return 'PY';
  const ddd = parseInt(digits.slice(0, 2), 10);
  if (digits.length >= 10 && ddd >= 11 && ddd <= 99) return 'BR';
  return 'PY';
}
