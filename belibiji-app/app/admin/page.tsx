'use client';

import { useEffect, useState } from 'react';
import { getToken } from '@/lib/api/auth';
import StatCard from './components/StatCard';
import StatusBadge from './components/StatusBadge';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000';

interface DashStats {
  totalUsers: number;
  totalProducts: number;
  totalOrders: number;
  pendingSuppliers: number;
  totalDonations: number;
  totalDonationAmount: number;
  totalCampaigns: number;
}

interface RecentOrder {
  orderId: string;
  customer: { name: string; email: string };
  totalPrice: number;
  orderStatus: string;
  createdAt: string;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashStats | null>(null);
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const headers = { Authorization: `Bearer ${getToken()}` };

    const fetchAll = async () => {
      try {
        const [usersRes, productsRes, ordersRes, donStatsRes, campaignsRes, suppliersRes] =
          await Promise.allSettled([
            fetch(`${API}/api/v1/user/admin`, { headers }),
            fetch(`${API}/api/v1/product/admin/all`, { headers }),
            fetch(`${API}/api/v1/order`, { headers }),
            fetch(`${API}/api/v1/campaign/admin/donations/stats`, { headers }),
            fetch(`${API}/api/v1/campaign/admin/conservations`, { headers }),
            fetch(`${API}/api/v1/supply/admin/suppliers`, { headers }),
          ]);

        const json = async (r: PromiseSettledResult<Response>) =>
          r.status === 'fulfilled' && r.value.ok ? r.value.json() : null;

        const [users, products, orders, donStats, campaigns, suppliers] = await Promise.all([
          json(usersRes), json(productsRes), json(ordersRes),
          json(donStatsRes), json(campaignsRes), json(suppliersRes),
        ]);

        const supplierArr: { verificationStatus: string }[] = suppliers?.data ?? [];

        setStats({
          totalUsers: (users?.data ?? []).length,
          totalProducts: (products?.data ?? []).length,
          totalOrders: orders?.total ?? (orders?.data ?? []).length,
          pendingSuppliers: supplierArr.filter(s => s.verificationStatus === 'pending').length,
          totalDonations: donStats?.data?.total ?? 0,
          totalDonationAmount: donStats?.data?.totalAmountCollected ?? 0,
          totalCampaigns: (campaigns?.data ?? []).length,
        });
        setRecentOrders((orders?.data ?? []).slice(0, 5));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const fmt = (n: number) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-green-200 dark:border-green-900/50 border-t-green-500 dark:border-t-green-400 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-green-700 dark:text-green-400 text-sm font-black uppercase tracking-widest">Memuat Dashboard...</p>
        </div>
      </div>
    );
  }

  const quickActions = [
    { href: '/admin/suppliers', icon: '🌾', label: 'Verifikasi Supplier', desc: 'Tinjau pengajuan baru', bg: 'bg-green-50 dark:bg-green-900/30', text: 'text-green-700 dark:text-green-400' },
    { href: '/admin/products', icon: '➕', label: 'Tambah Produk', desc: 'Buat produk di katalog', bg: 'bg-blue-50 dark:bg-blue-900/30', text: 'text-blue-700 dark:text-blue-400' },
    { href: '/admin/campaigns', icon: '📣', label: 'Buat Campaign', desc: 'Tambah campaign konservasi', bg: 'bg-purple-50 dark:bg-purple-900/30', text: 'text-purple-700 dark:text-purple-400' },
    { href: '/admin/orders', icon: '📦', label: 'Kelola Pesanan', desc: 'Update status pesanan', bg: 'bg-yellow-50 dark:bg-yellow-900/30', text: 'text-yellow-700 dark:text-yellow-400' },
  ];

  return (
    <>
      <p className="text-sm text-gray-400 dark:text-gray-500 mb-8 font-medium">Selamat datang di panel admin BeliBiji. Berikut ringkasan data terkini.</p>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <StatCard icon="👥" label="Total Pengguna" value={stats?.totalUsers ?? '—'} color="blue" />
        <StatCard icon="🌾" label="Total Produk" value={stats?.totalProducts ?? '—'} color="green" />
        <StatCard icon="📦" label="Total Pesanan" value={stats?.totalOrders ?? '—'} color="yellow" />
        <StatCard icon="⏳" label="Supplier Pending" value={stats?.pendingSuppliers ?? '—'} color="red" sub="Menunggu verifikasi" />
        <StatCard icon="💚" label="Total Donasi" value={stats?.totalDonations ?? '—'} color="green" />
        <StatCard icon="💰" label="Donasi Terkumpul" value={stats ? fmt(stats.totalDonationAmount) : '—'} color="yellow" />
        <StatCard icon="📣" label="Campaign" value={stats?.totalCampaigns ?? '—'} color="blue" />
      </div>

      {/* Bottom grid */}
      <div className="grid lg:grid-cols-5 gap-6">
        {/* Recent orders */}
        <div className="lg:col-span-3 bg-white dark:bg-gray-800 text-slate-900 dark:text-white rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-700">
            <h2 className="font-black text-green-900 dark:text-green-400 text-lg">Pesanan Terbaru</h2>
            <a href="/admin/orders" className="text-xs text-green-600 dark:text-green-400 font-black hover:underline bg-green-50 dark:bg-green-900/30 px-3 py-1.5 rounded-lg">Lihat Semua →</a>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-800/50 text-left">
                  <th className="px-6 py-4 text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest">Pelanggan</th>
                  <th className="px-6 py-4 text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest">Total</th>
                  <th className="px-6 py-4 text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.length === 0 ? (
                  <tr><td colSpan={3} className="text-center py-16 text-gray-400">
                    <p className="text-lg font-bold">Belum ada pesanan</p>
                  </td></tr>
                ) : (
                  recentOrders.map(o => (
                    <tr key={o.orderId} className="border-t border-gray-50 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-black text-sm text-slate-900 dark:text-white">{o.customer?.name ?? '—'}</div>
                        <div className="text-xs text-slate-400 dark:text-slate-500 font-mono mt-0.5">{o.customer?.email}</div>
                      </td>
                      <td className="px-6 py-4 font-black text-green-700 dark:text-green-400 text-sm">{fmt(Number(o.totalPrice))}</td>
                      <td className="px-6 py-4"><StatusBadge status={o.orderStatus} /></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick actions */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 text-slate-900 dark:text-white rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700">
            <h2 className="font-black text-green-900 dark:text-green-400 text-lg">Aksi Cepat</h2>
          </div>
          <div className="p-5 flex flex-col gap-4">
            {quickActions.map(a => (
              <a
                key={a.href}
                href={a.href}
                className={`flex items-center gap-4 p-4 rounded-2xl ${a.bg} hover:shadow-lg dark:hover:shadow-black/20 hover:translate-x-1 transition-all group`}
              >
                <span className="text-3xl filter drop-shadow-sm">{a.icon}</span>
                <div className="flex-1 min-w-0">
                  <div className={`font-black text-sm ${a.text}`}>{a.label}</div>
                  <div className="text-xs text-slate-400 dark:text-slate-500 font-medium mt-0.5">{a.desc}</div>
                </div>
                <span className={`${a.text} font-black text-sm group-hover:translate-x-1 transition-transform`}>→</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
