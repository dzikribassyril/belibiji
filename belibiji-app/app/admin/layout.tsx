'use client';

import AdminSidebar from './components/AdminSidebar';
import AdminHeader from './components/AdminHeader';
import { useAdminAuth } from './hooks/useAdminAuth';
import { usePathname } from 'next/navigation';

const PAGE_TITLES: Record<string, string> = {
  '/admin': 'Dashboard',
  '/admin/users': 'Manajemen Pengguna',
  '/admin/suppliers': 'Manajemen Supplier',
  '/admin/seed-varieties': 'Daftar Varietas Benih',
  '/admin/products': 'Manajemen Produk',
  '/admin/certifications': 'Tinjauan Sertifikasi',
  '/admin/orders': 'Manajemen Pesanan',
  '/admin/campaigns': 'Manajemen Campaign',
  '/admin/productReview': 'Ulasan Produk',
  '/admin/edukasi': 'Manajemen Edukasi',
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { loading, isAdmin, user } = useAdminAuth();
  const pathname = usePathname();
  const title = PAGE_TITLES[pathname]
    ?? (pathname.startsWith('/admin/products/') ? 'Detail Produk' : 'Admin Dashboard');

  if (loading) {
    return (
      <div className="min-h-screen bg-green-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-green-200 dark:border-green-900/50 border-t-green-500 dark:border-t-green-400 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-green-700 dark:text-green-400 font-semibold text-sm">Memeriksa akses...</p>
        </div>
      </div>
    );
  }

  if (!isAdmin) return null;

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
      <AdminSidebar />
      <div className="flex-1 flex flex-col lg:ml-60 min-w-0">
        <AdminHeader user={user} title={title} />
        <main className="flex-1 p-4 pb-24 lg:p-7">{children}</main>
      </div>
    </div>
  );
}
