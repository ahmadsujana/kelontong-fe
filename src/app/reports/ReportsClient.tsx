'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import Card from '@/components/atoms/Card';
import Button from '@/components/atoms/Button';
import Input from '@/components/atoms/Input';
import Toast from '@/components/atoms/Toast';
import { BarChart3, TrendingUp, DollarSign, Package, ShoppingCart, Users, Calendar, AlertTriangle, Star, CreditCard, PieChart } from 'lucide-react';

interface Transaction {
  id: number;
  type: 'sale' | 'purchase';
  total_amount: number;
  date: string;
  details: TransactionDetail[];
}

interface TransactionDetail {
  product_id: number;
  product: Product;
  quantity: number;
  unit_price: number;
  subtotal: number;
}

interface Product {
  id: number;
  name: string;
  stock: number;
  price: number;
  cost: number;
  category?: { name: string };
}

interface User {
  id: number;
  username: string;
  name: string;
  role: string;
}

interface Payment {
  method: string;
  amount: number;
}

interface ComprehensiveStats {
  // Main Stats
  totalSales: number;
  totalPurchases: number;
  grossProfit: number;
  totalTransactions: number;
  
  // Stock Management
  lowStockProducts: Product[];
  outOfStockProducts: Product[];
  totalInventoryValue: number;
  topSellingProducts: { product: Product; totalSold: number }[];
  
  // Transaction Analysis
  avgTransactionValue: number;
  largestTransaction: Transaction | null;
  salesVsPurchaseRatio: number;
  
  // Product Performance
  topProfitableProducts: { product: Product; margin: number }[];
  totalProfitMargin: number;
  
  // User Data
  usersByRole: { role: string; count: number }[];
  
  // Recent Data
  recentTransactions: Transaction[];
}

export default function ReportsClient() {
  const [stats, setStats] = useState<ComprehensiveStats | null>(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{message: string, type: 'success' | 'error' | 'warning'} | null>(null);

  useEffect(() => {
    const today = new Date();
    const lastMonth = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
    
    setEndDate(today.toISOString().split('T')[0]);
    setStartDate(lastMonth.toISOString().split('T')[0]);
    
    fetchComprehensiveStats(lastMonth.toISOString().split('T')[0], today.toISOString().split('T')[0]);
  }, []);

  const fetchComprehensiveStats = async (start?: string, end?: string) => {
    try {
      setLoading(true);
      const [transactionsRes, productsRes, usersRes] = await Promise.all([
        api.get('/transactions?limit=1000'),
        api.get('/products?limit=1000'),
        api.get('/users?limit=100')
      ]);

      const transactions = transactionsRes.data.data?.data || transactionsRes.data.data || transactionsRes.data;
      const products = productsRes.data.data?.data || productsRes.data.data || productsRes.data;
      const users = usersRes.data.data?.data || usersRes.data.data || usersRes.data;

      // Filter transactions by date range
      let filteredTransactions = transactions;
      if (start && end) {
        filteredTransactions = transactions.filter((t: Transaction) => {
          const transactionDate = new Date(t.date).toISOString().split('T')[0];
          return transactionDate >= start && transactionDate <= end;
        });
      }

      const salesTransactions = filteredTransactions.filter((t: Transaction) => t.type === 'sale');
      const purchaseTransactions = filteredTransactions.filter((t: Transaction) => t.type === 'purchase');

      // Main Stats
      const totalSales = salesTransactions.reduce((sum: number, t: Transaction) => sum + t.total_amount, 0);
      const totalPurchases = purchaseTransactions.reduce((sum: number, t: Transaction) => sum + t.total_amount, 0);
      const grossProfit = totalSales - totalPurchases;

      // Stock Management
      const lowStockProducts = products.filter((p: Product) => p.stock > 0 && p.stock < 10).slice(0, 5);
      const outOfStockProducts = products.filter((p: Product) => p.stock === 0).slice(0, 5);
      const totalInventoryValue = products.reduce((sum: number, p: Product) => sum + (p.stock * p.cost), 0);

      // Top Selling Products
      const productSales: { [key: number]: number } = {};
      salesTransactions.forEach((t: Transaction) => {
        t.details?.forEach((d: TransactionDetail) => {
          productSales[d.product_id] = (productSales[d.product_id] || 0) + d.quantity;
        });
      });
      const topSellingProducts = Object.entries(productSales)
        .map(([productId, totalSold]) => ({
          product: products.find((p: Product) => p.id === parseInt(productId)),
          totalSold
        }))
        .filter(item => item.product)
        .sort((a, b) => b.totalSold - a.totalSold)
        .slice(0, 5);

      // Transaction Analysis
      const avgTransactionValue = filteredTransactions.length > 0 ? 
        filteredTransactions.reduce((sum: number, t: Transaction) => sum + t.total_amount, 0) / filteredTransactions.length : 0;
      const largestTransaction = filteredTransactions.reduce((max: Transaction | null, t: Transaction) => 
        !max || t.total_amount > max.total_amount ? t : max, null);

      // Top Profitable Products
      const topProfitableProducts = products
        .map((p: Product) => ({ product: p, margin: p.price - p.cost }))
        .sort((a, b) => b.margin - a.margin)
        .slice(0, 5);

      // Total Profit Margin from actual transactions (unit_price - unit_cost)
      const totalProfitMargin = filteredTransactions.reduce((sum: number, t: Transaction) => {
        const transactionMargin = t.details?.reduce((detailSum: number, d: TransactionDetail) => {
          const unitMargin = d.unit_price - (d.product?.cost || 0);
          return detailSum + (unitMargin * d.quantity);
        }, 0) || 0;
        return sum + transactionMargin;
      }, 0);

      // Users by Role
      const roleStats: { [key: string]: number } = {};
      users.forEach((u: User) => {
        roleStats[u.role] = (roleStats[u.role] || 0) + 1;
      });
      const usersByRole = Object.entries(roleStats).map(([role, count]) => ({ role, count }));

      setStats({
        totalSales,
        totalPurchases,
        grossProfit,
        totalTransactions: filteredTransactions.length,
        lowStockProducts,
        outOfStockProducts,
        totalInventoryValue,
        topSellingProducts,
        avgTransactionValue,
        largestTransaction,
        salesVsPurchaseRatio: totalPurchases > 0 ? totalSales / totalPurchases : 0,
        topProfitableProducts,
        totalProfitMargin,
        usersByRole,
        recentTransactions: filteredTransactions.slice(0, 5)
      });
    } catch (error: any) {
      console.error('Error fetching comprehensive stats:', error);
      setToast({message: 'Gagal mengambil data dashboard', type: 'error'});
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    if (!startDate || !endDate) {
      setToast({message: 'Pilih tanggal mulai dan akhir', type: 'error'});
      return;
    }
    
    if (new Date(startDate) > new Date(endDate)) {
      setToast({message: 'Tanggal mulai tidak boleh lebih besar dari tanggal akhir', type: 'error'});
      return;
    }

    fetchComprehensiveStats(startDate, endDate);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (!stats) {
    return (
      <div className="p-6">
        <div className="text-center py-8">
          <BarChart3 className="w-16 h-16 mx-auto mb-4 text-gray-300 animate-pulse" />
          <p>Memuat dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="mb-6">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Comprehensive Dashboard</h1>
            <p className="text-gray-600">Analisis lengkap data bisnis dan performa toko</p>
          </div>
        </div>
        
        {/* Date Filter */}
        <Card className="shadow-xl bg-white/90 backdrop-blur-sm border-0">
          <div className="flex items-center gap-3 md:gap-4 mb-3 md:mb-4">
            <Calendar className="w-4 h-4 md:w-5 md:h-5 text-blue-600" />
            <h2 className="text-base md:text-lg font-semibold text-gray-900">Filter Periode</h2>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 md:gap-4 items-stretch sm:items-end">
            <div className="flex-1">
              <Input
                label="Tanggal Mulai"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div className="flex-1">
              <Input
                label="Tanggal Akhir"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
            <Button
              variant="primary"
              onClick={handleRefresh}
              disabled={loading}
              className="flex items-center justify-center gap-2 px-4 md:px-6 py-2.5 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-sm md:text-base whitespace-nowrap"
            >
              <BarChart3 className="w-4 h-4" />
              {loading ? 'Loading...' : 'Generate Report'}
            </Button>
          </div>
        </Card>
      </div>

      {/* Main Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <Card className="shadow-xl bg-gradient-to-r from-green-500 to-green-600 text-white border-0">
          <div className="flex items-center justify-between">
            <div className="min-w-0 flex-1">
              <p className="text-green-100 text-xs md:text-sm">Total Penjualan</p>
              <p className="text-lg md:text-2xl font-bold truncate">{formatCurrency(stats.totalSales)}</p>
            </div>
            <DollarSign className="w-6 h-6 md:w-8 md:h-8 text-green-200 flex-shrink-0" />
          </div>
        </Card>

        <Card className="shadow-xl bg-gradient-to-r from-blue-500 to-blue-600 text-white border-0">
          <div className="flex items-center justify-between">
            <div className="min-w-0 flex-1">
              <p className="text-blue-100 text-xs md:text-sm">Total Pembelian</p>
              <p className="text-lg md:text-2xl font-bold truncate">{formatCurrency(stats.totalPurchases)}</p>
            </div>
            <ShoppingCart className="w-6 h-6 md:w-8 md:h-8 text-blue-200 flex-shrink-0" />
          </div>
        </Card>

        <Card className="shadow-xl bg-gradient-to-r from-purple-500 to-purple-600 text-white border-0">
          <div className="flex items-center justify-between">
            <div className="min-w-0 flex-1">
              <p className="text-purple-100 text-xs md:text-sm">Laba Kotor</p>
              <p className="text-lg md:text-2xl font-bold truncate">{formatCurrency(stats.grossProfit)}</p>
            </div>
            <TrendingUp className="w-6 h-6 md:w-8 md:h-8 text-purple-200 flex-shrink-0" />
          </div>
        </Card>

        <Card className="shadow-xl bg-gradient-to-r from-orange-500 to-orange-600 text-white border-0">
          <div className="flex items-center justify-between">
            <div className="min-w-0 flex-1">
              <p className="text-orange-100 text-xs md:text-sm">Total Transaksi</p>
              <p className="text-lg md:text-2xl font-bold">{stats.totalTransactions}</p>
            </div>
            <BarChart3 className="w-6 h-6 md:w-8 md:h-8 text-orange-200 flex-shrink-0" />
          </div>
        </Card>
      </div>

      {/* Stock Management */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        <Card className="shadow-xl bg-white/90 backdrop-blur-sm border-0">
          <div className="flex items-center gap-2 md:gap-3 mb-3 md:mb-4">
            <AlertTriangle className="w-4 h-4 md:w-5 md:h-5 text-yellow-600" />
            <h2 className="text-base md:text-lg font-semibold text-gray-900">Stok Menipis</h2>
          </div>
          <div className="space-y-2">
            {stats.lowStockProducts.map((product) => (
              <div key={product.id} className="flex justify-between items-center p-2 bg-yellow-50 rounded">
                <span className="text-xs md:text-sm font-medium truncate pr-2">{product.name}</span>
                <span className="text-xs bg-yellow-200 text-yellow-800 px-2 py-1 rounded flex-shrink-0">{product.stock}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="shadow-xl bg-white/90 backdrop-blur-sm border-0">
          <div className="flex items-center gap-2 md:gap-3 mb-3 md:mb-4">
            <Package className="w-4 h-4 md:w-5 md:h-5 text-red-600" />
            <h2 className="text-base md:text-lg font-semibold text-gray-900">Stok Habis</h2>
          </div>
          <div className="space-y-2">
            {stats.outOfStockProducts.length > 0 ? stats.outOfStockProducts.map((product) => (
              <div key={product.id} className="flex justify-between items-center p-2 bg-red-50 rounded">
                <span className="text-xs md:text-sm font-medium truncate pr-2">{product.name}</span>
                <span className="text-xs bg-red-200 text-red-800 px-2 py-1 rounded flex-shrink-0">0</span>
              </div>
            )) : (
              <p className="text-xs md:text-sm text-gray-500 text-center py-4">Tidak ada produk yang habis</p>
            )}
          </div>
        </Card>

        <Card className="shadow-xl bg-white/90 backdrop-blur-sm border-0 md:col-span-2 lg:col-span-1">
          <div className="flex items-center gap-2 md:gap-3 mb-3 md:mb-4">
            <DollarSign className="w-4 h-4 md:w-5 md:h-5 text-green-600" />
            <h2 className="text-base md:text-lg font-semibold text-gray-900">Nilai Inventori</h2>
          </div>
          <div className="text-center">
            <p className="text-xl md:text-3xl font-bold text-green-600 break-words">{formatCurrency(stats.totalInventoryValue)}</p>
            <p className="text-xs md:text-sm text-gray-500 mt-2">Total nilai stok saat ini</p>
          </div>
        </Card>
      </div>

      {/* Product Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        <Card className="shadow-xl bg-white/90 backdrop-blur-sm border-0">
          <div className="flex items-center gap-3 mb-4">
            <Star className="w-5 h-5 text-yellow-600" />
            <h2 className="text-lg font-semibold text-gray-900">Produk Terlaris</h2>
          </div>
          <div className="space-y-3">
            {stats.topSellingProducts.map((item, index) => (
              <div key={item.product.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 bg-yellow-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                    {index + 1}
                  </span>
                  <span className="font-medium">{item.product.name}</span>
                </div>
                <span className="text-sm font-semibold text-yellow-600">{item.totalSold} terjual</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="shadow-xl bg-white/90 backdrop-blur-sm border-0">
          <div className="flex items-center gap-3 mb-4">
            <TrendingUp className="w-5 h-5 text-green-600" />
            <h2 className="text-lg font-semibold text-gray-900">Margin Tertinggi</h2>
          </div>
          <div className="space-y-3">
            {stats.topProfitableProducts.map((item, index) => (
              <div key={item.product.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 bg-green-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                    {index + 1}
                  </span>
                  <span className="font-medium">{item.product.name}</span>
                </div>
                <span className="text-sm font-semibold text-green-600">{formatCurrency(item.margin)}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Total Profit Margin */}
      <div className="grid grid-cols-1 gap-4 md:gap-6">
        <Card className="shadow-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white border-0">
          <div className="text-center">
            <div className="flex items-center justify-center gap-3 mb-4">
              <TrendingUp className="w-8 h-8 text-emerald-200" />
              <h2 className="text-xl md:text-2xl font-bold">Total Potensi Keuntungan</h2>
            </div>
            <p className="text-3xl md:text-4xl font-bold mb-2">{formatCurrency(stats.totalProfitMargin)}</p>
            <p className="text-emerald-100 text-sm md:text-base">Selisih harga jual dan beli dari seluruh stok</p>
          </div>
        </Card>
      </div>

      {/* Additional Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
        <Card className="shadow-xl bg-white/90 backdrop-blur-sm border-0">
          <div className="flex items-center gap-3 mb-4">
            <Users className="w-5 h-5 text-indigo-600" />
            <h2 className="text-lg font-semibold text-gray-900">Pengguna by Role</h2>
          </div>
          <div className="space-y-2">
            {stats.usersByRole.map((role) => (
              <div key={role.role} className="flex justify-between items-center p-2 bg-indigo-50 rounded">
                <span className="text-sm font-medium capitalize">{role.role}</span>
                <span className="text-sm font-semibold text-indigo-600">{role.count}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="shadow-xl bg-white/90 backdrop-blur-sm border-0">
          <div className="text-center">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Rata-rata Transaksi</h2>
            <p className="text-3xl font-bold text-blue-600">{formatCurrency(stats.avgTransactionValue)}</p>
          </div>
        </Card>

        <Card className="shadow-xl bg-white/90 backdrop-blur-sm border-0">
          <div className="text-center">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Transaksi Terbesar</h2>
            {stats.largestTransaction && (
              <div>
                <p className="text-2xl font-bold text-green-600">{formatCurrency(stats.largestTransaction.total_amount)}</p>
                <p className="text-sm text-gray-500 mt-1">#{stats.largestTransaction.id}</p>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Toast */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}