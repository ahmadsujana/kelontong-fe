import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api/v1';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  // Jangan tambahkan token untuk endpoint login
  if (!config.url?.includes('/auth/login') && typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  
  console.log('API Request:', {
    url: config.url,
    method: config.method,
    headers: config.headers,
    data: config.data
  });
  
  return config;
});

export const endpoints = {
  auth: {
    login: '/auth/login',
    profile: '/auth/profile',
  },
  products: {
    list: '/products',
    byBarcode: (barcode: string) => `/products/${barcode}`,
    adjustStock: '/products/adjust-stock',
  },
  categories: {
    list: '/categories',
    byId: (id: number) => `/categories/${id}`,
  },
  cart: {
    get: '/cart',
    add: '/cart/add',
    remove: (productId: number) => `/cart/remove/${productId}`,
    clear: '/cart/clear',
  },
  transactions: {
    create: '/transactions',
  },
  payments: {
    list: '/payments',
    create: '/payments',
    byTransaction: (transactionId: number) => `/payments/transaction/${transactionId}`,
  },
  reports: {
    balanceSheet: '/reports/balance-sheet',
    profitLoss: '/reports/profit-loss',
  },
  stocks: {
    list: '/stocks',
  },
  users: {
    list: '/users',
    byId: (id: number) => `/users/${id}`,
  },
};