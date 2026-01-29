const isDev = import.meta.env.DEV;

// .env: VITE_API_URL & VITE_ASSET_URL (optional). Dev: use proxy → leave both unset.
const rawApi = (import.meta.env.VITE_API_URL ?? '').toString().trim();
const rawAsset = (import.meta.env.VITE_ASSET_URL ?? '').toString().trim();

function normalizeApiUrl(url) {
  if (!url) return null;
  const u = url.replace(/\/+$/, '');
  if (u.endsWith('/api')) return u;
  if (u.endsWith('/api/')) return u.replace(/\/+$/, '');
  return u + '/api';
}

function originFromApiUrl(url) {
  if (!url || url.startsWith('/')) return 'http://localhost:5000';
  try {
    const u = new URL(url);
    return u.origin;
  } catch {
    return 'http://localhost:5000';
  }
}

const explicitApi = rawApi ? normalizeApiUrl(rawApi) : null;
const explicitAsset = rawAsset ? rawAsset.replace(/\/+$/, '') : null;

const API_URL = explicitApi ?? (isDev ? '/api' : 'http://localhost:5000/api');
const DEFAULT_ASSET_ORIGIN = 'http://localhost:5000';
export const ASSET_BASE = explicitAsset ?? (isDev ? DEFAULT_ASSET_ORIGIN : (explicitApi ? originFromApiUrl(explicitApi) : DEFAULT_ASSET_ORIGIN));

// Helper function to get auth token from localStorage
const getToken = () => {
  return localStorage.getItem('token');
};

// Helper function to set auth token
export const setToken = (token) => {
  localStorage.setItem('token', token);
};

// Helper function to remove auth token
export const removeToken = () => {
  localStorage.removeItem('token');
};

// Generic API request function
const apiRequest = async (endpoint, options = {}) => {
  const token = getToken();
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
    ...options,
  };

  try {
    const response = await fetch(`${API_URL}${endpoint}`, config);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Something went wrong');
    }

    return data;
  } catch (error) {
    throw error;
  }
};

// Auth API
export const authAPI = {
  register: (userData) => apiRequest('/auth/register', {
    method: 'POST',
    body: JSON.stringify(userData),
  }),
  login: (credentials) => apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  }),
  getMe: () => apiRequest('/auth/me'),
  updateProfile: (profileData) => apiRequest('/auth/profile', {
    method: 'PUT',
    body: JSON.stringify(profileData),
  }),
};

// Products API
export const productsAPI = {
  getAll: (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiRequest(`/products${queryString ? `?${queryString}` : ''}`);
  },
  getById: (id) => apiRequest(`/products/${id}`),
  create: (productData) => apiRequest('/products', {
    method: 'POST',
    body: JSON.stringify(productData),
  }),
  update: (id, productData) => apiRequest(`/products/${id}`, {
    method: 'PUT',
    body: JSON.stringify(productData),
  }),
  delete: (id) => apiRequest(`/products/${id}`, {
    method: 'DELETE',
  }),
};

// Categories API
export const categoriesAPI = {
  getAll: () => apiRequest('/categories'),
  getById: (id) => apiRequest(`/categories/${id}`),
  create: (categoryData) => apiRequest('/categories', {
    method: 'POST',
    body: JSON.stringify(categoryData),
  }),
  update: (id, categoryData) => apiRequest(`/categories/${id}`, {
    method: 'PUT',
    body: JSON.stringify(categoryData),
  }),
  delete: (id) => apiRequest(`/categories/${id}`, {
    method: 'DELETE',
  }),
  addSubCategory: (id, subCategoryData) => apiRequest(`/categories/${id}/subcategories`, {
    method: 'POST',
    body: JSON.stringify(subCategoryData),
  }),
  updateSubCategory: (id, subId, subCategoryData) => apiRequest(`/categories/${id}/subcategories/${subId}`, {
    method: 'PUT',
    body: JSON.stringify(subCategoryData),
  }),
  deleteSubCategory: (id, subId) => apiRequest(`/categories/${id}/subcategories/${subId}`, {
    method: 'DELETE',
  }),
};

// Orders API
export const ordersAPI = {
  create: (orderData) => apiRequest('/orders', {
    method: 'POST',
    body: JSON.stringify(orderData),
  }),
  getMyOrders: () => apiRequest('/orders/myorders'),
  getById: (id) => apiRequest(`/orders/${id}`),
  getAll: () => apiRequest('/orders'),
  updateStatus: (id, statusData) => apiRequest(`/orders/${id}/status`, {
    method: 'PUT',
    body: JSON.stringify(statusData),
  }),
};

// Wallet API
export const walletAPI = {
  getBalance: () => apiRequest('/wallet/balance'),
  getTransactions: () => apiRequest('/wallet/transactions'),
  topUp: (formData) => {
    const token = getToken();
    return fetch(`${API_URL}/wallet/topup`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    }).then((res) => res.json());
  },
  getPending: () => apiRequest('/wallet/pending'),
  approve: (id, notes) => apiRequest(`/wallet/approve/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ notes }),
  }),
  reject: (id, notes) => apiRequest(`/wallet/reject/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ notes }),
  }),
};

// Admin API
export const adminAPI = {
  getDashboard: () => apiRequest('/admin/dashboard'),
  getUsers: () => apiRequest('/admin/users'),
  updateUserWallet: (userId, walletData) => apiRequest(`/admin/users/${userId}/wallet`, {
    method: 'PUT',
    body: JSON.stringify(walletData),
  }),
};

// Upload API
export const uploadAPI = {
  uploadFile: (file, type = 'general') => {
    const token = getToken();
    const formData = new FormData();
    // IMPORTANT: Append 'type' BEFORE 'file'. Multer parses form in order;
    // destination() runs when processing 'file', so req.body.type must exist.
    formData.append('type', type);
    formData.append('file', file);

    return fetch(`${API_URL}/upload`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    }).then((res) => res.json());
  },
};

// Site settings (content & branding) - public GET, admin updates via same
export const siteSettingsAPI = {
  get: () => apiRequest('/site-settings'),
  update: (data) => apiRequest('/site-settings', {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
};
