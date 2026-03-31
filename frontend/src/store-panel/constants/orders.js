/**
 * Constantes da área de pedidos (painel lojista).
 * Centraliza valores usados em OrdersKanban e futuros módulos.
 */

/** Janela de urgência em segundos (15 min). Usado na barra e no badge NOVO/ATENÇÃO/ATRASADO. */
export const URGENCY_WINDOW_SECONDS = 900;

/** Status possíveis do pedido (alinhado ao backend). */
export const ORDER_STATUSES = [
  "pending",
  "preparing",
  "delivering",
  "delivered",
  "cancelled",
];

/** Chaves das colunas do Kanban (pedidos ativos + concluído). */
export const KANBAN_COLUMN_KEYS = [
  "pending",
  "preparing",
  "delivering",
  "delivered",
];
