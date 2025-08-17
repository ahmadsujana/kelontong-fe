'use client';

import { useState, useEffect } from 'react';
import { api, endpoints } from '@/lib/api';
import Card from '@/components/atoms/Card';
import Button from '@/components/atoms/Button';
import Input from '@/components/atoms/Input';
import Toast from '@/components/atoms/Toast';
import { Search, ChevronLeft, ChevronRight, Eye, Plus, ShoppingCart } from 'lucide-react';

interface TransactionDetail {
  id: number;
  product_id: number;
  product: {
    id: number;
    name: string;
    barcode: string;
    price: number;
    cost: number;
  };
  quantity: number;
  unit_price: number;
  subtotal: number;
}

interface Transaction {
  id: number;
  type: 'sale' | 'purchase';
  total_amount: number;
  date: string;
  details: TransactionDetail[];
}

export default function TransactionsClient() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [toast, setToast] = useState<{message: string, type: 'success' | 'error' | 'warning'} | null>(null);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10',
        ...(search && { search }),
      });

      const response = await api.get(`/transactions?${params}`);
      const data = response.data.data;
      
      if (data.data) {
        setTransactions(data.data);
        setTotalPages(data.total_pages || 1);
        setTotal(data.total || data.data.length);
      } else {
        setTransactions(data);
        setTotal(data.length);
      }
    } catch (error) {
      console.error('Error fetching transactions:', error);
      setToast({message: 'Gagal mengambil data transaksi', type: 'error'});
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [page, search]);

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const viewTransactionDetail = (transaction: Transaction) => {
    setSelectedTransaction(transaction);
    setShowDetailModal(true);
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

  return (
    <div className="p-6">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Transaksi</h1>
          <p className="text-gray-600">Riwayat transaksi penjualan dan pembelian • Total: {total} transaksi</p>
        </div>
        <Button
          variant="primary"
          size="md"
          onClick={() => window.location.href = '/cart'}
          className="flex items-center gap-2 px-4 py-2 font-medium shadow-sm hover:shadow-md transition-shadow"
        >
          <Plus className="w-4 h-4" />
          Transaksi Baru
        </Button>
      </div>

      <Card className="mb-6 shadow-xl bg-white/90 backdrop-blur-sm border-0">
        <div className="flex flex-col md:flex-row gap-4 mb-4">
          <div className="flex-1">
            <Input
              placeholder="Cari transaksi..."
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              icon={Search}
            />
          </div>
        </div>

        {loading ? (
          <div className="text-center py-8">Memuat...</div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">ID</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Tipe</th>
                    <th className="text-right py-3 px-4 font-semibold text-gray-700">Total</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Tanggal</th>
                    <th className="text-center py-3 px-4 font-semibold text-gray-700">Items</th>
                    <th className="text-center py-3 px-4 font-semibold text-gray-700">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((transaction) => (
                    <tr key={transaction.id} className="border-b border-gray-100 hover:bg-gradient-to-r hover:from-blue-50/50 hover:to-purple-50/50 transition-all duration-200">
                      <td className="py-3 px-4 font-medium text-gray-900">#{transaction.id}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                          transaction.type === 'sale' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-blue-100 text-blue-800'
                        }`}>
                          {transaction.type === 'sale' ? 'Penjualan' : 'Pembelian'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-medium">
                        {formatCurrency(transaction.total_amount)}
                      </td>
                      <td className="py-3 px-4 text-gray-600">
                        {formatDate(transaction.date)}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="px-2 py-1 text-xs bg-gray-100 text-gray-800 rounded-full">
                          {transaction.details?.length || 0} item
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => viewTransactionDetail(transaction)}
                          className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-md hover:shadow-lg transition-all duration-200"
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between mt-4">
              <div className="text-sm text-gray-600">
                Menampilkan {transactions.length} dari {total} transaksi
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setPage(page - 1)}
                  disabled={page === 1}
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <span className="text-sm text-gray-600">
                  Halaman {page} dari {totalPages}
                </span>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setPage(page + 1)}
                  disabled={page === totalPages}
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>

      {/* Detail Modal */}
      {showDetailModal && selectedTransaction && (
        <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-2xl shadow-2xl border-0 backdrop-blur-sm bg-white/95 max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Detail Transaksi #{selectedTransaction.id}</h2>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setShowDetailModal(false)}
              >
                ×
              </Button>
            </div>
            
            <div className="mb-4 p-4 bg-gray-50 rounded-lg">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-sm text-gray-600">Tipe:</span>
                  <p className="font-medium">
                    {selectedTransaction.type === 'sale' ? 'Penjualan' : 'Pembelian'}
                  </p>
                </div>
                <div>
                  <span className="text-sm text-gray-600">Total:</span>
                  <p className="font-medium">{formatCurrency(selectedTransaction.total_amount)}</p>
                </div>
                <div className="col-span-2">
                  <span className="text-sm text-gray-600">Tanggal:</span>
                  <p className="font-medium">{formatDate(selectedTransaction.date)}</p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="font-semibold mb-3">Detail Item:</h3>
              <div className="space-y-3">
                {selectedTransaction.details?.map((detail) => (
                  <div key={detail.id} className="p-3 bg-gray-50 rounded-lg">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex-1">
                        <p className="font-medium">{detail.product.name}</p>
                        <p className="text-sm text-gray-600">Barcode: {detail.product.barcode}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{detail.quantity} × {formatCurrency(detail.unit_price)}</p>
                        <p className="text-sm font-semibold text-blue-600">{formatCurrency(detail.subtotal)}</p>
                      </div>
                    </div>
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>Harga Beli: {formatCurrency(detail.product.cost)}</span>
                      <span>Margin: {formatCurrency((detail.unit_price - detail.product.cost) * detail.quantity)}</span>
                    </div>
                  </div>
                ))}
              </div>
              
              {selectedTransaction.type === 'sale' && (
                <div className="mt-4 p-3 bg-green-50 rounded-lg">
                  <p className="text-sm font-medium text-green-800">
                    Total Margin: {formatCurrency(
                      selectedTransaction.details?.reduce((sum, detail) => 
                        sum + ((detail.unit_price - detail.product.cost) * detail.quantity), 0
                      ) || 0
                    )}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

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