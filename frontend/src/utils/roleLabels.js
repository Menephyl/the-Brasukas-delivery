/**
 * Mapeamento de role (API) para rótulo exibido no front.
 * Mantém consistência em AuthModal, Header e demais telas.
 */
export const ROLE_LABELS = {
  user: 'Cliente',
  store_owner: 'Lojista',
  delivery_person: 'Entregador',
  admin: 'Admin',
};

export const REGISTER_ROLES = [
  { value: 'user', label: 'Cliente' },
  { value: 'store_owner', label: 'Lojista' },
  { value: 'delivery_person', label: 'Entregador' },
];

/** Retorna o rótulo do role ou o próprio valor se não conhecido. */
export function getRoleLabel(role) {
  return ROLE_LABELS[role] || role || 'Cliente';
}
