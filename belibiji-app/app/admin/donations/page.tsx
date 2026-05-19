'use client';

import { useEffect, useState } from 'react';
import { getToken } from '@/lib/api/auth';
import StatusBadge from '../components/StatusBadge';
import StatCard from '../components/StatCard';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000';

interface Donation {
  donationId: string;
  campaignId: string;
  userId: string;
  amount: number;
  paymentStatus: string;
  paymentMethod: string;
  paymentDate: string | null;
  transactionReference: string;
  createdAt: string;
  user?: { name: string; email: string };
  campaign?: { title: string };
}

interface DonationStats {
  total: number;
  byStatus: Record<string, number>;
  totalAmountCollected: number;
}

export default function AdminDonationsPage() {
  const [donations, setDonations] = useState<Donation[]>([]);
  const [filtered, setFiltered] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [stats, setStats] = useState<DonationStats | null>(null);

  const authH = () => ({ Authorization: `Bearer ${getToken()}` });

  const fmt = (n: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

  const load = () => {
    setLoading(true);
    const h = authH();
    fetch(`${API}/api/v1/campaign/admin/donations`, { headers: h })
      .then(r => r.json())
      .then(d => {
        const arr = d.data ?? [];
        setDonations(arr);
        setFiltered(arr);
      })
      .catch(console.error)
      .finally(() => setLoading(false));

    fetch(`${API}/api/v1/campaign/admin/donations/stats`, { headers: h })
      .then(r => r.json())
      .then(d => setStats(d.data ?? null))
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    let result = donations;
    
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(d => 
        d.transactionReference?.toLowerCase().includes(q) ||
        d.user?.name?.toLowerCase().includes(q) ||
        d.user?.email?.toLowerCase().includes(q) ||
        d.campaign?.title?.toLowerCase().includes(q)
      );
    }

    if (statusFilter) {
      result = result.filter(d => d.paymentStatus === statusFilter);
    }

    setFiltered(result);
  }, [search, statusFilter, donations]);

  const uniqueStatuses = Array.from(new Set(donations.map(d => d.paymentStatus)));

  return (
    <>
      <p className="text-sm text-gray-400 mb-6 font-medium">Laporan transaksi seluruh donasi konservasi.</p>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard icon="💰" label="Total Terkumpul" value={fmt(Number(stats.totalAmountCollected))} color="green" />
          <StatCard icon="✅" label="Donasi Berhasil" value={stats.byStatus.paid ?? 0} color="green" />
          <StatCard icon="⏳" label="Menunggu Pembayaran" value={stats.byStatus.pending ?? 0} color="yellow" />
          <StatCard icon="❌" label="Gagal / Expired" value={(stats.byStatus.failed ?? 0) + (stats.byStatus.expired ?? 0) + (stats.byStatus.cancelled ?? 0)} color="red" />
        </div>
      )}

      {/* Table */}
      <div className="bg-white dark:bg-gray-800 text-slate-900 dark:text-white rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden mb-8">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-700">
          <h2 className="font-black text-green-900 dark:text-green-400 text-lg">Daftar Transaksi Donasi</h2>
          <span className="text-sm text-gray-400 dark:text-gray-500 font-bold bg-gray-100 dark:bg-gray-700 px-3 py-1.5 rounded-xl">{filtered.length} Transaksi</span>
        </div>
        <div className="flex gap-3 px-6 py-4 bg-slate-50 dark:bg-gray-800/50 border-b border-slate-200 dark:border-gray-700 flex-wrap">
          <input
            className="flex-1 px-4 py-2.5 text-sm border border-slate-300 dark:border-gray-600 rounded-xl outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 bg-white dark:bg-gray-700 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-400 min-w-64"
            placeholder="Cari ID transaksi, nama donatur, email, atau judul campaign..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <select 
            className="px-4 py-2.5 text-sm border border-slate-300 dark:border-gray-600 rounded-xl outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 bg-white dark:bg-gray-700 text-slate-900 dark:text-white cursor-pointer font-bold min-w-40" 
            value={statusFilter} 
            onChange={e => setStatusFilter(e.target.value)}
          >
            <option value="">Semua Status</option>
            {uniqueStatuses.map(st => (
              <option key={st} value={st}>{st.charAt(0).toUpperCase() + st.slice(1)}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="py-20 text-center">
            <div className="w-10 h-10 border-4 border-green-200 border-t-green-500 rounded-full animate-spin mx-auto mb-3" />
            <p className="text-gray-400 text-sm font-bold uppercase tracking-widest">Memuat data donasi...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-800/50 text-left">
                  {['Tgl Transaksi', 'ID / Ref', 'Donatur', 'Campaign', 'Nominal', 'Metode', 'Status'].map(h => (
                    <th key={h} className="px-6 py-4 text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={7} className="py-24 text-center text-gray-400 dark:text-gray-500">
                    <div className="text-4xl mb-3">💸</div>
                    <p className="text-lg font-bold">Tidak ada transaksi donasi ditemukan.</p>
                  </td></tr>
                ) : filtered.map(d => (
                  <tr key={d.donationId} className="border-t border-gray-50 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-slate-500 dark:text-slate-400">
                      <div className="font-bold text-slate-800 dark:text-slate-200">{new Date(d.createdAt).toLocaleDateString('id-ID')}</div>
                      <div className="text-xs dark:text-slate-500">{new Date(d.createdAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-mono text-xs text-slate-500 dark:text-slate-400">{d.transactionReference || d.donationId.split('-')[0]}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-black text-sm text-slate-900 dark:text-white">{d.user?.name || 'Anonim'}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">{d.user?.email || '—'}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-sm text-slate-800 dark:text-slate-200 max-w-[200px] truncate" title={d.campaign?.title}>
                        {d.campaign?.title || 'Unknown Campaign'}
                      </div>
                    </td>
                    <td className="px-6 py-4 font-black text-sm text-green-700 dark:text-green-400 whitespace-nowrap">{fmt(Number(d.amount))}</td>
                    <td className="px-6 py-4 uppercase text-xs font-bold text-slate-500 dark:text-slate-400">{d.paymentMethod === 'snap' ? 'Midtrans' : d.paymentMethod}</td>
                    <td className="px-6 py-4"><StatusBadge status={d.paymentStatus} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
