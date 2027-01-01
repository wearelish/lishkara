import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Handle token expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;

// Auth API
export const authAPI = {
  requestOTP: (identifier: string) =>
    api.post('/auth/request-otp', { identifier }),
  
  verifyOTP: (identifier: string, otp: string, fullName?: string) =>
    api.post('/auth/verify-otp', { identifier, otp, fullName }),
  
  getProfile: () => api.get('/auth/profile'),
};

// Products API
export const productsAPI = {
  getProducts: (params?: any) => api.get('/products', { params }),
  
  getProduct: (id: string) => api.get(`/products/${id}`),
  
  getCategories: () => api.get('/categories'),
  
  createProduct: (data: any) => api.post('/products', data),
  
  updateProduct: (id: string, data: any) => api.put(`/products/${id}`, data),
  
  deleteProduct: (id: string) => api.delete(`/products/${id}`),
  
  createCategory: (data: any) => api.post('/categories', data),
};

// Cart API
export const cartAPI = {
  getCart: () => api.get('/cart'),
  
  addToCart: (productId: number, quantity: number, variantId?: number) =>
    api.post('/cart', { productId, quantity, variantId }),
  
  updateCartItem: (id: number, quantity: number) =>
    api.put(`/cart/${id}`, { quantity }),
  
  removeFromCart: (id: number) => api.delete(`/cart/${id}`),
  
  clearCart: () => api.delete('/cart'),
};

// Orders API
export const ordersAPI = {
  createOrder: (shippingAddressId: number, paymentMethod: string) =>
    api.post('/orders', { shippingAddressId, paymentMethod }),
  
  getOrders: () => api.get('/orders'),
  
  getOrder: (id: string) => api.get(`/orders/${id}`),
  
  updateOrderStatus: (id: string, status: string, trackingNumber?: string) =>
    api.put(`/orders/${id}/status`, { status, trackingNumber }),
};
