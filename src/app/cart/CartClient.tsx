'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import Card from '@/components/atoms/Card';
import Button from '@/components/atoms/Button';
import Input from '@/components/atoms/Input';
import Toast from '@/components/atoms/Toast';
import { Scan, Plus, Minus, Trash2, ShoppingCart, CreditCard } from 'lucide-react';

interface Product {
  id: number;
  name: string;
  barcode: string;
  price: number;
  stock: number;
}

interface CartItem {
  product: Product;
  quantity: number;
  subtotal: number;
}

export default function CartClient() {
  const [barcode, setBarcode] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<Product[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [toast, setToast] = useState<{message: string, type: 'success' | 'error' | 'warning'} | null>(null);

  const searchProducts = async (query: string) => {
    if (query.length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    try {
      const response = await api.get(`/products?search=${encodeURIComponent(query)}&limit=5`);
      const data = response.data.data;
      const products = data?.data || data || [];
      setSuggestions(products);
      setShowSuggestions(true);
    } catch (error) {
      console.error('Error searching products:', error);
    }
  };

  const handleBarcodeChange = (value: string) => {
    setBarcode(value);
    searchProducts(value);
  };

  const selectProduct = (product: Product) => {
    setBarcode(product.barcode);
    setSuggestions([]);
    setShowSuggestions(false);
    addProductToCart(product, quantity);
  };

  const addProductToCart = (product: Product, qty: number = 1) => {
    if (product.stock <= 0) {
      setToast({message: 'Stok produk habis', type: 'error'});
      return;
    }

    const existingItem = cartItems.find(item => item.product.id === product.id);
    const newQuantity = existingItem ? existingItem.quantity + qty : qty;
    
    if (newQuantity > product.stock) {
      setToast({message: 'Stok tidak mencukupi', type: 'error'});
      return;
    }

    if (existingItem) {
      updateQuantity(product.id, newQuantity);
    } else {
      const newItem: CartItem = {
        product,
        quantity: qty,
        subtotal: product.price * qty
      };
      setCartItems([...cartItems, newItem]);
    }

    setToast({message: `${product.name} (${qty} unit) ditambahkan ke penjualan`, type: 'success'});
  };

  const addToCart = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!barcode.trim()) {
      setToast({message: 'Barcode wajib diisi', type: 'error'});
      return;
    }

    try {
      setLoading(true);
      const response = await api.get(`/products/${barcode.trim()}`);
      const product = response.data.data || response.data;

      if (!product || !product.id) {
        setToast({message: 'Produk tidak ditemukan', type: 'error'});
        return;
      }

      addProductToCart(product, quantity);
      setBarcode('');
      setQuantity(1);
      setSuggestions([]);
      setShowSuggestions(false);
    } catch (error: any) {
      console.error('Error adding to cart:', error);
      const errorMsg = error.response?.data?.user_message?.message || 'Produk tidak ditemukan';
      setToast({message: errorMsg, type: 'error'});
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = (productId: number, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeFromCart(productId);
      return;
    }

    setCartItems(cartItems.map(item => {
      if (item.product.id === productId) {
        if (newQuantity > item.product.stock) {
          setToast({message: 'Stok tidak mencukupi', type: 'error'});
          return item;
        }
        return {
          ...item,
          quantity: newQuantity,
          subtotal: item.product.price * newQuantity
        };
      }
      return item;
    }));
  };

  const removeFromCart = (productId: number) => {
    setCartItems(cartItems.filter(item => item.product.id !== productId));
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const getTotalAmount = () => {
    return cartItems.reduce((total, item) => total + item.subtotal, 0);
  };

  const processTransaction = async () => {
    if (cartItems.length === 0) {
      setToast({message: 'Belum ada item penjualan', type: 'error'});
      return;
    }

    try {
      setLoading(true);
      const transactionData = {
        type: 'sale',
        details: cartItems.map(item => ({
          product_id: item.product.id,
          quantity: item.quantity
        }))
      };

      const response = await api.post('/transactions', transactionData);
      
      setToast({message: 'Transaksi berhasil diproses', type: 'success'});
      clearCart();
      
      // Redirect to transactions page after 2 seconds
      setTimeout(() => {
        window.location.href = '/transactions';
      }, 2000);
    } catch (error: any) {
      console.error('Error processing transaction:', error);
      const errorMsg = error.response?.data?.user_message?.message || 'Gagal memproses transaksi';
      setToast({message: errorMsg, type: 'error'});
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Penjualan</h1>
        <p className="text-gray-600">Scan barcode untuk menambah produk ke transaksi penjualan</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 md:gap-6">
        {/* Scan Section */}
        <div className="xl:col-span-1">
          <Card className="shadow-xl bg-white/90 backdrop-blur-sm border-0">
            <div className="text-center mb-4 md:mb-6">
              <div className="mx-auto w-12 h-12 md:w-16 md:h-16 bg-gradient-to-r from-blue-100 to-purple-100 rounded-full flex items-center justify-center mb-3 md:mb-4">
                <Scan className="w-6 h-6 md:w-8 md:h-8 text-blue-600" />
              </div>
              <h2 className="text-lg md:text-xl font-semibold text-gray-900">Scan Produk</h2>
            </div>

            <form onSubmit={addToCart} className="space-y-4">
              <div className="relative">
                <Input
                  label="Barcode / Nama Produk"
                  value={barcode}
                  onChange={(e) => handleBarcodeChange(e.target.value)}
                  placeholder="Scan barcode atau cari nama produk..."
                  icon={Scan}
                  required
                  autoFocus
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                  onFocus={() => barcode.length >= 2 && setShowSuggestions(true)}
                />
                
                {/* Suggestions Dropdown */}
                {showSuggestions && suggestions.length > 0 && (
                  <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                    {suggestions.map((product) => (
                      <div
                        key={product.id}
                        className="p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                        onClick={() => selectProduct(product)}
                      >
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="font-medium text-gray-900">{product.name}</p>
                            <p className="text-sm text-gray-600">Barcode: {product.barcode}</p>
                            <p className="text-sm text-blue-600">{formatCurrency(product.price)}</p>
                          </div>
                          <div className="text-right">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              product.stock > 10 ? 'bg-green-100 text-green-800' :
                              product.stock > 0 ? 'bg-yellow-100 text-yellow-800' :
                              'bg-red-100 text-red-800'
                            }`}>
                              {product.stock} stok
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <Button
                type="submit"
                variant="primary"
                className="w-full flex items-center justify-center gap-2 py-3 font-medium bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 shadow-lg hover:shadow-xl transition-all duration-200"
                disabled={loading}
              >
                <Plus className="w-4 h-4" />
                {loading ? 'Menambah...' : 'Tambah ke Penjualan'}
              </Button>
            </form>
          </Card>
        </div>

        {/* Cart Items */}
        <div className="xl:col-span-2">
          <Card className="shadow-xl bg-white/90 backdrop-blur-sm border-0">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 mb-4">
              <h2 className="text-lg md:text-xl font-semibold text-gray-900">Item Penjualan</h2>
              {cartItems.length > 0 && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={clearCart}
                  className="text-red-600 hover:text-red-700 self-start sm:self-auto"
                >
                  <Trash2 className="w-4 h-4 mr-1" />
                  Kosongkan
                </Button>
              )}
            </div>

            {cartItems.length === 0 ? (
              <div className="text-center py-6 md:py-8 text-gray-500">
                <ShoppingCart className="w-12 h-12 md:w-16 md:h-16 mx-auto mb-3 md:mb-4 text-gray-300" />
                <p className="text-sm md:text-base">Belum ada item penjualan</p>
                <p className="text-xs md:text-sm">Scan barcode untuk menambah produk</p>
              </div>
            ) : (
              <div className="space-y-3">
                {cartItems.map((item) => (
                  <div key={item.product.id} className="flex flex-col sm:flex-row sm:items-center gap-3 p-3 md:p-4 bg-gray-50 rounded-lg">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-gray-900 truncate">{item.product.name}</h3>
                      <p className="text-xs md:text-sm text-gray-600 truncate">Barcode: {item.product.barcode}</p>
                      <p className="text-xs md:text-sm text-blue-600 font-medium">{formatCurrency(item.product.price)}</p>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end gap-3">
                      <div className="flex items-center gap-1 md:gap-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                          className="w-7 h-7 md:w-8 md:h-8 p-0 flex-shrink-0"
                        >
                          <Minus className="w-3 h-3 md:w-4 md:h-4" />
                        </Button>
                        <input
                          type="number"
                          value={item.quantity}
                          onChange={(e) => updateQuantity(item.product.id, Math.max(1, Number(e.target.value)))}
                          className="w-10 md:w-12 text-center font-medium border border-gray-300 rounded px-1 py-0.5 text-xs md:text-sm flex-shrink-0"
                          min="1"
                          max={item.product.stock}
                        />
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                          className="w-7 h-7 md:w-8 md:h-8 p-0 flex-shrink-0"
                        >
                          <Plus className="w-3 h-3 md:w-4 md:h-4" />
                        </Button>
                      </div>
                      <div className="text-right min-w-[70px] md:min-w-[80px]">
                        <p className="font-semibold text-gray-900 text-sm md:text-base">{formatCurrency(item.subtotal)}</p>
                      </div>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => removeFromCart(item.product.id)}
                        className="w-7 h-7 md:w-8 md:h-8 p-0 flex-shrink-0"
                      >
                        <Trash2 className="w-3 h-3 md:w-4 md:h-4" />
                      </Button>
                    </div>
                  </div>
                ))}

                <div className="border-t pt-3 md:pt-4 mt-3 md:mt-4">
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 mb-3 md:mb-4">
                    <span className="text-base md:text-lg font-semibold text-gray-900">Total:</span>
                    <span className="text-xl md:text-2xl font-bold text-blue-600">{formatCurrency(getTotalAmount())}</span>
                  </div>
                  <Button
                    variant="primary"
                    className="w-full flex items-center justify-center gap-2 py-2.5 md:py-3 font-medium bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 shadow-lg hover:shadow-xl transition-all duration-200 text-sm md:text-base"
                    onClick={processTransaction}
                    disabled={loading}
                  >
                    <CreditCard className="w-4 h-4" />
                    {loading ? 'Memproses...' : 'Proses Transaksi'}
                  </Button>
                </div>
              </div>
            )}
          </Card>
        </div>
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