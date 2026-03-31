// src/lib/api.js
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
  // headers: {
  //   'Content-Type': 'application/json',
  // },
});

// Adiciona token automaticamente em todas as requisições protegidas
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Trata 401: tenta renovar com refresh token; se falhar, logout
const baseURL = api.defaults.baseURL;
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status !== 401) return Promise.reject(error);
    if (originalRequest._retry) {
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      window.dispatchEvent(new CustomEvent('auth:logout'));
      return Promise.reject(error);
    }
    const refreshToken = localStorage.getItem('refreshToken');
    if (!refreshToken) {
      localStorage.removeItem('token');
      window.dispatchEvent(new CustomEvent('auth:logout'));
      return Promise.reject(error);
    }
    originalRequest._retry = true;
    try {
      const res = await axios.post(`${baseURL}/auth/refresh`, { refreshToken });
      const newToken = res.data?.token;
      if (newToken) {
        localStorage.setItem('token', newToken);
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
      }
    } catch (_) {
      // refresh falhou
    }
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    window.dispatchEvent(new CustomEvent('auth:logout'));
    return Promise.reject(error);
  }
);

// Funções de autenticação
export const login = (email, password) =>
  api.post('/auth/login', { email, password });

export const register = (name, email, password, phone) =>
  api.post('/auth/register', { name, email, password, phone });

/** Login/cadastro com Google (ID token do Google Sign-In). */
export const loginWithGoogle = (idToken) =>
  api.post('/auth/google', { idToken });

/** Login/cadastro com Facebook (access token do FB.login). */
export const loginWithFacebook = (accessToken) =>
  api.post('/auth/facebook', { accessToken });

export const getCurrentUser = () => api.get('/auth/me');

/** Atualizar perfil (name, phone, address). */
export const updateProfile = (data) => api.patch('/auth/me', data);

/** Alterar senha (currentPassword, newPassword). Só para contas com senha (não apenas Google/Facebook). */
export const changePassword = (currentPassword, newPassword) =>
  api.patch('/auth/me/password', { currentPassword, newPassword });

/** Status da solicitação de aprovação (lojista/entregador). Retorna { pending: boolean, requestedRole?: string }. */
export const getMyApprovalStatus = () => api.get('/auth/me/approval-status');

/** Lista solicitações de aprovação (admin). status = pending | approved | rejected (default: pending). */
export const getAdminApprovals = (status = 'pending') =>
  api.get('/admin/approvals', { params: { status } });

/** Aprovar ou rejeitar solicitação (admin). action = 'approve' | 'reject', rejectionReason opcional. */
export const updateApproval = (id, { action, rejectionReason }) =>
  api.patch(`/admin/approvals/${id}`, { action, rejectionReason });

/** Esqueci a senha: envia e-mail com link (resposta sempre genérica). */
export const forgotPassword = (email) => api.post('/auth/forgot-password', { email });

/** Redefinir senha com o token recebido por e-mail. */
export const resetPassword = (token, newPassword) =>
  api.post('/auth/reset-password', { token, newPassword });

// Funções de lojas
export const getStores = (params = {}) => api.get('/stores', { params });
export const getStoreById = (id) => api.get(`/stores/${id}`);

/** Loja do usuário logado (store_owner). 404 se não tiver loja. Requer autenticação. */
export const getMyStore = () => api.get('/stores/me');

/** Cria loja (POST). Apenas store_owner sem loja. Requer autenticação. */
export const createStore = (data) => api.post('/stores', data);

/** Atualiza loja (PATCH). Apenas o dono pode atualizar. Requer autenticação. */
export const updateStore = (storeId, data) => api.patch(`/stores/${storeId}`, data);

// Funções de produtos
export const getProductsByStore = (storeId) =>
  api.get('/products', { params: { storeId } });
export const getProductById = (id) => api.get(`/products/${id}`);

// Funções de produtos da loja (owner - requer autenticação)
export const getStoreProducts = (params = {}) =>
  api.get('/store/products', { params });
export const createStoreProduct = (data) => api.post('/store/products', data);
export const updateStoreProduct = (id, data) => api.patch(`/store/products/${id}`, data);
export const toggleStoreProduct = (id) => api.patch(`/store/products/${id}/toggle`);
export const deleteStoreProduct = (id) => api.delete(`/store/products/${id}`);
export const reorderStoreProducts = (items) =>
  api.patch('/store/products/reorder', { items });

// Funções de carrinho
export const getCart = () => api.get('/cart');
export const addToCart = (productId, quantity = 1) =>
  api.post('/cart/add', { productId, quantity });
export const updateCartItem = (productId, quantity) =>
  api.patch('/cart/update', { productId, quantity });
export const removeFromCart = (productId) =>
  api.delete(`/cart/remove/${productId}`);
export const clearCart = () => api.delete('/cart/clear');

// Funções de pedidos
export const createOrder = (deliveryAddress = {}) =>
  api.post('/orders', { deliveryAddress });
export const getOrders = () => api.get('/orders');
export const getOrderById = (id) => api.get(`/orders/${id}`);
export const cancelOrder = (id) => api.patch(`/orders/${id}/cancel`);
export const getOrderReview = (orderId) => api.get(`/orders/${orderId}/review`);
export const createOrderReview = (orderId, data) => api.post(`/orders/${orderId}/review`, data);
export const getStoreReviews = (storeId) => api.get(`/stores/${storeId}/reviews`);

/** Configuração de pagamento (se PIX iBaaS está ativo). */
export const getPaymentsConfig = () => api.get('/payments/config');

/** Gera QR PIX para o pedido. Retorna 503 com code PIX_NOT_CONFIGURED se credenciais não estiverem no .env. */
export const createPixQr = (orderId) =>
  api.post('/payments/pix/create-qr', { orderId });

/** Marca pedido como pago (dev ou ALLOW_MARK_PAID). Até PIX iBaaS estar ativo. */
export const markOrderPaid = (orderId) =>
  api.post(`/orders/${orderId}/mark-paid`);

// Entregador
export const getDeliveryAvailable = () => api.get('/delivery/available');
export const acceptDelivery = (orderId) => api.post(`/delivery/orders/${orderId}/accept`);
export const updateDeliveryStatus = (orderId, status) =>
  api.patch(`/delivery/orders/${orderId}/status`, { status });
export const getMyDeliveries = () => api.get('/delivery/my-deliveries');

// Funções de notificações
export const getNotifications = () => api.get('/notifications');
export const markNotificationAsRead = (id) =>
  api.patch(`/notifications/${id}/read`);
export const markAllNotificationsAsRead = () =>
  api.patch('/notifications/read-all');

// Caixa (PDV) — store-dashboard
export const getCashRegisterCurrent = () =>
  api.get('/store-dashboard/cash-register/current');
export const openCashRegister = () =>
  api.post('/store-dashboard/cash-register/open');
export const closeCashRegister = () =>
  api.post('/store-dashboard/cash-register/close');
export const getCashRegisterHistory = (params = {}) =>
  api.get('/store-dashboard/cash-register/history', { params });

// Financeiro — store-dashboard
export const getStoreFinancial = (params = {}) =>
  api.get('/store-dashboard/financial', { params });

export default api;