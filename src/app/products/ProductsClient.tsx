'use client';

import { useState, useEffect } from 'react';
import { api, endpoints } from '@/lib/api';
import Card from '@/components/atoms/Card';
import Button from '@/components/atoms/Button';
import Input from '@/components/atoms/Input';
import { Search, ChevronLeft, ChevronRight, Edit, Trash2, X, Plus } from 'lucide-react';
import Toast from '@/components/atoms/Toast';

interface Category {
  id: number;
  name: string;
  is_active: boolean;
}

interface Product {
  id: number;
  name: string;
  barcode: string;
  price: number;
  cost: number;
  stock: number;
  category?: Category;
  description: string;
}

interface ProductResponse {
  data: Product[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

export default function ProductsClient() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [categories, setCategories] = useState<string[]>([]);
  const [categoryOptions, setCategoryOptions] = useState<Category[]>([]);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newProduct, setNewProduct] = useState<Partial<Product>>({});
  const [toast, setToast] = useState<{message: string, type: 'success' | 'error' | 'warning'} | null>(null);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10',
        ...(search && { search }),
        ...(category && { category }),
      });

      const response = await api.get(`${endpoints.products.list}?${params}`);
      const data: ProductResponse = response.data.data;
      
      setProducts(data.data);
      setTotalPages(data.total_pages);
      setTotal(data.total);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const [namesResponse, categoriesResponse] = await Promise.all([
        api.get('/categories/names'),
        api.get(endpoints.categories.list)
      ]);
      setCategories(namesResponse.data.data || namesResponse.data);
      setCategoryOptions(categoriesResponse.data.data || categoriesResponse.data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [page, search, category]);

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleCategoryFilter = (value: string) => {
    setCategory(value);
    setPage(1);
  };

  const handleDelete = async (id: number) => {
    if (confirm('⚠️ Apakah Anda yakin ingin menghapus produk ini?\n\nTindakan ini tidak dapat dibatalkan.')) {
      try {
        await api.delete(`${endpoints.products.list}/${id}`);
        fetchProducts();
        setToast({message: 'Produk berhasil dihapus', type: 'error'});
      } catch (error: any) {
        console.error('Error deleting product:', error);
        const errorMsg = error.response?.data?.user_message?.message || 'Gagal menghapus produk';
        setToast({message: errorMsg, type: 'error'});
      }
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editProduct) return;

    if (editProduct.price < editProduct.cost) {
      setToast({message: 'Harga jual tidak boleh kurang dari harga beli', type: 'error'});
      return;
    }

    try {
      await api.put(`${endpoints.products.list}/${editProduct.id}`, editProduct);
      setShowEditModal(false);
      setEditProduct(null);
      fetchProducts();
      setToast({message: 'Produk berhasil diperbarui', type: 'success'});
    } catch (error: any) {
      console.error('Error updating product:', error);
      const errorMsg = error.response?.data?.user_message?.message || 'Gagal memperbarui produk';
      setToast({message: errorMsg, type: 'error'});
    }
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if ((newProduct.price || 0) < (newProduct.cost || 0)) {
      setToast({message: 'Harga jual tidak boleh kurang dari harga beli', type: 'error'});
      return;
    }
    
    try {
      await api.post(endpoints.products.list, newProduct);
      setShowCreateModal(false);
      setNewProduct({});
      fetchProducts();
      setToast({message: 'Produk berhasil ditambahkan', type: 'success'});
    } catch (error: any) {
      console.error('Error creating product:', error);
      const errorMsg = error.response?.data?.user_message?.message || 'Gagal menambahkan produk';
      setToast({message: errorMsg, type: 'error'});
    }
  };

  return (
    <div className="p-3 md:p-6">
      <div className="mb-4 md:mb-6 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
        <div className="min-w-0">
          <h1 className="text-xl md:text-2xl font-bold text-gray-900 mb-1 md:mb-2">Produk</h1>
          <p className="text-sm md:text-base text-gray-600">Kelola inventori produk Anda • Total: {total} produk</p>
        </div>
        <Button
          variant="primary"
          size="md"
          onClick={() => setShowCreateModal(true)}
          className="flex items-center justify-center gap-2 px-4 py-2 font-medium shadow-sm hover:shadow-md transition-shadow text-sm md:text-base whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Tambah Produk
        </Button>
      </div>

      <Card className="mb-4 md:mb-6 shadow-xl bg-white/90 backdrop-blur-sm border-0">
        <div className="flex flex-col sm:flex-row gap-3 md:gap-4 mb-4">
          <div className="flex-1">
            <Input
              placeholder="Cari produk..."
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              icon={Search}
            />
          </div>
          <div className="w-full sm:w-48">
            <select
              value={category}
              onChange={(e) => handleCategoryFilter(e.target.value)}
              className="w-full px-3 md:px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white shadow-md hover:shadow-lg transition-all duration-200 font-medium text-gray-700 text-sm md:text-base"
            >
              <option value="">Semua Kategori</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-6 md:py-8 text-sm md:text-base">Memuat...</div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700 text-sm">Nama</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700 text-sm">Barcode</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700 text-sm">Kategori</th>
                    <th className="text-right py-3 px-4 font-semibold text-gray-700 text-sm">Harga Beli</th>
                    <th className="text-right py-3 px-4 font-semibold text-gray-700 text-sm">Harga Jual</th>
                    <th className="text-right py-3 px-4 font-semibold text-gray-700 text-sm">Stok</th>
                    <th className="text-center py-3 px-4 font-semibold text-gray-700 text-sm">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product.id} className="border-b border-gray-100 hover:bg-gradient-to-r hover:from-blue-50/50 hover:to-purple-50/50 transition-all duration-200">
                      <td className="py-3 px-4">
                        <div>
                          <div className="font-medium text-gray-900 text-sm">{product.name}</div>
                          <div className="text-xs text-gray-500 truncate">{product.description}</div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-gray-600 text-sm">{product.barcode}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
                          {product.category?.name || 'Tanpa Kategori'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-medium text-sm">
                        Rp {product.cost.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-right font-medium text-sm">
                        Rp {product.price.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-right text-sm">{product.stock}</td>
                      <td className="py-3 px-4 text-center">
                        <div className="flex justify-center space-x-1">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => {
                              setEditProduct(product);
                              setShowEditModal(true);
                            }}
                            className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-md hover:shadow-lg transition-all duration-200 p-1.5"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => handleDelete(product.id)}
                            className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 shadow-md hover:shadow-lg transition-all duration-200 rounded-md p-1.5"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            {/* Mobile Cards */}
            <div className="lg:hidden space-y-3">
              {products.map((product) => (
                <div key={product.id} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-gray-900 text-sm truncate">{product.name}</h3>
                      <p className="text-xs text-gray-500 truncate">{product.description}</p>
                      <p className="text-xs text-gray-600 mt-1">Barcode: {product.barcode}</p>
                    </div>
                    <div className="flex space-x-1 ml-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          setEditProduct(product);
                          setShowEditModal(true);
                        }}
                        className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-md hover:shadow-lg transition-all duration-200 p-1.5"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => handleDelete(product.id)}
                        className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 shadow-md hover:shadow-lg transition-all duration-200 rounded-md p-1.5"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-gray-500">Kategori:</span>
                      <div className="mt-1">
                        <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
                          {product.category?.name || 'Tanpa Kategori'}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-gray-500">Stok:</span>
                      <p className="font-medium text-gray-900">{product.stock}</p>
                    </div>
                    <div>
                      <span className="text-gray-500">Harga Beli:</span>
                      <p className="font-medium text-gray-900">Rp {product.cost.toLocaleString()}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-gray-500">Harga Jual:</span>
                      <p className="font-medium text-gray-900">Rp {product.price.toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mt-4">
              <div className="text-xs md:text-sm text-gray-600">
                Menampilkan {products.length} dari {total} produk
              </div>
              <div className="flex items-center justify-center sm:justify-end space-x-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setPage(page - 1)}
                  disabled={page === 1}
                  className="p-1.5"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <span className="text-xs md:text-sm text-gray-600 px-2">
                  Halaman {page} dari {totalPages}
                </span>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setPage(page + 1)}
                  disabled={page === totalPages}
                  className="p-1.5"
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>

      {/* Edit Modal */}
      {showEditModal && editProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-4 md:p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg md:text-xl font-bold">Edit Produk</h2>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setShowEditModal(false)}
                className="p-1.5"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <Input
                label="Nama"
                value={editProduct.name}
                onChange={(e) => setEditProduct({...editProduct, name: e.target.value})}
                required
              />
              <Input
                label="Barcode"
                value={editProduct.barcode}
                onChange={(e) => setEditProduct({...editProduct, barcode: e.target.value})}
                required
              />
              <Input
                label="Harga Beli"
                type="number"
                value={editProduct.cost}
                onChange={(e) => setEditProduct({...editProduct, cost: Number(e.target.value)})}
                required
              />
              <Input
                label="Harga Jual"
                type="number"
                value={editProduct.price}
                onChange={(e) => setEditProduct({...editProduct, price: Number(e.target.value)})}
                required
              />
              <Input
                label="Stok"
                type="number"
                value={editProduct.stock}
                onChange={(e) => setEditProduct({...editProduct, stock: Number(e.target.value)})}
                required
              />
              <Input
                label="Deskripsi"
                value={editProduct.description}
                onChange={(e) => setEditProduct({...editProduct, description: e.target.value})}
              />
              <div className="flex space-x-2">
                <Button type="submit" variant="primary" className="flex-1">
                  Simpan
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  className="flex-1"
                  onClick={() => setShowEditModal(false)}
                >
                  Batal
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-4 md:p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg md:text-xl font-bold">Tambah Produk</h2>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setShowCreateModal(false)}
                className="p-1.5"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <Input
                label="Nama"
                value={newProduct.name || ''}
                onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                required
              />
              <Input
                label="Barcode"
                value={newProduct.barcode || ''}
                onChange={(e) => setNewProduct({...newProduct, barcode: e.target.value})}
                required
              />
              <Input
                label="Harga Beli"
                type="number"
                value={newProduct.cost || ''}
                onChange={(e) => setNewProduct({...newProduct, cost: Number(e.target.value)})}
                required
              />
              <Input
                label="Harga Jual"
                type="number"
                value={newProduct.price || ''}
                onChange={(e) => setNewProduct({...newProduct, price: Number(e.target.value)})}
                required
              />
              <Input
                label="Stok"
                type="number"
                value={newProduct.stock || ''}
                onChange={(e) => setNewProduct({...newProduct, stock: Number(e.target.value)})}
                required
              />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Kategori</label>
                <select
                  value={newProduct.category_id || ''}
                  onChange={(e) => setNewProduct({...newProduct, category_id: Number(e.target.value) || undefined})}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white shadow-md hover:shadow-lg transition-all duration-200 font-medium text-gray-700"
                >
                  <option value="">Pilih Kategori</option>
                  {categoryOptions.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>
              <Input
                label="Deskripsi"
                value={newProduct.description || ''}
                onChange={(e) => setNewProduct({...newProduct, description: e.target.value})}
              />
              <div className="flex space-x-2">
                <Button type="submit" variant="primary" className="flex-1">
                  Tambah
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  className="flex-1"
                  onClick={() => setShowCreateModal(false)}
                >
                  Batal
                </Button>
              </div>
            </form>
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