export interface Product {
  id: number;
  name: string;
  barcode: string;
  price: number;
  cost: number;
  stock: number;
  min_stock: number;
  category: string;
  description?: string;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: number;
  name: string;
  description?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface User {
  id: number;
  username: string;
  email: string;
  role: 'admin' | 'cashier' | 'manager';
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Transaction {
  id: number;
  type: 'sale' | 'purchase';
  total_amount: number;
  paid_amount: number;
  payment_status: 'pending' | 'partial' | 'paid' | 'overpaid';
  date: string;
  created_at: string;
  updated_at: string;
  details: TransactionDetail[];
  payments: Payment[];
}

export interface TransactionDetail {
  id: number;
  transaction_id: number;
  product_id: number;
  product: Product;
  quantity: number;
  unit_price: number;
  subtotal: number;
  created_at: string;
  updated_at: string;
}

export interface Payment {
  id: number;
  transaction_id: number;
  amount: number;
  method: 'cash' | 'transfer' | 'card';
  notes?: string;
  created_by: number;
  created_at: string;
  updated_at: string;
}

export interface ApiResponse<T> {
  data?: T;
  message?: string;
  error?: string;
}