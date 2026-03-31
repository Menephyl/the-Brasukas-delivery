/**
 * Utilitários para pedidos (painel lojista).
 * Funções puras para urgência, formatação de endereço e tempo de espera.
 */

import { URGENCY_WINDOW_SECONDS } from "../constants/orders";

/**
 * Calcula o percentual de urgência (0 a 1) com base no tempo desde createdAt.
 * @param {string|Date} createdAt - Data de criação do pedido
 * @param {number} nowInMs - Timestamp atual (Date.now())
 * @returns {number} 0..1 (1 = atingiu ou passou da janela de urgência)
 */
export function getUrgencyPercent(createdAt, nowInMs) {
  const created = typeof createdAt === "string" ? new Date(createdAt).getTime() : createdAt.getTime();
  const elapsed = Math.floor((nowInMs - created) / 1000);
  return Math.min(elapsed / URGENCY_WINDOW_SECONDS, 1);
}

/**
 * Retorna o label do badge de urgência.
 * @param {number} percent - 0..1 (de getUrgencyPercent)
 * @returns {'NOVO'|'ATENÇÃO'|'ATRASADO'}
 */
export function getBadgeLabel(percent) {
  if (percent < 0.3) return "NOVO";
  if (percent < 0.6) return "ATENÇÃO";
  return "ATRASADO";
}

/**
 * Retorna a classe Tailwind da barra de progresso por percentual.
 * @param {number} percent - 0..1
 * @returns {string}
 */
export function getUrgencyBarColor(percent) {
  if (percent < 0.3) return "bg-emerald-400";
  if (percent < 0.6) return "bg-amber-400";
  return "bg-red-500";
}

/**
 * Retorna a classe Tailwind do badge por percentual (bg + text).
 * @param {number} percent - 0..1
 * @returns {string}
 */
export function getBadgeColorClasses(percent) {
  if (percent < 0.3) return "bg-emerald-500/20 text-emerald-400";
  if (percent < 0.6) return "bg-amber-500/20 text-amber-400";
  return "bg-red-500/20 text-red-400";
}

/**
 * Formata o endereço na ordem: número, rua, bairro (para exibição no card).
 * @param {{ number?: string, street?: string, neighborhood?: string }} address
 * @returns {string|null} String ou null se não houver dados
 */
export function formatAddress(address) {
  if (!address) return null;
  const parts = [address.number, address.street, address.neighborhood].filter(Boolean);
  return parts.length ? parts.join(", ") : null;
}

/**
 * Formata telefone: Brasil (XX) 9XXXX-XXXX ou (XX) XXXX-XXXX; Paraguai +595 9XX XXX XXX ou 09X XXX XXX.
 * Detecta pelo código do país (55 vs 595) ou pelo padrão nacional.
 * @param {string} raw - Número bruto (pode ter +, espaços, traços, parênteses)
 * @returns {string|null} Número formatado ou null se vazio/inválido
 */
export function formatPhone(raw) {
  if (!raw || typeof raw !== "string") return null;
  const digits = raw.replace(/\D/g, "");
  if (digits.length < 8) return null;

  // Paraguai: +595 (12 dígitos no total) ou 9 dígitos começando com 9 (nacional)
  if (digits.startsWith("595") && digits.length >= 12) {
    const rest = digits.slice(3, 12);
    return `+595 ${rest.slice(0, 3)} ${rest.slice(3, 6)} ${rest.slice(6, 9)}`;
  }
  if (digits.length === 9 && digits.startsWith("9")) {
    return `0${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6, 9)}`;
  }

  // Brasil: +55 (12 ou 13 dígitos) ou 10/11 dígitos (nacional)
  let ddd, rest;
  if (digits.startsWith("55") && (digits.length === 12 || digits.length === 13)) {
    ddd = digits.slice(2, 4);
    rest = digits.slice(4);
  } else if (digits.length === 10) {
    ddd = digits.slice(0, 2);
    rest = digits.slice(2);
  } else if (digits.length === 11) {
    ddd = digits.slice(0, 2);
    rest = digits.slice(2);
  } else {
    return raw.trim() || null;
  }

  if (rest.length === 8) return `(${ddd}) ${rest.slice(0, 4)}-${rest.slice(4)}`;
  if (rest.length === 9) return `(${ddd}) ${rest.slice(0, 5)}-${rest.slice(5)}`;
  return raw.trim() || null;
}

/**
 * Formata o tempo de espera em texto legível.
 * @param {number} elapsedSeconds - Tempo decorrido em segundos
 * @returns {string} "Agora" | "Há X min" | "Há X h"
 */
export function formatWaitingTime(elapsedSeconds) {
  if (elapsedSeconds < 60) return "Agora";
  if (elapsedSeconds < 3600) return `Há ${Math.floor(elapsedSeconds / 60)} min`;
  return `Há ${Math.floor(elapsedSeconds / 3600)} h`;
}

/**
 * Ordena lista de pedidos por urgência para exibição no Kanban.
 * Colunas ativas: mais antigo primeiro. Concluído: mais recente primeiro.
 * @param {Array<{ createdAt: string|Date }>} orders
 * @param {string} columnKey - 'pending' | 'preparing' | 'delivering' | 'delivered'
 * @returns {Array} Nova lista ordenada (não muta o array original)
 */
export function sortOrdersByUrgency(orders, columnKey) {
  const list = [...orders];
  if (columnKey === "delivered") {
    return list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }
  return list.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
}
