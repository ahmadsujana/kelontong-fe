'use client';

import dynamic from 'next/dynamic';
import AdminLayout from '@/components/templates/AdminLayout';

const CartClient = dynamic(() => import('./CartClient'), {
  ssr: false,
  loading: () => <div className="p-6"><div className="text-center py-8">Loading...</div></div>
});

export default function CartPage() {
  return (
    <AdminLayout>
      <CartClient />
    </AdminLayout>
  );
}