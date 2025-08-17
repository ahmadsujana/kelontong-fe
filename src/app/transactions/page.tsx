'use client';

import dynamic from 'next/dynamic';
import AdminLayout from '@/components/templates/AdminLayout';

const TransactionsClient = dynamic(() => import('./TransactionsClient'), {
  ssr: false,
  loading: () => <div className="p-6"><div className="text-center py-8">Loading...</div></div>
});

export default function TransactionsPage() {
  return (
    <AdminLayout>
      <TransactionsClient />
    </AdminLayout>
  );
}