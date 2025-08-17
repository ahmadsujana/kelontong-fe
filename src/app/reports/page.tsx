'use client';

import dynamic from 'next/dynamic';
import AdminLayout from '@/components/templates/AdminLayout';

const ReportsClient = dynamic(() => import('./ReportsClient'), {
  ssr: false,
  loading: () => <div className="p-6"><div className="text-center py-8">Loading...</div></div>
});

export default function ReportsPage() {
  return (
    <AdminLayout>
      <ReportsClient />
    </AdminLayout>
  );
}