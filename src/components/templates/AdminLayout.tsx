'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  Package, 
  ShoppingCart, 
  Users, 
  BarChart3, 
  Menu, 
  X,
  LogOut,
  Home
} from 'lucide-react';
import Button from '@/components/atoms/Button';

interface AdminLayoutProps {
  children: React.ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();

  const menuItems = [
    { href: '/reports', label: 'Dashboard', icon: Home },
    { href: '/products', label: 'Produk', icon: Package },
    { href: '/stock', label: 'Tambah Stok', icon: Package },
    { href: '/transactions', label: 'Transaksi', icon: ShoppingCart },
    { href: '/cart', label: 'Penjualan', icon: ShoppingCart },
    { href: '/users', label: 'Pengguna', icon: Users },
  ];

  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
      // Clear cookie
      document.cookie = 'token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT';
      window.location.href = '/login';
    }
  };

  return (
    <div className="flex h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 sm:w-72 bg-white shadow-2xl transform ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      } transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 lg:w-64`}>
        <div className="flex items-center justify-between h-14 md:h-16 px-3 md:px-4 border-b bg-gradient-to-r from-blue-600 to-purple-600">
          <h1 className="text-lg md:text-xl font-bold text-white truncate">Kelontong Admin</h1>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-white hover:text-gray-200 p-1"
          >
            <X className="w-5 h-5 md:w-6 md:h-6" />
          </button>
        </div>
        
        <nav className="mt-6 md:mt-8 px-2 md:px-0">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center px-4 md:px-6 py-2.5 md:py-3 mx-2 md:mx-0 rounded-lg md:rounded-none text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-50 to-purple-50 text-blue-700 md:border-r-4 md:border-blue-600 shadow-sm'
                    : 'text-gray-600 hover:bg-gradient-to-r hover:from-gray-50 hover:to-blue-50 hover:text-gray-900'
                }`}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon className="w-4 h-4 md:w-5 md:h-5 mr-2 md:mr-3 flex-shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-0 w-full p-3 md:p-4 border-t bg-gradient-to-r from-gray-50 to-gray-100">
          <Button
            variant="danger"
            size="md"
            className="w-full flex items-center justify-center gap-2 py-2.5 md:py-3 font-medium bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 shadow-lg hover:shadow-xl transition-all duration-300 rounded-lg text-sm md:text-base"
            onClick={handleLogout}
          >
            <LogOut className="w-4 h-4" />
            <span className="truncate">Keluar</span>
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden lg:ml-0">
        {/* Top Bar */}
        <header className="bg-white shadow-lg border-b h-14 md:h-16 flex items-center px-3 md:px-4 lg:px-6 backdrop-blur-sm bg-white/95">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden text-gray-500 hover:text-gray-700 mr-3 md:mr-4 p-1"
          >
            <Menu className="w-5 h-5 md:w-6 md:h-6" />
          </button>
          <div className="flex-1 min-w-0">
            <h2 className="text-base md:text-lg font-semibold text-gray-800 truncate">
              {menuItems.find(item => item.href === pathname)?.label || 'Dashboard'}
            </h2>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gradient-to-br from-gray-50 via-blue-50/30 to-purple-50/30 min-h-0">
          <div className="min-h-full">
            {children}
          </div>
        </main>
      </div>

      {/* Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black bg-opacity-50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}