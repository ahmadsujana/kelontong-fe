'use client';

import dynamic from 'next/dynamic';
import AdminLayout from '@/components/templates/AdminLayout';

const StockClient = dynamic(() => import('./StockClient'), {
  ssr: false,
  loading: () => <div className="p-6"><div className="text-center py-8">Loading...</div></div>
});

export default function StockPage() {
  return (
    <AdminLayout>
      <StockClient />
    </AdminLayout>
  );
}