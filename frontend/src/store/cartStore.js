import { create } from "zustand";
import api from "../lib/api";

const useCartStore = create((set, get) => ({
  cart: { items: [] },
  cartCount: 0,
  isCartOpen: false,
  loading: false,
  error: null,

  // Carrega carrinho do backend
  fetchCart: async () => {
    set({ loading: true, error: null });
    try {
      const res = await api.get("/cart");
      const items = res.data.items || [];
      set({
        cart: res.data,
        cartCount: items.length,
        loading: false,
      });
    } catch (err) {
      set({ error: "Erro ao carregar carrinho", loading: false });
      console.error(err);
    }
  },

  // Abre/fecha sidebar
  openCart: () => set({ isCartOpen: true }),
  closeCart: () => set({ isCartOpen: false }),

  // Adiciona produto e atualiza estado
  addToCart: async (productId, quantity = 1) => {
    try {
      await api.post("/cart/add", { productId, quantity });
      await get().fetchCart(); // atualiza carrinho e contador
      get().openCart(); // ← abre a sidebar automaticamente
    } catch (err) {
      console.error("Erro ao adicionar:", err);
      throw err;
    }
  },

  // Atualiza quantidade
  updateQuantity: async (productId, delta) => {
    const cart = get().cart;
    const item = cart.items.find((i) => i.product._id === productId);
    if (!item) return;

    const newQuantity = Math.max(1, item.quantity + delta);

    try {
      await api.patch("/cart/update", { productId, quantity: newQuantity });
      await get().fetchCart(); // recarrega tudo
    } catch (err) {
      console.error("Erro ao atualizar quantidade:", err);
    }
  },

  // Remove item
  removeItem: async (productId) => {
    try {
      await api.delete(`/cart/remove/${productId}`);
      await get().fetchCart();
    } catch (err) {
      console.error("Erro ao remover:", err);
    }
  },

  // Limpa carrinho
  clearCart: async () => {
    try {
      await api.delete("/cart/clear");
      await get().fetchCart();
    } catch (err) {
      console.error("Erro ao limpar:", err);
    }
  },
}));

export default useCartStore;
