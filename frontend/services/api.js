const API_BASE = 'http://localhost:8080';

const api = {
  getToken() { return localStorage.getItem('token'); },
  getUser() { const u = localStorage.getItem('user'); return u ? JSON.parse(u) : null; },
  isLoggedIn() { return !!this.getToken(); },
  isAdmin() { const u = this.getUser(); return u && u.role === 'ADMIN'; },
  logout() { localStorage.removeItem('token'); localStorage.removeItem('user'); },

  async request(method, path, body = null) {
    const headers = { 'Content-Type': 'application/json' };
    const token = this.getToken();
    if (token) headers['Authorization'] = 'Bearer ' + token;
    const res = await fetch(API_BASE + path, {
      method, headers, body: body ? JSON.stringify(body) : null
    });
    if (res.status === 204) return null;
    const text = await res.text();
    let data;
    try { data = JSON.parse(text); } catch { data = text; }
    if (!res.ok) throw new Error(typeof data === 'string' ? data : (data.message || 'Erreur serveur'));
    return data;
  },

  get: (path) => api.request('GET', path),
  post: (path, body) => api.request('POST', path, body),
  put: (path, body) => api.request('PUT', path, body),
  delete: (path) => api.request('DELETE', path),

  login: (data) => api.post('/api/auth/login', data),
  register: (data) => api.post('/api/auth/register', data),

  getProducts: (page = 0, size = 12) => api.get(`/api/products?page=${page}&size=${size}`),
  getProduct: (id) => api.get(`/api/products/${id}`),
  searchProducts: (name, category) => {
    const params = new URLSearchParams();
    if (name) params.append('name', name);
    if (category) params.append('category', category);
    return api.get(`/api/products/search?${params}`);
  },
  createProduct: (data) => api.post('/api/products', data),
  updateProduct: (id, data) => api.put(`/api/products/${id}`, data),
  deleteProduct: (id) => api.delete(`/api/products/${id}`),

  createOrder: (data) => api.post('/api/orders', data),
  getMyOrders: () => api.get('/api/orders/my-orders'),

  getStats: () => api.get('/api/admin/stats'),
  getUsers: () => api.get('/api/admin/users'),
  updateUserRole: (id, role) => api.put(`/api/admin/users/${id}/role?role=${role}`),
  toggleUser: (id, enabled) => api.put(`/api/admin/users/${id}/enabled?enabled=${enabled}`),
  deleteUser: (id) => api.delete(`/api/admin/users/${id}`),
  getAllOrders: () => api.get('/api/admin/orders'),
  updateOrderStatus: (id, status) => api.put(`/api/admin/orders/${id}/status?status=${status}`),
};
